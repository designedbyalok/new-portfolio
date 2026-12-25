import Foundation

// Mirrors the public types in ../../src/engine.ts and the routes in ../../src/api.ts.
// Every mode (solo, daily, pass and play, online) is played through the server.

enum Config {
    /// Debug builds talk to the local Bun server (see GW_SERVER_URL in the project).
    static let server: URL = {
        if let value = Bundle.main.object(forInfoDictionaryKey: "GWServerURL") as? String,
           !value.isEmpty, let url = URL(string: value) { return url }
        return publicSite
    }()
    /// Invite links always point at the public site, which opens the app or the web game.
    static let publicSite = URL(string: "https://guesswork.designedbyalok.com")!

    /// The link a friend opens to join a room.
    static func inviteURL(code: String) -> URL {
        var parts = URLComponents(url: publicSite, resolvingAgainstBaseURL: false)!
        parts.path = "/"
        parts.queryItems = [URLQueryItem(name: "room", value: code)]
        return parts.url!
    }
}

enum Rules {
    static let lengths = [4, 5, 6, 7, 8]
    static let lengthNames = [4: "Warm-up", 5: "Classic", 6: "Tricky", 7: "Expert", 8: "Master"]
    static let maxName = 20
    static let dailyEpoch = "2026-12-14"
    static let reactions = ["👏", "🔥", "🤔", "💡", "🎉", "😅"]
    static let threadBonus = 2
}

enum TileStatus: String, Codable, Hashable {
    case correct, present, absent
}

enum GameMode: String, Codable, Hashable {
    case online, local, solo
}

enum RoundStatus: String, Codable, Hashable {
    case playing, won, revealed
}

struct PublicPlayer: Codable, Identifiable, Hashable {
    let id: String
    let name: String
    let index: Int
    let score: Int
    let roundsWon: Int
    let guessesCount: Int
    let connected: Bool
    /// How long their game has been off screen, or nil while they're here.
    let awayMs: Double?
    let stepAways: Int?
}

struct GuessEntry: Codable, Identifiable, Hashable {
    let id: String
    let word: String
    let evaluation: [TileStatus]
    let playerId: String
    let playerName: String
    let playerIndex: Int
    let attemptNumber: Int
    let timestamp: Double

    var letters: [String] { word.map { String($0) } }
}

struct RevealedHint: Codable, Hashable {
    let tier: Int
    let label: String
    let text: String
    let letterIndex: Int?
    let letter: String?
}

struct RoundHistoryItem: Codable, Hashable {
    let roundNumber: Int
    let wordLength: Int
    let targetWord: String
    let category: String
    let pos: String
    let hint: String
    let status: String
    let winnerId: String?
    let winnerName: String?
    let attempts: Int
    let hintsUsed: Int
}

struct PuzzleMeta: Codable, Hashable {
    let category: String
    let pos: String
    let hint: String
}

struct StartClue: Codable, Hashable {
    /// What the word is about. Nil in The Thread, where that's the secret.
    let category: String?
    let pos: String
    /// The first letter, given in The Thread in place of the category.
    let letter: String?
}

struct ClockPause: Codable, Hashable {
    /// "pause", "offline" or "stalled".
    let reason: String
    let playerId: String
    let name: String
}

struct ClockTimeout: Codable, Hashable {
    let playerId: String
    let name: String
    let at: Double
}

struct PublicClock: Codable, Hashable {
    let turnMs: Double
    /// Server time (ms) when the turn runs out; nil while paused or not running.
    let deadline: Double?
    let left: Double?
    let paused: ClockPause?
    let away: [String]
    let lastTimeout: ClockTimeout?
    let serverNow: Double
}

struct ThreadSlot: Codable, Hashable {
    let word: String
    let status: String
    let winnerName: String?
}

struct PublicThread: Codable, Hashable {
    let step: Int
    let total: Int
    /// "words", "theme" or "done".
    let phase: String
    let lengths: [Int]
    let slots: [ThreadSlot?]
    let options: [String]?
    let pickedBy: [String]
    let picks: [String: String]?
    let theme: String?
    let bonus: Int
}

struct InsiderOutcome: Codable, Hashable {
    let caught: Bool
    let solved: Bool
    let tally: [String: Int]
}

struct InsiderPoints: Codable, Hashable {
    let `catch`: Int
    let escape: Int
    let unsolved: Int
}

struct PublicInsider: Codable, Hashable {
    /// "words", "vote" or "done".
    let phase: String
    let limit: Int
    let youAreInsider: Bool
    /// The secret word: only on the Insider's own device, only while words are in play.
    let word: String?
    let votedBy: [String]
    let insiderId: String?
    let votes: [String: String]?
    let outcome: InsiderOutcome?
    let points: InsiderPoints
}

struct DailyRef: Codable, Hashable {
    let date: String
    let number: Int
}

