import SwiftUI
import UIKit

// The fold: how the app gets from one look to the other. A wall of letter
// tiles in the look you are leaving covers the screen, the look changes
// underneath, every tile turns over into the new look, and the wall lifts.
//
// It runs in its own window above everything, so it covers the game and any
// sheet as well as the tabs, and nothing under it has to close first.
// With Reduce Motion the old screen cross-fades to the new one in 0.25 s.

/// Changes the look, with the fold. The look cards call `change(to:)`.
@Observable final class LookSwitch {
    static let shared = LookSwitch()

    /// True from the tap until the new look is fully uncovered.
    private(set) var isFolding = false

    /// The scene the fold covers, set by `lookFold()`.
    @ObservationIgnored fileprivate weak var scene: UIWindowScene?
    @ObservationIgnored private var cover: UIWindow?
    @ObservationIgnored private var watchdog: Task<Void, Never>?

    /// The fold's steps, in seconds from the tap.
    enum Timing {
        /// The wall of tiles fades in over the screen.
        static let coverIn = 0.16
        /// The look changes under the wall, and the tiles start to turn.
        static let change = 0.20
        /// One tile turning over.
        static let turn = 0.56
        /// Each tile starts this long after the one up and to the left of it.
        static let wave = 0.026
        /// The old page colour gives way to the new one.
        static let pageTurn = 0.34
        /// After the change, the page colour starts to clear, showing the screen between the tiles.
        static let clearAfter = 0.33
        static let clear = 0.42
        /// The tiles let go: quicker into Paper.
        static func leave(to look: Look) -> Double { look == .playground ? 0.20 : 0.09 }
        /// Under Reduce Motion: one cross-fade.
        static let crossFade = 0.25
        /// A fold that has not finished by now is taken down.
        static let limit = 7.0
    }

    func change(to look: Look) {
        let profile = Profile.shared
        guard profile.look != look, !isFolding else { return }
        guard let scene = scene ?? Self.frontScene else {
            profile.look = look
            return
        }
        isFolding = true
        if UIAccessibility.isReduceMotionEnabled {
            crossFade(to: look, in: scene)
        } else {
            fold(to: look, in: scene)
        }
        watchdog = Task { [weak self] in
            try? await Task.sleep(for: .seconds(Timing.limit))
            guard !Task.isCancelled else { return }
            // Never leave the app in between: make sure the look did change.
            if Profile.shared.look != look { Profile.shared.look = look }
            self?.finish(announce: look)
        }
    }

    private static var frontScene: UIWindowScene? {
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        return scenes.first { $0.activationState == .foregroundActive } ?? scenes.first
    }

    private func makeCover(in scene: UIWindowScene) -> UIWindow {
        let window = UIWindow(windowScene: scene)
        window.windowLevel = .alert + 1
        window.backgroundColor = .clear
        // The app may be pinned to light or dark; the cover has to agree with it.
        window.overrideUserInterfaceStyle = scene.keyWindow?.traitCollection.userInterfaceStyle ?? .unspecified
        return window
    }

    private func fold(to look: Look, in scene: UIWindowScene) {
        let window = makeCover(in: scene)
        let wall = LookFoldWall(from: Profile.shared.look, to: look) {
            Profile.shared.look = look
        } onDone: { [weak self] in
            self?.finish(announce: look)
        }
        let host = UIHostingController(rootView: wall)
        host.view.backgroundColor = .clear
        window.rootViewController = host
        // Shown, but never key: the keyboard and focus stay where they were.
        window.isHidden = false
        cover = window
    }

