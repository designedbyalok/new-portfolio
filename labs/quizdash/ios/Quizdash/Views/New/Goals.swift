import SwiftUI

/// What counts toward today's goals. Same rules as public/goals.js.
struct GoalDay: Codable, Hashable {
    var day: String
    var games = 0, right = 0, wins = 0, row = 0, fresh = 0
    var categories: [String] = []
}

/// One of the day's three small goals. Finishing all of them earns a gift.
struct Goal: Identifiable, Hashable {
    let id: String
    let need: Int
    let name: String
    var category: String?
    var have = 0
    var done: Bool { have >= need }

    static let giftXP = 50
    private static let effort = [Goal(id: "games", need: 2, name: "Finish 2 games"), Goal(id: "right", need: 10, name: "Get 10 answers right")]
    private static let skill = [Goal(id: "wins", need: 1, name: "Win a match"), Goal(id: "row", need: 3, name: "Get 3 right in a row")]
    private static let categories = ["Science", "World", "Music", "India", "Sports", "Movies", "Food", "Gaming", "Tech", "TV shows", "Arts"]

    /// The same three for everyone on a given day: one for playing, one for playing well, one for trying something else.
    static func on(_ day: String) -> [Goal] {
        let parts = day.split(separator: "-").compactMap { Int($0) }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = .gmt
        let date = parts.count == 3 ? calendar.date(from: DateComponents(year: parts[0], month: parts[1], day: parts[2])) : nil
        let n = Int(((date ?? .now).timeIntervalSince1970 / 86400).rounded()), category = categories[n % categories.count]
        return [effort[n % 2], skill[(n / 2) % 2],
                n % 3 != 0 ? Goal(id: "category", need: 1, name: "Play a topic in \(category)", category: category)
                           : Goal(id: "fresh", need: 1, name: "Play a topic you’ve never tried")]
    }

    /// Today's goals, each with how far along it is.
    static func today(_ counts: GoalDay?, day: String = Daily.key()) -> [Goal] {
        let now = counts?.day == day ? counts! : GoalDay(day: day)
        return on(day).map { goal in
            var g = goal
            let have: Int = switch goal.id {
            case "games": now.games
            case "right": now.right
            case "wins": now.wins
            case "row": now.row
            case "fresh": now.fresh
            default: goal.category.map { now.categories.contains($0) ? 1 : 0 } ?? 0
            }
            g.have = min(goal.need, have)
            return g
        }
    }
}