struct RoomState: Codable, Hashable {
    let code: String
    let mode: GameMode
    let maxPlayers: Int
    let wordLength: Int
    let progressiveMode: Bool
    let hardMode: Bool
    let roundNumber: Int
    let status: RoundStatus
    let players: [PublicPlayer]
    let currentTurnIndex: Int
    let guesses: [GuessEntry]
    let hintsRevealed: Int
    let hints: [RevealedHint]
    let winnerId: String?
    /// Nil while the round is being played.
    let targetWord: String?
    let puzzleMeta: PuzzleMeta?
    let history: [RoundHistoryItem]
    let keyboardState: [String: TileStatus]
    let availableLengths: [Int]
    let thread: PublicThread?
    let daily: DailyRef?
    let clock: PublicClock?
    let turnTimer: Bool
    let roundEndReason: String?
    let insider: PublicInsider?
    let insiderMode: Bool
    let startClue: Bool
    let clue: StartClue?

    /// The player whose turn it is. In a room still waiting for players the
    /// index can point past the end, so this is nil then.
    var currentPlayer: PublicPlayer? {
        players.indices.contains(currentTurnIndex) ? players[currentTurnIndex] : nil
    }
    var isWaitingForPlayers: Bool { mode == .online && players.count < maxPlayers }
    var winner: PublicPlayer? { players.first { $0.id == winnerId } }
    func player(_ id: String?) -> PublicPlayer? { players.first { $0.id == id } }
}

// MARK: Requests and responses

struct CreateRoomRequest: Encodable {
    var mode: GameMode = .solo
    var maxPlayers: Int?
    var player1Name: String?
    var playerNames: [String]?
    var wordLength: Int?
    var progressiveMode: Bool?
    var hardMode: Bool?
    var threadMode: Bool?
    var insiderMode: Bool?
    /// "YYYY-MM-DD" in the player's local calendar. Solo only: makes a Daily Thread.
    var dailyDate: String?
    var turnTimer: Bool?
    var startClue: Bool?
}

struct RoomSettings: Encodable {
    var wordLength: Int?
    var progressiveMode: Bool?
    var hardMode: Bool?
    var turnTimer: Bool?
    var startClue: Bool?
}

/// Create and join return the seat; other room routes return just the room.
struct SeatResponse: Codable {
    let room: RoomState
    let playerToken: String
    let playerId: String
}

struct RoomResponse: Codable {
    let room: RoomState
}

struct GuessResponse: Codable {
    let room: RoomState
    let guess: GuessEntry
}

struct MatchResponse: Codable {
    /// "waiting", "matched" or "cancelled".
    let status: String
    let ticket: String?
    let online: Int?
    let code: String?
    let playerToken: String?
    let playerId: String?
    let opponent: String?
}

struct PresenceResponse: Codable {
    let online: Int
}

/// The server's `{error, code}`. `error` is written for players and shown as is.
struct GameError: Error, Codable, LocalizedError, Hashable {
    let error: String
    let code: String
    var errorDescription: String? { error }

    static let network = GameError(error: "Couldn't reach Guesswork. Check your connection and try again.", code: "NETWORK")

    var isRoomGone: Bool { code == "ROOM_NOT_FOUND" }
}

// MARK: Live messages

enum ServerMessage: Decodable {
    case roomState(RoomState, lastGuessId: String?)
    case typing(playerId: String, playerName: String, count: Int)
    case reaction(playerId: String, playerName: String, emoji: String)
    case unknown

    private enum Keys: String, CodingKey { case type, room, lastGuessId, playerId, playerName, count, emoji }

    init(from decoder: Decoder) throws {
        let box = try decoder.container(keyedBy: Keys.self)
        switch try box.decode(String.self, forKey: .type) {
        case "room_state":
            self = .roomState(try box.decode(RoomState.self, forKey: .room),
                              lastGuessId: try box.decodeIfPresent(String.self, forKey: .lastGuessId))
        case "typing":
            self = .typing(playerId: try box.decode(String.self, forKey: .playerId),
                           playerName: try box.decode(String.self, forKey: .playerName),
                           count: try box.decode(Int.self, forKey: .count))
        case "reaction":
            self = .reaction(playerId: try box.decode(String.self, forKey: .playerId),
                             playerName: try box.decode(String.self, forKey: .playerName),
                             emoji: try box.decode(String.self, forKey: .emoji))
        default:
            self = .unknown
        }
    }
}

enum ClientMessage: Encodable {
    case typing(count: Int)
    case reaction(emoji: String)
    case presence(away: Bool)

    private enum Keys: String, CodingKey { case type, count, emoji, away }

    func encode(to encoder: Encoder) throws {
        var box = encoder.container(keyedBy: Keys.self)
        switch self {
        case .typing(let count):
            try box.encode("typing", forKey: .type)
            try box.encode(count, forKey: .count)
        case .reaction(let emoji):
            try box.encode("reaction", forKey: .type)
            try box.encode(emoji, forKey: .emoji)
        case .presence(let away):
            try box.encode("presence", forKey: .type)
            try box.encode(away, forKey: .away)
        }
    }
}
