import Foundation

/// Days in a row with a finished game, and the XP they multiply. Same rules as public/daily.js.
///
/// A shield covers one missed day, by itself. Covered days count as part of the run, so a run is
/// always unbroken days. Everyone starts with one: a run saved without `shields` has never spent or earned any.
struct Daily: Codable, Equatable {
    /// The player's own calendar day, as YYYY-MM-DD.
    var day: String
    var count: Int
    /// Shields left. Left out until one is spent or earned.
    var shields: Int?
    /// The days shields covered lately, oldest first.
    var saved: [String]?

    static let maxShields = 2
    static let shieldEvery = 7
    private static let start = 1

    static func key(_ date: Date = .now) -> String {
        let c = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: date)
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }

    private static var utc: Calendar = { var c = Calendar(identifier: .gregorian); c.timeZone = .gmt; return c }()
    private static func number(_ day: String) -> Int? {
        let parts = day.split(separator: "-").compactMap { Int($0) }
        guard parts.count == 3, let date = utc.date(from: DateComponents(year: parts[0], month: parts[1], day: parts[2])) else { return nil }
        return Int((date.timeIntervalSince1970 / 86400).rounded())
    }
    private static func key(number: Int) -> String {
        let c = utc.dateComponents([.year, .month, .day], from: Date(timeIntervalSince1970: Double(number) * 86400))
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }

    private var known: Bool { shields.map { $0 >= 0 && $0 <= Self.maxShields } ?? false }
    private var held: Int { known ? shields! : Self.start }
    private var valid: Bool { count > 0 && count < 100_000 && Self.number(day) != nil }
    /// The covered days still worth showing, oldest first.
    private static func covered(_ days: [String], end: Int) -> [String] {
        Set(days).filter { d in number(d).map { $0 <= end && $0 > end - shieldEvery } ?? false }.sorted()
    }
    private static func between(_ from: Int, _ to: Int) -> [String] { to - from > 1 ? (from + 1..<to).map { key(number: $0) } : [] }
    private static func make(_ day: String, _ count: Int, _ shields: Int?, _ saved: [String] = []) -> Daily {
        Daily(day: day, count: count, shields: shields, saved: saved.isEmpty ? nil : saved)
    }

    struct Status: Equatable {
        /// Days still alive, counting any a shield is holding.
        var days = 0
        var shields = 1
        var saved: [String] = []
    }

    /// Where the run stands before today's game: days still alive, shields left and the days they covered.
    static func status(_ daily: Daily?, today: String = key()) -> Status {
        guard let daily, daily.valid, let last = number(daily.day), let now = number(today) else { return Status() }
        let missed = max(0, now - last - 1), have = daily.held
        if now - last < -1 || missed > have { return Status(days: 0, shields: have, saved: []) }
        return Status(days: daily.count + missed, shields: have - missed, saved: covered((daily.saved ?? []) + between(last, now), end: now))
    }

    /// The run after a game today.
    static func played(_ daily: Daily?, today: String = key()) -> Daily {
        guard let daily, daily.valid, let last = number(daily.day), let now = number(today) else { return Daily(day: today, count: 1) }
        // A day back, such as after flying west, never costs the run.
        if now - last == 0 || now - last == -1 { return daily }
        let s = status(daily, today: today), count = s.days + 1
        let earns = count / shieldEvery > (s.days > 0 ? daily.count : 0) / shieldEvery
        let left = min(maxShields, s.shields + (earns ? 1 : 0))
        return make(today, count, daily.known || earns || s.shields != daily.held ? left : nil, s.saved)
    }

    enum ShieldNews { case saved, earned }
    /// What a game did to the shields: saved the run, earned one, or nothing.
    static func shieldNews(before: Daily?, after: Daily, today: String = key()) -> ShieldNews? {
        guard let before, before.valid, before.day != after.day else { return nil }
        let was = status(before, today: today)
        return was.days > before.count ? .saved : after.held > was.shields ? .earned : nil
    }

    /// Days in a row, or 0 once a day has been missed that no shield could cover.
    static func running(_ daily: Daily?, today: String = key()) -> Int { status(daily, today: today).days }

    /// Whether today already counts, so there is nothing left to do to keep the run.
    static func doneToday(_ daily: Daily?, today: String = key()) -> Bool { daily.map { $0.valid && $0.day >= today } ?? false }

    /// XP multiplier in tenths, so points stay whole: 10 on day one, up to 20 from day six.
    static func tenths(_ count: Int) -> Int { 10 + 2 * min(5, max(0, count - 1)) }
    static func times(_ count: Int) -> String {
        let t = tenths(count)
        return t % 10 == 0 ? "\(t / 10)×" : "\(t / 10).\(t % 10)×"
    }

    /// Joins the runs of two devices when they touch, overlap or a shield can close the gap. Otherwise the later one stands.
    static func merge(_ a: Daily?, _ b: Daily?) -> Daily? {
        var a = a.flatMap { $0.valid ? $0 : nil }, b = b.flatMap { $0.valid ? $0 : nil }
        if a == nil { (a, b) = (b, nil) }
        guard let a, let dayA = number(a.day) else { return nil }
        func clean(_ d: Daily, _ end: Int) -> Daily { make(d.day, d.count, d.known ? d.shields : nil, covered(d.saved ?? [], end: end)) }
        guard let b, let dayB = number(b.day) else { return clean(a, dayA) }
        let (late, end, early, earlyDay) = dayA >= dayB ? (a, dayA, b, dayB) : (b, dayB, a, dayA)
        // Clients that don't know shields leave them out, so the other side's stand.
        var shields: Int? = late.day == early.day && late.known && early.known ? max(late.shields!, early.shields!) : late.known ? late.shields : early.known ? early.shields : nil
        let start = end - late.count + 1, gap = start - 1 - earlyDay
        if gap > 0 && (late.known || gap > early.held) { return make(late.day, late.count, shields, covered(late.saved ?? [], end: end)) }
        if gap > 0 { shields = early.held - gap }
        return make(late.day, end - min(start, earlyDay - early.count + 1) + 1, shields,
                    covered((early.saved ?? []) + (late.saved ?? []) + between(earlyDay, start), end: end))
    }
}
