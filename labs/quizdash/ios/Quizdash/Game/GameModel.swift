import Foundation
import Observation

/// Drives one match: connects, follows server state, sends picks, and rejoins after short drops.
/// The server owns time, answers and scores; this model only renders what it sends.
@Observable
final class GameModel {
    private(set) var state: MatchState?
    private(set) var connecting = false
    private(set) var reconnecting = false
    /// Local end of the current phase.
    private(set) var deadline = Date()
    /// Choice tapped but not yet confirmed by the server, so the button reacts instantly.
    private(set) var pending: Answer?
    private(set) var lastRecord: MatchRecord?
    /// Reactions on screen, by player.
    private(set) var flashes: [Int: Flash] = [:]
    /// The match in which the other player asked to be friends.
    private(set) var friendHint: String?
    /// Shown on the lobby after a match ends unexpectedly.
    var notice: String?
    /// Difficulty of the match this player started. Climb when they did not pick.
    private(set) var difficulty = "climb"
    var isPresented = false
    /// Solo: the best score on this topic and length before the game that just ended.
    private(set) var soloWas = 0

    @ObservationIgnored private let profile: ProfileStore
    @ObservationIgnored private let socket = MatchSocket()
    @ObservationIgnored private var request: ClientMessage?
    @ObservationIgnored private var droppedAt: Date?
    @ObservationIgnored private var retriedAuth = false
    @ObservationIgnored private var heartbeat: Task<Void, Never>?
    @ObservationIgnored private var ticks: Task<Void, Never>?
    @ObservationIgnored private var reactedAt = Date.distantPast
    @ObservationIgnored private var clock = MatchClock()
    /// The state waiting for its moment.
    @ObservationIgnored private var held: Task<Void, Never>?
    @ObservationIgnored private var syncing: Task<Void, Never>?
    /// When the pending answer was given, from the start of the question.
    @ObservationIgnored private var tapped: Double?
    /// When the current phase came on screen, on this phone's clock.
    @ObservationIgnored private var seen = 0.0

    init(profile: ProfileStore) {
        self.profile = profile
        socket.onMessage = { [weak self] in self?.receive($0) }
        socket.onClose = { [weak self] in self?.closed(receivedAny: $0) }
    }

    // MARK: Actions

    func start(_ mode: MatchMode, topic: String, size: Int, difficulty: String = "climb") {
        self.difficulty = difficulty
        open(ClientMessage(action: "create", mode: mode, topic: topic, size: size, difficulty: difficulty, seen: profile.seen(topic)))
    }

    /// Plays alone. It carries on from the difficulty you reached on this topic.
    func startSolo(topic: String, size: Int) {
        difficulty = "climb"
        open(ClientMessage(action: "create", mode: .solo, topic: topic, size: size, seen: profile.seen(topic),
                           level: SoloStore.level(topic), timed: SoloStore.timed))
    }

    func join(code: String, topic: String? = nil) {
        open(ClientMessage(action: "join", topic: topic, code: code.uppercased(), seen: profile.seen(topic ?? "mixed")))
    }

    // Parties. The server ignores these from anyone but the host, except choosing a side.
    func begin() { send(ClientMessage(action: "begin")) }
    func setTeams(_ on: Bool) { send(ClientMessage(action: "teams", teams: on)) }
    func join(team: Int) { send(ClientMessage(action: "side", team: team)) }
    func remove(_ player: Player) { send(ClientMessage(action: "remove", seat: player.seat)) }

    func practice() { send(ClientMessage(action: "practice")) }

    func cancelRematch() { send(ClientMessage(action: "cancelAgain")) }
    func again() { send(ClientMessage(action: "again")) }

    func react(_ reaction: Reaction) {
        guard let state, !reconnecting, Date.now.timeIntervalSince(reactedAt) > 1.3 else { return }
        reactedAt = .now
        send(ClientMessage(action: "react", reaction: reaction.rawValue))
        FX.play(.select)
        flash(reaction, from: state.me)
    }

    #if !APPCLIP
    /// Tells the person you just played that you added them.
    func friended(_ person: Person) {
        guard let state, !state.isParty, state.phase == .end, state.players[state.opponent].pid == person.pid, [.asked, .friend].contains(person.relation) else { return }
        send(ClientMessage(action: "friend"))
    }
    #endif

    private func flash(_ reaction: Reaction, from player: Int) {
        let flash = Flash(reaction: reaction, avatar: state?.avatar(player) ?? 0)
        flashes[player] = flash
        after(2.6) { if self.flashes[player] == flash { self.flashes[player] = nil } }
    }

    func submit(_ answer: Answer) {
        guard let state, state.phase == .play, state.answered != true, state.choice == nil, pending == nil else { return }
        pending = answer
        // From when this player saw the question, if it got here late.
        tapped = state.at.flatMap(clock.local).map { max(0, (MatchClock.now - max(seen, $0)).rounded()) }
        FX.play(.lock)
        send(answer, turn: state.turn)
    }

