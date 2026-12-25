import SwiftUI

// The Playground board: every guess is a floor of letter blocks, stacked
// upward from the ground, with the row being typed on top and Hunch standing
// on that. The tower fills the frame it is given and sits on its bottom edge.
// When it outgrows the frame the top stays in view and the lower floors slide
// under the bottom edge; dragging down peeks at them.

private nonisolated enum TowerMetrics {
    /// The gap between blocks, as a share of a block's side.
    static let gapRatio: CGFloat = 0.07
    static let maxBlock: CGFloat = 64
    static let minBlock: CGFloat = 24
    /// Gutter on both sides of a multiplayer tower, so it stays centred.
    static let gutter: CGFloat = 30
    static let tag: CGFloat = 22
    /// Room kept above Hunch for a two-line speech bubble.
    static let bubble: CGFloat = 84
    /// The widest a bubble gets (`HunchBubble`), for keeping it on screen.
    static let bubbleWidth: CGFloat = 270
    static let ground: CGFloat = 6
    /// Floors that must fit under Hunch before the blocks shrink.
    static let floorsInView: CGFloat = 2.2
    /// Blocks stay at least this big when the width allows: lower floors
    /// scroll out of view before the letters get hard to read.
    static let readable: CGFloat = 44

    /// The landing on the first block comes this long after the reveal starts.
    static let runUp = 0.12
    /// How long one hop between blocks is in the air.
    static let hop = 0.205
}

private struct TowerLayout {
    var side: CGFloat
    var gap: CGFloat
    /// The width of Hunch's body.
    var hunch: CGFloat
    var pitch: CGFloat { side + gap }

    init(in size: CGSize, columns: Int, tagged: Bool, hat: Hat) {
        let count = CGFloat(max(columns, 1))
        let width = size.width - (tagged ? 2 * TowerMetrics.gutter : 0)
        var side = min(TowerMetrics.maxBlock, width / (count + TowerMetrics.gapRatio * (count - 1)))
        var hunch = min(66, max(44, side * 1.05))
        // A short frame: smaller blocks, so a few floors, Hunch and his bubble all stay in view.
        let fixed = TowerMetrics.bubble + HunchView.frame(size: hunch, hat: hat).height + TowerMetrics.ground
        let down = (size.height - fixed) / TowerMetrics.floorsInView
        if down < side {
            side = max(down, min(side, TowerMetrics.readable))
            hunch = min(hunch, max(44, side * 1.1))
        }
        self.side = max(TowerMetrics.minBlock, side.rounded(.down))
        self.gap = max(2, (self.side * TowerMetrics.gapRatio).rounded())
        self.hunch = hunch
    }
}

/// One floor of the tower. Its id is its row, so the row being typed becomes
/// the played guess in place.
private enum Floor: Identifiable {
    case played(Int, GuessEntry)
    case active(Int)
    /// The word, shown as a purple floor when the round was not solved.
    case answer(Int, String)

    var id: Int {
        switch self {
        case .played(let row, _), .active(let row), .answer(let row, _): row
        }
    }
}

/// How far the reveal has got: this many blocks of this guess have their colour.
private struct Landing: Equatable {
    var id: String
    var count: Int
}

/// Where Hunch hops during a reveal: from the middle to the first block,
/// along the word, and back to the middle.
private struct HopPath: Equatable {
    /// Stops across the floor, in block pitches from its centre.
    var stops: [Double] = [0, 0]
    /// How high each hop rises, in block sides.
    var heights: [Double] = [0]

    static let rest = HopPath()

    init() {}

    init(for guess: GuessEntry) {
        let count = guess.evaluation.count
        let middle = Double(count - 1) / 2
        stops = [0] + (0..<count).map { Double($0) - middle } + [0]
        // He jumps higher off a block that turned out right.
        heights = [0.4] + guess.evaluation.dropLast().map { $0 == .correct ? 0.7 : 0.45 } + [0.4]
    }
}

