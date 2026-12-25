import SwiftUI

/// The Play tab: today's Daily Thread up top, then every way to start a game.
struct HomeView: View {
    @Environment(Router.self) private var router
    @Environment(Profile.self) private var profile
    @Environment(StatsStore.self) private var stats
    @Environment(HunchBrain.self) private var brain
    @Environment(\.scenePhase) private var phase
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    /// What Home has presented. One sheet at a time.
    private enum Sheet: Identifiable {
        case solo, room(RoomKind), passAndPlay, join(String?), share(DailyResult)

        var id: String {
            switch self {
            case .solo: "solo"
            case .room(let kind): kind == .duo ? "duo" : "group"
            case .passAndPlay: "local"
            case .join(let code): "join-\(code ?? "")"
            case .share: "share"
            }
        }

        /// In Playground the setup sheets are bottom cards over the scene; sharing stays a system sheet.
        var isCard: Bool {
            if case .share = self { false } else { true }
        }

        /// The word Hunch stands on above this setup's card in Playground.
        var word: String {
            switch self {
            case .solo: "SOLO"
            case .room(let kind): kind == .duo ? "DUO" : "PARTY"
            case .passAndPlay: "PASS"
            case .join: "JOIN"
            case .share: ""
            }
        }

        /// The line Hunch has for this setup.
        var setup: HunchSetup? {
            switch self {
            case .solo: .solo
            case .room(let kind): kind == .duo ? .duo : .group
            case .passAndPlay: .duo
            case .join(let code): code == nil ? .join : .invited
            case .share: nil
            }
        }
    }

    /// Which button started the request in flight, so the spinner sits on it.
    private enum Pending { case daily, resume }

    @State private var sheet: Sheet?
    @State private var showMatch = false
    /// Presented once the surface on screen has finished closing.
    @State private var sheetAfterMatch: Sheet?
    @State private var matchAfterSheet = false
    @State private var pending: Pending?
    @State private var online: Int?
    /// The local date Home is showing, moved on at midnight.
    @State private var today = StatsStore.today
    @State private var viewport: CGFloat = 0
    // Playground only.
    @State private var showHats = false
    @State private var atTop = true
    @State private var position = ScrollPosition(edge: .top)

    var body: some View {
        let inGame = router.game != nil
        NavigationStack {
            if Theme.isPlay { playHome } else { paperHome }
        }
        .sheet(item: systemSheet, onDismiss: presentMatchIfAsked) { sheet in
            setup(sheet)
        }
        // Playground: the same setups as cards that leave the meadow showing.
        // They name no scene of their own, so Home's Hunch stays above them.
        .playCardOnly(item: cardSheet, scene: { _ in PlayCardScene() }) { sheet in
            setup(sheet)
        }
        // The card acts out the Hats scene itself (and tells Hunch).
        .playCard(isPresented: $showHats, sheet: .hats) {
            HatsSheet { _ in brain.hatChosen() }
        }
        .onAppear {
            if Theme.isPlay { brain.onCover() }
        }
        .onChange(of: sheet?.id) { _, _ in hunchFollows() }
        // A card has no `onDismiss`: the match asked for from Join starts once the card has slid away.
        .task(id: sheet == nil && matchAfterSheet && Theme.isPlay) {
            guard sheet == nil, matchAfterSheet, Theme.isPlay else { return }
            try? await Task.sleep(for: .seconds(0.4))
            if !Task.isCancelled { presentMatchIfAsked() }
        }
        .fullScreenCover(isPresented: $showMatch, onDismiss: presentSheetIfAsked) {
            QuickMatchView { choice in
                sheetAfterMatch = choice == .solo ? .solo : .room(.duo)
            }
            .preferredColorScheme(profile.appearance.scheme)
        }
        .onChange(of: router.pendingJoin, initial: true) { _, code in
            guard let code else { return }
            // A sheet can't open over the match screen: close that first.
            if showMatch {
                sheetAfterMatch = .join(code)
                showMatch = false
            } else {
                sheet = .join(code)
            }
        }
        // The game covers the tabs from the root, which can't happen over a sheet.
        .onChange(of: inGame) { _, open in
            if open {
                sheet = nil
                showHats = false
            } else if Theme.isPlay {
                brain.onCover()
            }
        }
        .onChange(of: phase) { _, phase in
            if phase == .active { today = StatsStore.today }
        }
        .task(id: today) {
            try? await Task.sleep(for: .seconds(StatsStore.untilTomorrow() + 1))
            today = StatsStore.today
        }
        .task(id: isWatching) {
            guard isWatching else { return }
            while !Task.isCancelled {
                if let count = try? await GameAPI.presence(id: profile.presenceId) { online = count }
                try? await Task.sleep(for: .seconds(60))
            }
        }
    }

