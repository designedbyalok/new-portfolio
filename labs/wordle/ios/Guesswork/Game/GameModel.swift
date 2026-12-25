import Foundation
import Observation

struct Toast: Identifiable, Equatable {
    let id = UUID()
    let text: String
    /// A refused guess or a key pressed out of turn. In Playground Hunch says
    /// these himself, so the slab stays away.
    var isRefusal = false
}

struct Reaction: Identifiable, Equatable {
    let id = UUID()
    let playerName: String
    let playerIndex: Int
    let emoji: String
}

/// The same timings as the web game's reveal (public/app.js).
enum Timing {
    static let flipStagger = 0.23
    static let flipDuration = 0.52
    /// The colour appears this far through a tile's flip.
    static let flipColorAt = 0.45
    static let bounceStagger = 0.075
    static let bounceDuration = 0.7
    static let shakeDuration = 0.45
}

/// One room being played. The server owns the game; this renders its state,
/// sends actions over HTTP and keeps a socket open in online rooms.
@Observable final class GameModel: Identifiable {
    let id = UUID()
    let code: String
    let token: String
    /// Your seat ("p1"…). In pass and play everyone shares the device, so use `me`.
    let playerId: String

    private(set) var room: RoomState
    /// Letters typed on the active row, upper case.
    private(set) var input = ""
    private(set) var isSubmitting = false

    /// The guess whose tiles are flipping right now. Its row shows letters and
    /// turns each tile's colour in order; every other row is drawn as final.
    private(set) var revealingGuessId: String?
    /// The solving guess, set once its flip ends: its tiles bounce.
    private(set) var winningGuessId: String?
    /// Key colours, held back until a flip finishes.
    private(set) var shownKeyboard: [String: TileStatus]
    /// Goes up by one each time the active row should shake.
    private(set) var shakes = 0
    /// Goes up by one each time confetti should fall.
    private(set) var celebrations = 0
    /// The round-end sheet. Set after the reveal has finished playing.
    var showRoundEnd = false

    var toast: Toast?
    /// Someone else typing: their name and how many letters.
    private(set) var typing: (name: String, count: Int)?
    private(set) var reactions: [Reaction] = []
    /// False while an online room's connection is down.
    private(set) var isConnected = true
    /// The room no longer exists on the server. The screen should close.
    private(set) var isClosed = false
    /// A room action (hint, next round, vote…) is in flight.
    private(set) var isBusy = false

    private let socket = RoomSocket()
    private var active = false
    private var away = false
    private var lastAnimatedGuessId: String?
    private var revealTask: Task<Void, Never>?
    private var typingClear: Task<Void, Never>?
    private var clockTask: Task<Void, Never>?
    /// Server time minus device time, in milliseconds.
    private var clockOffset = 0.0
    private var lastTimeoutAt = 0.0
    private var lastTickSecond = -1

    init(seat: SeatResponse) {
        code = seat.room.code
        token = seat.playerToken
        playerId = seat.playerId
        room = seat.room
        shownKeyboard = seat.room.keyboardState
        lastAnimatedGuessId = seat.room.guesses.last?.id
        showRoundEnd = seat.room.status != .playing
        syncClock(seat.room)
        lastTimeoutAt = seat.room.clock?.lastTimeout?.at ?? 0
    }

    // MARK: Who and whose turn

    var isOnline: Bool { room.mode == .online }
    var isSolo: Bool { room.mode == .solo }
    var isLocal: Bool { room.mode == .local }

    /// The player at this device right now: you, or in pass and play whoever's turn it is.
    var me: PublicPlayer? { isLocal ? room.currentPlayer : room.player(playerId) }
    var isMyTurn: Bool { !isOnline || (room.currentPlayer?.id == playerId && !room.isWaitingForPlayers) }
    var isPaused: Bool { room.clock?.paused != nil }
    var isInsider: Bool { room.insider?.youAreInsider == true }

    /// Whether the keyboard does anything right now.
    var canType: Bool {
        active && room.status == .playing && !isSubmitting && revealingGuessId == nil && !isPaused && isMyTurn
    }
    var canSubmit: Bool { canType && input.count == room.wordLength }

