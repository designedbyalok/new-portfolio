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
}

struct Level: Hashable {
    let number: Int
    let progress: Int
    init(xp: Int) { number = xp / 100 + 1; progress = xp % 100 }
}

/// Name, avatar, topic XP and the last 50 matches. Saved on the device; with an
/// account, XP and saved topics also sync through AccountStore.
/// Same rules as public/progress.js: 10 XP per correct answer, 5 more for winning the point.
@Observable
final class ProfileStore {
    var name: String { didSet { save() } }
    var avatar: Int { didSet { save() } }
    var saved: Set<String> { didSet { save() } }
    private(set) var stats: [String: TopicStats]
    private(set) var history: [MatchRecord]
    @ObservationIgnored private var awarded: Set<String>
    /// Called after every save, so the account can sync.
    @ObservationIgnored var onChange: (() -> Void)?

    private struct Stored: Codable {
        var name = ""
        var avatar = 0
        var saved: Set<String> = []
        var stats: [String: TopicStats] = [:]
        var history: [MatchRecord] = []
        var awarded: Set<String>? = []
    }
    @ObservationIgnored private let file = URL.applicationSupportDirectory.appending(path: "profile.json")

    init() {
        let stored = (try? Data(contentsOf: file)).flatMap { try? JSONDecoder().decode(Stored.self, from: $0) } ?? Stored()
        name = stored.name
        avatar = stored.avatar
        saved = stored.saved
        stats = stored.stats
        history = stored.history
        awarded = stored.awarded ?? []
    }

    var displayName: String {
        let trimmed = name.trimmingCharacters(in: .whitespaces)
        return trimmed.isEmpty ? "Player" : String(trimmed.prefix(18))
    }

    func level(_ topic: String) -> Level { Level(xp: stats[topic]?.xp ?? 0) }

    @discardableResult
    func record(_ game: MatchState) -> MatchRecord? {
        guard game.phase == .end else { return nil }
        if let existing = history.first(where: { $0.id == game.id }) { return existing }
        var match = MatchRecord(id: game.id, topic: game.topic, mode: game.mode, me: game.me,
                                players: game.players, results: game.results, date: .now)
        var run = 0
        for q in game.results {
            var s = stats[q.topic] ?? TopicStats()
            let mine = q.picks.indices.contains(game.me) ? q.picks[game.me] : nil
            let correct = mine?.choice == q.key
            run = correct ? run + 1 : 0
            match.streak = max(match.streak, run)
            let points = correct ? (q.winner == game.me ? 15 : 10) : 0
            let before = Level(xp: s.xp).number
            s.total += 1
            s.correct += correct ? 1 : 0
            s.xp += points
            match.xp += points
            match.correct += correct ? 1 : 0
            if Level(xp: s.xp).number != before { match.upgrades.append(q.topic) }
            stats[q.topic] = s
        }
        history = Array(([match] + history).prefix(50))
        save()
        return match
    }

    /// XP for a finished challenge, once per challenge: 10 per correct answer.
    func award(challenge id: String, results: [(topic: String, correct: Bool)]) {
        guard !awarded.contains(id) else { return }
        awarded.insert(id)
        for (topic, correct) in results {
            var s = stats[topic] ?? TopicStats()
            s.total += 1
            s.correct += correct ? 1 : 0
            s.xp += correct ? 10 : 0
            stats[topic] = s
        }
        save()
    }

    /// Combines progress from an account: the higher XP per topic, and all saved topics.
    func merge(stats remote: [String: TopicStats], saved remoteSaved: Set<String>) {
        for (topic, theirs) in remote {
            let mine = stats[topic] ?? TopicStats()
            if theirs.xp > mine.xp { stats[topic] = theirs }
        }
        saved.formUnion(remoteSaved)
        save()
    }

    private func save() {
        let stored = Stored(name: name, avatar: avatar, saved: saved, stats: stats, history: history, awarded: awarded)
        guard let data = try? JSONEncoder().encode(stored) else { return }
        try? FileManager.default.createDirectory(at: file.deletingLastPathComponent(), withIntermediateDirectories: true)
        try? data.write(to: file, options: .atomic)
        onChange?()
    }
}