/// Opens from the flame on Home: today's three goals, the gift at the end, and your streak.
struct TodaySheet: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(\.dismiss) private var dismiss
    @State private var gift = false
    @State private var tip = false

    var body: some View {
        let list = profile.goalsToday, done = list.count(where: \.done)
        let run = Daily.status(profile.daily), days = run.days, safe = Daily.doneToday(profile.daily)
        // Days a shield is holding right now, before today's game.
        let held = safe ? 0 : days - (days > 0 ? profile.daily?.count ?? 0 : 0)
        VStack(alignment: .leading, spacing: 16) {
            HStack {
                Text("Today").font(.system(size: 26, weight: .heavy)).tracking(-0.6).accessibilityAddTraits(.isHeader)
                Spacer()
                CloseButton(label: "Close") { dismiss() }
            }
            HStack(spacing: 14) {
                Image(systemName: "flame.fill").font(.system(size: 30, weight: .bold)).foregroundStyle(.white)
                    .frame(width: 58, height: 58).background(Color(hex: safe ? "#ff7a1a" : "#b9b9c2"), in: .card(20))
                VStack(alignment: .leading, spacing: 1) {
                    Text(days > 0 ? "\(days) \(days == 1 ? "day" : "days") in a row" : "Start a streak").font(.system(size: 20, weight: .heavy)).tracking(-0.5)
                    Text(tip ? "A shield covers a day you miss. Every \(Daily.shieldEvery) days in a row earns one, up to \(Daily.maxShields)."
                         : safe ? "Play tomorrow to make it \(days + 1)."
                         : held > 0 ? "\(held > 1 ? "Shields covered the last \(held) days" : "A shield covered yesterday"). Play today to make it \(days + 1)."
                         : days > 0 ? "Play today to make it \(days + 1)." : "Finish a game today to begin.")
                        .font(.subheadline).foregroundStyle(.secondary)
                }
                Spacer(minLength: 0)
                Button { FX.play(.tap); withAnimation(.snappy) { tip.toggle() } } label: {
                    HStack(spacing: 2) {
                        ForEach(0..<Daily.maxShields, id: \.self) { i in
                            Image(systemName: i < run.shields ? "shield.fill" : "shield").font(.system(size: 19, weight: .semibold))
                                .foregroundStyle(i < run.shields ? Color(hex: "#2f8bff") : Color.secondary.opacity(0.5))
                        }
                    }
                    .frame(minWidth: 44, minHeight: 44).contentShape(.rect)
                }
                .buttonStyle(PressScale())
                .accessibilityLabel("\(run.shields) of \(Daily.maxShields) shields. What are they?")
            }
            WeekRow(days: days, done: safe, saved: run.saved)
            VStack(alignment: .leading, spacing: 4) {
                HStack {
                    Text("Today’s goals").font(.system(size: 18, weight: .heavy))
                    Spacer()
                    Text("\(done) of \(list.count)").font(.subheadline.weight(.semibold)).foregroundStyle(.secondary)
                }
                ForEach(list) { goal in
                    HStack(spacing: 12) {
                        ZStack {
                            Circle().stroke(Color.primary.opacity(0.14), lineWidth: 4)
                            Circle().trim(from: 0, to: Double(goal.have) / Double(goal.need))
                                .stroke(Color(hex: "#17976b"), style: StrokeStyle(lineWidth: 4, lineCap: .round)).rotationEffect(.degrees(-90))
                            if goal.done {
                                Circle().fill(Color(hex: "#17976b"))
                                Image(systemName: "checkmark").font(.system(size: 12, weight: .heavy)).foregroundStyle(.white)
                            }
                        }
                        .frame(width: 28, height: 28)
                        Text(goal.name).font(.system(size: 17, weight: .semibold)).strikethrough(goal.done, color: .secondary)
                            .foregroundStyle(goal.done ? Color.secondary : Color.primary)
                        Spacer(minLength: 4)
                        if goal.need > 1 && !goal.done { Text("\(goal.have) of \(goal.need)").font(.subheadline).foregroundStyle(.secondary).monospacedDigit() }
                    }
                    .frame(minHeight: 46)
                    .accessibilityElement(children: .combine)
                    .accessibilityValue(goal.done ? "Done" : "")
                }
            }
            .padding(16).background(Theme.fill, in: .card(26))
            Spacer(minLength: 0)
            if profile.ready > 0 {
                Button { FX.play(.open); gift = true } label: {
                    Label("Open your gift", systemImage: "gift.fill").font(.headline).foregroundStyle(.white)
                        .frame(maxWidth: .infinity, minHeight: 54).background(Color(hex: "#ff5a64"), in: .capsule)
                }
                .buttonStyle(PressScale())
            } else {
                Label(done == list.count ? "Gift opened. New goals tomorrow." : "Finish all three to open a gift.", systemImage: "gift.fill")
                    .font(.subheadline.weight(.semibold)).foregroundStyle(.secondary).frame(maxWidth: .infinity)
            }
        }
        .padding(20)
        .presentationDetents([.height(600)])
        .presentationCornerRadius(34)
        .presentationBackground(Theme.background)
        .sheet(isPresented: $gift) { GiftSheet() }
    }
}

/// This week, Monday to Sunday: a flame for each day in the run, a shield where one covered a missed day.
private struct WeekRow: View {
    let days: Int
    let done: Bool
    let saved: [String]

    var body: some View {
        let calendar = Calendar(identifier: .gregorian), now = Date.now
        let today = (calendar.component(.weekday, from: now) + 5) % 7, last = done ? today : today - 1
        HStack(spacing: 0) {
            ForEach(0..<7, id: \.self) { i in
                let run = i <= last && i > last - days
                let key = Daily.key(calendar.date(byAdding: .day, value: i - today, to: now) ?? now), covered = run && saved.contains(key)
                VStack(spacing: 4) {
                    Image(systemName: covered ? "shield.fill" : "flame.fill").font(.system(size: 19, weight: .bold))
                        .foregroundStyle(covered ? Color(hex: "#2f8bff") : run ? Color(hex: "#ff7a1a") : Color.primary.opacity(0.14))
                    Text(["M", "T", "W", "T", "F", "S", "S"][i]).font(.caption.weight(.bold))
                        .foregroundStyle(i == today ? Color.primary : Color.secondary)
                }
                .frame(maxWidth: .infinity)
            }
        }
        .padding(.vertical, 12).background(Theme.fill, in: .card(22))
        .accessibilityHidden(true)
    }
}

