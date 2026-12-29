import Foundation

// Mirrors PROTOCOL.md and src/protocol.ts in the server. Bump with the server.
enum Wire {
    /// 3: points for speed with a double last question, and reactions. 4: friends.
    static let version = 4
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
    /// Names this player to the friends API. None for bots.
    var pid: String?
}

/// Question formats. Unknown kinds from a newer server are treated as plain choice.
enum QuestionKind: String, Codable, Hashable {
    case choice, truefalse, estimate, order
    init(from decoder: Decoder) throws {
        self = QuestionKind(rawValue: (try? decoder.singleValueContainer().decode(String.self)) ?? "") ?? .choice
    }
}

struct Question: Codable, Hashable {
    let topic: String
    let prompt: String
    let options: [String]
    let image: String?
    let alt: String?
    var kind: QuestionKind = .choice
    var min: Double?
    var max: Double?
    var step: Double?
    var unit: String?
    var labels: [String]?

    enum CodingKeys: String, CodingKey { case topic, prompt, options, image, alt, kind, min, max, step, unit, labels }
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        topic = try c.decode(String.self, forKey: .topic)
        prompt = try c.decode(String.self, forKey: .prompt)
        options = try c.decodeIfPresent([String].self, forKey: .options) ?? []
        image = try c.decodeIfPresent(String.self, forKey: .image)
        alt = try c.decodeIfPresent(String.self, forKey: .alt)
        kind = try c.decodeIfPresent(QuestionKind.self, forKey: .kind) ?? .choice
        min = try c.decodeIfPresent(Double.self, forKey: .min)
        max = try c.decodeIfPresent(Double.self, forKey: .max)
        step = try c.decodeIfPresent(Double.self, forKey: .step)
        unit = try c.decodeIfPresent(String.self, forKey: .unit)
        labels = try c.decodeIfPresent([String].self, forKey: .labels)
    }
}

/// A player's answer: a choice index, a slider value, or an order of option indexes.
struct Pick: Codable, Hashable {
    var choice: Int?
    var value: Double?
    var order: [Int]?
    let time: Double
}

/// What the player is submitting.
enum Answer: Equatable {
    case choice(Int), value(Double), order([Int])

    var choice: Int? { if case .choice(let i) = self { i } else { nil } }
}

/// The right answer: an option index, a number, or the correct order.
enum AnswerKey: Codable, Hashable {
    case index(Int), number(Double), order([Int])

    init(from decoder: Decoder) throws {
        let c = try decoder.singleValueContainer()
        if let list = try? c.decode([Int].self) { self = .order(list) }
        else if let i = try? c.decode(Int.self) { self = .index(i) }
        else { self = .number(try c.decode(Double.self)) }
    }
    func encode(to encoder: Encoder) throws {
        var c = encoder.singleValueContainer()
        switch self {
        case .index(let i): try c.encode(i)
        case .number(let n): try c.encode(n)
        case .order(let o): try c.encode(o)
        }
    }

    var index: Int? { if case .index(let i) = self { i } else { nil } }
    var number: Double? {
        switch self {
        case .number(let n): n
        case .index(let i): Double(i)
        default: nil
        }
    }
    var order: [Int]? { if case .order(let o) = self { o } else { nil } }
}

struct Round: Codable, Hashable {
    /// Same FNV-1a base-36 hash as `questionHash` on the server, over UTF-16 units.
    var hash: String {
        var h: UInt32 = 0x811c9dc5
        for unit in (image ?? prompt).utf16 { h = (h ^ UInt32(unit)) &* 0x01000193 }
        return String(h, radix: 36)
    }

    let topic: String
    let prompt: String
    let options: [String]
    let image: String?
    let alt: String?
    let key: AnswerKey
    let picks: [Pick?]
    let winner: Int
    /// What each player scored. Missing in matches with an older app, which count questions won.
    var points: [Int]?
    var kind: QuestionKind = .choice
    var unit: String?
    var tolerance: Double?
    var labels: [String]?