    /// A picture of the old screen laid over the new one and faded away.
    private func crossFade(to look: Look, in scene: UIWindowScene) {
        guard let picture = scene.keyWindow?.snapshotView(afterScreenUpdates: false) else {
            Profile.shared.look = look
            finish(announce: look)
            return
        }
        let window = makeCover(in: scene)
        let host = UIViewController()
        host.view.backgroundColor = .clear
        host.view.addSubview(picture)
        window.rootViewController = host
        window.isHidden = false
        cover = window
        Profile.shared.look = look
        UIView.animate(withDuration: Timing.crossFade, delay: 0.05, options: .curveEaseInOut) {
            picture.alpha = 0
        } completion: { [weak self] _ in
            // UIKit calls back on the main thread.
            MainActor.assumeIsolated { self?.finish(announce: look) }
        }
    }

    private func finish(announce look: Look) {
        guard isFolding else { return }
        watchdog?.cancel()
        watchdog = nil
        cover?.isHidden = true
        cover?.rootViewController = nil
        cover = nil
        isFolding = false
        UIAccessibility.post(notification: .screenChanged, argument: "\(look.title) look")
    }
}

extension View {
    /// Tells the fold which scene it covers. Apply once, at the root of the app.
    func lookFold() -> some View {
        background(FoldSceneReader().frame(width: 0, height: 0).accessibilityHidden(true))
    }
}

/// Finds the window scene this view is shown in and hands it to `LookSwitch`.
private struct FoldSceneReader: UIViewRepresentable {
    func makeUIView(context: Context) -> Probe { Probe() }
    func updateUIView(_ view: Probe, context: Context) {}

    final class Probe: UIView {
        override func didMoveToWindow() {
            super.didMoveToWindow()
            if let scene = window?.windowScene { LookSwitch.shared.scene = scene }
        }
    }
}

// MARK: The wall of tiles

/// The cover itself: a page colour and a full screen of tiles that turn over.
private struct LookFoldWall: View {
    let from: Look
    let to: Look
    /// Called once the screen is covered: change the look now.
    let onCovered: () -> Void
    let onDone: () -> Void

    @State private var oldPage = 0.0
    @State private var newPage = 0.0
    @State private var tilesIn = false
    @State private var turned = false
    @State private var tilesOut = false

    private typealias Timing = LookSwitch.Timing

    /// Five across, like a guess, in rows of words.
    private static let words = ["GUESS", "WORDS", "PAPER", "HUNCH", "BLOCK", "TILES", "CLUES", "HELLO", "PARTY", "SUNNY",
                                "CLOUD", "HILLS", "QUIET", "LIGHT", "WORLD", "MOONS"]
    private static let columns = 5

    var body: some View {
        GeometryReader { proxy in
            let size = proxy.size
            let gap: CGFloat = 6
            let side = ((min(size.width, 560) - gap * CGFloat(Self.columns + 1)) / CGFloat(Self.columns)).rounded(.down)
            let rows = max(1, Int((size.height / (side + gap)).rounded(.up)))
            let left = (size.width - side * CGFloat(Self.columns) - gap * CGFloat(Self.columns - 1)) / 2
            let top = (size.height - side * CGFloat(rows) - gap * CGFloat(rows - 1)) / 2
            // Into Playground the tiles spring a little past flat; into Paper they settle.
            let curve = to == .playground ? Animation.timingCurve(0.3, 1.25, 0.4, 1, duration: Timing.turn)
                                          : Animation.timingCurve(0.3, 0.9, 0.3, 1, duration: Timing.turn)
            ZStack(alignment: .topLeading) {
                FoldPage(look: to).opacity(newPage)
                FoldPage(look: from).opacity(oldPage)
                ForEach(0..<(rows * Self.columns), id: \.self) { index in
                    let row = index / Self.columns
                    let column = index % Self.columns
                    let word = Array(Self.words[row % Self.words.count])
                    FoldTile(turn: turned ? 1 : 0, letter: String(word[column]), status: Self.status(row: row, column: column),
                             side: side, from: from, to: to)
                        .animation(curve.delay(Double(row + column) * Timing.wave), value: turned)
                        .scaleEffect(tilesIn && !tilesOut ? 1 : 0.6)
                        .opacity(tilesIn && !tilesOut ? 1 : 0)
                        .offset(x: left + CGFloat(column) * (side + gap), y: top + CGFloat(row) * (side + gap))
                }
            }
            .frame(width: size.width, height: size.height, alignment: .topLeading)
            .task { await run(rows: rows) }
        }
        .ignoresSafeArea()
        // Taps wait until the new look is uncovered.
        .contentShape(Rectangle())
        .accessibilityHidden(true)
    }

