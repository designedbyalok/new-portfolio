import Foundation
import Observation

/// Where the app is: which tab, which game is on screen, and any invite waiting.
@Observable final class Router {
    enum Tab: Hashable { case play, stats, profile }

    var tab: Tab = .play
    /// The game on screen, shown full screen over the tabs.
    var game: GameModel?
    /// A room code from an invite link, waiting for a name. Home shows the join sheet for it.
    var pendingJoin: String?
    /// A create, join or resume is in flight.
    private(set) var isBusy = false
    /// Shown as a toast over the tabs.
    var notice: Toast?

    // MARK: Starting games

    /// Creates a room and opens it. Returns false, with a notice, if it failed.
    @discardableResult
    func start(_ request: CreateRoomRequest) async -> Bool {
        await run { try await GameAPI.createRoom(request) }
    }

    /// Plain solo game with the saved preferences.
    func startSolo(wordLength: Int = 5, progressive: Bool = true, hardMode: Bool = false, thread: Bool = false) async {
        await start(CreateRoomRequest(mode: .solo, maxPlayers: 1, player1Name: Profile.shared.displayName,
                                      wordLength: wordLength, progressiveMode: progressive, hardMode: hardMode,
                                      threadMode: thread, startClue: Profile.shared.startClue))
    }

    /// Today's Daily Thread: continues the one in progress, or starts it.
    /// Does nothing if today's is already finished.
    func startDaily() async {
        let today = StatsStore.today
        guard StatsStore.shared.daily[today] == nil else { return }
        if let seat = RoomSessions.daily(today), await resume(seat, quiet: true) { return }
        await start(CreateRoomRequest(mode: .solo, player1Name: Profile.shared.displayName, dailyDate: today))
    }

    /// Joins a room by code. Rejoins your old seat if this device has one.
    @discardableResult
    func join(code: String, name: String) async -> Bool {
        let code = code.trimmingCharacters(in: .whitespaces).uppercased()
        let saved = RoomSessions.seat(code)
        return await run { try await GameAPI.join(code, name: Profile.clean(name), token: saved?.token) }
    }

    /// Opens a room this device already has a seat in (random match, resume).
    @discardableResult
    func enter(code: String, token: String) async -> Bool {
        await run { try await GameAPI.join(code, name: nil, token: token) }
    }

    @discardableResult
    func resume(_ seat: RoomSessions.Seat, quiet: Bool = false) async -> Bool {
        // If the server no longer knows the token (the room was recreated), an
        // open online room seats you as a new player, which is still the right
        // place to land. GameModel saves whichever seat comes back.
        await run(quiet: quiet) {
            try await GameAPI.join(seat.code, name: Profile.shared.cleanName.isEmpty ? nil : Profile.shared.cleanName, token: seat.token)
        } onFailure: { RoomSessions.forget(seat.code) }
    }

    func leaveGame() {
        game?.stop()
        game = nil
    }

    private func run(quiet: Bool = false, _ call: () async throws -> SeatResponse, onFailure: () -> Void = {}) async -> Bool {
        guard !isBusy else { return false }
        isBusy = true
        defer { isBusy = false }
        do {
            let seat = try await call()
            game?.stop()
            game = GameModel(seat: seat)
            pendingJoin = nil
            return true
        } catch {
            onFailure()
            if !quiet { notice = Toast(text: (error as? GameError ?? .network).error) }
            return false
        }
    }

    // MARK: Links

    /// `https://guesswork.designedbyalok.com/?room=CODE`, `/?play=daily`,
    /// and the same after `guesswork://`. Sign-in links are handled by AccountStore.
    func open(_ url: URL) {
        guard let parts = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return }
        if url.scheme == "guesswork", url.host == "signin" { return }
        let items = parts.queryItems ?? []
        if let code = items.first(where: { $0.name == "room" })?.value?.uppercased(),
           code.range(of: "^[A-Z0-9]{4,8}$", options: .regularExpression) != nil {
            guard game?.code != code else { return }
            tab = .play
            if let seat = RoomSessions.seat(code) {
                Task { await resume(seat) }
            } else {
                // Never pull someone out of a game in progress for an invite.
                // The game covers the tabs, so the note has to go on the game itself.
                if let game {
                    game.say("Finish this game to join room \(code)")
                    return
                }
                pendingJoin = code
            }
        } else if items.contains(where: { $0.name == "play" && $0.value == "daily" }) {
            guard game == nil else { return }
            tab = .play
            Task { await startDaily() }
        }
    }
}
