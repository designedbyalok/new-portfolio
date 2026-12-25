import SwiftUI

/// The Stats tab: the Daily Thread streak and history, and solo results.
struct StatsView: View {
    @Environment(StatsStore.self) private var stats
    @Environment(AccountStore.self) private var account
    @Environment(HunchBrain.self) private var brain
    @State private var scope = Scope.daily
    @State private var showSignIn = false
    @State private var viewport: CGFloat = 0
    @State private var stageHeight: CGFloat = 0

    private enum Scope: String, CaseIterable, Identifiable {
        case daily = "Daily"
        case solo = "Solo"
        var id: String { rawValue }
    }

    var body: some View {
        NavigationStack {
            Group {
                if Theme.isPlay { meadow } else { page }
            }
            .navigationTitle("Stats")
            .sheet(isPresented: $showSignIn) { SignInSheet() }
        }
    }

    private var page: some View {
        ScrollView {
            panels
                .padding(.horizontal, Theme.m)
                .padding(.bottom, Theme.l)
        }
        .brandBackground()
    }

    private var panels: some View {
        VStack(spacing: Theme.m) {
            Picker("Show stats for", selection: $scope) {
                ForEach(Scope.allCases) { Text($0.rawValue).tag($0) }
            }
            .pickerStyle(.segmented)

            switch scope {
            case .daily: DailyStats()
            case .solo: SoloStatsPanel(solo: stats.solo)
            }

            if !account.isSignedIn { signInRow }
        }
    }