/// After a game: a shield that kept the run, or a new one.
struct ShieldNote: View {
    let saved: Bool

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: "shield.fill").font(.system(size: 17, weight: .heavy)).foregroundStyle(.white)
                .frame(width: 40, height: 40).background(Color(hex: "#2f8bff"), in: .circle)
            VStack(alignment: .leading, spacing: 1) {
                Text(saved ? "A shield saved your streak" : "You earned a shield").font(.subheadline.weight(.bold))
                Text(saved ? "It covered the time you missed" : "It covers a day you miss").font(.footnote).opacity(0.8)
            }
            Spacer(minLength: 0)
        }
        .padding(12).background(.arena.opacity(0.12), in: .card(20))
        .accessibilityElement(children: .combine)
    }
}

/// The gift, then what was in it.
struct GiftSheet: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var got: (topic: String, xp: Int)?
    @State private var shake = false

    var body: some View {
        let paint = Paint.of("Gift")
        VStack(spacing: 12) {
            Spacer(minLength: 0)
            if let got {
                Text("+\(got.xp) XP").font(.system(size: 64, weight: .black)).tracking(-2)
                    .foregroundStyle(paint.bg).transition(.scale(scale: 0.4).combined(with: .opacity))
                Text("In \(catalog.title(got.topic).titleCased).").font(.title3.weight(.semibold)).foregroundStyle(.secondary)
                Spacer(minLength: 0)
                button("Done") { dismiss() }
            } else {
                Button(action: open) {
                    Image(systemName: "gift.fill").font(.system(size: 92, weight: .bold)).foregroundStyle(paint.ink)
                        .frame(width: 190, height: 190).background(paint.bg, in: .card(54))
                        .rotationEffect(.degrees(shake ? 4 : -4))
                }
                .buttonStyle(PressScale())
                .accessibilityLabel("Open your gift")
                Text("You did all three").font(.system(size: 28, weight: .heavy)).tracking(-0.8).padding(.top, 10)
                Text("There’s something in here for you.").foregroundStyle(.secondary)
                Spacer(minLength: 0)
                button("Open", action: open)
            }
        }
        .multilineTextAlignment(.center)
        .padding(20)
        .overlay { if got != nil { Confetti().allowsHitTesting(false) } }
        .presentationDetents([.height(480)])
        .presentationCornerRadius(34)
        .presentationBackground(Theme.background)
        .onAppear { withAnimation(reduceMotion ? nil : .easeInOut(duration: 0.5).repeatForever(autoreverses: true)) { shake = true } }
    }

    private func open() {
        guard let gift = profile.openGift() else { return dismiss() }
        FX.play(.level)
        withAnimation(.spring(duration: 0.5, bounce: 0.5)) { got = gift }
    }

    private func button(_ title: String, action: @escaping () -> Void) -> some View {
        Button { FX.play(.tap); action() } label: {
            Text(title).font(.headline).foregroundStyle(Color(uiColor: .systemBackground))
                .frame(maxWidth: .infinity, minHeight: 54).background(Color.primary, in: .capsule)
        }
        .buttonStyle(PressScale())
    }
}

/// After a game: the goals it finished, or the gift they add up to.
struct GoalNote: View {
    @Environment(ProfileStore.self) private var profile
    let goals: [String]
    @State private var gift = false

    var body: some View {
        let list = profile.goalsToday, done = list.count(where: \.done), all = done == list.count
        let ready = profile.ready > 0 && all
        Button { if ready { FX.play(.open); gift = true } } label: {
            HStack(spacing: 12) {
                Image(systemName: ready ? "gift.fill" : "checkmark").font(.system(size: 17, weight: .heavy)).foregroundStyle(.white)
                    .frame(width: 40, height: 40).background(Color(hex: ready ? "#ff5a64" : "#17976b"), in: .circle)
                VStack(alignment: .leading, spacing: 1) {
                    Text(all ? "All goals done" : goals.count > 1 ? "\(goals.count) goals done" : goals.first ?? "").font(.subheadline.weight(.bold))
                    Text(ready ? "Tap to open your gift" : all ? "Gift opened. New goals tomorrow." : "\(done) of \(list.count) goals done today")
                        .font(.footnote).opacity(0.8)
                }
                Spacer(minLength: 0)
                if ready { Image(systemName: "chevron.right").font(.footnote.weight(.bold)).opacity(0.7) }
            }
            .padding(12).background(.arena.opacity(0.12), in: .card(20)).contentShape(.card(20))
        }
        .buttonStyle(PressScale())
        .disabled(!ready)
        .sheet(isPresented: $gift) { GiftSheet() }
    }
}
