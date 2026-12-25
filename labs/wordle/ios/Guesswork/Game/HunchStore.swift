import Foundation
import Observation

// Hunch's progress: XP, level and hats. The same rules and the same saved
// shape as the web game (public/buddy.js, localStorage "gw_hunch"). Kept on
// the device only.

/// What Hunch can wear. Each one unlocks at a level; a new one is put on at once.
nonisolated enum Hat: String, CaseIterable, Identifiable, Codable, Sendable {
    case bare = "none", party, beanie, propeller, shades, wizard, crown

    var id: String { rawValue }

    var name: String {
        switch self {
        case .bare: "Just me"
        case .party: "Party hat"
        case .beanie: "Beanie"
        case .propeller: "Propeller cap"
        case .shades: "Shades"
        case .wizard: "Wizard hat"
        case .crown: "Crown"
        }
    }

    /// The level that unlocks it. Level 7 unlocks nothing.
    var level: Int {
        switch self {
        case .bare: 1
        case .party: 2
        case .beanie: 3
        case .propeller: 4
        case .shades: 5
        case .wizard: 6
        case .crown: 8
        }
    }
}

/// Where an XP total stands: the level, and how far into it.
nonisolated struct HunchLevel: Equatable, Sendable {
    let level: Int
    /// XP earned since this level began.
    let into: Int
    /// XP this level takes from start to finish.
    let span: Int

    /// How full the bar is, 0 to 1.
    var fraction: Double { span > 0 ? Double(into) / Double(span) : 0 }
    /// "27 / 30 XP"
    var text: String { "\(into) / \(span) XP" }
}

/// What one finished round earned.
nonisolated struct HunchAward: Equatable, Sendable {
    /// XP gained: "+27 XP".
    let xp: Int
    /// 1 to 3 for a win that is yours, otherwise 0.
    let stars: Int
    /// The round was won, and by you (any win counts in solo and pass and play).
    let mine: Bool
    let before: HunchLevel
    let after: HunchLevel
    /// The new level, if this round reached one.
    let newLevel: Int?
    /// The hat that level unlocked. It is already being worn.
    let newHat: Hat?

    var leveledUp: Bool { newLevel != nil }
}

@Observable final class HunchStore {
    static let shared = HunchStore()
    static let storageKey = "gw_hunch"

    private(set) var xp: Int
    /// The hat Hunch is wearing. Set it with `wear(_:)`.
    private(set) var hat: Hat
    /// The most guesses ever made in one round ("Highest climb").
    private(set) var high: Int
    /// Round keys already counted, the latest 40.
    private var seen: [String]

    private let defaults: UserDefaults
    /// The latest award, so the result can be shown again without counting twice.
    private var latest: (key: String, award: HunchAward)?

