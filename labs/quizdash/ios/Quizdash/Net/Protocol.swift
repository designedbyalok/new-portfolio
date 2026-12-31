import Foundation

// Mirrors PROTOCOL.md and src/protocol.ts in the server. Bump with the server.
enum Wire {
    /// 3: points for speed with a double last question, and reactions. 4: friends.
    /// 5: parties and 2 against 2. 6: one clock for everyone in a match.
    static let version = 6
}

enum Config {
    /// Debug builds talk to the local Bun server (see QD_SERVER_URL in the project).
    static let server: URL = {
        if let value = Bundle.main.object(forInfoDictionaryKey: "QDServerURL") as? String,
           !value.isEmpty, let url = URL(string: value) { return url }
        return publicSite
    }()
    /// Topic and privacy pages. Invites use `server`, since a room or friend only exists where it was made.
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
    case random, `private`, bot, party, solo
}

/// Solo only: how hard the open question is, how hard the next will be, and whether the clock is on.
struct SoloInfo: Codable, Hashable {
    let level: String
    let next: String
    let timed: Bool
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
    /// Parties only. Stays the same while others come and go.
    var seat: Int?
    /// 0 or 1 when the party plays in teams.
    var team: Int?
    /// Gone for good during a game.
    var left: Bool?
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
    /// How long the question stays open, in milliseconds. Ten seconds from a server that doesn't say.
    var clock: Double?
    /// The picture has a film, shown after the answer. Only in Learn.
    var film: Bool?
    var seconds: Double { (clock ?? 10000) / 1000 }

    enum CodingKeys: String, CodingKey { case topic, prompt, options, image, alt, kind, min, max, step, unit, labels, clock, film }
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
        clock = try c.decodeIfPresent(Double.self, forKey: .clock)
        film = try c.decodeIfPresent(Bool.self, forKey: .film)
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
    var picks: [Pick?]
    var winner: Int
    /// What each player scored. Missing in matches with an older app, which count questions won.
    var points: [Int]?
    var kind: QuestionKind = .choice
    var unit: String?
    var tolerance: Double?
    var labels: [String]?
    /// easy, medium or hard.
    var difficulty: String?

    enum CodingKeys: String, CodingKey { case topic, prompt, options, image, alt, key, picks, winner, points, kind, unit, tolerance, labels, difficulty }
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
        difficulty = try c.decodeIfPresent(String.self, forKey: .difficulty)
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
    /// When everyone's screen shows this phase, and when it ends, on the server's clock.
    var at: Double?
    var until: Double?
    let locked: [Bool]
    let preload: [String]?
    let choice: Int?
    let answered: Bool?
    let question: Question?
    let results: [Round]
    var closed: Bool?
    /// Parties only: who can start, by index, and whether they play 2 against 2.
    var host: Int?
    var teams: Bool?
    /// The most a player can score, or the number of questions in matches with an older app.
    let max: Int?
    var solo: SoloInfo?

    var isParty: Bool { mode == .party }
    var isSolo: Bool { mode == .solo }
    /// The other player, or in a party the best of the others. Alone, it is you.
    var opponent: Int { isSolo ? me : isParty ? standings.first { $0.index != me }?.index ?? me : 1 - me }
    var best: Int { Swift.max(1, max ?? size) }
    /// Points for speed, rather than one per question won.
    var scored: Bool { best > size }

    /// Avatar to draw for a player. Identical picks get a contrasting color for the
    /// opponent, as on the web.
    func avatar(_ index: Int) -> Int {
        let a = players[index].avatar
        return index != me && players.count == 2 && a % Look.mascots == players[1 - index].avatar % Look.mascots ? a ^ 1 : a
    }
}

// MARK: Parties

/// How a party went for this player, kept with the match in history.
struct PartyResult: Codable, Hashable {
    let place: Int
    let of: Int
    let teams: Bool
}