    private func send(_ answer: Answer, turn: Int) {
        var message = ClientMessage(action: "pick", turn: turn, ms: tapped)
        switch answer {
        case .choice(let i): message.choice = i
        case .value(let v): message.value = v
        case .order(let o): message.order = o
        }
        send(message)
    }

    func leave(notice: String? = nil) {
        send(ClientMessage(action: "leave"))
        socket.close()
        heartbeat?.cancel()
        held?.cancel()
        syncing?.cancel()
        ticks?.cancel()
        state = nil
        flashes = [:]
        request = nil
        pending = nil
        connecting = false
        reconnecting = false
        droppedAt = nil
        isPresented = false
        self.notice = notice
    }

    // MARK: Connection

    private func open(_ message: ClientMessage) {
        if state?.phase == .end { send(ClientMessage(action:"leave")); socket.close(); heartbeat?.cancel() }
        var message = message
        message.name = profile.displayName
        message.avatar = profile.avatar
        request = message
        held?.cancel()
        state = nil
        flashes = [:]
        lastRecord = nil
        friendHint = nil
        connecting = true
        isPresented = true
        retriedAuth = false
        connect()
    }

    private func connect() {
        Task {
            do {
                let token = try await SessionStore.shared.token()
                guard request != nil else { return }
                socket.connect(token: token)
                if let request { socket.send(request) }
                // A new connection may take another route, and the phone may have slept.
                clock = MatchClock()
                sync(5)
                startHeartbeat()
            } catch {
                leave(notice: "Couldn't reach Quizdash. Check your connection and try again.")
            }
        }
    }

    private func send(_ message: ClientMessage) {
        var message = message
        message.id = message.id ?? state?.id
        socket.send(message)
    }