    // MARK: The two looks

    private var paperHome: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Theme.m) {
                if StatsStore.dailyNumber(today) >= 1 { hero }
                if let seat = continueSeat { continueRow(seat) }
                modes
                if let online, online >= 2 { liveCount(online) }
            }
            .padding(.horizontal, Theme.m)
            .padding(.bottom, Theme.l)
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { viewport = $0 }
        .brandBackground()
        // The system's large title, as on Stats and Profile, so the bar
        // collapses and blurs under the status bar the standard way.
        .navigationTitle("Guesswork")
        .toolbar { ToolbarItem(placement: .topBarTrailing) { streakButton } }
    }

    /// Playground: the meadow, with Hunch on the wordmark in the open sky and
    /// every card below him. The name is spelled in blocks, so the bar has no title.
    private var playHome: some View {
        ScrollView {
            // While a card is up the page steps aside, as the web's cover does:
            // a setup card leaves Hunch standing on its word, the Hats card brings its own scene.
            let setup = usesCard(sheet) ? sheet : nil
            VStack(alignment: .leading, spacing: Theme.m) {
                HunchStage(rows: setup.map { HunchStage.word($0.word) } ?? HunchStage.logo,
                           label: setup?.word.capitalized ?? "Guesswork", brain: brain, headroom: setup == nil ? 80 : 64)
                    // Left of centre (150 points in), so his widest bubble stops short of the sun.
                    .frame(width: 268)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .opacity(showHats ? 0 : 1)
                Group {
                    if StatsStore.dailyNumber(today) >= 1 { hero }
                    if let seat = continueSeat { continueRow(seat) }
                    modes
                    if let online, online >= 2 { liveCount(online) }
                }
                .opacity(setup != nil || showHats ? 0 : 1)
            }
            .padding(.horizontal, Theme.m)
            .padding(.bottom, Theme.l)
            .animation(reduceMotion ? nil : .easeOut(duration: 0.2), value: setup?.id)
            .animation(reduceMotion ? nil : .easeOut(duration: 0.2), value: showHats)
        }
        .scrollPosition($position)
        .onScrollGeometryChange(for: Bool.self) { $0.contentOffset.y + $0.contentInsets.top < 24 } action: { _, top in atTop = top }
        .brandBackground()
        // The sun is a button only while nothing has scrolled or opened over it.
        .overlay {
            if atTop, sheet == nil, !showHats {
                Color.clear.skyButton { brain.skyTurned(night: $0) }
            }
        }
        .navigationTitle("Guesswork")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar { playBar }
    }

    @ToolbarContentBuilder private var playBar: some ToolbarContent {
        if #available(iOS 26.0, *) {
            ToolbarItem(placement: .principal) { noTitle }.sharedBackgroundVisibility(.hidden)
            ToolbarItem(placement: .topBarLeading) { levelButton }.sharedBackgroundVisibility(.hidden)
            ToolbarItem(placement: .topBarTrailing) { streakButton }.sharedBackgroundVisibility(.hidden)
        } else {
            ToolbarItem(placement: .principal) { noTitle }
            ToolbarItem(placement: .topBarLeading) { levelButton }
            ToolbarItem(placement: .topBarTrailing) { streakButton }
        }
    }

    /// Stands in for the bar's title, which would be type straight on the sky.
    private var noTitle: some View {
        Color.clear.frame(width: 1, height: 1).accessibilityHidden(true)
    }

    /// Your level and XP, top left as on the web cover. Opens the hats.
    private var levelButton: some View {
        Button {
            FX.play(.tap)
            showHats = true
        } label: {
            LevelPill()
        }
        .buttonStyle(.plain)
    }

    // MARK: Sheets

    @ViewBuilder
    private func setup(_ sheet: Sheet) -> some View {
        switch sheet {
        case .solo: SoloSetupSheet()
        case .room(let kind): RoomSetupSheet(kind: kind)
        case .passAndPlay: PassAndPlaySheet()
        case .join(let code):
            JoinSheet(code: code) { matchAfterSheet = true }
        case .share(let result): DailyShareSheet(result: result)
        }
    }

    private func usesCard(_ sheet: Sheet?) -> Bool { Theme.isPlay && sheet?.isCard == true }

    /// What goes up as a system sheet: everything in Paper, only sharing in Playground.
    private var systemSheet: Binding<Sheet?> {
        Binding { usesCard(sheet) ? nil : sheet } set: { new in
            if !usesCard(sheet) { sheet = new }
        }
    }

    private var cardSheet: Binding<Sheet?> {
        Binding { usesCard(sheet) ? sheet : nil } set: { new in
            if usesCard(sheet) || new != nil { sheet = new }
        }
    }

    /// Hunch has a line for each setup, and goes back to his cover lines after.
    private func hunchFollows() {
        guard Theme.isPlay else { return }
        if let setup = sheet?.setup {
            // He is at the top of the page: bring him back into view above the card.
            withAnimation(Theme.quick) { position.scrollTo(edge: .top) }
            brain.onSetup(tab: setup)
        } else if sheet == nil {
            brain.onCover()
        }
    }

    /// The counter only checks in while Home is what the player is looking at.
    private var isWatching: Bool {
        phase == .active && router.game == nil && router.tab == .play
    }

    private func presentMatchIfAsked() {
        guard matchAfterSheet else { return }
        matchAfterSheet = false
        showMatch = true
    }

    private func presentSheetIfAsked() {
        guard let next = sheetAfterMatch else { return }
        sheetAfterMatch = nil
        sheet = next
    }

    // MARK: Header

    /// The streak, in the navigation bar. Tapping it opens Stats.
    @ViewBuilder private var streakButton: some View {
        let streak = stats.dailySummary.streak
        if streak > 0 {
            Button {
                router.tab = .stats
            } label: {
                HStack(spacing: Theme.xs) {
                    Image(systemName: "flame.fill").brandGradient()
                    Text("\(streak)").font(Theme.bodyStrong).foregroundStyle(Theme.fg).monospacedDigit()
                }
                // On the sky it needs a piece of its own to sit on.
                .skyLabel()
                .frame(minHeight: Theme.isPlay ? Theme.tap : nil)
                .contentShape(Rectangle())
            }
            .accessibilityLabel("\(streak) day streak")
            .accessibilityHint("Opens your stats")
        }
    }

    // MARK: Daily Thread

    private var hero: some View {
        let result = stats.daily[today]
        let summary = stats.dailySummary
        return VStack(alignment: .leading, spacing: Theme.m) {
            HStack {
                Text(Date.now.formatted(.dateTime.weekday(.wide).day().month(.wide))).eyebrow()
                Spacer()
                if let result {
                    Text("Solved \(result.solved) of \(result.slots.count)")
                        .font(Theme.captionStrong)
                        .foregroundStyle(Theme.fg)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 5)
                        .background(Capsule().fill(Theme.surface2))
                }
            }
            VStack(alignment: .leading, spacing: 6) {
                Text("Daily Thread #\(StatsStore.dailyNumber(today))")
                    .font(Theme.display(32, relativeTo: .largeTitle))
                    .foregroundStyle(Theme.fg)
                    .accessibilityAddTraits(.isHeader)
                Text(blurb(result, streak: summary.streak))
                    .font(Theme.body)
                    .foregroundStyle(Theme.secondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
            Spacer(minLength: Theme.s)
            ThreadMotif(result: result)
                .frame(maxWidth: .infinity)
            if let result {
                Text("Theme \(result.themeCorrect ? "✓" : "✗")  \(result.theme)")
                    .font(Theme.bodyStrong)
                    .foregroundStyle(Theme.fg)
                    .frame(maxWidth: .infinity)
                    .accessibilityLabel("The theme was \(result.theme). You \(result.themeCorrect ? "named it" : "missed it")")
            }
            Spacer(minLength: Theme.s)
            if let result {
                TimelineView(.periodic(from: .now, by: 1)) { context in
                    let left = Duration.seconds(Int(StatsStore.untilTomorrow(from: context.date)))
                    Text("Next thread in \(left.formatted(.time(pattern: .hourMinuteSecond)))")
                        .font(Theme.mono(13, relativeTo: .caption))
                        .foregroundStyle(Theme.secondary)
                        .frame(maxWidth: .infinity)
                }
                Button {
                    sheet = .share(result)
                } label: {
                    Label("Share", systemImage: "square.and.arrow.up")
                }
                .buttonStyle(.primaryLarge)
            } else {
                Button {
                    Task {
                        pending = .daily
                        await router.startDaily()
                        pending = nil
                    }
                } label: {
                    if pending == .daily {
                        ProgressView().tint(Theme.isPlay ? Theme.Play.yellowInk : Theme.bg)
                    } else {
                        Text(RoomSessions.daily(today) == nil ? "Play" : "Resume")
                    }
                }
                .buttonStyle(.primaryLarge)
                .disabled(router.isBusy)
            }
            Divider().overlay(Theme.border)
            WeekDots(week: summary.week)
        }
        .padding(Theme.l)
        // Paper's hero fills half the screen; in Playground Hunch has the sky above it, so it hugs its content.
        .frame(maxWidth: .infinity, minHeight: Theme.isPlay ? nil : max(340, viewport * 0.5), alignment: .topLeading)
        .card()
    }

    private func blurb(_ result: DailyResult?, streak: Int) -> String {
        guard result != nil else { return "Five words, 4 to 8 letters, one hidden theme" }
        return streak >= 2 ? "Today's done. See you tomorrow" : "Nice start. Come back tomorrow"
    }

    // MARK: Continue

    /// The room played last. Dailies are left to the card above.
    private var continueSeat: RoomSessions.Seat? {
        guard let seat = RoomSessions.last, seat.dailyDate == nil else { return nil }
        return seat
    }

    private func continueRow(_ seat: RoomSessions.Seat) -> some View {
        let title = switch seat.mode {
        case .online: "Continue room \(seat.code)"
        case .solo: "Continue your solo game"
        case .local: "Continue pass and play"
        }
        return Button {
            Task {
                pending = .resume
                await router.resume(seat)
                pending = nil
            }
        } label: {
            HStack(spacing: 12) {
                Image(systemName: "arrow.uturn.forward")
                    .font(.system(size: 17, weight: .semibold))
                    .foregroundStyle(Theme.fg)
                    .frame(width: 40, height: 40)
                    .background(Circle().fill(Theme.surface2))
                VStack(alignment: .leading, spacing: 2) {
                    Text(title).font(Theme.bodyStrong).foregroundStyle(Theme.fg)
                    Text("Pick up where you left off").font(Theme.caption).foregroundStyle(Theme.secondary)
                }
                Spacer(minLength: Theme.s)
                if pending == .resume {
                    ProgressView()
                } else {
                    Image(systemName: "chevron.right")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundStyle(Theme.tertiary)
                }
            }
            .padding(Theme.m)
            .frame(maxWidth: .infinity, minHeight: Theme.tap, alignment: .leading)
            .card(interactive: true)
        }
        .buttonStyle(PressStyle())
        .disabled(router.isBusy)
    }

    // MARK: Modes

    private var modes: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Ways to play").eyebrow().skyLabel().padding(.top, Theme.s)
            ModeCard(glyph: "person.fill", fill: AnyShapeStyle(Theme.gradient), block: .purple, tilt: -6,
                     title: "Solo", detail: "Just you, one word at a time", wide: true) {
                sheet = .solo
            }
            Grid(horizontalSpacing: 12, verticalSpacing: 12) {
                GridRow {
                    ModeCard(glyph: "person.2.fill", fill: AnyShapeStyle(Theme.tile(.correct)), block: .correct, tilt: 5,
                             title: "Play with a friend", detail: "Share a link, head to head") {
                        sheet = .room(.duo)
                    }
                    ModeCard(glyph: "person.3.fill", fill: AnyShapeStyle(Theme.tile(.present)), block: .present, tilt: -4,
                             title: "Group", detail: "3 to 8 players on their own phones") {
                        sheet = .room(.group)
                    }
                }
                GridRow {
                    ModeCard(glyph: "shuffle", fill: AnyShapeStyle(Theme.purple), block: .tint(Theme.pink), tilt: -5,
                             title: "Quick match", detail: "Someone new, right now") {
                        showMatch = true
                    }
                    ModeCard(glyph: "arrow.left.arrow.right", fill: AnyShapeStyle(Theme.orange), block: .tint(Theme.orange), tilt: 6,
                             title: "Pass and play", detail: "One phone, take turns") {
                        sheet = .passAndPlay
                    }
                }
            }
            ModeCard(glyph: "number", fill: AnyShapeStyle(Theme.tile(.absent)), block: .absent, tilt: -6,
                     title: "Join a room", detail: "Got a code from a friend?", wide: true) {
                sheet = .join(nil)
            }
        }
        .disabled(router.isBusy)
    }

    private func liveCount(_ count: Int) -> some View {
        HStack(spacing: 6) {
            Circle().fill(Theme.tile(.correct)).frame(width: 7, height: 7)
            Text("\(count) playing now").font(Theme.caption).foregroundStyle(Theme.secondary)
        }
        .skyLabel()
        .frame(maxWidth: .infinity)
        .padding(.top, Theme.xs)
        .accessibilityElement(children: .combine)
    }
}