extension MatchState {
    struct Standing: Identifiable {
        let index: Int
        let player: Player
        let place: Int
        var id: Int { index }
    }
    struct Side: Identifiable {
        let team: Int
        let members: [Standing]
        var score: Int { members.reduce(0) { $0 + $1.player.score } }
        var id: Int { team }
    }

    /// First to last. Players who are level share a place, and those who left come after everyone.
    var standings: [Standing] {
        players.enumerated().map { i, p in
            Standing(index: i, player: p, place: 1 + players.count { $0.left != true && $0.score > p.score })
        }
        .sorted { ($0.player.left == true ? 1 : 0, -$0.player.score, $0.index) < ($1.player.left == true ? 1 : 0, -$1.player.score, $1.index) }
    }
    /// The two teams, yours first, members in seat order.
    var sides: [Side] {
        let mine = players[me].team ?? 0
        return [mine, 1 - mine].map { team in
            Side(team: team, members: standings.filter { $0.player.team == team }.sorted { $0.index < $1.index })
        }
    }

    /// The match as two sides, which is how history is kept: you and the best of the others, or
    /// your team and theirs. The same as headToHead in public/progress.js.
    var headToHead: (me: Int, players: [Player], results: [Round], party: PartyResult?) {
        guard isParty else { return (me, players, results, nil) }
        func slim(_ p: Player, name: String? = nil, score: Int? = nil) -> Player {
            Player(name: name ?? p.name, avatar: p.avatar, score: score ?? p.score, bot: nil, again: nil, away: false)
        }
        let rival = opponent, two = [me, rival]
        let rounds = results.map { round in
            var r = round
            r.picks = two.map { round.pick($0) }
            r.points = round.points.map { points in two.map { points.indices.contains($0) ? points[$0] : 0 } }
            r.winner = round.winner == me ? 0 : round.winner == rival ? 1 : -1
            return r
        }
        if teams == true {
            let s = sides, names = s[1].members.map(\.player.name).formatted(.list(type: .and))
            return (0, [slim(players[me], score: s[0].score), slim(players[rival], name: names, score: s[1].score)], rounds,
                    PartyResult(place: s[0].score < s[1].score ? 2 : 1, of: 2, teams: true))
        }
        return (0, two.map { slim(players[$0]) }, rounds,
                PartyResult(place: standings.first { $0.index == me }?.place ?? 1, of: players.count, teams: false))
    }
}

enum ServerMessage: Decodable {
    case state(MatchState)
    case exit(kind: String, reason: String)
    case react(id: String, from: Int, reaction: String)
    /// The other player asked to be friends, or accepted.
    case friend(id: String)
    /// The server's time, in answer to `sync`.
    case sync(asked: Double, now: Double)

    private enum Keys: String, CodingKey { case type, kind, reason, id, from, reaction, t, now }

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Keys.self)
        switch try c.decode(String.self, forKey: .type) {
        case "exit":
            self = .exit(kind: try c.decodeIfPresent(String.self, forKey: .kind) ?? "unknown",
                         reason: try c.decodeIfPresent(String.self, forKey: .reason) ?? "The match ended.")
        case "react":
            self = .react(id: try c.decode(String.self, forKey: .id), from: try c.decode(Int.self, forKey: .from),
                          reaction: try c.decode(String.self, forKey: .reaction))
        case "sync": self = .sync(asked: try c.decode(Double.self, forKey: .t), now: try c.decode(Double.self, forKey: .now))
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
    var teams: Bool?
    var team: Int?
    var seat: Int?
    /// Hashes of questions already played, so the server deals new ones.
    var seen: [String]?
    /// Solo: where to start (easy, medium or hard), and false to switch the clock off.
    var level: String?
    var timed: Bool?
    /// `sync`: this phone's time, and how long a round trip takes.
    var t: Double?
    var rtt: Double?
    /// `pick`: when it was given, in milliseconds from the start of the question.
    var ms: Double?
}
