import Foundation
import Observation

// Async challenges: see "4. Challenges" in PROTOCOL.md.

/// A unit of a Learn course, or a whole course, that a challenge is about.
struct LessonRef: Codable, Hashable { let id: String; let path: String; let title: String }

struct ChallengePlayer: Codable, Hashable {
    let seat: Int
    let name: String
    let avatar: Int
    let finished: Bool
    let progress: Int
    let score: Int?
    let correct: Int?
    var pid: String?
}

struct ChallengeSummary: Codable, Identifiable, Hashable {
    enum Status: String { case join, closed, play, open, waiting, done, expired }

    /// The friend this was sent to.
    struct Target: Codable, Hashable { let name: String; let avatar: Int; let you: Bool; let declined: Bool }

    let id: String
    /// "mixed" when `learn` says what it is about.
    let topic: String
    var learn: LessonRef?
    let size: Int
    let mode: String
    let createdAt: Double
    let expiresAt: Double
    let you: Int?
    let status: String
    let players: [ChallengePlayer]
    let rounds: [Round]?
    var to: Target?

    func title(in catalog: CatalogStore) -> String { learn?.title ?? catalog.title(topic).titleCased }
    /// Waiting for this player to answer.
    var yourTurn: Bool { state == .play || state == .join }
    var state: Status { Status(rawValue: status) ?? .closed }
    var me: ChallengePlayer? { players.first { $0.seat == you } }
    var rival: ChallengePlayer? { players.first { $0.seat != you } }
    var creator: ChallengePlayer? { players.first { $0.seat == 0 } }

    /// Link that opens the app, the App Clip, or the web page for this challenge.
    var shareURL: URL {
        var parts = URLComponents(url: Config.server.appending(path: topic == "mixed" ? "/" : "quiz/\(topic)/"),
                                  resolvingAgainstBaseURL: false)!
        parts.queryItems = [URLQueryItem(name: "challenge", value: id)]
        return parts.url!
    }
}

struct ChallengeTurn: Codable {
    let done: Bool
    let turn: Int
    let size: Int
    let left: Double?
    let question: Question?
}

struct ChallengeAnswer: Codable {
    let turn: Int
    let key: AnswerKey
    let correct: Bool
    let points: Int?
    let time: Double?
    let done: Bool
}

struct ChallengeSeat: Codable {
    let id: String
    let seat: Int
}

struct ChallengeError: Error, Codable, LocalizedError {
    let error: String
    let message: String
    var errorDescription: String? { message }

    static let network = ChallengeError(error: "network", message: "Couldn't reach Quizdash. Check your connection and try again.")
}

enum ChallengeAPI {
    static func create(mode: String, topic: String, size: Int, name: String, avatar: Int, difficulty: String = "climb", seen: [String] = [], to: String? = nil) async throws -> ChallengeSeat {
        var body: [String: Any] = ["mode": mode, "topic": topic, "size": size, "difficulty": difficulty, "name": name, "avatar": avatar, "seen": seen, "v": Wire.version]
        body["to"] = to
        return try await call("POST", "", body)
    }
    /// Seven questions from Learn, for the friend in `to` or for a link.
    static func create(learn id: String, name: String, avatar: Int, seen: [String], to: String?) async throws -> ChallengeSeat {
        var body: [String: Any] = ["mode": "friend", "learn": id, "size": 7, "name": name, "avatar": avatar, "seen": seen, "v": Wire.version]
        body["to"] = to
        return try await call("POST", "", body)
    }
    static func join(_ id: String, name: String, avatar: Int) async throws -> ChallengeSeat {
        try await call("POST", "/\(id)/join", ["name": name, "avatar": avatar])
    }
    static func decline(_ id: String) async throws {
        struct Reply: Decodable {}
        let _: Reply = try await call("POST", "/\(id)/decline", [:])
    }
    /// `id` is nil for the Daily Quiz, which plays the same way at its own address.
    static func next(_ id: String?, name: String = "", avatar: Int = 0) async throws -> ChallengeTurn {
        guard let id else { return try await call("POST", "/next", ["name": name, "avatar": avatar], base: "daily") }
        return try await call("POST", "/\(id)/next")
    }
    static func daily() async throws -> DailySummary { try await call("GET", "", base: "daily") }
    static func answer(_ id: String?, turn: Int, answer: Answer) async throws -> ChallengeAnswer {
        var body: [String: Any] = ["turn": turn]
        switch answer {
        case .choice(let i): body["choice"] = i
        case .value(let v): body["value"] = v
        case .order(let o): body["order"] = o
        }
        guard let id else { return try await call("POST", "/answer", body, base: "daily") }
        return try await call("POST", "/\(id)/answer", body)
    }
    static func summary(_ id: String) async throws -> ChallengeSummary { try await call("GET", "/\(id)") }
    static func list() async throws -> [ChallengeSummary] { try await call("GET", "") }

    static func call<T: Decodable>(_ method: String, _ path: String, _ body: [String: Any]? = nil, base: String = "challenges") async throws -> T {
        for attempt in 0..<2 {
            let token = try await SessionStore.shared.token()
            var request = URLRequest(url: URL(string: Config.server.absoluteString + "/api/\(base)" + path)!)
            request.httpMethod = method
            request.timeoutInterval = 8
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
            if let body {
                request.httpBody = try JSONSerialization.data(withJSONObject: body)
                request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            }
            guard let (data, response) = try? await URLSession.shared.data(for: request) else { throw ChallengeError.network }
            let status = (response as? HTTPURLResponse)?.statusCode ?? 0
            if status == 401 && attempt == 0 {
                // Never drops the account for one refused request.
                await SessionStore.shared.recheck()
                continue
            }
            guard status == 200 else { throw (try? JSONDecoder().decode(ChallengeError.self, from: data)) ?? .network }
            return try JSONDecoder().decode(T.self, from: data)
        }
        throw ChallengeError.network
    }
}

/// The player's recent challenges for the lobby. Refreshed when the lobby appears.
@Observable
final class ChallengeList {
    private(set) var items: [ChallengeSummary] = []
    /// The last try didn't reach the server.
    private(set) var failed = false

    func refresh() async {
        do { items = try await ChallengeAPI.list(); failed = false }
        catch { if !Task.isCancelled { failed = true } }
    }
}

extension Error {
    /// What went wrong, in words for a player: the system's own describe its error codes.
    var plain: String {
        switch self {
        case is URLError: "Check your connection and try again."
        case is DecodingError: "Something went wrong. Try again in a moment."
        default: localizedDescription
        }
    }
}