struct TowerView: View {
    let game: GameModel

    @Environment(HunchBrain.self) private var brain: HunchBrain?
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var landing: Landing?
    @State private var path = HopPath.rest
    /// How far along `path` Hunch is: 2.5 is half way through the third hop.
    @State private var progress = 0.0
    /// Hunch's movements: the brain's, plus the reveal's hops.
    @State private var cue = HunchCue()
    @State private var scrolled = false

    private enum Anchor { case top }

    private var floors: [Floor] {
        let room = game.room
        var floors = room.guesses.enumerated().map { Floor.played($0.offset, $0.element) }
        guard game.revealingGuessId == nil else { return floors }
        if room.status == .playing {
            floors.append(.active(floors.count))
        } else if room.status != .won, let word = room.targetWord, !word.isEmpty {
            floors.append(.answer(floors.count, word))
        }
        return floors
    }

    /// What should bring the top of the tower back into view.
    private var focus: [Int] {
        [game.room.guesses.count, game.input.count, game.revealingGuessId == nil ? 0 : 1, game.room.roundNumber]
    }

    var body: some View {
        GeometryReader { geo in
            let tagged = !game.isSolo
            let hat = brain?.hat ?? .bare
            let layout = TowerLayout(in: geo.size, columns: game.room.wordLength, tagged: tagged, hat: hat)
            let floors = floors
            let hunchHeight = brain == nil ? 0 : HunchView.frame(size: layout.hunch, hat: hat).height
            let height = TowerMetrics.bubble + hunchHeight + CGFloat(floors.count) * layout.pitch - layout.gap + TowerMetrics.ground
            let overflows = height > geo.size.height + 0.5

            ScrollViewReader { proxy in
                ScrollView(.vertical) {
                    VStack(spacing: 0) {
                        Color.clear.frame(height: TowerMetrics.bubble).id(Anchor.top)
                        if let brain {
                            hunch(brain, hat: hat, layout: layout, width: geo.size.width)
                                .zIndex(2)
                        }
                        VStack(spacing: layout.gap) {
                            ForEach(floors.reversed()) { floor in
                                FloorRow(game: game, floor: floor, layout: layout, tagged: tagged, landing: landing)
                                    .zIndex(isRevealing(floor) ? 1 : 0)
                                    // VoiceOver reads from the oldest guess up to the row being typed.
                                    .accessibilitySortPriority(Double(floors.count - floor.id))
                                    .transition(.identity)
                            }
                        }
                    }
                    .padding(.bottom, TowerMetrics.ground)
                    .frame(maxWidth: .infinity, minHeight: geo.size.height, alignment: .bottom)
                    .animation(reduceMotion ? nil : .spring(response: 0.4, dampingFraction: 0.72), value: floors.count)
                }
                .scrollIndicators(.hidden)
                .scrollBounceBehavior(.basedOnSize)
                // Hunch's jumps, his bubble and the sparks may pass the frame's edges.
                .scrollClipDisabled()
                .onScrollGeometryChange(for: Bool.self) { $0.contentOffset.y + $0.contentInsets.top > 1 } action: { _, now in
                    scrolled = now
                }
                .mask { fade(overflows: overflows) }
                .onChange(of: focus) {
                    withAnimation(reduceMotion ? nil : Theme.easeOut) { proxy.scrollTo(Anchor.top, anchor: .top) }
                }
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Board")
        .task(id: game.revealingGuessId) { await reveal() }
        .onChange(of: brain?.action) { old, new in
            guard let new else { return }
            for action in new.since(old?.count ?? new.count) { cue.send(action) }
        }
    }

    private func isRevealing(_ floor: Floor) -> Bool {
        if case .played(_, let guess) = floor { return guess.id == game.revealingGuessId }
        return false
    }

    /// Everything shows, past the frame too, except where floors run under
    /// the bottom edge (a soft fade) and, while peeking down, the top edge.
    private func fade(overflows: Bool) -> some View {
        VStack(spacing: 0) {
            if scrolled {
                LinearGradient(colors: [.clear, .black], startPoint: .top, endPoint: .bottom).frame(height: 28)
            }
            Color.black.padding(.top, scrolled ? 0 : -600)
            if overflows {
                LinearGradient(colors: [.black, .clear], startPoint: .top, endPoint: .bottom).frame(height: 40)
            }
        }
        .padding(.horizontal, -300)
        .padding(.bottom, overflows ? 0 : -300)
    }

    // MARK: Hunch

    /// Whose Hunch is on the tower: in a game with others, the player whose floor it is.
    private func tint(_ brain: HunchBrain) -> Color {
        guard !game.isSolo else { return brain.tint }
        let room = game.room
        if let id = game.revealingGuessId, let guess = room.guesses.first(where: { $0.id == id }) {
            return HunchBrain.tint(forPlayer: guess.playerIndex)
        }
        if room.status == .playing, !room.isWaitingForPlayers, let player = room.currentPlayer {
            return HunchBrain.tint(forPlayer: player.index)
        }
        return brain.tint
    }

    private func hunch(_ brain: HunchBrain, hat: Hat, layout: TowerLayout, width: CGFloat) -> some View {
        // The bubble follows him along the word, but never off the screen.
        let stop = path.stops[min(max(Int(progress.rounded()), 0), path.stops.count - 1)] * layout.pitch
        let reach = max(0, (width - TowerMetrics.bubbleWidth) / 2)
        let bubbleX = min(max(stop, -reach), reach)
        let tail = min(0.88, max(0.12, 0.5 + (stop - bubbleX) / 200))
        return HunchView(mood: brain.mood, tint: tint(brain), hat: hat, size: layout.hunch, action: cue, line: brain.line) {
            brain.poked()
        }
        .modifier(HopArc(progress: progress, path: path, pitch: layout.pitch, side: layout.side))
        .frame(maxWidth: .infinity)
        .overlay(alignment: .top) {
            HunchBubble(text: brain.line, tail: tail)
                .fixedSize()
                .alignmentGuide(.top) { $0[.bottom] + 2 }
                .offset(x: bubbleX)
                .animation(reduceMotion ? nil : .easeOut(duration: 0.2), value: bubbleX)
                .allowsHitTesting(false)
        }
        .accessibilitySortPriority(-1)
    }

    // MARK: The reveal

    /// Hunch hops along the guess and each block takes its colour as he
    /// lands on it, in step with the model's sounds (`Timing.flipStagger`).
    private func reveal() async {
        guard let id = game.revealingGuessId, let guess = game.room.guesses.first(where: { $0.id == id }) else {
            landing = nil
            await comeHome()
            return
        }
        let count = guess.evaluation.count
        landing = Landing(id: id, count: 0)
        let clock = ContinuousClock()
        let start = clock.now

        if reduceMotion {
            // No hops: the colours fade in, in order, at the same pace.
            for index in 0..<count {
                try? await clock.sleep(until: start + .seconds(Double(index) * Timing.flipStagger + 0.02))
                guard !Task.isCancelled else { return }
                withAnimation(.easeInOut(duration: 0.15)) { landing = Landing(id: id, count: index + 1) }
            }
            return
        }

        progress = 0
        path = HopPath(for: guess)
        // Let the new path land before anything moves along it.
        try? await Task.sleep(for: .milliseconds(16))
        for index in 0..<count {
            let landAt = Double(index) * Timing.flipStagger + TowerMetrics.runUp
            let length = index == 0 ? TowerMetrics.runUp - 0.02 : TowerMetrics.hop
            try? await clock.sleep(until: start + .seconds(landAt - length))
            guard !Task.isCancelled else { return }
            cue.send(.hop(0.34))
            withAnimation(.linear(duration: length)) { progress = Double(index + 1) }
            try? await clock.sleep(until: start + .seconds(landAt))
            guard !Task.isCancelled else { return }
            landing = Landing(id: id, count: index + 1)
        }
    }

    /// One last hop, back to the middle of the floor.
    private func comeHome() async {
        guard path != .rest else { return }
        if !reduceMotion {
            cue.send(.hop(0.4))
            withAnimation(.linear(duration: 0.26)) { progress = Double(path.stops.count - 1) }
            try? await Task.sleep(for: .seconds(0.3))
            guard !Task.isCancelled else { return }
        }
        progress = 0
        path = .rest
    }
}

/// Moves Hunch along a `HopPath`, rising and falling between its stops.
private struct HopArc: ViewModifier, Animatable {
    var progress: Double
    let path: HopPath
    let pitch: CGFloat
    let side: CGFloat

    var animatableData: Double {
        get { progress }
        set { progress = newValue }
    }

    func body(content: Content) -> some View {
        let last = path.stops.count - 1
        let at = min(max(progress, 0), Double(last))
        let hop = min(Int(at), last - 1)
        let part = at - Double(hop)
        let across = path.stops[hop] + (path.stops[hop + 1] - path.stops[hop]) * part
        let up = path.heights[min(hop, path.heights.count - 1)] * 4 * part * (1 - part)
        content.offset(x: across * pitch, y: -up * side)
    }
}

// MARK: Floors

private struct FloorRow: View {
    let game: GameModel
    let floor: Floor
    let layout: TowerLayout
    let tagged: Bool
    let landing: Landing?

    var body: some View {
        let side = layout.side
        HStack(spacing: 0) {
            // The gutter is kept on floors with no tag too, so every floor lines up.
            if tagged { Color.clear.frame(width: TowerMetrics.gutter, height: side).overlay { tag } }
            Group {
                switch floor {
                case .played(_, let guess):
                    let revealing = game.revealingGuessId == guess.id
                    PlayedFloor(guess: guess, layout: layout,
                                landed: revealing ? (landing?.id == guess.id ? landing?.count ?? 0 : 0) : guess.evaluation.count,
                                isWinning: game.winningGuessId == guess.id)
                case .active:
                    ActiveFloor(game: game, layout: layout)
                case .answer(_, let word):
                    HStack(spacing: layout.gap) {
                        ForEach(Array(word.enumerated()), id: \.offset) { index, letter in
                            BlockFace(letter: String(letter), kind: .purple, side: side)
                                .modifier(DropIn(index: index, count: word.count, side: side, from: 5))
                        }
                    }
                }
            }
            .transition(.identity)
            if tagged { Color.clear.frame(width: TowerMetrics.gutter, height: side) }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label)
    }

    private var label: String {
        switch floor {
        case .played(let row, _), .active(let row): BoardSpeech.row(row, in: game, tagged: tagged)
        case .answer(_, let word): "The word was \(word.uppercased())"
        }
    }

    /// Whose floor this is, as a small block in their colour.
    @ViewBuilder private var tag: some View {
        let room = game.room
        switch floor {
        case .played(_, let guess):
            PlayerBadge(name: guess.playerName, index: guess.playerIndex, size: TowerMetrics.tag).id(guess.id)
        case .active:
            if let player = room.currentPlayer, !room.isWaitingForPlayers {
                PlayerBadge(name: player.name, index: player.index, size: TowerMetrics.tag)
                    .id(player.id)
                    .transition(.scale.combined(with: .opacity))
            }
        case .answer:
            EmptyView()
        }
    }
}

/// A guess that has been played. While it is being revealed, the first
/// `landed` blocks have their colour; if it solved the word they then bounce.
private struct PlayedFloor: View {
    let guess: GuessEntry
    let layout: TowerLayout
    let landed: Int
    let isWinning: Bool

    var body: some View {
        HStack(spacing: layout.gap) {
            ForEach(Array(guess.letters.enumerated()), id: \.offset) { index, letter in
                PlayedBlock(letter: letter, status: status(index), index: index, side: layout.side,
                            coloured: index < landed, isWinning: isWinning)
            }
        }
        // The sparks fly over the neighbouring blocks.
        .overlay {
            HStack(spacing: layout.gap) {
                ForEach(Array(guess.letters.indices), id: \.self) { index in
                    let status = status(index)
                    LandingPuff(trigger: index < landed ? 1 : 0, tint: Theme.Play.tile(status),
                                count: status == .correct ? 12 : status == .present ? 7 : 0, side: layout.side)
                        .frame(width: layout.side, height: layout.side)
                }
            }
        }
    }

    private func status(_ index: Int) -> TileStatus {
        guess.evaluation.indices.contains(index) ? guess.evaluation[index] : .absent
    }
}

private struct Squash {
    var wide = 1.0
    var tall = 1.0
}

private struct Bounce {
    /// Rise as a fraction of the block's side; negative is up.
    var lift = 0.0
    var scale = 1.0
}

private struct PlayedBlock: View {
    let letter: String
    let status: TileStatus
    let index: Int
    let side: CGFloat
    let coloured: Bool
    let isWinning: Bool

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var lands = 0
    @State private var bounces = 0

    var body: some View {
        ZStack {
            if !coloured { BlockFace(letter: letter, kind: .typed, side: side) }
            BlockFace(letter: letter, status: status, side: side).opacity(coloured ? 1 : 0)
        }
        // Hunch lands on it: it gives, then springs back.
        .keyframeAnimator(initialValue: Squash(), trigger: lands) { content, value in
            content.scaleEffect(x: value.wide, y: value.tall, anchor: .bottom)
        } keyframes: { _ in
            KeyframeTrack(\.tall) {
                CubicKeyframe(0.86, duration: 0.07)
                SpringKeyframe(1, duration: 0.32, spring: .init(response: 0.22, dampingRatio: 0.42))
            }
            KeyframeTrack(\.wide) {
                CubicKeyframe(1.07, duration: 0.07)
                SpringKeyframe(1, duration: 0.32, spring: .init(response: 0.22, dampingRatio: 0.42))
            }
        }
        .keyframeAnimator(initialValue: Bounce(), trigger: bounces) { content, value in
            content.scaleEffect(value.scale).offset(y: value.lift * side)
        } keyframes: { _ in
            let wait = max(0.001, Double(index) * Timing.bounceStagger)
            let length = Timing.bounceDuration
            KeyframeTrack(\.lift) {
                LinearKeyframe(0, duration: wait)
                CubicKeyframe(-0.3, duration: length * 0.3)
                CubicKeyframe(0.05, duration: length * 0.25)
                CubicKeyframe(-0.05, duration: length * 0.2)
                CubicKeyframe(0, duration: length * 0.25)
            }
            KeyframeTrack(\.scale) {
                LinearKeyframe(1, duration: wait)
                CubicKeyframe(1.05, duration: length * 0.3)
                CubicKeyframe(0.97, duration: length * 0.25)
                CubicKeyframe(1, duration: length * 0.45)
            }
        }
        .onChange(of: coloured) { _, now in
            if now, !reduceMotion { lands += 1 }
        }
        .onChange(of: isWinning) { _, winning in
            if winning, !reduceMotion { bounces += 1 }
        }
    }
}

/// The floor being typed: glass blocks, the letters typed so far, and hint
/// letters showing faintly in the slots still empty.
private struct ActiveFloor: View {
    let game: GameModel
    let layout: TowerLayout
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let typed = game.input.map { String($0) }
        let ghosts = game.ghostLetters
        let count = game.room.wordLength
        // A refused guess sways the floor, fading out.
        let sway = Double(layout.side) * 0.13
        HStack(spacing: layout.gap) {
            ForEach(0..<count, id: \.self) { column in
                ActiveBlock(letter: typed.indices.contains(column) ? typed[column] : "", ghost: ghosts[column], side: layout.side)
                    .modifier(DropIn(index: column, count: count, side: layout.side, from: 1.3))
            }
        }
        .keyframeAnimator(initialValue: 0.0, trigger: reduceMotion ? 0 : game.shakes) { content, x in
            content.offset(x: x * sway)
        } keyframes: { _ in
            let step = Timing.shakeDuration / 6
            KeyframeTrack {
                CubicKeyframe(-1.0, duration: step / 2)
                CubicKeyframe(0.85, duration: step)
                CubicKeyframe(-0.7, duration: step)
                CubicKeyframe(0.5, duration: step)
                CubicKeyframe(-0.3, duration: step)
                CubicKeyframe(0.15, duration: step)
                CubicKeyframe(0.0, duration: step / 2)
            }
        }
    }
}

private struct ActiveBlock: View {
    let letter: String
    let ghost: String?
    let side: CGFloat
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var scale = 1.0

