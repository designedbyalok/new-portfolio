import Foundation

// Rankings and the Daily Quiz: see "6. Rankings" and "7. Daily Quiz" in PROTOCOL.md.

struct Place: Codable, Hashable {
    var country: String?
    var region: String?
    var city: String?

    var flag: String {
        guard let country else { return "" }
        return String(String.UnicodeScalarView(country.unicodeScalars.compactMap { UnicodeScalar(127397 + $0.value) }))
    }
    static func countryName(_ code: String?) -> String { code.flatMap { Locale.current.localizedString(forRegionCode: $0) } ?? "" }
    /// The most exact part a player shows.
    var short: String { city ?? region ?? Self.countryName(country) }
}

struct RankingPlace: Codable, Hashable {
    let country: String?
    let region: String?
    let city: String?
    let confirmed: Bool
    let hidden: Bool
    /// Where the connection appears to be. Only stored once the player confirms it.
    let suggested: Place

    var place: Place { Place(country: country, region: region, city: city) }
}

struct RankingRow: Codable, Hashable {
    let rank: Int
    let name: String
    let avatar: Int
    let points: Int
    let country: String?
    let region: String?
    let city: String?
    let you: Bool
    var pid: String?

    var place: Place { Place(country: country, region: region, city: city) }
}

struct RankingBoard: Codable {
    struct You: Codable { let rank: Int; let points: Int }
    let ends: Double?
    let place: RankingPlace
    let rows: [RankingRow]
    let you: You?
}

struct TopicLeaders: Codable {
    struct Leader: Codable, Hashable {
        let topic: String
        let name: String
        let avatar: Int
        let points: Int
        let you: Bool
        /// Your own points on it.
        let mine: Int
    }
    let ends: Double?
    let place: RankingPlace
    let topics: [Leader]
}

struct PlaceList: Codable {
    struct State: Codable, Hashable { let name: String; let cities: [String] }
    let states: [State]
    let countries: [String]
}

enum RankingAPI {
    static func board(scope: String, period: String, topic: String) async throws -> RankingBoard {
        try await ChallengeAPI.call("GET", "?scope=\(scope)&period=\(period)&topic=\(topic)", base: "rankings")
    }
    /// Saves where the player is ranked, or whether they are shown at all.
    static func save(place: Place?, hidden: Bool, name: String, avatar: Int) async throws -> RankingPlace {
        var body: [String: Any] = ["hidden": hidden, "name": name, "avatar": avatar]
        if let place {
            body["place"] = ["country": place.country as Any? ?? NSNull(), "region": place.region as Any? ?? NSNull(), "city": place.city as Any? ?? NSNull()]
        }
        return try await ChallengeAPI.call("PUT", "/me", body, base: "rankings")
    }
    /// Shows a new name on the rankings and to friends now, not after the next game.
    static func introduce(name: String, avatar: Int) async throws {
        let _: RankingPlace = try await ChallengeAPI.call("PUT", "/me", ["name": name, "avatar": avatar], base: "rankings")
    }
    /// The best player on every topic that has points.
    static func leaders(scope: String, period: String) async throws -> TopicLeaders {
        try await ChallengeAPI.call("GET", "/topics?scope=\(scope)&period=\(period)", base: "rankings")
    }
    static func places() async throws -> PlaceList { try await ChallengeAPI.call("GET", "", base: "places") }
}

struct DailySummary: Codable {
    let day: String
    let size: Int
    let ends: Double
    /// new, play or done.
    let status: String
    let score: Int?
    let correct: Int?
    let rank: Int?
    let players: Int?
    let rounds: [Round]?
}

/// The Daily Quiz turns over at midnight in India for everyone.
enum DailyQuiz {
    static func today(_ now: Date = .now) -> String {
        now.addingTimeInterval(5.5 * 3600).formatted(.iso8601.year().month().day())
    }
    /// "2026-12-29 140" once today's quiz is done on this device.
    static let key = "dailyQuizResult"
    static func score(_ saved: String) -> Int? {
        let parts = saved.split(separator: " ")
        return parts.count == 2 && parts[0] == today() ? Int(parts[1]) : nil
    }
    static func remaining(until ends: Double) -> String {
        let hours = max(0, ends / 1000 - Date.now.timeIntervalSince1970) / 3600
        if hours < 1 { return "less than an hour" }
        if hours < 24 { return Int(hours) == 1 ? "1 hour" : "\(Int(hours)) hours" }
        return Int(hours / 24) == 1 ? "1 day" : "\(Int(hours / 24)) days"
    }
    static func ordinal(_ n: Int) -> String {
        let f = NumberFormatter()
        f.numberStyle = .ordinal
        f.locale = Locale(identifier: "en")
        return f.string(from: n as NSNumber) ?? "\(n)"
    }
}