// MARK: Pieces

/// A light press for the cards on Home. In Playground the card sinks toward
/// its edge instead of shrinking.
private struct PressStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View { Face(configuration: configuration) }

    private struct Face: View {
        let configuration: Configuration
        @Environment(\.isEnabled) private var enabled
        @Environment(\.accessibilityReduceMotion) private var reduceMotion

        var body: some View {
            if Theme.isPlay {
                configuration.label
                    .offset(y: configuration.isPressed && !reduceMotion ? 3 : 0)
                    .opacity(enabled ? (configuration.isPressed && reduceMotion ? 0.7 : 1) : 0.5)
                    .animation(Theme.Play.press, value: configuration.isPressed)
            } else {
                configuration.label
                    .scaleEffect(configuration.isPressed ? 0.97 : 1)
                    .opacity(enabled ? 1 : 0.5)
                    .animation(Theme.quick, value: configuration.isPressed)
            }
        }
    }
}

extension View {
    /// For words that sit straight on the page. Paper leaves them be; in
    /// Playground the page is the sky, so they get a small white piece under them.
    @ViewBuilder
    func skyLabel() -> some View {
        if Theme.isPlay {
            padding(.horizontal, 12).padding(.vertical, 6).chip().padding(.bottom, 3)
        } else {
            self
        }
    }
}