    enum CodingKeys: String, CodingKey { case topic, prompt, options, image, alt, key, picks, winner, points, kind, unit, tolerance, labels }
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        topic = try c.decode(String.self, forKey: .topic)
        prompt = try c.decode(String.self, forKey: .prompt)
        options = try c.decodeIfPresent([String].self, forKey: .options) ?? []
        image = try c.decodeIfPresent(String.self, forKey: .image)
        alt = try c.decodeIfPresent(String.self, forKey: .alt)
        key = try c.decode(AnswerKey.self, forKey: .key)
        picks = try c.decode([Pick?].self, forKey: .picks)
        winner = try c.decode(Int.self, forKey: .winner)
        points = try c.decodeIfPresent([Int].self, forKey: .points)
        kind = try c.decodeIfPresent(QuestionKind.self, forKey: .kind) ?? .choice
        unit = try c.decodeIfPresent(String.self, forKey: .unit)
        tolerance = try c.decodeIfPresent(Double.self, forKey: .tolerance)
        labels = try c.decodeIfPresent([String].self, forKey: .labels)
    }

    /// Same rules as the server's isCorrect.
    func isCorrect(_ pick: Pick?) -> Bool {
        guard let pick else { return false }
        switch kind {
        case .choice, .truefalse: return pick.choice != nil && pick.choice == key.index
        case .estimate:
            guard let v = pick.value, let k = key.number else { return false }
            return abs(v - k) <= (tolerance ?? 0)
        case .order: return pick.order != nil && pick.order == key.order
        }
    }

    func pick(_ seat: Int) -> Pick? { picks.indices.contains(seat) ? picks[seat] : nil }

    /// The right answer as words, for summaries.
    var answerText: String {
        switch kind {
        case .choice, .truefalse: return key.index.flatMap { options.indices.contains($0) ? options[$0] : nil } ?? ""
        case .estimate: return key.number.map { formatNumber($0, unit: unit) } ?? ""
        case .order: return (key.order ?? []).compactMap { options.indices.contains($0) ? options[$0] : nil }.joined(separator: " · ")
        }
    }
}

/// Whole numbers without decimals, others with one, plus a unit.
func formatNumber(_ value: Double, unit: String?) -> String {
    let text = value.rounded() == value ? String(Int(value)) : value.formatted(.number.precision(.fractionLength(1)))
    guard let unit, !unit.isEmpty else { return text }
    return unit.count <= 2 && unit.hasPrefix("°") ? text + unit : text + " " + unit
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
    let answered: Bool?
    let question: Question?
    let results: [Round]
    let closed: Bool?
    /// The most a player can score, or the number of questions in matches with an older app.
    let max: Int?

    var opponent: Int { 1 - me }
    var best: Int { Swift.max(1, max ?? size) }
    /// Points for speed, rather than one per question won.
    var scored: Bool { best > size }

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
    case react(id: String, from: Int, reaction: String)
    /// The other player asked to be friends, or accepted.
    case friend(id: String)

    private enum Keys: String, CodingKey { case type, kind, reason, id, from, reaction }

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Keys.self)
        switch try c.decode(String.self, forKey: .type) {
        case "exit":
            self = .exit(kind: try c.decodeIfPresent(String.self, forKey: .kind) ?? "unknown",
                         reason: try c.decodeIfPresent(String.self, forKey: .reason) ?? "The match ended.")
        case "react":
            self = .react(id: try c.decode(String.self, forKey: .id), from: try c.decode(Int.self, forKey: .from),
                          reaction: try c.decode(String.self, forKey: .reaction))
        case "friend": self = .friend(id: try c.decode(String.self, forKey: .id))
        default:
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
    /// easy, medium, hard, or climb. Omitted on older clients, which climb.
    var difficulty: String?
    var name: String?
    var avatar: Int?
    var code: String?
    var token: String?
    var turn: Int?
    var choice: Int?
    var value: Double?
    var order: [Int]?
    var reaction: String?
    /// Hashes of questions already played, so the server deals new ones.
    var seen: [String]?
}
