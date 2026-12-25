import Foundation
import Observation
import SwiftUI

// What the device remembers: who you are, how you like the game, and your
// results. The same rules as the web game's localStorage (see public/app.js).

enum Appearance: String, CaseIterable, Identifiable {
    case system, light, dark
    var id: String { rawValue }
    var title: String { rawValue.capitalized }
    var scheme: ColorScheme? {
        switch self {
        case .system: nil
        case .light: .light
        case .dark: .dark
        }
    }
}

/// How the game is drawn. Same game, rooms and rules either way.
enum Look: String, CaseIterable, Identifiable {
    case paper, playground
    var id: String { rawValue }
    var title: String {
        switch self {
        case .paper: "Paper"
        case .playground: "Playground"
        }
    }
    var tagline: String {
        switch self {
        case .paper: "Quiet and simple"
        case .playground: "A world with Hunch"
        }
    }
}

/// Name and preferences.
@Observable final class Profile {
    static let shared = Profile()
    private let defaults = UserDefaults.standard

    var name: String { didSet { defaults.set(name, forKey: "name") } }
    var appearance: Appearance { didSet { defaults.set(appearance.rawValue, forKey: "appearance") } }
    /// Paper or Playground. `Theme` reads this, so every screen follows it.
    var look: Look { didSet { defaults.set(look.rawValue, forKey: "look") } }
    /// Orange and blue tiles in place of green and yellow.
    var highContrast: Bool { didSet { defaults.set(highContrast, forKey: "highContrast") } }
    var sound: Bool { didSet { defaults.set(sound, forKey: "sound") } }
    var haptics: Bool { didSet { defaults.set(haptics, forKey: "haptics") } }
    /// Playground's background sound: its own switch, apart from `sound`.
    var ambience: Bool { didSet { defaults.set(ambience, forKey: "ambience") } }
    /// 0 to 1. The web game's slider starts at 50%.
    var ambienceVolume: Double { didSet { defaults.set(min(max(ambienceVolume, 0), 1), forKey: "ambienceVolume") } }
    /// New rooms start each round with a free clue.
    var startClue: Bool { didSet { defaults.set(startClue, forKey: "startClue") } }
    var seenHelp: Bool { didSet { defaults.set(seenHelp, forKey: "seenHelp") } }
    var seenWelcome: Bool { didSet { defaults.set(seenWelcome, forKey: "seenWelcome") } }

    /// A random id for the "N playing now" counter. Never tied to a person.
    let presenceId: String

    private init() {
        defaults.register(defaults: ["sound": true, "haptics": true, "startClue": true, "ambience": true, "ambienceVolume": 0.5])
        name = defaults.string(forKey: "name") ?? ""
        appearance = Appearance(rawValue: defaults.string(forKey: "appearance") ?? "") ?? .system
        look = Look(rawValue: defaults.string(forKey: "look") ?? "") ?? .playground
        highContrast = defaults.bool(forKey: "highContrast")
        sound = defaults.bool(forKey: "sound")
        haptics = defaults.bool(forKey: "haptics")
        ambience = defaults.bool(forKey: "ambience")
        ambienceVolume = min(max(defaults.double(forKey: "ambienceVolume"), 0), 1)
        startClue = defaults.bool(forKey: "startClue")
        seenHelp = defaults.bool(forKey: "seenHelp")
        seenWelcome = defaults.bool(forKey: "seenWelcome")
        if let saved = defaults.string(forKey: "presenceId") {
            presenceId = saved
        } else {
            presenceId = UUID().uuidString.lowercased()
            defaults.set(presenceId, forKey: "presenceId")
        }
    }

    /// The name sent to the server: trimmed, single spaces, 20 characters.
    var cleanName: String { Profile.clean(name) }
    var displayName: String { cleanName.isEmpty ? "You" : cleanName }

    static func clean(_ raw: String) -> String {
        let words = raw.split(whereSeparator: \.isWhitespace)
        return String(words.joined(separator: " ").prefix(Rules.maxName))
    }
}

// MARK: Results

/// Solo rounds. `cur` and `best` are rounds solved in a row, not days.
struct SoloStats: Codable, Equatable {
    var played = 0
    var won = 0
    var cur = 0
    var best = 0
    /// Solved in 1, 2, 3, 4, 5, 6, and 7 or more guesses.
    var dist = Array(repeating: 0, count: 7)
    /// The bucket of the latest solve, or -1.
    var last = -1
    /// "CODE:round" keys already counted (the latest 40).
    var seen: [String] = []

    var winRate: Int { played == 0 ? 0 : Int((Double(won) / Double(played) * 100).rounded()) }
}