/// Hunch standing on blocks that spell something, his bubble over his head:
/// what Playground shows in the open sky at the top of a screen. The bubble
/// floats in the `headroom` above him.
struct HunchStage: View {
    typealias Block = (letter: String, kind: BlockKind)

    let rows: [[Block]]
    /// What the blocks spell, for VoiceOver.
    let label: String
    let brain: HunchBrain
    var block: CGFloat = 30
    var hunch: CGFloat = 46
    var headroom: CGFloat = 80

    /// The cover's wordmark, in its colours.
    static let logo: [[Block]] = [
        [("G", .correct), ("U", .purple), ("E", .present), ("S", .correct), ("S", .purple)],
        [("W", .purple), ("O", .correct), ("R", .present), ("K", .correct)],
    ]

    /// One word, its blocks cycling purple, green, yellow as over the web's sheets.
    static func word(_ text: String) -> [[Block]] {
        let cycle: [BlockKind] = [.purple, .correct, .present]
        return [text.enumerated().map { (String($1), cycle[$0 % cycle.count]) }]
    }

    var body: some View {
        let gap = max(2, (block * 0.09).rounded())
        VStack(spacing: 0) {
            HunchWithBubble(brain: brain, size: hunch)
            VStack(spacing: gap) {
                ForEach(Array(rows.enumerated()), id: \.offset) { _, row in
                    HStack(spacing: gap) {
                        ForEach(Array(row.enumerated()), id: \.offset) { _, item in
                            BlockFace(letter: item.letter, kind: item.kind, side: block)
                        }
                    }
                }
            }
            .accessibilityElement()
            .accessibilityLabel(label)
            .accessibilityAddTraits(.isHeader)
        }
        .padding(.top, headroom)
        .frame(maxWidth: .infinity)
    }
}

