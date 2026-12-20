import Foundation
import Observation

/// Drives one match: connects, follows server state, sends picks, and rejoins after short drops.
/// The server owns time, answers and scores; this model only renders what it sends.
@Observable
final class GameModel {
    private(set) var state: MatchState?
    private(set) var connecting = false
    private(set) var reconnecting = false
    /// Local end of the current phase, from the server's `left`.
    private(set) var deadline = Date()
    /// Choice tapped but not yet confirmed by the server, so the button reacts instantly.
    private(set) var pending: Int?
    private(set) var lastRecord: MatchRecord?
    /// Shown on the lobby after a match ends unexpectedly.
    var notice: String?
    var isPresented = false

    @ObservationIgnored private let profile: ProfileStore
    @ObservationIgnored private let socket = MatchSocket()
    @ObservationIgnored private var request: ClientMessage?
    @ObservationIgnored private var droppedAt: Date?
    @ObservationIgnored private var retriedAuth = false
    @ObservationIgnored private var heartbeat: Task<Void, Never>?
    @ObservationIgnored private var ticks: Task<Void, Never>?

    init(profile: ProfileStore) {
        self.profile = profile
        socket.onMessage = { [weak self] in self?.receive($0) }
        socket.onClose = { [weak self] in self?.closed(receivedAny: $0) }
    }

    // MARK: Actions

    func start(_ mode: MatchMode, topic: String, size: Int) {
        open(ClientMessage(action: "create", mode: mode, topic: topic, size: size))
    }

    func join(code: String, topic: String? = nil) {
        open(ClientMessage(action: "join", topic: topic, code: code.uppercased()))
    }

    func practice() { send(ClientMessage(action: "practice")) }

    func again() { send(ClientMessage(action: "again")) }

    func pick(_ choice: Int) {
        guard let state, state.phase == .play, state.choice == nil, pending == nil else { return }
        pending = choice
        SoundBoard.shared.play(.lock)
        send(ClientMessage(action: "pick", turn: state.turn, choice: choice))
    }

    func leave(notice: String? = nil) {
        send(ClientMessage(action: "leave"))
        socket.close()
        heartbeat?.cancel()
        state = nil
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
        var message = message
        message.name = profile.displayName
        message.avatar = profile.avatar
        request = message
        state = nil
        lastRecord = nil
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
                if !Task.isCancelled, state != nil, !reconnecting { send(ClientMessage(action: "ping")) }
            }
        }
    }

    private func closed(receivedAny: Bool) {
        guard request != nil else { return }
        // Refused before any message: the session may be stale. Get a new one once.
        if !receivedAny && state == nil && !retriedAuth {
            retriedAuth = true
            SessionStore.shared.invalidate()
            return connect()
        }
        guard let state, state.phase != .end else {
            if self.state != nil { markClosed() } else { leave(notice: "Connection lost. Please try again.") }
            return
        }
        // The server holds the seat for 15 s. Try to reclaim it for 12.
        let since = droppedAt ?? .now
        droppedAt = since
        guard Date.now.timeIntervalSince(since) < 12 else { return leave(notice: "Connection lost. Please try again.") }
        reconnecting = true
        request = ClientMessage(action: "resume", code: state.code, token: state.token)
        Task {
            try? await Task.sleep(for: .milliseconds(900))
            guard self.request != nil else { return }
            pending = nil
            connect()
        }
    }

    private func markClosed() {
        heartbeat?.cancel()
        request = nil
    }

    // MARK: Server messages

    private func receive(_ message: ServerMessage) {
        switch message {
        case .exit(_, let reason):
            if state?.phase == .end {
                markClosed()
            } else {
                leave(notice: reason)
            }
        case .state(let next):
            connecting = false
            reconnecting = false
            droppedAt = nil
            let changed = state == nil || state?.id != next.id || state?.phase != next.phase || state?.turn != next.turn
            if changed { pending = nil }
            state = next
            deadline = Date.now.addingTimeInterval(max(0, next.left) / 1000)
            if changed && next.phase == .ready { warm(next.preload ?? []) }
            if changed && next.phase == .end { lastRecord = profile.record(next) }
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
                guard !Task.isCancelled, state?.phase == .play, state?.turn == turn, pending == nil, state?.choice == nil else { return }
                SoundBoard.shared.countdownTick()
            }
        }
    }

    private func cue(_ state: MatchState) {
        let sound = SoundBoard.shared
        switch state.phase {
        case .waiting: sound.play(.queue)
        case .ready: sound.play(.ready)
        case .play:
            sound.play(.go)
            countdown(turn: state.turn)
        case .reveal:
            guard let q = state.results.last else { return }
            let mine = q.picks.indices.contains(state.me) ? q.picks[state.me] : nil
            sound.play(q.winner == state.me ? .right : mine?.choice == q.key ? .close : .wrong)
        case .end:
            let won = state.players[state.me].score > state.players[state.opponent].score
            sound.play(lastRecord?.upgrades.isEmpty == false ? .level : won ? .win : .end)
        }
    }

    /// Fetch this match's pictures during the countdown so questions appear instantly.
    private func warm(_ paths: [String]) {
        ImagePipeline.shared.prefetch(paths)
    }
}
