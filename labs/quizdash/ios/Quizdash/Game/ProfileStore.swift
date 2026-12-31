import Foundation
import Observation

struct TopicStats: Codable, Hashable {
    var xp = 0
    var total = 0
    var correct = 0
}

/// What a finished challenge or Daily Quiz added besides points.
struct Extras: Hashable {
    var items: [String] = []
    var goals: [String] = []
    var awards: [String] = []
    var shield: String?
    var xp = 0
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
    /// The daily goals this match finished, by name.
    var goals: [String]?
    /// What it did to the streak's shields: "saved" the run or "earned" one.
    var shield: String?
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
    /// Today's counts toward the daily goals, gifts waiting to be opened, and the topic played last.
    private(set) var goals: GoalDay?
    private(set) var ready = 0
    private(set) var lastTopic: String?
    #if !APPCLIP
    /// What they have done in Learn. Only LearnStore changes it.
    private(set) var learn: LearnProgress?
    #endif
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
        var goals: GoalDay?
        var ready: Int?
        var lastTopic: String?
        #if !APPCLIP
        var learn: LearnProgress?
        #endif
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
        goals = record.goals; ready = record.ready ?? 0; lastTopic = record.lastTopic
        asked = record.asked ?? Self.asked(in: record.history)
        #if !APPCLIP
        learn = record.learn
        #endif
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
        goals = stored.goals; ready = stored.ready ?? 0; lastTopic = stored.lastTopic
        asked = stored.asked ?? Self.asked(in: stored.history)
        #if !APPCLIP
        learn = stored.learn
        #endif
    }

    /// Nobody has said what to call them yet.
    var unnamed: Bool { displayName == "Player" }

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
    var wins: Int { history.count { $0.players.count > 1 && $0.players[$0.me].score > $0.players[1 - $0.me].score } }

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
        let fresh = (stats[game.topic]?.total ?? 0) == 0 && game.topic != "mixed"
        let played = Daily.played(daily)
        switch Daily.shieldNews(before: daily, after: played) {
        case .saved: match.shield = "saved"
        case .earned: match.shield = "earned"
        case nil: break
        }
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
        // Awards for how you play: see Feat.
        let score = two.players[two.me].score, won = two.players.count > 1 && score > two.players[1 - two.me].score
        let marks = game.results.map { $0.isCorrect($0.pick(game.me)) }
        let reached: [String: Bool] = ["win": won && !game.isSolo, "perfect": marks.count >= 5 && marks.allSatisfy(\.self),
                                       "friend": won && game.mode == .private && game.players[game.opponent].bot != true,
                                       "party": two.party?.place == 1 && score > 0]
        for feat in Feat.all where earned[feat.key] == nil && (reached[feat.id] == true || feat.need != nil && feat.progress(self).done) {
            earned[feat.key] = match.date.timeIntervalSince1970 * 1000
            match.awards?.append(feat.key)
        }
        match.goals = track(marks: marks, topic: game.topic, fresh: fresh, won: won)
        match.items = unlocked.subtracting(had).sorted()
        Self.add(game.results, to: &asked)
        history = Array(([match] + history).prefix(50))
        save()
        return match
    }

    // MARK: Daily goals

    /// Today's three goals, each with how far along it is.
    var goalsToday: [Goal] { Goal.today(goals) }

    /// Counts a finished game. Returns the names of the goals it completed; finishing the third leaves a gift to open.
    private func track(marks: [Bool], topic: String, fresh: Bool, won: Bool) -> [String] {
        let day = Daily.key(), was = Goal.today(goals)
        var now = goals?.day == day ? goals! : GoalDay(day: day)
        var row = 0
        for right in marks { row = right ? row + 1 : 0; now.row = max(now.row, row) }
        now.games += 1
        now.right += marks.count(where: \.self)
        now.wins += won ? 1 : 0
        now.fresh += fresh ? 1 : 0
        if let category = Look.categories[topic], !now.categories.contains(category) { now.categories.append(category) }
        goals = now
        if topic != "mixed" { lastTopic = topic }
        let all = Goal.today(now)
        if all.allSatisfy(\.done) && !was.allSatisfy(\.done) { ready += 1 }
        return zip(all, was).filter { $0.done && !$1.done }.map(\.0.name)
    }

    /// Opens a waiting gift: XP in the topic played last. Returns the topic and the XP, or nil when none is waiting.
    func openGift() -> (topic: String, xp: Int)? {
        guard ready > 0 else { return nil }
        ready -= 1
        let nth = earned.keys.count { $0.hasPrefix("gift.") } + 1
        if nth <= 40 { earned["gift.\(nth)"] = Date.now.timeIntervalSince1970 * 1000 }
        let topic = lastTopic ?? "general-knowledge"
        var s = stats[topic] ?? TopicStats()
        for tier in AwardTier.all where s.xp < tier.xp && s.xp + Goal.giftXP >= tier.xp { earned[tier.key(topic)] = Date.now.timeIntervalSince1970 * 1000 }
        s.xp += Goal.giftXP
        stats[topic] = s
        save()
        return (topic, Goal.giftXP)
    }

    /// XP for a finished challenge, once per challenge: 10 per correct answer, times the daily run.
    /// Returns what it added to Dash's wardrobe.
    /// `topic` is nil for the Daily Quiz, which is a mix. `won` is known once both have played.
    @discardableResult
    func award(challenge id: String, topic: String?, won: Bool = false, results: [(topic: String, correct: Bool)], asked rounds: [Round] = []) -> Extras {
        guard !awarded.contains(id) else { return Extras() }
        let had = unlocked, before = Set(earned.keys), run = daily
        let fresh = topic.map { $0 != "mixed" && (stats[$0]?.total ?? 0) == 0 } ?? false, marks = results.map(\.correct)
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
        let goals = track(marks: marks, topic: topic ?? "mixed", fresh: fresh, won: won)
        let reached: [String: Bool] = ["win": won, "perfect": marks.count >= 5 && marks.allSatisfy(\.self)]
        for feat in Feat.all where earned[feat.key] == nil && (reached[feat.id] == true || feat.need != nil && feat.progress(self).done) {
            earned[feat.key] = Date.now.timeIntervalSince1970 * 1000
        }
        save()
        let shield: String? = switch Daily.shieldNews(before: run, after: played) { case .saved: "saved"; case .earned: "earned"; case nil: nil }
        return Extras(items: unlocked.subtracting(had).sorted(), goals: goals,
                      awards: Set(earned.keys).subtracting(before).filter { !$0.hasPrefix("days.") && !$0.hasPrefix("gift.") }.sorted(), shield: shield, xp: marks.count(where: \.self) * xp)
    }

    /// A finished challenge on something from Learn: a day played, and like the rest of Learn no XP.
    func attend(challenge id: String) {
        guard awarded.insert(id).inserted else { return }
        daily = Daily.played(daily)
        keepRun()
        save()
    }

    /// Combines progress from an account: the higher XP per topic, and all saved topics.
    func merge(stats remote: [String: TopicStats], saved remoteSaved: Set<String>, earned dates: [String:Double] = [:], daily remoteDaily: Daily? = nil) {
        daily = Daily.merge(daily, remoteDaily)
        earned.merge(dates, uniquingKeysWith: min)
        for (topic, theirs) in remote {
            let mine = stats[topic] ?? TopicStats()
            if theirs.xp > mine.xp || theirs.xp == mine.xp && theirs.total > mine.total { stats[topic] = theirs }
        }
        saved.formUnion(remoteSaved)
        save()
    }

    #if !APPCLIP
    /// Keeps Learn progress. A finished lesson also counts for the days in a row, but earns no XP.
    func keep(learn progress: LearnProgress, finished: Bool) {
        learn = progress
        for course in CourseAward.all where earned[course.key] == nil && course.progress(self).done {
            // Dated by its last check, which may have been passed on another device.
            let last = course.units.compactMap { progress.checks[$0]?.passed }.max().flatMap { try? Date($0 + "T12:00:00Z", strategy: .iso8601) } ?? .now
            earned[course.key] = (min(last, .now).timeIntervalSince1970 * 1000).rounded()
        }
        if finished { daily = Daily.played(daily); keepRun() }
        save()
    }
    #endif

    private func save() {
        guard !switching else { return }
        var stored = Stored(name: name, avatar: avatar, saved: saved, stats: stats, history: history, awarded: awarded, earned: earned, asked: asked, daily: daily, goals: goals, ready: ready, lastTopic: lastTopic)
        #if !APPCLIP
        stored.learn = learn
        #endif
        guard let data = try? JSONEncoder().encode(stored) else { return }
        try? FileManager.default.createDirectory(at: file.deletingLastPathComponent(), withIntermediateDirectories: true)
        try? data.write(to: file, options: .atomic)
        onChange?()
    }
}