/// One way to play: a tilted tile with its glyph, a name and a line about it.
private struct ModeCard: View {
    let glyph: String
    let fill: AnyShapeStyle
    /// What the glyph's block is made of in Playground.
    let block: BlockKind
    let tilt: Double
    let title: String
    let detail: String
    var wide = false
    let action: () -> Void

    var body: some View {
        Button {
            FX.play(.tap)
            action()
        } label: {
            Group {
                if wide {
                    HStack(spacing: 14) {
                        tile
                        words
                        Spacer(minLength: Theme.s)
                        Image(systemName: "chevron.right")
                            .font(.system(size: 14, weight: .semibold))
                            .foregroundStyle(Theme.tertiary)
                    }
                } else {
                    VStack(alignment: .leading, spacing: 12) {
                        tile
                        words
                    }
                }
            }
            .padding(Theme.m)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .card(interactive: true)
        }
        .buttonStyle(PressStyle())
        .accessibilityElement(children: .combine)
    }

    @ViewBuilder private var tile: some View {
        if Theme.isPlay {
            let side: CGFloat = 42
            BlockFace(letter: "", kind: block, side: side)
                .overlay(alignment: .top) {
                    Image(systemName: glyph)
                        .font(.system(size: 17, weight: .bold))
                        .foregroundStyle(block.ink)
                        .frame(width: side, height: side - BlockFace.depth(for: side))
                }
                .rotationEffect(.degrees(tilt))
                .accessibilityHidden(true)
        } else {
            Image(systemName: glyph)
                .font(.system(size: 17, weight: .bold))
                .foregroundStyle(.white)
                .frame(width: 40, height: 40)
                .background(RoundedRectangle(cornerRadius: 10, style: .continuous).fill(fill))
                .rotationEffect(.degrees(tilt))
                .accessibilityHidden(true)
        }
    }