    /// Rows to draw: six to start, then one more per guess. The Insider caps it.
    var rowCount: Int {
        let wanted = max(6, room.guesses.count + (room.status == .playing ? 1 : 0))
        if let limit = room.insider?.limit, room.insider?.phase == "words" { return min(max(limit, room.guesses.count), wanted) }
        return wanted
    }

    /// Letters the hints have placed, by column, shown faintly in the active row.
    var ghostLetters: [Int: String] {
        var ghosts: [Int: String] = [:]
        for hint in room.hints {
            if let index = hint.letterIndex, let letter = hint.letter { ghosts[index] = letter.uppercased() }
        }
        if let letter = room.clue?.letter { ghosts[0] = letter.uppercased() }
        return ghosts
    }

    /// Players by score, best first; ties keep seat order.
    var standings: [PublicPlayer] {
        room.players.sorted { ($0.score, -$0.index) > ($1.score, -$1.index) }
    }

    /// Seconds left on the turn, or nil when the room has no clock running.
    func turnLeft(at date: Date = .now) -> TimeInterval? {
        guard let clock = room.clock else { return nil }
        if clock.paused != nil { return clock.left.map { $0 / 1000 } }
        guard let deadline = clock.deadline else { return nil }
        return max(0, (deadline - (date.timeIntervalSince1970 * 1000 + clockOffset)) / 1000)
    }

    /// The turn's full length in seconds.
    var turnLength: TimeInterval? { room.clock.map { $0.turnMs / 1000 } }

    // MARK: Lifecycle

    /// Call when the game screen appears.
    func start() {
        guard !active else { return }
        active = true
        if isOnline {
            socket.onMessage = { [weak self] message in self?.receive(message) }
            socket.onOpen = { [weak self] in
                guard let self else { return }
                isConnected = true
                socket.send(.presence(away: away))
            }
            socket.onClose = { [weak self] in self?.reconnect() }
            socket.connect(code: code, token: token)
            runClock()
        }
        save()
    }

    /// Call when the game screen goes away. The seat is kept, so the room can be rejoined.
    func stop() {
        active = false
        revealTask?.cancel()
        clockTask?.cancel()
        typingClear?.cancel()
        socket.close()
    }

    /// The app went to the background (true) or came back (false).
    func setAway(_ away: Bool) {
        self.away = away
        guard active else { return }
        if isOnline {
            if socket.isConnected { socket.send(.presence(away: away)) } else if !away { socket.connect(code: code, token: token) }
        }
        if !away { Task { await refresh() } }
    }

    func refresh() async {
        do { apply(try await GameAPI.room(code, token: token)) } catch { handle(error, quiet: true) }
    }

    private func reconnect() {
        isConnected = false
        guard active else { return }
        Task {
            try? await Task.sleep(for: .seconds(1.5))
            guard active, !isClosed, !socket.isConnected else { return }
            socket.connect(code: code, token: token)
            // If the room is gone the handshake fails quietly; this finds out.
            await refresh()
        }
    }

    private func save() {
        RoomSessions.save(.init(code: code, token: token, playerId: playerId, mode: room.mode,
                                dailyDate: room.daily?.date, savedAt: .now))
    }

    // MARK: Typing

    func type(_ letter: String) {
        guard canType else { return blocked() }
        guard input.count < room.wordLength, let character = letter.uppercased().first, character.isASCII, character.isLetter else { return }
        input.append(character)
        FX.typed(String(character))
        sendTyping()
    }

    func backspace() {
        guard canType else { return blocked() }
        guard !input.isEmpty else { return }
        input.removeLast()
        FX.erased()
        sendTyping()
    }

    func submit() {
        guard canType else { return blocked() }
        guard input.count == room.wordLength else {
            reject("Need \(room.wordLength) letters")
            return
        }
        let word = input
        isSubmitting = true
        Task {
            defer { isSubmitting = false }
            do {
                let response = try await GameAPI.guess(code, word: word, token: token)
                apply(response.room)
            } catch {
                handle(error, shake: true)
            }
        }
    }

    private func blocked() {
        guard active, room.status == .playing, !isSubmitting, revealingGuessId == nil else { return }
        if isPaused {
            say("The game is paused")
        } else if room.isWaitingForPlayers {
            say("Waiting for players to join", refusal: true)
        } else if let name = room.currentPlayer?.name, !isMyTurn {
            say("Hang on, it's \(name)'s turn", refusal: true)
        }
    }