    /// Playground: Hunch on STATS in the sky, and the numbers on a lilac card
    /// that rises under him, so no figure or label sits on the scene.
    private var meadow: some View {
        let top = UnevenRoundedRectangle(topLeadingRadius: Theme.Play.sheetRadius, topTrailingRadius: Theme.Play.sheetRadius, style: .continuous)
        return ScrollView {
            VStack(spacing: 0) {
                HunchStage(rows: HunchStage.word("STATS"), label: "Stats", brain: brain, block: 34)
                    // Left of centre, as on Home, so his bubble stops short of the sun.
                    .frame(width: 268)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, Theme.m)
                    .padding(.bottom, Theme.m)
                    .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { stageHeight = $0 }
                panels
                    .padding(.horizontal, Theme.m)
                    .padding(.top, Theme.l)
                    .padding(.bottom, Theme.l)
                    // The card reaches the bottom of the screen however little is on it.
                    .frame(maxWidth: .infinity, minHeight: max(0, viewport - stageHeight), alignment: .top)
                    .background {
                        ZStack {
                            top.fill(Theme.Play.sheetLip).offset(y: -6)
                            top.fill(Theme.Play.lilac)
                        }
                        // And on down past it, for the bounce at the end of the scroll.
                        .padding(.bottom, -900)
                    }
            }
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { viewport = $0 }
        .brandBackground()
        // The blocks spell the title, so the bar has none.
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .principal) { Color.clear.frame(width: 1, height: 1).accessibilityHidden(true) }
        }
        .onAppear { brain.sheetOpened(.stats) }
        .onDisappear { brain.sheetClosed() }
    }

    private var signInRow: some View {
        Button {
            showSignIn = true
        } label: {
            HStack(spacing: Theme.s) {
                Image(systemName: "person.crop.circle.badge.plus")
                    .foregroundStyle(Theme.secondary)
                Text("Sign in to keep your streak on every device")
                    .font(Theme.caption)
                    .foregroundStyle(Theme.secondary)
                    .multilineTextAlignment(.leading)
                    .frame(maxWidth: .infinity, alignment: .leading)
                Image(systemName: "chevron.right")
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(Theme.tertiary)
            }
            .padding(.horizontal, Theme.m)
            .frame(minHeight: Theme.tap)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}

// MARK: Daily

private struct DailyStats: View {
    @Environment(StatsStore.self) private var stats
    @Environment(Router.self) private var router
    @State private var selected: String?
    @State private var showShare = false

    var body: some View {
        let summary = stats.dailySummary
        if summary.played == 0 {
            EmptyStats(symbol: "calendar",
                       title: "No threads yet",
                       text: "Every day there's a new Daily Thread: five words that share a hidden theme. Play today's and your streak starts here.") {
                playButton
            }
        } else {
            StatNumbers(items: [("Streak", "\(summary.streak)"), ("Best", "\(summary.best)"),
                                ("Played", "\(summary.played)"), ("Themes", "\(summary.themes)")])
            streakCard(summary)
            todayCard
            historyCard
        }
    }

    private var playButton: some View {
        Button(RoomSessions.daily(StatsStore.today) == nil ? "Play today's thread" : "Continue today's thread") {
            router.tab = .play
            Task { await router.startDaily() }
        }
        .buttonStyle(.primary)
        .disabled(router.isBusy)
    }

    private func streakCard(_ summary: DailySummary) -> some View {
        VStack(alignment: .leading, spacing: Theme.m) {
            HStack(alignment: .firstTextBaseline, spacing: Theme.s) {
                Image(systemName: "flame.fill")
                    .font(.system(size: 20, weight: .semibold))
                    .foregroundStyle(summary.streak > 0 ? AnyShapeStyle(Theme.gradient) : AnyShapeStyle(Theme.tertiary))
                    .accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 2) {
                    Text(summary.streak == 0 ? "No streak yet" : "\(summary.streak)-day streak")
                        .font(Theme.heading)
                        .foregroundStyle(Theme.fg)
                    Text(nudge(summary))
                        .font(Theme.caption)
                        .foregroundStyle(Theme.secondary)
                }
            }
            HStack(spacing: 0) {
                ForEach(summary.week) { day in
                    VStack(spacing: 6) {
                        Text(day.label)
                            .font(Theme.captionStrong)
                            .foregroundStyle(day.isToday ? Theme.fg : Theme.tertiary)
                        DayMark(state: DayMark.State(day.state), isToday: day.isToday)
                            .frame(width: 34, height: 34)
                    }
                    .frame(maxWidth: .infinity)
                    .accessibilityElement()
                    .accessibilityLabel(DayMath.title(day.date))
                    .accessibilityValue(DayMark.State(day.state).words)
                }
            }
        }
        .padding(Theme.m)
        .frame(maxWidth: .infinity, alignment: .leading)
        .card()
    }

    private func nudge(_ summary: DailySummary) -> String {
        let doneToday = stats.todayResult != nil
        switch (summary.streak, doneToday) {
        case (0, _): return "Play today's thread to start one."
        case (1, true): return "Day one. Come back tomorrow to keep it going."
        case (_, true): return "Today's done. See you tomorrow."
        default: return "Play today to keep it going."
        }
    }

    @ViewBuilder
    private var todayCard: some View {
        VStack(alignment: .leading, spacing: Theme.m) {
            Text("Today").eyebrow()
            if let result = stats.todayResult {
                DayResult(result: result)
                Button {
                    showShare = true
                } label: {
                    Label("Share", systemImage: "square.and.arrow.up")
                }
                .buttonStyle(.primary)
            } else {
                VStack(alignment: .leading, spacing: Theme.xs) {
                    Text("Daily Thread #\(StatsStore.dailyNumber())")
                        .font(Theme.bodyStrong)
                        .foregroundStyle(Theme.fg)
                    Text("Five words, one hidden theme. It changes at midnight.")
                        .font(Theme.caption)
                        .foregroundStyle(Theme.secondary)
                }
                playButton
            }
        }
        .padding(Theme.m)
        .frame(maxWidth: .infinity, alignment: .leading)
        .card()
        .sheet(isPresented: $showShare) {
            if let result = stats.todayResult { DailyShareSheet(result: result) }
        }
    }

    private var historyCard: some View {
        let days = HistoryDay.lastFiveWeeks(daily: stats.daily)
        let columns = Array(repeating: GridItem(.flexible(), spacing: 4), count: 7)
        return VStack(alignment: .leading, spacing: Theme.m) {
            Text("Last five weeks").eyebrow()
            LazyVGrid(columns: columns, spacing: 4) {
                ForEach(Array(["S", "M", "T", "W", "T", "F", "S"].enumerated()), id: \.offset) { _, letter in
                    Text(letter)
                        .font(Theme.captionStrong)
                        .foregroundStyle(Theme.tertiary)
                        .accessibilityHidden(true)
                }
                ForEach(days) { day in
                    Button {
                        FX.play(.tap)
                        selected = selected == day.key ? nil : day.key
                    } label: {
                        DayMark(state: day.state, isToday: day.isToday, isSelected: selected == day.key, number: day.number)
                            .aspectRatio(1, contentMode: .fit)
                            .frame(minHeight: 40)
                            .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .disabled(day.state == .future || day.state == .before)
                    .accessibilityLabel(DayMath.title(day.key))
                    .accessibilityValue(day.state.words)
                    .accessibilityAddTraits(selected == day.key ? .isSelected : [])
                }
            }
            dayDetail
        }
        .padding(Theme.m)
        .frame(maxWidth: .infinity, alignment: .leading)
        .card()
    }

    @ViewBuilder
    private var dayDetail: some View {
        if let selected {
            VStack(alignment: .leading, spacing: Theme.s) {
                Text(DayMath.title(selected))
                    .font(Theme.captionStrong)
                    .foregroundStyle(Theme.secondary)
                if let result = stats.daily[selected] {
                    DayResult(result: result)
                } else {
                    Text("Daily Thread #\(StatsStore.dailyNumber(selected))")
                        .font(Theme.bodyStrong)
                        .foregroundStyle(Theme.fg)
                    Text(selected == StatsStore.today ? "Not played yet." : "You didn't play this one.")
                        .font(Theme.caption)
                        .foregroundStyle(Theme.secondary)
                }
            }
            .padding(Theme.m)
            .frame(maxWidth: .infinity, alignment: .leading)
            .surfaceCard(radius: Theme.radiusSmall)
            .transition(.opacity)
        } else {
            Text("Tap a day to see how it went.")
                .font(Theme.caption)
                .foregroundStyle(Theme.secondary)
        }
    }
}

/// One day of the Daily Thread, as a square: filled if played, hollow if missed.
private struct DayMark: View {
    enum State {
        case named, played, missed, before, future

        init(_ state: DailyDay.State) {
            self = switch state {
            case .named: .named
            case .played: .played
            case .missed: .missed
            case .before: .before
            }
        }

        var words: String {
            switch self {
            case .named: "Played, theme named"
            case .played: "Played, theme missed"
            case .missed: "Missed"
            case .before: "Before Guesswork began"
            case .future: "Still to come"
            }
        }
    }

    let state: State
    var isToday = false
    var isSelected = false
    /// Day of the month, shown in the history grid.
    var number: Int?

    private var isFilled: Bool { state == .named || state == .played }

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: Theme.isPlay ? 10 : 8, style: .continuous)
        // Playground's yellow takes dark ink; Paper's marks are white on every colour.
        let ink = Theme.tileInk(state == .played ? .present : .correct)
        ZStack {
            switch state {
            case .named: shape.fill(Theme.tile(.correct))
            case .played: shape.fill(Theme.tile(.present))
            case .missed: shape.strokeBorder(Theme.tileTypedBorder, lineWidth: 1.5)
            case .before, .future: shape.strokeBorder(Theme.tileEmptyBorder.opacity(0.5), lineWidth: 1.5)
            }
            if state == .named, number == nil {
                Image(systemName: "checkmark")
                    .font(.system(size: 14, weight: .bold))
                    .foregroundStyle(ink)
            } else if let number {
                VStack(spacing: 0) {
                    Text("\(number)")
                        .font(Theme.letter(13))
                    if state == .named {
                        Image(systemName: "checkmark").font(.system(size: 8, weight: .heavy))
                    }
                }
                .foregroundStyle(isFilled ? AnyShapeStyle(ink) : AnyShapeStyle(state == .missed ? Theme.secondary : Theme.tertiary))
            }
        }
        // Today is ringed; the selected day is ringed in the brand gradient.
        .padding(3)
        .overlay {
            if isSelected {
                RoundedRectangle(cornerRadius: Theme.isPlay ? 13 : 10, style: .continuous).strokeBorder(Theme.gradient, lineWidth: Theme.isPlay ? 3 : 2)
            } else if isToday {
                RoundedRectangle(cornerRadius: Theme.isPlay ? 13 : 10, style: .continuous).strokeBorder(Theme.fg, lineWidth: 1.5)
            }
        }
    }
}

