import Foundation

// Mirrors PROTOCOL.md and src/protocol.ts in the server. Bump with the server.
enum Wire {
    static let version = 1
}

enum Config {
    /// Debug builds talk to the local Bun server (see QD_SERVER_URL in the project).
    static let server: URL = {
        if let value = Bundle.main.object(forInfoDictionaryKey: "QDServerURL") as? String,
           !value.isEmpty, let url = URL(string: value) { return url }
        return publicSite
    }()
    /// Invite links always point at the public site, which opens the app or the web game.
    static let publicSite = URL(string: "https://quizdash.designedbyalok.com")!

    static func asset(_ path: String) -> URL { server.appending(path: path) }
}

// MARK: Catalog

struct Quiz: Codable, Identifiable, Hashable {
    let id: String
    let title: String
    let category: String
    let color: String
    let cover: String
    let landscape: Bool
    let spoilers: Bool
    let intro: String
    let examples: [[String]]
    let count: Int
    let visual: Bool
}

struct Catalog: Codable {
    let schema: Int
    let version: String
    let protocolVersion: Int
    let minProtocol: Int
    let categories: [String]
    let quizzes: [Quiz]

    enum CodingKeys: String, CodingKey {
        case schema, version, minProtocol, categories, quizzes
        case protocolVersion = "protocol"
    }
}

// MARK: Match state

enum Phase: String, Codable {
    case waiting, ready, play, reveal, end
}

enum MatchMode: String, Codable {
    case random, `private`, bot
}

struct Player: Codable, Hashable {
    let name: String
    let avatar: Int
    let score: Int
    let bot: Bool?
    let again: Bool?
    let away: Bool
}

struct Question: Codable, Hashable {
    let topic: String
    let prompt: String
    let options: [String]
    let image: String?
    let alt: String?
}

struct Pick: Codable, Hashable {
    let choice: Int
    let time: Double
}

struct Round: Codable, Hashable {
    let topic: String
    let prompt: String
    let options: [String]
    let image: String?
    let alt: String?
    let key: Int
    let picks: [Pick?]
    let winner: Int
}

struct MatchState: Codable {
    let v: Int?
    let id: String
    let phase: Phase
    let mode: MatchMode
    let size: Int
    let topic: String
    let turn: Int
    let players: [Player]
    let me: Int
    let code: String
    let token: String
    let left: Double
    let locked: [Bool]
    let preload: [String]?
    let choice: Int?
    let question: Question?
    let results: [Round]
    let closed: Bool?

    var opponent: Int { 1 - me }

    /// Avatar to draw for a player. Identical picks get a contrasting color for the
    /// opponent, as on the web.
    func avatar(_ index: Int) -> Int {
        let a = players[index].avatar
        return index != me && players.count == 2 && a == players[1 - index].avatar ? a ^ 1 : a
    }
}

enum ServerMessage: Decodable {
    case state(MatchState)
    case exit(kind: String, reason: String)

    private enum Keys: String, CodingKey { case type, kind, reason }

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Keys.self)
        if try c.decode(String.self, forKey: .type) == "exit" {
            self = .exit(kind: try c.decodeIfPresent(String.self, forKey: .kind) ?? "unknown",
                         reason: try c.decodeIfPresent(String.self, forKey: .reason) ?? "The match ended.")
        } else {
            self = .state(try MatchState(from: decoder))
        }
    }
}

/// Every client message. Nil fields are left out of the JSON.
struct ClientMessage: Encodable {
    var v = Wire.version
    var action: String
    var id: String?
    var mode: MatchMode?
    var topic: String?
    var size: Int?
    var name: String?
    var avatar: Int?
    var code: String?
    var token: String?
    var turn: Int?
    var choice: Int?
}
