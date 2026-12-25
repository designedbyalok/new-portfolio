import SwiftUI

/// The game, full screen: who is playing, the clues, the board and the keyboard.
/// Everything it shows comes from `GameModel`; leaving goes through the router.
///
/// In Playground the same pieces float over the meadow: a slim row of white
/// chrome, the clue capsule and the bulb, the tower (which carries Hunch) and
/// the key case. Sheets, the result, the pause and the hand-over are bottom
/// cards (`PlayCard`), so the scene is never covered.
struct GameView: View {
    let game: GameModel

    @Environment(Router.self) private var router
    @Environment(Profile.self) private var profile
    @Environment(HunchBrain.self) private var brain: HunchBrain?
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.colorScheme) private var colorScheme

    @State private var sheet: GameSheet?
    /// When the result card took over from another card (Playground).
    @State private var resultSince = Date.distantPast
    @State private var confirmLeave = false
    /// The 3-2-1 after a pause: the beat on screen, or nil.
    @State private var countdown: Int?
    @State private var countdownTask: Task<Void, Never>?
    /// Pass and play: the player the phone is being handed to.
    @State private var handover: PublicPlayer?
    /// Pass and play: whoever last had the phone.
    @State private var holderId: String?

    // Playground: where things are, so the tower and the meadow can follow.
    @State private var chromeHeight: CGFloat = 0
    @State private var dockHeight: CGFloat = 0
    /// How much of the screen the bottom card covers, or 0.
    @State private var cardHeight: CGFloat = 0
    /// The tower's frame on the screen.
    @State private var boardFrame = CGRect.zero
    @State private var screenHeight: CGFloat = 0

    private enum GameSheet: String, Identifiable {
        case invite, settings, wordLength, help, giveUp
        /// Playground only.
        case hats
        var id: String { rawValue }

        /// The scene Hunch acts out above the card.
        var scene: HunchSheet {
            switch self {
            case .invite: .invite
            case .settings: .menu
            case .wordLength: .wordLength
            case .help: .help
            case .giveUp: .giveUp
            case .hats: .hats
            }
        }
    }

    /// Playground: the one bottom card that is up. The result comes first,
    /// then a pause, then handing the phone over, then whatever was opened.
    private enum GameCard: Identifiable, Equatable {
        case roundEnd, paused, handover
        case sheet(GameSheet)

        var id: String {
            switch self {
            case .roundEnd: "roundEnd"
            case .paused: "paused"
            case .handover: "handover"
            case .sheet(let sheet): sheet.rawValue
            }
        }
    }

    private var room: RoomState { game.room }

    var body: some View {
        @Bindable var game = game
        GeometryReader { proxy in
            if Theme.isPlay {
                playLayout(proxy, toast: $game.toast)
            } else {
                paperLayout(proxy, toast: $game.toast)
            }
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.height + $0.safeAreaInsets.top + $0.safeAreaInsets.bottom } action: { screenHeight = $0 }
        .brandBackground()
        .worldQuiet(room.status == .playing && !stashed)
        .worldGround(worldGround)
        .worldHeight(Double(room.guesses.count))
        .overlay {
            ConfettiView(trigger: game.celebrations, origin: sparkOrigin)
                .ignoresSafeArea()
                .allowsHitTesting(false)
                .accessibilityHidden(true)
        }
        // Paper: system sheets, exactly as before. Playground: one bottom card.
        .sheet(isPresented: Binding(get: { !Theme.isPlay && game.showRoundEnd }, set: { if !Theme.isPlay { game.showRoundEnd = $0 } })) {
            RoundEndSheet(game: game)
        }
        .sheet(item: Binding(get: { Theme.isPlay ? nil : sheet }, set: { if !Theme.isPlay { sheet = $0 } })) { sheet in
            sheetContent(sheet)
        }
        .playCardOnly(item: Binding(get: { card }, set: { if $0 == nil { closeCard() } }), scene: { scene(for: $0) }) { height in
            cardHeight = height
        } content: { card in
            cardContent(card)
                .confirmationDialog("Leave this game?", isPresented: leaveConfirm(onCard: true), titleVisibility: .visible) {
                    Button("Leave", role: .destructive) { router.leaveGame() }
                    Button("Keep playing", role: .cancel) {}
                } message: {
                    Text("You can rejoin with the room code.")
                }
        }
        .confirmationDialog("Leave this game?", isPresented: leaveConfirm(onCard: false), titleVisibility: .visible) {
            Button("Leave", role: .destructive) { router.leaveGame() }
            Button("Keep playing", role: .cancel) {}
        } message: {
            Text("You can rejoin with the room code.")
        }
        .task { await begin() }
        .task(id: game.isClosed) {
            guard game.isClosed else { return }
            // Long enough to read why the room went away.
            try? await Task.sleep(for: .seconds(1.6))
            if !Task.isCancelled, router.game === game { router.leaveGame() }
        }
        .onChange(of: game.showRoundEnd) { _, showing in
            // Two sheets can't be up at once, and the result matters more.
            if showing {
                if sheet != nil { resultSince = .now }
                sheet = nil
            }
        }
        .onChange(of: game.isPaused) { was, paused in
            countdownTask?.cancel()
            countdown = nil
            if was, !paused, room.status == .playing, room.clock?.deadline != nil { startCountdown() }
            // Playground: the pause is a card of its own, so whatever was open steps aside.
            if paused, Theme.isPlay { sheet = nil }
        }
        .onChange(of: handoverKey) { _, id in passPhone(to: id) }
        .onChange(of: game.activePlayer?.id) { _, _ in announceTurn() }
        // Hunch watches the game in Playground only: Paper earns no XP.
        .onChange(of: Theme.isPlay, initial: true) { _, play in
            if play { brain?.attach(game) } else { brain?.detach() }
        }
        .onChange(of: colorScheme, initial: true) { _, scheme in Ambience.shared.setNight(scheme == .dark) }
        .onChange(of: room.status == .playing, initial: true) { _, playing in Ambience.shared.inRound(playing) }
        .onDisappear {
            countdownTask?.cancel()
            brain?.detach()
            Ambience.shared.inRound(false)
        }
    }

    // MARK: Paper layout

    private func paperLayout(_ proxy: GeometryProxy, toast: Binding<Toast?>) -> some View {
            // iPhone SE and other short screens: tighter HUD, folded thread strip.
            let compact = proxy.size.height < 700
            return VStack(spacing: 6) {
                VStack(spacing: compact ? 2 : 6) {
                    topBar
                    GameHUD(game: game, compact: compact, onInvite: { sheet = .invite }, onWordLength: openWordLength)
                    if let thread = room.thread { ThreadStrip(game: game, thread: thread, compact: compact) }
                    if let insider = room.insider { InsiderStrip(game: game, insider: insider) }
                    TurnRow(game: game, showsClock: !showsDuel)
                }
                .padding(.horizontal, 12)
                // The chrome is one line per piece; very large type would push the board off screen.
                .dynamicTypeSize(...DynamicTypeSize.xxLarge)

                ClueDeck(game: game)
                    .padding(.horizontal, 12)
                BoardView(game: game)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .padding(.horizontal, 12)
                dock
            }
            .overlay(alignment: .top) { connectionBanner.padding(.top, Theme.tap + 6) }
            .overlay { reactionLayer }
            .overlay { pauseLayer }
            .overlay { handoverLayer }
            .overlay(alignment: .top) {
                // Toasts float over the board, 38% of the way down.
                Color.clear
                    .frame(height: 120)
                    .toast(toast)
                    .padding(.top, proxy.size.height * 0.38 - Theme.m)
                    .allowsHitTesting(false)
            }
    }

    @ViewBuilder
    private func sheetContent(_ sheet: GameSheet) -> some View {
        switch sheet {
        case .invite: InviteSheet(game: game)
        case .settings: GameSettingsSheet(game: game)
        case .wordLength: WordLengthSheet(game: game)
        case .help: HelpSheet()
        case .giveUp: GiveUpSheet(game: game)
        case .hats: PlayCardScroll { HatsSheet { _ in brain?.hatChosen() } }
        }
    }

    /// The leave question is asked from whatever is in front: the card when one is up.
    private func leaveConfirm(onCard: Bool) -> Binding<Bool> {
        Binding(get: { confirmLeave && (Theme.isPlay && card != nil) == onCard }, set: { if !$0 { confirmLeave = false } })
    }

    // MARK: Playground layout

    private var card: GameCard? {
        if game.showRoundEnd { return .roundEnd }
        if room.clock?.paused != nil, room.status == .playing { return .paused }
        if handover != nil, game.isLocal, room.status == .playing { return .handover }
        return sheet.map(GameCard.sheet)
    }

    private func scene(for card: GameCard) -> PlayCardScene {
        switch card {
        // The tower stays in view above these two, so no word is spelled.
        case .roundEnd: PlayCardScene(sheet: nil)
        case .handover: PlayCardScene(sheet: nil, dismissible: false)
        case .paused: PlayCardScene(sheet: .paused, dismissible: false)
        case .sheet(let sheet): PlayCardScene(sheet: sheet.scene, wordLength: room.wordLength)
        }
    }

    private func closeCard() {
        switch card {
        case .roundEnd:
            // A card that was closing as the round ended (Give up) reports its
            // own dismissal a moment late; that must not close the result.
            if Date.now.timeIntervalSince(resultSince) > 0.6 { game.showRoundEnd = false }
        case .sheet: sheet = nil
        case .paused, .handover, nil: break
        }
    }

    /// A card with a block word is up: the tower is put away while its scene plays.
    private var stashed: Bool {
        guard Theme.isPlay, let card else { return false }
        return scene(for: card).sheet != nil
    }

    /// The meadow's ground line meets the foot of the tower; under a card
    /// with a block word it rises to where that word stands.
    private var worldGround: CGFloat? {
        guard Theme.isPlay else { return nil }
        if stashed { return PlayCardMetrics.ground }
        guard screenHeight > 0, boardFrame.height > 0 else { return nil }
        // The tower keeps 6 points of ground under its first floor.
        return min(0.9, max(0.2, (boardFrame.maxY - 6) / screenHeight))
    }

    /// Sparks fly from about the top of the tower.
    private var sparkOrigin: UnitPoint {
        guard screenHeight > 0, boardFrame.height > 0 else { return UnitPoint(x: 0.5, y: 0.4) }
        return UnitPoint(x: 0.5, y: min(0.7, max(0.2, (boardFrame.minY + boardFrame.height * 0.55) / screenHeight)))
    }

    private func playLayout(_ proxy: GeometryProxy, toast: Binding<Toast?>) -> some View {
        let compact = proxy.size.height < 700
        let bottom = proxy.safeAreaInsets.bottom
        let covered = card != nil
        let stashed = stashed
        // Under the result or the hand-over the tower stands on top of the card.
        let foot = covered && !stashed ? max(dockHeight, cardHeight - bottom + 10) : dockHeight
        return ZStack(alignment: .top) {
            // The tower has everything between the chrome and the keys, and is
            // never clipped: Hunch, his bubble and the sparks pass its edges.
            BoardView(game: game)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .onGeometryChange(for: CGRect.self) { $0.frame(in: .global) } action: { boardFrame = $0 }
                .padding(.horizontal, 12)
                .padding(.top, covered ? 0 : chromeHeight + 4)
                .padding(.bottom, foot)
                .opacity(stashed ? 0 : 1)
                .accessibilityHidden(stashed)

            playChrome(compact: compact)
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { chromeHeight = $0 }
                .opacity(covered ? 0 : 1)
                .accessibilityHidden(covered)

            playDock
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { dockHeight = $0 }
                .frame(maxHeight: .infinity, alignment: .bottom)
                // The keys slide away under a card.
                .offset(y: covered ? dockHeight + bottom + 24 : 0)
                .accessibilityHidden(covered)
        }
        .animation(reduceMotion ? nil : covered ? Theme.Play.sheetIn : .smooth(duration: 0.32), value: covered)
        .animation(reduceMotion ? nil : .smooth(duration: 0.3), value: cardHeight)
        .overlay(alignment: .top) { connectionBanner.padding(.top, Theme.tap + 10) }
        .overlay { reactionLayer }
        .overlay { countdownLayer }
        .overlay(alignment: .top) {
            Color.clear
                .frame(height: 120)
                .toast(toast)
                // Hunch says refusals himself, in his bubble.
                .opacity(game.toast?.isRefusal == true && brain != nil ? 0 : 1)
                // Under the controls, clear of Hunch and his bubble on the tower.
                .padding(.top, chromeHeight - Theme.s)
                .allowsHitTesting(false)
        }
    }

    /// The Playground chrome: one row of buttons, the scoreboard, the strips, then the clue.
    private func playChrome(compact: Bool) -> some View {
        VStack(spacing: 6) {
            playTopBar
            HStack(spacing: 6) {
                GameHUD(game: game, compact: compact, onInvite: { sheet = .invite }, onWordLength: openWordLength)
                // A group reads the turn off the ring in the roster, so the clock
                // rides beside it: a row of its own would take the tower's height.
                if !game.isSolo, !showsDuel, !room.isWaitingForPlayers, room.clock != nil, room.status == .playing {
                    TurnClock(game: game)
                        .padding(.horizontal, 10)
                        .frame(minHeight: 38)
                        .skyChip()
                }
            }
            if let thread = room.thread { ThreadStrip(game: game, thread: thread, compact: compact) }
            if let insider = room.insider { InsiderStrip(game: game, insider: insider) }
            ClueDeck(game: game) { sheet = .giveUp }
        }
        .padding(.horizontal, 12)
        // The chrome is one line per piece; very large type would push the tower off screen.
        .dynamicTypeSize(...DynamicTypeSize.xxLarge)
    }

    private var playTopBar: some View {
        ZStack {
            if !game.isSolo {
                VStack(spacing: 0) {
                    Text(title)
                        .font(game.isOnline ? Theme.mono(16, relativeTo: .headline) : Theme.text(16, .semibold, relativeTo: .headline))
                        .foregroundStyle(Theme.fg)
                    if let subtitle {
                        Text(subtitle)
                            .font(Theme.text(12, relativeTo: .caption2))
                            .foregroundStyle(Theme.secondary)
                    }
                }
                .lineLimit(1)
                .minimumScaleFactor(0.75)
                .padding(.horizontal, 14)
                .frame(minHeight: 38)
                .skyChip()
                .padding(.horizontal, 2 * Theme.tap + 14)
                .accessibilityElement(children: .combine)
                .accessibilityAddTraits(.isHeader)
            }
            HStack(spacing: 6) {
                CircleButton(systemImage: "xmark", label: "Leave game", action: close)
                if game.isSolo {
                    Button { sheet = .hats } label: { LevelPill() }
                        .buttonStyle(.plain)
                    Spacer(minLength: 2)
                    soloChip
                } else {
                    Spacer(minLength: 0)
                    if game.isOnline {
                        CircleButton(systemImage: "person.badge.plus", label: "Invite players") { sheet = .invite }
                    }
                }
                Menu {
                    Button("How to play", systemImage: "questionmark.circle") { sheet = .help }
                    Button("Menu", systemImage: "slider.horizontal.3") { sheet = .settings }
                    Button("Hats", systemImage: "star") { sheet = .hats }
                    if canChangeLength {
                        Button("Word length", systemImage: "textformat.size") { sheet = .wordLength }
                    }
                    if room.status == .playing {
                        Button("Give up", systemImage: "flag", role: .destructive) { sheet = .giveUp }
                    }
                } label: {
                    Image(systemName: "ellipsis")
                        .font(.system(size: 17, weight: .bold))
                        .skySquare()
                }
                .accessibilityLabel("More")
            }
        }
        .frame(minHeight: Theme.tap + 4)
    }

    /// Solo: what is being played and how long the word is, on one chip that opens the lengths.
    @ViewBuilder
    private var soloChip: some View {
        let name = room.daily.map { "Daily #\($0.number)" } ?? title
        let label = Text(canChangeLength ? "\(name) · \(room.wordLength)L" : name)
            .font(Theme.text(14, .semibold, relativeTo: .subheadline))
            .foregroundStyle(Theme.fg)
            .lineLimit(1)
            .minimumScaleFactor(0.7)
            .padding(.horizontal, 12)
            .frame(minHeight: 36)
            .skyChip()
            .frame(minHeight: Theme.tap)
            .contentShape(Rectangle())
        if canChangeLength {
            Button(action: openWordLength) { label }
                .buttonStyle(.plain)
                .accessibilityLabel("\(title), \(room.wordLength) letters")
                .accessibilityHint("Change the word length")
        } else {
            label
                .accessibilityLabel(title)
                .accessibilityAddTraits(.isHeader)
        }
    }

    /// The key case always keeps its place and stays solid; when it is not
    /// your turn its legends fade by themselves. Only a bar with something to
    /// press (you were away, the round is over) takes its place.
    private var playDock: some View {
        let current = dockState
        let state: DockState? = if case .waiting = current { nil } else { current }
        return ZStack {
            KeyboardView(game: game)
                .opacity(state == nil ? 1 : 0)
                .allowsHitTesting(state == nil)
                .accessibilityHidden(state != nil)
            if let state {
                dockBar(state)
                    .padding(.horizontal, 12)
                    .transition(reduceMotion ? .opacity : .move(edge: .bottom).combined(with: .opacity))
            }
        }
        .animation(Theme.easeOut, value: state)
    }

    @ViewBuilder
    private func cardContent(_ card: GameCard) -> some View {
        switch card {
        case .roundEnd:
            RoundEndSheet(game: game)
        case .paused:
            if let paused = room.clock?.paused {
                PlayCardScaffold { pauseCard(paused) } bar: { EmptyView() }
            }
        case .handover:
            if let player = handover {
                PlayCardScaffold {
                    PlayerBadge(name: player.name, index: player.index, size: 72)
                    Text("Pass the phone to \(player.name)")
                        .font(Theme.heading)
                        .foregroundStyle(Theme.fg)
                        .multilineTextAlignment(.center)
                        .accessibilityAddTraits(.isHeader)
                    Text("Hand it over, then tap Ready when it's in their hands.")
                        .pauseDetail()
                } bar: {
                    Button("Ready") {
                        FX.play(.tap)
                        handover = nil
                    }
                    .buttonStyle(.primaryLarge)
                }
            }
        case .sheet(let sheet):
            sheetContent(sheet)
        }
    }

    // MARK: Start

    private func begin() async {
        game.start()
        holderId = room.currentPlayer?.id
        if !profile.seenHelp {
            profile.seenHelp = true
            if !game.showRoundEnd { sheet = .help }
            return
        }
        // A room you have just made is empty: go straight to inviting people.
        guard game.isOnline, room.isWaitingForPlayers, room.players.count == 1 else { return }
        try? await Task.sleep(for: .seconds(0.45))
        if !Task.isCancelled, sheet == nil, !game.showRoundEnd, room.isWaitingForPlayers { sheet = .invite }
    }

    // MARK: Top bar

    private var showsDuel: Bool { !game.isSolo && room.maxPlayers == 2 && !room.isWaitingForPlayers }
    private var canChangeLength: Bool { room.thread == nil }

    private var title: String {
        if let daily = room.daily { return "Daily Thread #\(daily.number)" }
        if game.isOnline { return "Room \(room.code)" }
        if room.insider != nil || room.insiderMode { return "The Insider" }
        if room.thread != nil { return "The Thread" }
        return game.isLocal ? "Pass and play" : "Solo"
    }

    /// Online rooms show the code as the title, so the twist goes underneath.
    private var subtitle: String? {
        guard game.isOnline else { return nil }
        if room.insider != nil || room.insiderMode { return "The Insider" }
        if room.thread != nil { return "The Thread" }
        return nil
    }

    private var topBar: some View {
        ZStack {
            VStack(spacing: 0) {
                Text(title)
                    .font(game.isOnline ? Theme.mono(16, relativeTo: .headline) : Theme.text(16, .semibold, relativeTo: .headline))
                    .foregroundStyle(Theme.fg)
                if let subtitle {
                    Text(subtitle)
                        .font(Theme.text(11, relativeTo: .caption2))
                        .foregroundStyle(Theme.secondary)
                }
            }
            .lineLimit(1)
            .minimumScaleFactor(0.75)
            .padding(.horizontal, 2 * Theme.tap + 12)
            .accessibilityElement(children: .combine)
            .accessibilityAddTraits(.isHeader)

            HStack(spacing: 6) {
                CircleButton(systemImage: "xmark", label: "Leave game", action: close)
                Spacer(minLength: 0)
                if game.isOnline {
                    CircleButton(systemImage: "person.badge.plus", label: "Invite players") { sheet = .invite }
                }
                Menu {
                    Button("How to play", systemImage: "questionmark.circle") { sheet = .help }
                    Button("Settings", systemImage: "slider.horizontal.3") { sheet = .settings }
                    if canChangeLength {
                        Button("Word length", systemImage: "textformat.size") { sheet = .wordLength }
                    }
                    if room.status == .playing {
                        Button("Give up", systemImage: "flag", role: .destructive) { sheet = .giveUp }
                    }
                } label: {
                    Image(systemName: "ellipsis")
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundStyle(Theme.fg)
                        .frame(width: Theme.tap, height: Theme.tap)
                        .chip(interactive: true)
                }
                .accessibilityLabel("More")
            }
        }
        .frame(minHeight: Theme.tap)
    }

    private func openWordLength() {
        if canChangeLength { sheet = .wordLength }
    }

    /// Online, mid-round, leaving is worth a second thought. Solo and pass and play just go.
    private func close() {
        if game.isOnline, room.status == .playing, !game.isClosed {
            confirmLeave = true
        } else {
            router.leaveGame()
        }
    }

    // MARK: Keyboard dock

    private enum DockState: Equatable {
        case away
        case roundOver(title: String, detail: String)
        case waiting(String, index: Int?)
    }

    /// What stands in for the keyboard when there is nothing to type.
    private var dockState: DockState? {
        if game.isOnline, room.clock?.away.contains(game.playerId) == true { return .away }
        if room.status != .playing {
            guard game.revealingGuessId == nil else { return nil }
            let copy = roundOverCopy
            return .roundOver(title: copy.title, detail: copy.detail)
        }
        guard game.isOnline, !game.isMyTurn else { return nil }
        if room.isWaitingForPlayers { return .waiting("Waiting for players to join", index: nil) }
        guard let player = room.currentPlayer else { return nil }
        return .waiting("\(player.name) is thinking…", index: player.index)
    }

    private var roundOverCopy: (title: String, detail: String) {
        let solved = room.status == .won
        if let insider = room.insider, insider.phase == "vote" {
            return ("Who was the Insider?", "Cast your vote to see the result")
        }
        if let thread = room.thread {
            switch thread.phase {
            case "theme": return ("All five words done", "Name the theme for +\(thread.bonus)")
            case "done": return (thread.theme.map { "Theme: \($0)" } ?? "Thread complete", "See your result or start a new thread")
            default:
                return ("Word \(min(thread.step + 1, thread.total)) of \(thread.total) \(solved ? "solved" : "revealed")", "Continue to the next word")
            }
        }
        return (solved ? "Word solved" : "Word revealed", "See the result and play the next word")
    }

    /// The keyboard always keeps its place, so the board never changes size
    /// when the turn moves on; a bar sits over it when it is not yours to use.
    private var dock: some View {
        let state = dockState
        return ZStack {
            KeyboardView(game: game)
                .opacity(state == nil ? 1 : 0.2)
                .allowsHitTesting(state == nil)
                .accessibilityHidden(state != nil)
            if let state {
                dockBar(state)
                    .padding(.horizontal, 12)
                    .transition(reduceMotion ? .opacity : .move(edge: .bottom).combined(with: .opacity))
            }
        }
        .animation(Theme.easeOut, value: state)
    }

    @ViewBuilder
    private func dockBar(_ state: DockState) -> some View {
        switch state {
        case .away:
            actionBar(title: "You're being skipped", detail: "You were away, so your turns are being skipped", button: "I'm back") {
                game.imBack()
            }
        case .roundOver(let title, let detail):
            actionBar(title: title, detail: detail, button: "Continue") { game.showRoundEnd = true }
        case .waiting(let text, let index):
            HStack(spacing: 10) {
                if let index, let player = room.players.first(where: { $0.index == index }) {
                    PlayerBadge(name: player.name, index: index, size: 28)
                } else {
                    ProgressView().controlSize(.small)
                }
                Text(text)
                    .font(Theme.text(15, .semibold))
                    .foregroundStyle(Theme.fg)
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
                if let typing = game.typing, typing.count > 0, index != nil { TypingDots(count: min(8, typing.count)) }
            }
            .padding(.horizontal, Theme.m)
            .frame(maxWidth: .infinity, minHeight: 56)
            .card(radius: Theme.isPlay ? 18 : 28)
            .accessibilityElement(children: .combine)
        }
    }

    private func actionBar(title: String, detail: String, button: String, action: @escaping () -> Void) -> some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(Theme.text(15, .semibold))
                    .foregroundStyle(Theme.fg)
                Text(detail)
                    .font(Theme.caption)
                    .foregroundStyle(Theme.secondary)
            }
            .lineLimit(2)
            .minimumScaleFactor(0.85)
            .frame(maxWidth: .infinity, alignment: .leading)
            Button(button, action: action)
                .buttonStyle(.primary)
                .fixedSize()
                .disabled(game.isBusy)
        }
        .padding(.leading, Theme.m)
        .padding(.trailing, 12)
        .padding(.vertical, 12)
        .modifier(ActionBarPlate())
    }

    // MARK: Connection

    @ViewBuilder
    private var connectionBanner: some View {
        if game.isOnline, !game.isConnected, !game.isClosed {
            HStack(spacing: Theme.s) {
                ProgressView().controlSize(.small)
                Text("Reconnecting…")
                    .font(Theme.captionStrong)
                    .foregroundStyle(Theme.fg)
            }
            .padding(.horizontal, 14)
            .frame(minHeight: 34)
            .chip()
            .transition(.opacity)
            .accessibilityElement(children: .combine)
        }
    }

    // MARK: Reactions

    private var reactionLayer: some View {
        ZStack(alignment: .bottomTrailing) {
            Color.clear
            ForEach(game.reactions) { reaction in
                FloatingReaction(reaction: reaction)
            }
        }
        .padding(.trailing, Theme.m)
        .padding(.bottom, 200)
        .allowsHitTesting(false)
    }

    // MARK: Pause cover and countdown

    /// Playground: the 3-2-1 on a block. The pause itself is a bottom card there.
    @ViewBuilder
    private var countdownLayer: some View {
        if let countdown {
            BlockFace(letter: "\(countdown)", kind: .purple, side: 120)
                .id(countdown)
                .transition(reduceMotion ? .opacity : .scale(scale: 0.6).combined(with: .opacity))
                .accessibilityElement()
                .accessibilityLabel("Resuming in \(countdown)")
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .allowsHitTesting(false)
                .animation(reduceMotion ? nil : Theme.Play.pop, value: countdown)
        }
    }

    @ViewBuilder
    private var pauseLayer: some View {
        if let paused = room.clock?.paused, room.status == .playing {
            cover { pauseCard(paused) }
                .accessibilityAddTraits(.isModal)
        } else if let countdown {
            cover {
                Text("\(countdown)")
                    .font(Theme.display(120, relativeTo: .largeTitle))
                    .foregroundStyle(Theme.fg)
                    .contentTransition(.numericText(countsDown: true))
                    .animation(reduceMotion ? nil : Theme.spring, value: countdown)
                    .accessibilityLabel("Resuming in \(countdown)")
            }
        }
    }

    private func cover(@ViewBuilder content: () -> some View) -> some View {
        ZStack {
            Rectangle().fill(.ultraThinMaterial).ignoresSafeArea()
            content().padding(Theme.l)
        }
        .transition(.opacity)
    }

    private func pauseCard(_ paused: ClockPause) -> some View {
        let turnPlayer = room.currentPlayer
        let myTurn = game.isLocal || turnPlayer?.id == game.playerId
        let left = ClockText.short((room.clock?.left ?? room.clock?.turnMs ?? 0) / 1000)
        let whose = myTurn && !game.isLocal ? "your turn" : "\(turnPlayer?.name ?? "their")'s turn"
        return VStack(spacing: Theme.m) {
            Image(systemName: paused.reason == "stalled" ? "hourglass" : paused.reason == "offline" ? "wifi.slash" : "pause.fill")
                .font(.system(size: 28, weight: .semibold))
                .foregroundStyle(Theme.fg)
                .frame(width: 64, height: 64)
                .chip()
                .accessibilityHidden(true)
            Text(paused.reason == "stalled" ? "Out of time" : "Paused")
                .font(Theme.heading)
                .foregroundStyle(Theme.fg)
                .accessibilityAddTraits(.isHeader)

            switch paused.reason {
            case "stalled":
                Text("\(room.players.count > 2 ? "None" : "Neither") of you entered a word in time. Want a little longer, or shall we reveal it?")
                    .pauseDetail()
                VStack(spacing: Theme.s) {
                    Button("Give us \(left)") { game.resume() }.buttonStyle(.primaryLarge)
                    Button("Reveal the word") { game.giveUp() }.buttonStyle(.outlineLarge)
                }
            case "offline":
                Text("\(paused.name) lost connection. The clock stopped for everyone.")
                    .pauseDetail()
                timeLeft(left, whose: whose)
                if myTurn {
                    Button("Resume") { game.resume() }.buttonStyle(.primaryLarge)
                } else {
                    // Only the people still here can move the game along.
                    Button("Skip their turn") { game.skipTurn() }.buttonStyle(.primaryLarge)
                }
            default:
                Text("\(paused.playerId == game.playerId && !game.isLocal ? "You" : paused.name) paused the game. The clock stopped for everyone.")
                    .pauseDetail()
                timeLeft(left, whose: whose)
                Button("Resume") { game.resume() }.buttonStyle(.primaryLarge)
            }
            Button("Leave game", action: close).buttonStyle(.ghost)
        }
        .disabled(game.isBusy)
        .frame(maxWidth: 360)
    }

    private func timeLeft(_ left: String, whose: String) -> some View {
        Text("\(left) left on \(whose)")
            .font(Theme.mono(14, relativeTo: .subheadline))
            .foregroundStyle(Theme.fg)
    }

    private func startCountdown() {
        countdownTask = Task {
            for beat in [3, 2, 1] {
                countdown = beat
                FX.play(.countdown)
                AccessibilityNotification.Announcement("\(beat)").post()
                try? await Task.sleep(for: .seconds(1))
                if Task.isCancelled { return }
            }
            countdown = nil
        }
    }

    // MARK: Pass and play

    /// Whoever should be holding the phone, once the last guess has finished
    /// turning over. Nil while there is nothing to hand over.
    private var handoverKey: String? {
        guard game.isLocal, room.status == .playing, game.revealingGuessId == nil else { return nil }
        return room.currentPlayer?.id
    }

    private func passPhone(to id: String?) {
        guard let id else {
            handover = nil
            return
        }
        guard id != holderId else { return }
        let hadHolder = holderId != nil
        holderId = id
        // The first player of a game already has the phone.
        if hadHolder, let player = room.player(id) { handover = player }
    }

    @ViewBuilder
    private var handoverLayer: some View {
        if let player = handover, game.isLocal, room.status == .playing {
            ZStack {
                BrandBackground()
                VStack(spacing: Theme.m) {
                    PlayerBadge(name: player.name, index: player.index, size: 84)
                    Text("Pass the phone to \(player.name)")
                        .font(Theme.heading)
                        .foregroundStyle(Theme.fg)
                        .multilineTextAlignment(.center)
                        .accessibilityAddTraits(.isHeader)
                    Text("Hand it over, then tap Ready when it's in their hands.")
                        .pauseDetail()
                    Button("Ready") {
                        FX.play(.tap)
                        handover = nil
                    }
                    .buttonStyle(.primaryLarge)
                    .padding(.top, Theme.s)
                }
                .padding(Theme.l)
                .frame(maxWidth: 360)
            }
            .transition(.opacity)
            .accessibilityAddTraits(.isModal)
        }
    }

    // MARK: VoiceOver

    private func announceTurn() {
        guard !game.isSolo, let player = game.activePlayer else { return }
        let text = game.isOnline && player.id == game.playerId ? "Your turn" : "\(player.name)'s turn"
        AccessibilityNotification.Announcement(text).post()
    }
}