    private var words: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(title).font(Theme.bodyStrong).foregroundStyle(Theme.fg)
            Text(detail)
                .font(Theme.caption)
                .foregroundStyle(Theme.secondary)
                .multilineTextAlignment(.leading)
                .fixedSize(horizontal: false, vertical: true)
        }
    }
}

/// The five words of a thread, 4 to 8 letters, strung on the brand gradient.
/// Once today's is finished each tile takes its result.
private struct ThreadMotif: View {
    let result: DailyResult?

    var body: some View {
        HStack(spacing: 10) {
            ForEach(Array(Rules.lengths.enumerated()), id: \.offset) { index, length in
                let size = CGFloat(34 + index * 4)
                let status = status(index)
                if Theme.isPlay {
                    BlockFace(letter: "\(length)", status: status, side: size)
                } else {
                    Text("\(length)")
                        .font(Theme.letter(size * 0.46))
                        .foregroundStyle(status == nil ? Theme.fg : .white)
                        .frame(width: size, height: size)
                        .background(RoundedRectangle(cornerRadius: Theme.tileRadius).fill(status.map { AnyShapeStyle(Theme.tile($0)) } ?? AnyShapeStyle(Theme.surface)))
                        .overlay(RoundedRectangle(cornerRadius: Theme.tileRadius).strokeBorder(status == nil ? Theme.tileTypedBorder : .clear, lineWidth: 2))
                }
            }
        }
        .background(Capsule().fill(Theme.gradient).frame(height: 3))
        .accessibilityElement()
        .accessibilityLabel(label)
    }