/// How one Daily Thread went: a tile per word holding the guesses it took, and the theme.
private struct DayResult: View {
    let result: DailyResult

    var body: some View {
        VStack(alignment: .leading, spacing: Theme.s) {
            HStack {
                Text("Daily Thread #\(result.number)")
                    .font(Theme.bodyStrong)
                    .foregroundStyle(Theme.fg)
                Spacer()
                Text("\(result.solved)/5 words")
                    .font(Theme.captionStrong)
                    .foregroundStyle(Theme.secondary)
            }
            HStack(spacing: Theme.s) {
                ForEach(Array(result.slots.enumerated()), id: \.offset) { index, slot in
                    let won = slot == "won"
                    let guesses = index < result.guesses.count ? result.guesses[index] : 0
                    VStack(spacing: 4) {
                        MiniTile(letter: won ? "\(guesses)" : "–", status: won ? .correct : .absent, size: 38)
                        Text("\(index + 4) letters")
                            .font(Theme.text(11, relativeTo: .caption2))
                            .foregroundStyle(Theme.tertiary)
                            .lineLimit(1)
                            .minimumScaleFactor(0.7)
                    }
                    .frame(maxWidth: .infinity)
                    .accessibilityElement()
                    .accessibilityLabel("\(index + 4) letters")
                    .accessibilityValue(won ? "Solved in \(guesses) \(guesses == 1 ? "guess" : "guesses")" : "Not solved")
                }
            }
            Label {
                Text(themeLine)
                    .font(Theme.caption)
                    .foregroundStyle(Theme.fg)
            } icon: {
                Image(systemName: result.themeCorrect ? "checkmark.circle.fill" : "xmark.circle")
                    .foregroundStyle(result.themeCorrect ? Theme.tile(.correct) : Theme.secondary)
            }
        }
    }