/// The ground of a bar that stands in for the keyboard: a ringed surface with
/// a soft shadow in Paper, a white card on a hard edge in Playground.
private struct ActionBarPlate: ViewModifier {
    func body(content: Content) -> some View {
        if Theme.isPlay {
            content.skyCard()
        } else {
            content
                .background(RoundedRectangle(cornerRadius: 18, style: .continuous).fill(Theme.surface))
                .overlay(RoundedRectangle(cornerRadius: 18, style: .continuous).strokeBorder(Theme.gradient, lineWidth: 1.5))
                .shadow(color: .black.opacity(0.12), radius: 14, y: 6)
        }
    }
}

private extension Text {
    /// The explanatory line on the pause and hand-over covers.
    func pauseDetail() -> some View {
        font(Theme.body)
            .foregroundStyle(Theme.secondary)
            .multilineTextAlignment(.center)
            .fixedSize(horizontal: false, vertical: true)
    }
}

/// An emoji someone sent, drifting up with their badge and fading out.
private struct FloatingReaction: View {
    let reaction: Reaction

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var risen = false
    @State private var faded = false

    /// Spread them out so a burst doesn't stack on one spot.
    private var drift: CGFloat { CGFloat(abs(reaction.id.hashValue) % 5) * -14 }

    var body: some View {
        ZStack(alignment: .bottomTrailing) {
            if Theme.isPlay {
                // On a white disc, so the emoji never sits straight on the sky.
                Text(reaction.emoji).font(.system(size: 34))
                    .frame(width: 56, height: 56)
                    .background(Circle().fill(Theme.surface))
                    .background(Circle().fill(Theme.Play.lift).offset(y: 3))
                PlayerBadge(name: reaction.playerName, index: reaction.playerIndex, size: 22)
                    .offset(x: 6, y: 4)
            } else {
                Text(reaction.emoji).font(.system(size: 40))
                PlayerBadge(name: reaction.playerName, index: reaction.playerIndex, size: 20)
                    .overlay(Circle().strokeBorder(Theme.bg, lineWidth: 1.5))
                    .offset(x: 6, y: 4)
            }
        }
        .offset(x: drift, y: risen && !reduceMotion ? -220 : 0)
        .opacity(faded ? 0 : 1)
        .scaleEffect(risen || reduceMotion ? 1 : 0.6)
        .onAppear {
            withAnimation(.easeOut(duration: 2.4)) { risen = true }
            // Stays readable for most of the climb, then goes.
            withAnimation(.easeIn(duration: 0.7).delay(1.7)) { faded = true }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(reaction.playerName) reacted \(reaction.emoji)")
    }
}

#if DEBUG
#Preview("Duo") {
    @Previewable @State var brain = HunchBrain()
    GameView(game: .preview)
        .environment(Router())
        .environment(Profile.shared)
        .environment(brain)
}

#Preview("Solo") {
    @Previewable @State var brain = HunchBrain()
    GameView(game: .preview(.previewSolo))
        .environment(Router())
        .environment(Profile.shared)
        .environment(brain)
}

#Preview("Thread") {
    @Previewable @State var brain = HunchBrain()
    let thread = #""roundEndReason":null,"thread":{"step":1,"total":5,"phase":"words","lengths":[4,5,6,7,8],"#
        + #""slots":[{"word":"lime","status":"won","winnerName":"Sam"},null,null,null,null],"options":null,"pickedBy":[],"#
        + #""picks":null,"theme":null,"bonus":3}"#
    GameView(game: .sheetSample {
        $0.replacingOccurrences(of: #""status":"won""#, with: #""status":"playing""#)
            .replacingOccurrences(of: #""roundEndReason":null"#, with: thread)
    })
    .environment(Router())
    .environment(Profile.shared)
    .environment(brain)
}

#Preview("Round end") {
    @Previewable @State var brain = HunchBrain()
    GameView(game: .sheetSample())
        .environment(Router())
        .environment(Profile.shared)
        .environment(brain)
}
#endif