    private func reject(_ message: String) {
        shakes += 1
        FX.play(.invalid)
        say(message, refusal: true)
    }

    private func sendTyping() {
        if isOnline { socket.send(.typing(count: input.count)) }
    }

    func say(_ text: String, refusal: Bool = false) { toast = Toast(text: text, isRefusal: refusal) }

    // MARK: Room actions

    func hint() { act { try await GameAPI.perform(.hint, $0.code, token: $0.token) } after: { FX.play(.hint) } }
    func giveUp() { act { try await GameAPI.perform(.giveup, $0.code, token: $0.token) } }
    func pause() { act { try await GameAPI.perform(.pause, $0.code, token: $0.token) } }
    func resume() { act { try await GameAPI.perform(.resume, $0.code, token: $0.token) } }
    /// Passes the turn of a player who has dropped off.
    func skipTurn() { act { try await GameAPI.perform(.skip, $0.code, token: $0.token) } }
    /// "I'm back": stops your turns being skipped.
    func imBack() { act { try await GameAPI.perform(.back, $0.code, token: $0.token) } }

    /// Starts the next round. Pass a length to override the ladder.
    func next(wordLength: Int? = nil) {
        act { try await GameAPI.next($0.code, wordLength: wordLength, token: $0.token) }
    }

    /// Names the thread's theme. In pass and play, say which player is picking.
    func pickTheme(_ theme: String, playerId: String? = nil) {
        act { try await GameAPI.theme($0.code, theme: theme, playerId: playerId, token: $0.token) }
    }

    func vote(_ suspectId: String) {
        act { try await GameAPI.vote($0.code, suspectId: suspectId, token: $0.token) }
    }

    func rename(_ name: String, playerId: String? = nil) {
        let clean = Profile.clean(name)
        guard !clean.isEmpty else { return }
        act { try await GameAPI.rename($0.code, name: clean, playerId: playerId, token: $0.token) }
    }

    func update(_ settings: RoomSettings) {
        act { try await GameAPI.settings($0.code, settings, token: $0.token) }
    }

    func react(_ emoji: String) {
        guard isOnline else { return }
        socket.send(.reaction(emoji: emoji))
    }

    private func act(_ call: @escaping (GameModel) async throws -> RoomState, after: @escaping () -> Void = {}) {
        guard !isBusy else { return }
        isBusy = true
        Task {
            defer { isBusy = false }
            do {
                apply(try await call(self))
                after()
            } catch {
                handle(error)
            }
        }
    }

    private func handle(_ error: Error, shake: Bool = false, quiet: Bool = false) {
        let problem = error as? GameError ?? .network
        if problem.isRoomGone {
            RoomSessions.forget(code)
            isClosed = true
            say("That room has closed. Start a new game")
            return
        }
        if shake {
            reject(problem.error)
        } else if !quiet {
            say(problem.error)
        }
    }

    // MARK: State from the server

    private func receive(_ message: ServerMessage) {
        switch message {
        case .roomState(let room, _):
            apply(room)
        case .typing(let id, let name, let count):
            guard id != playerId else { return }
            typing = count > 0 ? (name, count) : nil
            typingClear?.cancel()
            typingClear = Task {
                try? await Task.sleep(for: .seconds(3))
                if !Task.isCancelled { typing = nil }
            }
        case .reaction(let id, let name, let emoji):
            let reaction = Reaction(playerName: name, playerIndex: room.player(id)?.index ?? 0, emoji: emoji)
            reactions.append(reaction)
            Task {
                try? await Task.sleep(for: .seconds(2.6))
                reactions.removeAll { $0.id == reaction.id }
            }
        case .unknown:
            break
        }
    }

