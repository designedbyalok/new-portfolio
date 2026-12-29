import Foundation
import Observation

struct TopicStats: Codable, Hashable {
    var xp = 0
    var total = 0
    var correct = 0
}

struct MatchRecord: Codable, Identifiable, Hashable {
    let id: String
    let topic: String
    let mode: MatchMode
    let me: Int
    let players: [Player]
    let results: [Round]
    let date: Date
    var xp = 0
    var correct = 0
    var streak = 0
    var upgrades: [String] = []
    var awards: [String]? = []
    /// Days in a row, counting this match.
    var days: Int?
    /// What this match added to Dash's wardrobe, as "head.3".
    var items: [String]?
    /// Set for parties, where `players` holds you and the best of the others, or the two teams.
    var party: PartyResult?
}

struct Level: Hashable {
    let number: Int
    let progress: Int
    init(xp: Int) { number = xp / 100 + 1; progress = xp % 100 }
}

/// Name, avatar, topic XP and the last 50 matches. Saved on the device; with an
/// account, XP and saved topics also sync through AccountStore.
/// Same rules as public/progress.js: 10 XP per correct answer, 5 more for being faster,
/// times the daily run (see Daily).
@Observable
final class ProfileStore {
    var name: String { didSet { save() } }
    var avatar: Int { didSet { save() } }
    var saved: Set<String> { didSet { save() } }
    private(set) var earned: [String:Double]
    private(set) var stats: [String: TopicStats]
    private(set) var history: [MatchRecord]
    private(set) var daily: Daily?
    @ObservationIgnored private var awarded: Set<String>
    /// Questions played per topic as hashes, newest first, so the server can deal new ones.
    @ObservationIgnored private var asked: [String: [String]]
    /// Called after every save, so the account can sync.
    @ObservationIgnored var onChange: (() -> Void)?

    private struct Stored: Codable {
        var name = ""
        var avatar = 0
        var saved: Set<String> = []
        var stats: [String: TopicStats] = [:]
        var history: [MatchRecord] = []
        var awarded: Set<String>? = []
        var earned: [String:Double]?
        var asked: [String: [String]]?
        var daily: Daily?
    }
    @ObservationIgnored private var file = URL.applicationSupportDirectory.appending(path: "profile.json")
    @ObservationIgnored private var switching = false

    func select(_ id: String?) {
        let target = URL.applicationSupportDirectory.appending(path: id.map { "profile-\($0).json" } ?? "profile.json")
        guard target != file else { return }
        switching = true
        defer { switching = false }
        file = target
        let stored = (try? Data(contentsOf: target)).flatMap { try? JSONDecoder().decode(Stored.self,from:$0) }
        if id != nil && stored == nil { return }
        let record = stored ?? Stored()
        name = record.name
        avatar = record.avatar
        stats = record.stats
        saved = record.saved
        history = record.history
        earned = record.earned ?? [:]
        awarded = record.awarded ?? []
        daily = record.daily
        asked = record.asked ?? Self.asked(in: record.history)
    }

    init() {
        let stored = (try? Data(contentsOf: file)).flatMap { try? JSONDecoder().decode(Stored.self, from: $0) } ?? Stored()
        earned = stored.earned ?? [:]
        name = stored.name
        avatar = stored.avatar
        saved = stored.saved
        stats = stored.stats
        history = stored.history
        awarded = stored.awarded ?? []
        daily = stored.daily
        asked = stored.asked ?? Self.asked(in: stored.history)
    }

    var displayName: String {
        let trimmed = name.trimmingCharacters(in: .whitespaces)
        return trimmed.isEmpty ? "Player" : String(trimmed.prefix(18))
    }

    func goal(_ item: Look.Item?) -> Look.Goal { Look.goal(item, stats: stats, earned: earned, daily: daily) }

    /// Every item earned by playing, as "head.3".
    private var unlocked: Set<String> {
        Set(Look.Part.allCases.flatMap { part in
            Look.items(part).enumerated().compactMap { i, item in item?.need != nil && goal(item).done ? "\(part.rawValue).\(i)" : nil }
        })
    }

    /// Remembers the longest runs reached, so what they earned stays after the run ends.
    private func keepRun() {
        for days in Look.runs where (daily?.count ?? 0) >= days && earned["days.\(days)"] == nil {
            earned["days.\(days)"] = Date.now.timeIntervalSince1970 * 1000
        }
    }

    func level(_ topic: String) -> Level { Level(xp: stats[topic]?.xp ?? 0) }

    /// One level across every topic, for the mascot's ring.
    var overall: Level { Level(xp: stats.values.reduce(0) { $0 + $1.xp }) }
    var wins: Int { history.count { $0.players[$0.me].score > $0.players[1 - $0.me].score } }

    /// Topics you have earned XP in, best first.
    func played(_ catalog: CatalogStore) -> [(quiz: Quiz, stats: TopicStats)] {
        catalog.quizzes.compactMap { q in stats[q.id].flatMap { $0.xp > 0 ? (q, $0) : nil } }
            .sorted { $0.stats.xp > $1.stats.xp }
    }