    var body: some View {
        ZStack {
            BlockFace(letter: ghost ?? "", kind: .glass, side: side).opacity(letter.isEmpty ? 1 : 0)
            if !letter.isEmpty { BlockFace(letter: letter, kind: .typed, side: side) }
        }
        .scaleEffect(scale, anchor: .bottom)
        .onChange(of: letter) { _, new in
            guard !reduceMotion else { return }
            // A letter lands with a knock; taking one away is a smaller one.
            scale = new.isEmpty ? 0.94 : 0.78
            withAnimation(.spring(response: 0.3, dampingFraction: 0.45)) { scale = 1 }
        }
        .onChange(of: ghost) { old, new in
            // A hint letter landing on the floor.
            guard old == nil, new != nil, letter.isEmpty, !reduceMotion else { return }
            scale = 0.6
            withAnimation(Theme.spring) { scale = 1 }
        }
    }
}

/// A block of a new floor falls from above and lands, the middle ones first.
private struct DropIn: ViewModifier {
    let index: Int
    let count: Int
    let side: CGFloat
    /// How far up it starts, in block sides.
    let from: CGFloat

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var landed = false

    func body(content: Content) -> some View {
        let down = landed || reduceMotion
        content
            .offset(y: down ? 0 : -side * from)
            .opacity(down ? 1 : 0)
            .onAppear {
                guard !landed else { return }
                let away = abs(Double(index) - Double(count - 1) / 2)
                withAnimation(.spring(response: 0.36, dampingFraction: 0.6).delay(0.06 * away)) { landed = true }
            }
    }
}

// MARK: Previews

#if DEBUG
private struct TowerPreview: View {
    let game: GameModel
    var height: CGFloat = 430
    @State private var brain = HunchBrain()

    var body: some View {
        VStack(spacing: 0) {
            Spacer(minLength: 0)
            TowerView(game: game)
                .frame(height: height)
                .padding(.horizontal, 12)
            KeyboardView(game: game)
        }
        .brandBackground()
        .worldQuiet(true)
        .environment(brain)
        .onAppear { brain.attach(game) }
    }
}

#Preview("Tower, solo") {
    TowerPreview(game: .preview(.previewSolo))
}

#Preview("Tower, two players") {
    TowerPreview(game: .preview(.preview))
}

#Preview("Tower, nine floors") {
    TowerPreview(game: .preview(.previewTall))
}

#Preview("Tower, eight letters") {
    TowerPreview(game: .preview(.previewLong))
}

#Preview("Tower, night") {
    TowerPreview(game: .preview(.previewSolo))
        .preferredColorScheme(.dark)
}

#Preview("Tower, short frame") {
    TowerPreview(game: .preview(.previewTall), height: 280)
}
#endif