    /// The web game's `gw_hunch` object.
    private struct Saved: Codable {
        var xp = 0
        var hat = "none"
        var seen: [String] = []
        var high = 0
    }

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
        var saved = Saved()
        if let text = defaults.string(forKey: Self.storageKey), let found = try? JSONDecoder().decode(Saved.self, from: Data(text.utf8)) {
            saved = found
        }
        xp = max(0, saved.xp)
        hat = Hat(rawValue: saved.hat) ?? .bare
        seen = saved.seen
        high = max(0, saved.high)
    }

    private func save() {
        let saved = Saved(xp: xp, hat: hat.rawValue, seen: seen, high: high)
        if let data = try? JSONEncoder().encode(saved), let text = String(data: data, encoding: .utf8) {
            defaults.set(text, forKey: Self.storageKey)
        }
    }

    // MARK: Level and hats

    var level: Int { Self.level(forXP: xp) }
    var progress: HunchLevel { Self.standing(forXP: xp) }
    var unlocked: [Hat] { Hat.allCases.filter { $0.level <= level } }
    /// The next hat to earn, or nil once the crown is won.
    var nextHat: Hat? { Hat.allCases.first { $0.level > level } }

    func isUnlocked(_ hat: Hat) -> Bool { hat.level <= level }

    /// Puts a hat on. Locked hats are ignored.
    func wear(_ hat: Hat) {
        guard isUnlocked(hat), hat != self.hat else { return }
        self.hat = hat
        save()
    }

    // MARK: Awards

    /// Adds a finished round's XP, once per round, and says what changed.
    /// Asking again for the same round in this session returns the same
    /// award without adding anything. Nil while the round is still being
    /// played, and for a round already counted in an earlier session (the
    /// XP row is hidden then).
    func award(for room: RoomState, playerId: String) -> HunchAward? {
        guard room.status != .playing else { return nil }
        let key = Self.roundKey(room)
        if let latest, latest.key == key { return latest.award }
        guard !seen.contains(key) else { return nil }

        let mine = Self.isMine(room, playerId: playerId)
        let stars = mine ? Self.stars(guesses: room.guesses.count, hints: room.hintsRevealed) : 0
        let gain = Self.xp(won: room.status == .won, mine: mine, wordLength: room.wordLength, stars: stars)
        let before = progress

        high = max(high, room.guesses.count)
        xp += gain
        seen = Array((seen + [key]).suffix(40))
        let after = progress
        let newHat = Self.hatUnlocked(from: before.level, to: after.level)
        if let newHat { hat = newHat }
        save()

        let award = HunchAward(xp: gain, stars: stars, mine: mine, before: before, after: after,
                               newLevel: after.level > before.level ? after.level : nil, newHat: newHat)
        latest = (key, award)
        return award
    }

    /// Stars for this room's result without counting anything: 0 unless the win is yours.
    static func stars(for room: RoomState, playerId: String) -> Int {
        isMine(room, playerId: playerId) ? stars(guesses: room.guesses.count, hints: room.hintsRevealed) : 0
    }

    // MARK: The rules (pure)

    /// The round was won, and it is not an online room or you are the winner.
    nonisolated static func isMine(_ room: RoomState, playerId: String) -> Bool {
        room.status == .won && (room.mode != .online || room.winnerId == playerId)
    }

    /// One key per round: the daily by date and step, any other room by code and round.
    nonisolated static func roundKey(_ room: RoomState) -> String {
        if let daily = room.daily {
            // The web writes a missing step as "undefined"; keep its keys.
            return "d:\(daily.date):\(room.thread.map { String($0.step) } ?? "undefined")"
        }
        return "\(room.code):\(room.roundNumber)"
    }

    /// Fewer guesses and fewer hints shine brighter.
    nonisolated static func stars(guesses: Int, hints: Int) -> Int {
        let cost = max(0, guesses - 3) + hints
        return cost <= 1 ? 3 : cost <= 3 ? 2 : 1
    }

    /// Your win: 10, plus 2 per letter over four, plus 5 per star. Someone
    /// else's win: 6. Nobody got it: 3.
    nonisolated static func xp(won: Bool, mine: Bool, wordLength: Int, stars: Int) -> Int {
        if mine { return 10 + (wordLength - 4) * 2 + stars * 5 }
        return won ? 6 : 3
    }

    /// XP needed to reach a level: 0, 30, 90, 180, 300…
    nonisolated static func xpNeeded(forLevel level: Int) -> Int { 15 * level * (level - 1) }

    nonisolated static func level(forXP xp: Int) -> Int {
        var level = 1
        while xp >= xpNeeded(forLevel: level + 1) { level += 1 }
        return level
    }

    nonisolated static func standing(forXP xp: Int) -> HunchLevel {
        let level = level(forXP: xp)
        let floor = xpNeeded(forLevel: level)
        return HunchLevel(level: level, into: xp - floor, span: xpNeeded(forLevel: level + 1) - floor)
    }

    /// The lowest hat newly reached by going from one level to another.
    nonisolated static func hatUnlocked(from before: Int, to after: Int) -> Hat? {
        guard after > before else { return nil }
        return Hat.allCases.first { $0.level > before && $0.level <= after }
    }
}