    /// Hashes of the latest questions played on a topic, or across all of them for a mixed match.
    func seen(_ topic: String, limit: Int = 80) -> [String] {
        guard topic == "mixed" else { return Array((asked[topic] ?? []).prefix(limit)) }
        let longest = asked.values.map(\.count).max() ?? 0
        var out: [String] = []
        for i in 0..<longest where out.count < limit {
            for list in asked.values where i < list.count { out.append(list[i]) }
        }
        return Array(out.prefix(limit))
    }

    private static func add(_ rounds: [Round], to asked: inout [String: [String]]) {
        for q in rounds {
            let hash = q.hash
            asked[q.topic] = Array(([hash] + (asked[q.topic] ?? []).filter { $0 != hash }).prefix(200))
        }
    }

    /// Matches saved before `asked` was stored.
    private static func asked(in history: [MatchRecord]) -> [String: [String]] {
        var asked: [String: [String]] = [:]
        for match in history.reversed() { add(match.results, to: &asked) }
        return asked
    }

    @discardableResult
    func record(_ game: MatchState) -> MatchRecord? {
        guard game.phase == .end else { return nil }
        if let existing = history.first(where: { $0.id == game.id }) { return existing }
        let two = game.headToHead, had = unlocked
        var match = MatchRecord(id: game.id, topic: game.topic, mode: game.mode, me: two.me,
                                players: two.players, results: two.results, date: .now)
        match.party = two.party
        let played = Daily.played(daily)
        daily = played
        keepRun()
        match.days = played.count
        var run = 0
        for q in game.results {
            var s = stats[q.topic] ?? TopicStats()
            let mine = q.picks.indices.contains(game.me) ? q.picks[game.me] : nil
            let correct = q.isCorrect(mine)
            run = correct ? run + 1 : 0
            match.streak = max(match.streak, run)
            let points = correct ? (q.winner == game.me ? 15 : 10) * Daily.tenths(played.count) / 10 : 0
            let before = Level(xp: s.xp).number
            s.total += 1
            s.correct += correct ? 1 : 0
            for tier in AwardTier.all where s.xp < tier.xp && s.xp + points >= tier.xp {
                earned[tier.key(q.topic)] = match.date.timeIntervalSince1970 * 1000
                match.awards?.append(tier.key(q.topic))
            }
            s.xp += points
            match.xp += points
            match.correct += correct ? 1 : 0
            if Level(xp: s.xp).number != before { match.upgrades.append(q.topic) }
            stats[q.topic] = s
        }
        match.items = unlocked.subtracting(had).sorted()
        Self.add(game.results, to: &asked)
        history = Array(([match] + history).prefix(50))
        save()
        return match
    }

    /// XP for a finished challenge, once per challenge: 10 per correct answer, times the daily run.
    /// Returns what it added to Dash's wardrobe.
    @discardableResult
    func award(challenge id: String, results: [(topic: String, correct: Bool)], asked rounds: [Round] = []) -> [String] {
        guard !awarded.contains(id) else { return [] }
        let had = unlocked
        awarded.insert(id)
        Self.add(rounds, to: &asked)
        let played = Daily.played(daily), xp = Daily.tenths(played.count)
        daily = played
        keepRun()
        for (topic, correct) in results {
            var s = stats[topic] ?? TopicStats()
            s.total += 1
            s.correct += correct ? 1 : 0
            for tier in AwardTier.all where correct && s.xp < tier.xp && s.xp + xp >= tier.xp {
                earned[tier.key(topic)] = Date.now.timeIntervalSince1970 * 1000
            }
            s.xp += correct ? xp : 0
            stats[topic] = s
        }
        save()
        return unlocked.subtracting(had).sorted()
    }

    /// Combines progress from an account: the higher XP per topic, and all saved topics.
    func merge(stats remote: [String: TopicStats], saved remoteSaved: Set<String>, earned dates: [String:Double] = [:], daily remoteDaily: Daily? = nil) {
        daily = Daily.merge(daily, remoteDaily)
        earned.merge(dates, uniquingKeysWith: min)
        for (topic, theirs) in remote {
            let mine = stats[topic] ?? TopicStats()
            if theirs.xp > mine.xp { stats[topic] = theirs }
        }
        saved.formUnion(remoteSaved)
        save()
    }

    private func save() {
        guard !switching else { return }
        let stored = Stored(name: name, avatar: avatar, saved: saved, stats: stats, history: history, awarded: awarded, earned: earned, asked: asked, daily: daily)
        guard let data = try? JSONEncoder().encode(stored) else { return }
        try? FileManager.default.createDirectory(at: file.deletingLastPathComponent(), withIntermediateDirectories: true)
        try? data.write(to: file, options: .atomic)
        onChange?()
    }
}
