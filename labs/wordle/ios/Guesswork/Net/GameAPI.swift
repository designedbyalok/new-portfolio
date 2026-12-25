import Foundation

/// The game's HTTP routes. Game actions are HTTP only; the socket carries state.
enum GameAPI {
    // MARK: Rooms

    static func createRoom(_ request: CreateRoomRequest) async throws -> SeatResponse {
        try await call("POST", "/api/rooms", body: request)
    }

    static func room(_ code: String, token: String?) async throws -> RoomState {
        let response: RoomResponse = try await call("GET", "/api/rooms/\(code)", token: token)
        return response.room
    }

    /// Joins, or rejoins when `token` is a seat in the room. With an unknown
    /// token and a free seat the server adds a new player, so check `playerId`.
    static func join(_ code: String, name: String?, token: String?) async throws -> SeatResponse {
        var body: [String: String] = [:]
        if let name { body["playerName"] = name }
        if let token { body["playerToken"] = token }
        return try await call("POST", "/api/rooms/\(code)/join", body: body, token: token)
    }

    static func guess(_ code: String, word: String, token: String?) async throws -> GuessResponse {
        try await call("POST", "/api/rooms/\(code)/guess", body: ["word": word], token: token)
    }

    static func rename(_ code: String, name: String, playerId: String?, token: String?) async throws -> RoomState {
        var body = ["name": name]
        if let playerId { body["playerId"] = playerId }
        return try await room("POST", code, "rename", body: body, token: token)
    }

    static func settings(_ code: String, _ settings: RoomSettings, token: String?) async throws -> RoomState {
        try await room("POST", code, "settings", body: settings, token: token)
    }

    static func next(_ code: String, wordLength: Int?, token: String?) async throws -> RoomState {
        try await room("POST", code, "next", body: wordLength.map { ["wordLength": $0] } ?? [:], token: token)
    }

    /// Thread theme pick. In pass and play, `playerId` says who is picking.
    static func theme(_ code: String, theme: String, playerId: String?, token: String?) async throws -> RoomState {
        var body = ["theme": theme]
        if let playerId { body["playerId"] = playerId }
        return try await room("POST", code, "theme", body: body, token: token)
    }

    static func vote(_ code: String, suspectId: String, token: String?) async throws -> RoomState {
        try await room("POST", code, "vote", body: ["suspectId": suspectId], token: token)
    }

    enum Action: String { case hint, giveup, pause, resume, skip, back }

    static func perform(_ action: Action, _ code: String, token: String?) async throws -> RoomState {
        try await room("POST", code, action.rawValue, body: [String: String](), token: token)
    }

    // MARK: Lobby

    /// Random match: call again with the returned ticket every 2 seconds.
    static func match(name: String, ticket: String?) async throws -> MatchResponse {
        var body = ["name": name]
        if let ticket { body["ticket"] = ticket }
        return try await call("POST", "/api/match", body: body)
    }

    static func cancelMatch(ticket: String) async {
        let _: MatchResponse? = try? await call("POST", "/api/match/cancel", body: ["ticket": ticket])
    }

    /// Checks in and returns how many people are playing right now.
    static func presence(id: String) async throws -> Int {
        let response: PresenceResponse = try await call("POST", "/api/presence", body: ["id": id])
        return response.online
    }

    // MARK: Transport

    private static func room<B: Encodable>(_ method: String, _ code: String, _ action: String, body: B, token: String?) async throws -> RoomState {
        let response: RoomResponse = try await call(method, "/api/rooms/\(code)/\(action)", body: body, token: token)
        return response.room
    }

    static func call<T: Decodable>(_ method: String, _ path: String, token: String? = nil, bearer: String? = nil) async throws -> T {
        try await call(method, path, body: Optional<[String: String]>.none, token: token, bearer: bearer)
    }

    /// `token` is a room seat (x-player-token). `bearer` is an account session.
    static func call<T: Decodable, B: Encodable>(_ method: String, _ path: String, body: B?, token: String? = nil, bearer: String? = nil) async throws -> T {
        var request = URLRequest(url: Config.server.appending(path: path))
        request.httpMethod = method
        request.timeoutInterval = 12
        if let token { request.setValue(token, forHTTPHeaderField: "x-player-token") }
        if let bearer { request.setValue("Bearer \(bearer)", forHTTPHeaderField: "Authorization") }
        if let body {
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            request.httpBody = try JSONEncoder().encode(body)
        }
        let data: Data
        let response: URLResponse
        do {
            (data, response) = try await URLSession.shared.data(for: request)
        } catch {
            throw GameError.network
        }
        let status = (response as? HTTPURLResponse)?.statusCode ?? 0
        guard (200..<300).contains(status) else {
            throw (try? JSONDecoder().decode(GameError.self, from: data)) ?? GameError.network
        }
        do {
            return try JSONDecoder().decode(T.self, from: data)
        } catch {
            throw GameError(error: "Guesswork sent something this version can't read. Update the app and try again.", code: "DECODE")
        }
    }
}