    private var themeLine: String {
        let outcome = result.themeCorrect ? "Theme named" : "Theme missed"
        return result.theme.isEmpty ? outcome : "\(outcome): \(result.theme)"
    }
}

/// A day in the history grid.
private struct HistoryDay: Identifiable {
    let key: String
    let number: Int
    let state: DayMark.State
    let isToday: Bool
    var id: String { key }

    /// Five full weeks, Sunday first, ending with the week that holds today.
    static func lastFiveWeeks(daily: [String: DailyResult], now: Date = .now) -> [HistoryDay] {
        let calendar = DayMath.calendar
        let today = StatsStore.dateKey(now)
        let offset = 28 + calendar.component(.weekday, from: now) - 1
        return (0..<35).map { index in
            let date = calendar.date(byAdding: .day, value: index - offset, to: now) ?? now
            let key = StatsStore.dateKey(date)
            let state: DayMark.State = if let result = daily[key] {
                result.themeCorrect ? .named : .played
            } else if key > today {
                .future
            } else if key < Rules.dailyEpoch {
                .before
            } else {
                .missed
            }
            return HistoryDay(key: key, number: calendar.component(.day, from: date), state: state, isToday: key == today)
        }
    }
}

/// Reads the store's "YYYY-MM-DD" keys back into dates for labels.
private enum DayMath {
    static let calendar = Calendar(identifier: .gregorian)

    private static let parser: DateFormatter = {
        let format = DateFormatter()
        format.calendar = calendar
        format.locale = Locale(identifier: "en_US_POSIX")
        format.dateFormat = "yyyy-MM-dd"
        return format
    }()

    /// "Monday, December 21".
    static func title(_ key: String) -> String {
        guard let date = parser.date(from: key) else { return key }
        return date.formatted(.dateTime.weekday(.wide).month(.wide).day())
    }
}

// MARK: Solo

private struct SoloStatsPanel: View {
    let solo: SoloStats

    @Environment(Router.self) private var router
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var grown = false

    private static let labels = ["1", "2", "3", "4", "5", "6", "7+"]