    /// A spread of colours that never changes from one fold to the next.
    private static func status(row: Int, column: Int) -> TileStatus? {
        switch (row * 7 + column * 3 + row * column) % 5 {
        case 0, 3: .correct
        case 1: .present
        case 2: .absent
        default: nil
        }
    }

    private func run(rows: Int) async {
        withAnimation(.easeOut(duration: Timing.coverIn)) {
            oldPage = 1
            tilesIn = true
        }
        try? await Task.sleep(for: .seconds(Timing.coverIn))
        // The new page colour goes in under the old one while that is solid, so the screen never shows through half way.
        newPage = 1
        try? await Task.sleep(for: .seconds(Timing.change - Timing.coverIn))
        onCovered()
        withAnimation(.easeInOut(duration: Timing.pageTurn)) { oldPage = 0 }
        turned = true
        try? await Task.sleep(for: .seconds(Timing.clearAfter))
        withAnimation(.easeInOut(duration: Timing.clear)) { newPage = 0 }
        let lastTile = Double(rows - 1 + Self.columns - 1) * Timing.wave + Timing.turn
        try? await Task.sleep(for: .seconds(max(Timing.clear, lastTile - Timing.clearAfter) + 0.04))
        let leave = Timing.leave(to: to)
        withAnimation(.easeIn(duration: leave)) { tilesOut = true }
        try? await Task.sleep(for: .seconds(leave + 0.02))
        onDone()
    }
}

/// What is behind the tiles: Paper's page, or Playground's sky.
private struct FoldPage: View {
    let look: Look

    var body: some View {
        switch look {
        case .paper: PaperInk.page
        case .playground: LinearGradient(colors: [Theme.Play.skyTop, Theme.Play.skyBottom], startPoint: .top, endPoint: .bottom)
        }
    }
}

/// One tile turning over, top edge toward you: the old look's face until it
/// is edge on, the new look's after.
private struct FoldTile: View, Animatable {
    var turn: Double
    let letter: String
    let status: TileStatus?
    let side: CGFloat
    let from: Look
    let to: Look

    var animatableData: Double {
        get { turn }
        set { turn = newValue }
    }

    var body: some View {
        let over = turn >= 0.5
        face(over ? to : from)
            // The back of a turned tile would read upside down: turn its face back.
            .scaleEffect(y: over ? -1 : 1)
            .rotation3DEffect(.degrees(turn * 180), axis: (x: 1, y: 0, z: 0), perspective: 0.35)
    }

    @ViewBuilder
    private func face(_ look: Look) -> some View {
        switch look {
        case .playground:
            BlockFace(letter: letter, status: status, side: side)
        case .paper:
            Text(letter)
                .font(PaperInk.letter(side * 0.5))
                .foregroundStyle(status == nil ? PaperInk.ink : .white)
                .frame(width: side, height: side)
                .background(RoundedRectangle(cornerRadius: 3).fill(status.map(PaperInk.tile) ?? PaperInk.page))
                .overlay(RoundedRectangle(cornerRadius: 3).strokeBorder(status == nil ? PaperInk.typedBorder : .clear, lineWidth: 2))
        }
    }
}

#Preview("Fold to Playground") {
    LookFoldWall(from: .paper, to: .playground, onCovered: {}, onDone: {})
}

#Preview("Fold to Paper") {
    LookFoldWall(from: .playground, to: .paper, onCovered: {}, onDone: {})
}