    /// Takes a full room view. The same state can arrive twice (the HTTP reply
    /// and the broadcast), so everything here is safe to repeat.
    private func apply(_ next: RoomState) {
        let old = room
        room = next
        syncClock(next)
        if next.currentTurnIndex != old.currentTurnIndex { typing = nil }

        if next.roundNumber != old.roundNumber {
            revealTask?.cancel()
            revealTask = nil
            revealingGuessId = nil
            winningGuessId = nil
            input = ""
            typing = nil
            showRoundEnd = false
            shownKeyboard = next.keyboardState
            save()
        }

        if let last = next.guesses.last, last.id != lastAnimatedGuessId, !old.guesses.contains(where: { $0.id == last.id }) {
            reveal(last)
        } else if next.status != .playing, old.status == .playing, revealTask == nil {
            // Given up, or everyone ran out of time.
            input = ""
            showRoundEnd = true
        } else if next.status != .playing, revealTask == nil, !showRoundEnd, next.thread?.phase != old.thread?.phase || next.insider?.phase != old.insider?.phase {
            // The theme pick or the vote moved on.
            showRoundEnd = true
        }
        if revealTask == nil { shownKeyboard = next.keyboardState }
        if next.thread?.phase == "done", old.thread?.phase == "theme" {
            FX.play(.complete)
            if next.thread?.picks?[playerId] == next.thread?.theme { celebrations += 1 }
        }

        if next.status != .playing {
            StatsStore.shared.recordSolo(next)
            if StatsStore.shared.recordDaily(next, playerId: playerId) { RoomSessions.forget(code) }
        }

        if isOnline {
            if let timeout = next.clock?.lastTimeout, timeout.at > lastTimeoutAt {
                lastTimeoutAt = timeout.at
                say(timeout.playerId == playerId ? "You ran out of time" : "\(timeout.name) ran out of time")
                if next.currentPlayer?.id == playerId { FX.play(.yourTurn) }
            } else if next.status == .playing, next.currentPlayer?.id == playerId, old.currentPlayer?.id != playerId, revealTask == nil {
                FX.play(.yourTurn)
            }
        }
    }

    private func reveal(_ guess: GuessEntry) {
        lastAnimatedGuessId = guess.id
        revealingGuessId = guess.id
        winningGuessId = nil
        input = ""
        typing = nil
        revealTask?.cancel()
        revealTask = Task {
            for index in guess.evaluation.indices {
                FX.play(.flip(index))
                try? await Task.sleep(for: .seconds(Timing.flipStagger))
            }
            try? await Task.sleep(for: .seconds(Timing.flipDuration - Timing.flipStagger + 0.06))
            guard !Task.isCancelled else { return }
            revealingGuessId = nil
            shownKeyboard = room.keyboardState
            revealTask = nil
            guard room.status != .playing, room.guesses.last?.id == guess.id else {
                if room.status == .playing, isOnline, room.currentPlayer?.id == playerId, guess.playerId != playerId { FX.play(.yourTurn) }
                return
            }
            if room.status == .won {
                winningGuessId = guess.id
                celebrations += 1
                FX.play(winCue)
                try? await Task.sleep(for: .seconds(Double(guess.evaluation.count) * Timing.bounceStagger + 0.48))
                guard !Task.isCancelled else { return }
            }
            showRoundEnd = true
        }
    }

    /// The sound of this round's win. A quick clean win of your own gets the
    /// flourish, which in Paper is the same clip as any win. Somebody else's
    /// win has its own shorter piece in Playground only: Paper keeps its clip.
    private var winCue: Cue {
        let mine = !isOnline || room.winnerId == playerId
        if !mine { return Profile.shared.look == .playground ? .winOther : .win }
        return room.guesses.count <= 4 && room.hintsRevealed == 0 ? .winGrand : .win
    }

    // MARK: Clock

    private func syncClock(_ room: RoomState) {
        if let clock = room.clock { clockOffset = clock.serverNow - Date.now.timeIntervalSince1970 * 1000 }
    }

    /// Ticks through the last five seconds of your own turn.
    private func runClock() {
        clockTask?.cancel()
        clockTask = Task {
            while !Task.isCancelled {
                try? await Task.sleep(for: .milliseconds(200))
                guard active, room.status == .playing, !isPaused, isMyTurn, room.clock?.deadline != nil, let left = turnLeft() else {
                    lastTickSecond = -1
                    continue
                }
                let second = Int(left.rounded(.up))
                if second <= 5, second > 0, second != lastTickSecond {
                    lastTickSecond = second
                    FX.play(.tick)
                }
            }
        }
    }
}
