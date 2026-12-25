import SwiftUI

/// The opening moment. It starts as an exact copy of the launch screen (the
/// green G tile on paper), then the rest of the name flips in beside it and
/// the app fades up from underneath.
///
/// In Playground the paper lifts off the meadow instead: the name drops in as
/// blocks standing on the grass, and Hunch waves from the top of them.
struct SplashView: View {
    /// Called when the splash has finished and should be removed.
    let done: () -> Void

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var stage = 0
    @State private var wave = HunchCue()

    private static let top: [(String, TileStatus)] = [("G", .correct), ("U", .absent), ("E", .present), ("S", .correct), ("S", .correct)]
    private static let bottom: [(String, TileStatus)] = [("W", .absent), ("O", .correct), ("R", .present), ("K", .correct)]
    /// The launch image is 96 points; the wordmark tiles settle at this size.
    private static let tile: CGFloat = 52

    var body: some View {
        Group {
            if Theme.isPlay { meadow } else { page }
        }
        .accessibilityElement()
        .accessibilityLabel("Guesswork")
        .task {
            try? await Task.sleep(for: .seconds(0.25))
            withAnimation(reduceMotion ? .easeOut(duration: 0.2) : Theme.easeOut) { stage = 1 }
            if Theme.isPlay, !reduceMotion { wave.send(.wave(2)) }
            try? await Task.sleep(for: .seconds(reduceMotion ? 0.3 : 0.75))
            withAnimation(.easeOut(duration: 0.3)) { stage = 2 }
            try? await Task.sleep(for: .seconds(0.7))
            done()
        }
    }

    // MARK: Playground

    private var meadow: some View {
        let hunch: CGFloat = 54
        let gap: CGFloat = 5
        let figure = HunchView.frame(size: hunch, hat: HunchStore.shared.hat)
        let stack = figure.height + Self.tile * 2 + gap
        return ZStack {
            BrandBackground()
            GeometryReader { proxy in
                // The blocks stand on the scene's own ground line, so Home's meadow is already in place behind them.
                let ground = WorldScene.groundY(in: proxy.size)
                VStack(spacing: 0) {
                    HunchView(mood: .joy, tint: Theme.Play.purple, hat: HunchStore.shared.hat, size: hunch, action: wave, still: reduceMotion)
                        .opacity(stage >= 1 ? 1 : 0)
                    VStack(spacing: gap) {
                        ForEach(Array(HunchStage.logo.enumerated()), id: \.offset) { line, row in
                            HStack(spacing: gap) {
                                ForEach(Array(row.enumerated()), id: \.offset) { index, block in
                                    BlockFace(letter: block.letter, kind: block.kind, side: Self.tile)
                                        .offset(y: stage >= 1 || reduceMotion ? 0 : -260)
                                        .opacity(stage >= 1 ? 1 : 0)
                                        .animation(reduceMotion ? .easeOut(duration: 0.2)
                                                                : .spring(response: 0.42, dampingFraction: 0.6).delay(Double(index) * 0.05 + Double(1 - line) * 0.12),
                                                   value: stage)
                                }
                            }
                        }
                    }
                }
                .frame(width: proxy.size.width, height: stack)
                .position(x: proxy.size.width / 2, y: ground - stack / 2)

                Text("A word game, turn by turn")
                    .eyebrow()
                    .skyLabel()
                    .fixedSize()
                    .opacity(stage >= 2 ? 1 : 0)
                    .position(x: proxy.size.width / 2, y: ground + 44)
            }
            .ignoresSafeArea()

            // The launch screen, exactly: its paper and its mark, lifting away.
            Color("LaunchBackground")
                .ignoresSafeArea()
                .opacity(stage >= 1 ? 0 : 1)
            Image("LaunchMark")
                .resizable()
                .frame(width: 96, height: 96)
                .opacity(stage >= 1 ? 0 : 1)
                .scaleEffect(stage >= 1 ? Self.tile / 96 : 1)
                .accessibilityHidden(true)
        }
    }

    // MARK: Paper

    private var page: some View {
        ZStack {
            BrandBackground()
            VStack(spacing: 6) {
                row(Self.top, offset: 0)
                row(Self.bottom, offset: Self.top.count)
                Text("A word game, turn by turn")
                    .eyebrow()
                    .padding(.top, Theme.m)
                    .opacity(stage >= 2 ? 1 : 0)
            }
            .opacity(stage >= 1 ? 1 : 0)

            // The launch screen's mark, which shrinks into the first tile.
            Image("LaunchMark")
                .resizable()
                .frame(width: 96, height: 96)
                .opacity(stage >= 1 ? 0 : 1)
                .scaleEffect(stage >= 1 ? Self.tile / 96 : 1)
                .accessibilityHidden(true)
        }
    }

    private func row(_ letters: [(String, TileStatus)], offset: Int) -> some View {
        HStack(spacing: 6) {
            ForEach(Array(letters.enumerated()), id: \.offset) { index, item in
                MiniTile(letter: item.0, status: item.1, size: Self.tile)
                    .rotation3DEffect(.degrees(stage >= 1 || reduceMotion ? 0 : -90), axis: (x: 1, y: 0, z: 0), perspective: 0.2)
                    .animation(reduceMotion ? nil : .easeOut(duration: 0.42).delay(Double(offset + index) * 0.05), value: stage)
            }
        }
    }
}

#Preview("Splash") {
    SplashView {}
}