/// One finished Daily Thread.
struct DailyResult: Codable, Equatable {
    let number: Int
    /// "won" or "revealed" for each of the five words.
    let slots: [String]
    /// Guesses taken on each word.
    let guesses: [Int]
    let themeCorrect: Bool
    let theme: String

    var solved: Int { slots.filter { $0 == "won" }.count }
}

struct DailyDay: Identifiable, Equatable {
    enum State { case named, played, missed, before }
    let date: String
    /// One letter weekday, e.g. "M".
    let label: String
    let isToday: Bool
    let state: State
    var id: String { date }
}

struct DailySummary: Equatable {
    var streak = 0
    var best = 0
    var played = 0
    var themes = 0
    /// The last seven days, ending today.
    var week: [DailyDay] = []
}

@Observable final class StatsStore {
    static let shared = StatsStore()
    private let defaults = UserDefaults.standard

    private(set) var solo: SoloStats
    /// Finished dailies by local date, "YYYY-MM-DD".
    private(set) var daily: [String: DailyResult]
    /// Called after any change, so an account can back it up.
    var onChange: () -> Void = {}

    private init() {
        solo = Self.load("soloStats") ?? SoloStats()
        daily = Self.load("dailyResults") ?? [:]
    }

    private static func load<T: Decodable>(_ key: String) -> T? {
        UserDefaults.standard.data(forKey: key).flatMap { try? JSONDecoder().decode(T.self, from: $0) }
    }

    private func save() {
        defaults.set(try? JSONEncoder().encode(solo), forKey: "soloStats")
        defaults.set(try? JSONEncoder().encode(daily), forKey: "dailyResults")
        onChange()
    }

    // MARK: Dates

    private static let calendar = Calendar(identifier: .gregorian)
    private static let dayFormat: DateFormatter = {
        let format = DateFormatter()
        format.calendar = Calendar(identifier: .gregorian)
        format.locale = Locale(identifier: "en_US_POSIX")
        format.dateFormat = "yyyy-MM-dd"
        return format
    }()

    /// The device's local date, as the server's `dailyDate` wants it.
    static func dateKey(_ date: Date = .now) -> String { dayFormat.string(from: date) }
    static var today: String { dateKey() }

    /// Daily Thread number for a local date: launch day is 1.
    static func dailyNumber(_ key: String = today) -> Int {
        guard let day = dayFormat.date(from: key), let epoch = dayFormat.date(from: Rules.dailyEpoch) else { return 1 }
        return (calendar.dateComponents([.day], from: epoch, to: day).day ?? 0) + 1
    }

    /// Time until the next daily, at local midnight.
    static func untilTomorrow(from now: Date = .now) -> TimeInterval {
        let next = Calendar.current.nextDate(after: now, matching: DateComponents(hour: 0), matchingPolicy: .nextTime) ?? now
        return max(0, next.timeIntervalSince(now))
    }

    var todayResult: DailyResult? { daily[Self.today] }

    // MARK: Recording

    /// Counts a finished solo round once. Returns true if it was new.
    @discardableResult
    func recordSolo(_ room: RoomState) -> Bool {
        guard room.mode == .solo, room.status != .playing else { return false }
        let key = "\(room.code):\(room.roundNumber)"
        guard !solo.seen.contains(key) else { return false }
        solo.seen = Array((solo.seen + [key]).suffix(40))
        solo.played += 1
        if room.status == .won {
            solo.won += 1
            solo.cur += 1
            solo.best = max(solo.best, solo.cur)
            let bucket = min(max(room.guesses.count, 1), 7) - 1
            solo.dist[bucket] += 1
            solo.last = bucket
        } else {
            solo.cur = 0
            solo.last = -1
        }
        save()
        return true
    }

    /// Saves a Daily Thread once its theme has been named. Returns true if it was new.
    @discardableResult
    func recordDaily(_ room: RoomState, playerId: String) -> Bool {
        guard let ref = room.daily, let thread = room.thread, thread.phase == "done", daily[ref.date] == nil else { return false }
        let rounds = room.history.suffix(thread.total)
        let slots = thread.slots.map { $0?.status ?? "revealed" }
        let guesses = (0..<thread.total).map { index in
            rounds.first { $0.roundNumber == index + 1 }?.attempts ?? 0
        }
        let pick = thread.picks?[playerId]
        daily[ref.date] = DailyResult(number: ref.number, slots: slots, guesses: guesses,
                                      themeCorrect: pick != nil && pick == thread.theme, theme: thread.theme ?? "")
        save()
        return true
    }

    // MARK: Streak

