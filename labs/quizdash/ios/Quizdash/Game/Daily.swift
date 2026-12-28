import Foundation

/// Days in a row with a finished game, and the XP they multiply. Same rules as public/daily.js.
struct Daily: Codable, Equatable {
    /// The player's own calendar day, as YYYY-MM-DD.
    var day: String
    var count: Int

    static func key(_ date: Date = .now) -> String {
        let c = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: date)
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }

    private static func number(_ day: String) -> Int? {
        let parts = day.split(separator: "-").compactMap { Int($0) }
        guard parts.count == 3 else { return nil }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = .gmt
        guard let date = calendar.date(from: DateComponents(year: parts[0], month: parts[1], day: parts[2])) else { return nil }
        return Int((date.timeIntervalSince1970 / 86400).rounded())
    }

    private static func gap(_ daily: Daily, _ today: String) -> Int? {
        guard daily.count > 0, let last = number(daily.day), let now = number(today) else { return nil }
        return now - last
    }

    /// The run after a game today.
    static func played(_ daily: Daily?, today: String = key()) -> Daily {
        guard let daily, let gap = gap(daily, today) else { return Daily(day: today, count: 1) }
        // A day back, such as after flying west, never costs the run.
        if gap == 0 || gap == -1 { return daily }
        return Daily(day: today, count: gap == 1 ? daily.count + 1 : 1)
    }

    /// Days in a row, or 0 once a whole day has been missed.
    static func running(_ daily: Daily?, today: String = key()) -> Int {
        guard let daily, let gap = gap(daily, today), abs(gap) <= 1 else { return 0 }
        return daily.count
    }

    static func doneToday(_ daily: Daily?, today: String = key()) -> Bool { daily.map { $0.day >= today } ?? false }

    /// XP multiplier in tenths, so points stay whole: 10 on day one, up to 20 from day six.
    static func tenths(_ count: Int) -> Int { 10 + 2 * min(5, max(0, count - 1)) }
    static func times(_ count: Int) -> String {
        let t = tenths(count)
        return t % 10 == 0 ? "\(t / 10)×" : "\(t / 10).\(t % 10)×"
    }

    /// Joins the runs of two devices when they touch or overlap. Otherwise the later one stands.
    static func merge(_ a: Daily?, _ b: Daily?) -> Daily? {
        guard let a, a.count > 0, let dayA = number(a.day) else { return b }
        guard let b, b.count > 0, let dayB = number(b.day) else { return a }
        let (late, lateDay, early, earlyDay) = dayA >= dayB ? (a, dayA, b, dayB) : (b, dayB, a, dayA)
        let start = lateDay - late.count + 1
        guard earlyDay >= start - 1 else { return late }
        return Daily(day: late.day, count: lateDay - min(start, earlyDay - early.count + 1) + 1)
    }
}