    private func status(_ index: Int) -> TileStatus? {
        guard let result, result.slots.indices.contains(index) else { return nil }
        return result.slots[index] == "won" ? .correct : .absent
    }

    private var label: String {
        guard let result else { return "Five words, from 4 to 8 letters" }
        return "You solved \(result.solved) of \(result.slots.count) words"
    }
}

/// The last seven days of dailies: green named the theme, yellow played, grey missed.
private struct WeekDots: View {
    let week: [DailyDay]

    var body: some View {
        HStack(spacing: 0) {
            ForEach(week) { day in
                VStack(spacing: 6) {
                    Text(day.label)
                        .font(day.isToday ? Theme.captionStrong : Theme.caption)
                        .foregroundStyle(day.isToday ? Theme.fg : Theme.tertiary)
                    dot(day).frame(width: 12, height: 12)
                }
                .frame(maxWidth: .infinity)
            }
        }
        .accessibilityElement()
        .accessibilityLabel("This week")
        .accessibilityValue("\(week.filter { $0.state == .named || $0.state == .played }.count) of the last 7 days played")
    }

    @ViewBuilder
    private func dot(_ day: DailyDay) -> some View {
        switch day.state {
        case .named: Circle().fill(Theme.tile(.correct))
        case .played: Circle().fill(Theme.tile(.present))
        case .missed where day.isToday: Circle().strokeBorder(Theme.fg, lineWidth: 2)
        case .missed: Circle().fill(Theme.tile(.absent)).opacity(0.55)
        case .before: Circle().strokeBorder(Theme.border, lineWidth: 1.5)
        }
    }
}

#Preview("Home") {
    HomeView()
        .environment(Router())
        .environment(Profile.shared)
        .environment(StatsStore.shared)
        .environment(HunchBrain())
}

#Preview("Home, dark") {
    HomeView()
        .environment(Router())
        .environment(Profile.shared)
        .environment(StatsStore.shared)
        .environment(HunchBrain())
        .preferredColorScheme(.dark)
}

/// Home in one look, for previews: sets the look for as long as it is shown.
private struct HomeLookPreview: View {
    let look: Look

    var body: some View {
        HomeView()
            .environment(Router())
            .environment(Profile.shared)
            .environment(StatsStore.shared)
            .environment(HunchStore.shared)
            .environment(HunchBrain())
            .onAppear { Profile.shared.look = look }
    }
}

#Preview("Home, Playground") {
    HomeLookPreview(look: .playground)
}

#Preview("Home, Playground at night") {
    HomeLookPreview(look: .playground)
        .preferredColorScheme(.dark)
}

#Preview("Home, Paper") {
    HomeLookPreview(look: .paper)
}