    var dailySummary: DailySummary {
        let calendar = Self.calendar
        let now = Date.now
        func key(_ back: Int) -> String { Self.dateKey(calendar.date(byAdding: .day, value: -back, to: now) ?? now) }

        // Counted back from today, or from yesterday if today isn't done yet.
        var streak = 0
        var back = daily[key(0)] == nil ? 1 : 0
        while daily[key(back)] != nil {
            streak += 1
            back += 1
        }

        var best = 0
        var run = 0
        var previous: Date?
        for date in daily.keys.sorted().compactMap({ Self.dayFormat.date(from: $0) }) {
            if let previous, calendar.dateComponents([.day], from: previous, to: date).day == 1 { run += 1 } else { run = 1 }
            best = max(best, run)
            previous = date
        }

        let letters = ["S", "M", "T", "W", "T", "F", "S"]
        let week = (0..<7).reversed().map { back -> DailyDay in
            let date = calendar.date(byAdding: .day, value: -back, to: now) ?? now
            let dateKey = Self.dateKey(date)
            let state: DailyDay.State = if let result = daily[dateKey] {
                result.themeCorrect ? .named : .played
            } else if dateKey < Rules.dailyEpoch {
                .before
            } else {
                .missed
            }
            return DailyDay(date: dateKey, label: letters[calendar.component(.weekday, from: date) - 1], isToday: back == 0, state: state)
        }

        return DailySummary(streak: streak, best: max(best, streak), played: daily.count,
                            themes: daily.values.filter(\.themeCorrect).count, week: week)
    }

    /// The text shared for a finished daily.
    static func shareText(_ result: DailyResult) -> String {
        let squares = result.slots.map { $0 == "won" ? "🟩" : "⬛" }.joined()
        let guesses = zip(result.slots, result.guesses).map { $0 == "won" ? String($1) : "–" }.joined(separator: "·")
        return ["Guesswork · Daily Thread #\(result.number)",
                "\(squares)  Theme \(result.themeCorrect ? "✓" : "✗")",
                "4·5·6·7·8 letters in \(guesses) guesses",
                "guesswork.designedbyalok.com"].joined(separator: "\n")
    }

    // MARK: Account backup

    /// Everything worth keeping across devices.
    struct Backup: Codable {
        var v = 1
        var name: String
        var solo: SoloStats
        var daily: [String: DailyResult]
    }

    var backup: Backup { Backup(name: Profile.shared.cleanName, solo: solo, daily: daily) }

    /// Merges a backup from the account: keeps every daily from both sides and
    /// the solo stats with more rounds played.
    func merge(_ other: Backup) {
        var changed = false
        for (date, result) in other.daily where daily[date] == nil {
            daily[date] = result
            changed = true
        }
        if other.solo.played > solo.played {
            solo = other.solo
            changed = true
        }
        if Profile.shared.cleanName.isEmpty, !other.name.isEmpty { Profile.shared.name = other.name }
        if changed {
            defaults.set(try? JSONEncoder().encode(solo), forKey: "soloStats")
            defaults.set(try? JSONEncoder().encode(daily), forKey: "dailyResults")
        }
    }

    /// Clears results on this device (after deleting an account).
    func reset() {
        solo = SoloStats()
        daily = [:]
        defaults.removeObject(forKey: "soloStats")
        defaults.removeObject(forKey: "dailyResults")
    }
}

// MARK: Seats

/// Your seat in each room you've played, so a room can be rejoined.
enum RoomSessions {
    struct Seat: Codable, Equatable {
        let code: String
        let token: String
        let playerId: String
        let mode: GameMode
        /// Set for a Daily Thread room.
        let dailyDate: String?
        let savedAt: Date
    }

    private static let key = "roomSeats"
    private static let lastKey = "lastRoom"

    private static var all: [String: Seat] {
        get { UserDefaults.standard.data(forKey: key).flatMap { try? JSONDecoder().decode([String: Seat].self, from: $0) } ?? [:] }
        set { UserDefaults.standard.set(try? JSONEncoder().encode(newValue), forKey: key) }
    }

    static func seat(_ code: String) -> Seat? { all[code.uppercased()] }

    static func save(_ seat: Seat) {
        var seats = all
        seats[seat.code] = seat
        // Rooms close after six idle hours; a day of seats is plenty.
        let cutoff = Date.now.addingTimeInterval(-24 * 3600)
        all = seats.filter { $0.value.savedAt > cutoff }
        UserDefaults.standard.set(seat.code, forKey: lastKey)
    }

    static func forget(_ code: String) {
        var seats = all
        seats[code.uppercased()] = nil
        all = seats
        if UserDefaults.standard.string(forKey: lastKey) == code.uppercased() { UserDefaults.standard.removeObject(forKey: lastKey) }
    }

    /// The room played most recently, if its seat is still saved.
    static var last: Seat? { UserDefaults.standard.string(forKey: lastKey).flatMap { all[$0] } }

    /// Today's Daily Thread room, if one is in progress.
    static func daily(_ date: String) -> Seat? { all.values.first { $0.dailyDate == date } }
}