    var body: some View {
        if solo.played == 0 {
            EmptyStats(symbol: "square.grid.3x3",
                       title: "No solo rounds yet",
                       text: "Solve a word on your own and your wins, runs and guesses show up here.") {
                Button("Play a solo round") {
                    router.tab = .play
                    Task { await router.startSolo() }
                }
                .buttonStyle(.primary)
                .disabled(router.isBusy)
            }
        } else {
            StatNumbers(items: [("Played", "\(solo.played)"), ("Win rate", "\(solo.winRate)%"),
                                ("Current run", "\(solo.cur)"), ("Best run", "\(solo.best)")])
            distribution
            Text("Solo games on this device. Online and pass-and-play rounds aren't counted.")
                .font(Theme.caption)
                .foregroundStyle(Theme.tertiary)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, Theme.xs)
        }
    }

    private var distribution: some View {
        let top = max(solo.dist.max() ?? 0, 1)
        return VStack(alignment: .leading, spacing: Theme.m) {
            Text("Guess distribution").eyebrow()
            if solo.won == 0 {
                Text("Solve a word and your guesses show up here.")
                    .font(Theme.caption)
                    .foregroundStyle(Theme.secondary)
            } else {
                VStack(spacing: 6) {
                    ForEach(Array(solo.dist.prefix(7).enumerated()), id: \.offset) { index, count in
                        bar(index: index, count: count, top: top)
                    }
                }
            }
        }
        .padding(Theme.m)
        .frame(maxWidth: .infinity, alignment: .leading)
        .card()
        .onAppear { grown = true }
    }

    private func bar(index: Int, count: Int, top: Int) -> some View {
        let isLast = index == solo.last
        return HStack(spacing: Theme.s) {
            Text(Self.labels[index])
                .font(Theme.captionStrong)
                .foregroundStyle(Theme.secondary)
                .frame(width: 22, alignment: .leading)
            GeometryReader { proxy in
                // Even an empty bucket keeps a stub wide enough for its number.
                let full = max(28, proxy.size.width * max(0.08, CGFloat(count) / CGFloat(top)))
                Text("\(count)")
                    .font(Theme.letter(13))
                    .foregroundStyle(.white)
                    .padding(.horizontal, 8)
                    .frame(width: grown || reduceMotion ? full : 28, height: proxy.size.height, alignment: .trailing)
                    .background(RoundedRectangle(cornerRadius: Theme.isPlay ? 8 : 5, style: .continuous)
                        .fill(isLast ? AnyShapeStyle(Theme.gradient) : AnyShapeStyle(Theme.tile(.absent))))
                    .animation(reduceMotion ? nil : Theme.easeOut.delay(Double(index) * 0.06), value: grown)
            }
            .frame(height: 24)
        }
        .accessibilityElement()
        .accessibilityLabel(barLabel(index: index, count: count))
        .accessibilityAddTraits(isLast ? .isSelected : [])
    }

    private func barLabel(index: Int, count: Int) -> String {
        let guesses = index == 6 ? "7 or more guesses" : index == 0 ? "1 guess" : "\(index + 1) guesses"
        return "Solved in \(guesses): \(count) \(count == 1 ? "time" : "times")"
    }
}

// MARK: Shared pieces

/// A row of big numbers over small labels.
private struct StatNumbers: View {
    let items: [(label: String, value: String)]

    var body: some View {
        HStack(alignment: .top, spacing: Theme.xs) {
            ForEach(items, id: \.label) { item in
                VStack(spacing: 2) {
                    Text(item.value)
                        .font(Theme.display(32, relativeTo: .title))
                        .foregroundStyle(Theme.fg)
                        .lineLimit(1)
                        .minimumScaleFactor(0.6)
                    Text(item.label)
                        .font(Theme.caption)
                        .foregroundStyle(Theme.secondary)
                        .multilineTextAlignment(.center)
                }
                .frame(maxWidth: .infinity)
                .accessibilityElement()
                .accessibilityLabel(item.label)
                .accessibilityValue(item.value)
            }
        }
        .padding(.vertical, Theme.s)
    }
}

/// Shown in place of a wall of zeros: what this is, and a way to start.
private struct EmptyStats<Action: View>: View {
    let symbol: String
    let title: String
    let text: String
    @ViewBuilder let action: Action

    var body: some View {
        VStack(spacing: Theme.m) {
            Image(systemName: symbol)
                .font(.system(size: 30, weight: .semibold))
                .brandGradient()
                .accessibilityHidden(true)
            VStack(spacing: Theme.xs) {
                Text(title)
                    .font(Theme.heading)
                    .foregroundStyle(Theme.fg)
                Text(text)
                    .font(Theme.body)
                    .foregroundStyle(Theme.secondary)
                    .multilineTextAlignment(.center)
            }
            action
        }
        .padding(Theme.l)
        .frame(maxWidth: .infinity)
        .card()
    }
}

#Preview("Stats") {
    StatsView()
        .environment(StatsStore.shared)
        .environment(Router())
        .environment(AccountStore.shared)
        .environment(HunchBrain())
}