    // The server closes idle sockets; 25 s keeps within the free-plan request budget.
    private func startHeartbeat() {
        heartbeat?.cancel()
        heartbeat = Task {
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(25))
                if !Task.isCancelled, state != nil, !reconnecting { send(clock.ask) }
            }
        }
    }

    /// Asks the server for the time a few times in a row. The quickest answer is the one that counts.
    private func sync(_ times: Int) {
        syncing?.cancel()
        syncing = Task {
            for _ in 0..<times {
                send(clock.ask)
                try? await Task.sleep(for: .milliseconds(90))
                if Task.isCancelled { return }
            }
        }
    }

    private func closed(receivedAny: Bool) {
        guard request != nil else { return }
        // Refused before any message: the session may be stale. Get a new one once.
        if !receivedAny && state == nil && !retriedAuth {
            retriedAuth = true
            Task {
                await SessionStore.shared.recheck()
                if request != nil { connect() }
            }
            return
        }
        // A party keeps your seat for its next game.
        guard let state, state.phase != .end || state.isParty && state.closed != true else {
            if self.state != nil { markClosed() } else { leave(notice: "Connection lost. Please try again.") }
            return
        }
        // The server holds the seat for 15 s. Try to reclaim it for 12.
        let since = droppedAt ?? .now
        droppedAt = since
        guard Date.now.timeIntervalSince(since) < 12 else { return leave(notice: "Connection lost. Please try again.") }
        // Most drops are a change of network, so the first try comes at once.
        let first = !reconnecting
        reconnecting = true
        request = ClientMessage(action: "resume", code: state.code, token: state.token)
        Task {
            try? await Task.sleep(for: .milliseconds(first ? 150 : 900))
            guard self.request != nil else { return }
            connect()
        }
    }

    private func markClosed() {
        heartbeat?.cancel()
        request = nil
        state?.closed = true
    }

    // MARK: Server messages

    /// Every state is complete, so a newer one replaces one still waiting for its moment.
    private func receive(_ message: ServerMessage) {
        switch message {
        case .sync(let asked, let now): return clock.hear(asked: asked, server: now)
        case .state(let next):
            held?.cancel()
            guard let at = next.at.flatMap(clock.local), at - MatchClock.now > 2 else { break }
            held = Task {
                try? await Task.sleep(for: .milliseconds(at - MatchClock.now), tolerance: .milliseconds(1))
                if !Task.isCancelled { show(message) }
            }
            return
        case .exit: held?.cancel()
        default: break
        }
        show(message)
    }

    private func show(_ message: ServerMessage) {
        switch message {
        case .sync: break
        case .exit(_, let reason):
            if state?.phase == .end {
                markClosed()
            } else {
                leave(notice: reason)
            }
        case .react(let id, let from, let name):
            guard let state, id == state.id, from != state.me, state.players.indices.contains(from), Reaction.shown, let reaction = Reaction(rawValue: name) else { return }
            FX.play(.opponentLocked)
            flash(reaction, from: from)
        case .friend(let id):
            // Cleared first, so a second message still counts as a change.
            friendHint = nil
            after(0.05) { if id == self.state?.id { self.friendHint = id } }
        case .state(let next):
            let back = reconnecting
            connecting = false
            reconnecting = false
            droppedAt = nil
            let changed = state == nil || state?.id != next.id || state?.phase != next.phase || state?.turn != next.turn
            if changed { pending = nil; seen = MatchClock.now }
            // A soft tap when the opponent locks in, so you feel the pressure.
            if !changed, next.phase == .play, next.isParty, let before = state {
                let others = { (s: MatchState) in s.locked.enumerated().count { $0.offset != s.me && $0.element } }
                if others(next) > others(before) { FX.play(.opponentLocked) }
            } else if !changed, next.phase == .play, let before = state,
               next.locked.indices.contains(next.opponent), next.locked[next.opponent],
               !(before.locked.indices.contains(next.opponent) && before.locked[next.opponent]) {
                FX.play(.opponentLocked)
            }
            if next.isParty, next.phase == .waiting, let before = state, next.players.count > before.players.count { FX.play(.found) }
            if !next.isParty, !next.isSolo, next.phase == .end, next.players[next.opponent].again == true, state?.players[next.opponent].again != true { FX.play(.found) }
            state = next
            deadline = next.until.flatMap(clock.local).map { Date(timeIntervalSince1970: $0 / 1000) } ?? .now.addingTimeInterval(max(0, next.left) / 1000)
            // The connection dropped with an answer on its way.
            if !changed, back, let pending, next.phase == .play, next.answered != true { send(pending, turn: next.turn) }
            if changed && next.phase == .ready { sync(3) }
            if changed && next.phase == .ready { warm(next.preload ?? []) }
            if changed && next.phase == .end {
                lastRecord = profile.record(next)
                if next.isSolo { soloWas = SoloStore.finish(next) }
            }
            if changed { cue(next) }
        }
    }

    /// Ticks for 3, 2, 1 while the player hasn't answered yet.
    private func countdown(turn: Int) {
        ticks?.cancel()
        let deadline = self.deadline
        ticks = Task {
            for second in [3.0, 2.0, 1.0] {
                try? await Task.sleep(for: .seconds(max(0, deadline.timeIntervalSinceNow - second)))
                guard !Task.isCancelled, state?.phase == .play, state?.turn == turn, pending == nil, state?.answered != true, state?.choice == nil else { return }
                FX.play(.tick(Int(second)))
            }
        }
    }

    /// The beats before the first question, on the same moments as the number on screen and the birds' moves (FaceOff.beat).
    private func countIn(_ state: MatchState) {
        ticks?.cancel()
        let deadline = self.deadline
        ticks = Task {
            for left in [2.0, 1.0, 0.4] {
                let wait = deadline.timeIntervalSinceNow - left
                // Joined late: what has passed stays silent.
                guard wait > -0.1 else { continue }
                try? await Task.sleep(for: .seconds(max(0, wait)))
                guard !Task.isCancelled, self.state?.id == state.id, self.state?.phase == .ready else { return }
                if left >= 1 { FX.play(.count(Int(left))) } else if state.isBout { FX.play(.strike) }
            }
        }
    }

    /// Sound and haptics for each moment of the match.
    private func cue(_ state: MatchState) {
        switch state.phase {
        case .waiting:
            FX.play(.queue)
        case .ready:
            // Two players: the hit comes from FaceOff, as the rival lands. Alone or in a party nobody fights.
            FX.play(state.isBout ? .found : .ready)
            countIn(state)
        case .play:
            if state.turn > 0 { FX.play(.whoosh) }
            let double = state.turn == state.size - 1 && (state.scored || state.isSolo || state.isParty)
            after(state.turn > 0 ? 0.12 : 0) { FX.play(double ? .double : .go) }
            countdown(turn: state.turn)
        case .reveal:
            guard let q = state.results.last else { return }
            let mine = q.picks.indices.contains(state.me) ? q.picks[state.me] : nil
            if q.points.map({ $0[state.me] > 0 }) ?? (q.winner == state.me) {
                FX.play(.right)
                after(0.35) { FX.play(.point) }
            } else {
                FX.play(mine == nil ? .timeout : q.isCorrect(mine) ? .close : .wrong)
            }
            let streak = Self.streak(state)
            if streak >= 2 { after(0.6) { FX.play(.streak(streak)) } }
        case .end:
            let two = state.headToHead
            // Alone, more than half the points is a good game.
            let mine = two.players[two.me].score, theirs = state.isSolo ? state.best / 2 : two.players[1 - two.me].score
            FX.play(mine > theirs ? .win : mine < theirs ? .lose : .draw)
            if lastRecord?.awards?.isEmpty == false || lastRecord?.items?.isEmpty == false || lastRecord?.upgrades.isEmpty == false { after(1.1) { FX.play(.level) } }
            else if let xp = lastRecord?.xp, xp > 0 { after(0.95) { FX.feel(.tally) } }
        }
    }

    private static func streak(_ state: MatchState) -> Int {
        var n = 0
        for q in state.results.reversed() {
            guard q.isCorrect(q.pick(state.me)) else { break }
            n += 1
        }
        return n
    }

    private func after(_ seconds: Double, _ action: @escaping () -> Void) {
        guard seconds > 0 else { return action() }
        Task {
            try? await Task.sleep(for: .seconds(seconds))
            action()
        }
    }

    /// Fetch this match's pictures during the countdown so questions appear instantly.
    private func warm(_ paths: [String]) {
        ImagePipeline.shared.prefetch(paths)
    }
}
