import SwiftUI

/// The celebration over a static screen: a short fall of paper confetti in
/// Paper, bursts of sparks from the winning row in Playground. Put it in an
/// overlay and bump `trigger` to start one. Draws nothing, and costs nothing,
/// in between, and nothing at all under Reduce Motion.
struct ConfettiView: View {
    let trigger: Int
    /// Playground: where the sparks fly from, as a share of this view.
    var origin = UnitPoint(x: 0.5, y: 0.4)

    var body: some View {
        if Theme.isPlay {
            SparksView(trigger: trigger, origin: origin)
        } else {
            PaperConfetti(trigger: trigger)
        }
    }
}

private struct PaperConfetti: View {
    let trigger: Int

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var burst: ConfettiBurst?

    var body: some View {
        ZStack {
            if let burst {
                // The timeline only exists while pieces are falling.
                TimelineView(.animation) { timeline in
                    Canvas { context, size in
                        burst.draw(in: &context, size: size, at: timeline.date)
                    }
                }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .ignoresSafeArea()
        .allowsHitTesting(false)
        .accessibilityHidden(true)
        .onChange(of: trigger) { old, new in
            guard new > old, !reduceMotion else { return }
            burst = ConfettiBurst()
        }
        .task(id: burst?.id) {
            guard burst != nil else { return }
            try? await Task.sleep(for: .seconds(ConfettiBurst.lifetime))
            if !Task.isCancelled { burst = nil }
        }
    }
}

/// One fall: the web game's `spawnConfetti` (56 pieces, 2s, gone by 2.2s).
private struct ConfettiBurst {
    struct Piece {
        /// Where it starts across the screen, 0 to 1.
        let x: Double
        let drift: Double
        /// Degrees turned by the time it lands.
        let spin: Double
        let delay: Double
        let color: Color
        let isRound: Bool
    }

    static let lifetime = 2.2
    private static let fall = 2.0
    private static let curve = UnitCurve.bezier(startControlPoint: UnitPoint(x: 0.2, y: 0.6),
                                                endControlPoint: UnitPoint(x: 0.4, y: 1))

    let id = UUID()
    let start = Date.now
    let pieces: [Piece] = (0..<56).map { index in
        Piece(x: .random(in: 0...1), drift: .random(in: -80...80), spin: .random(in: -450...450),
              delay: .random(in: 0...0.24), color: Theme.confetti[index % Theme.confetti.count],
              isRound: index % 3 == 2)
    }

    func draw(in context: inout GraphicsContext, size: CGSize, at date: Date) {
        let elapsed = date.timeIntervalSince(start)
        for piece in pieces {
            let time = (elapsed - piece.delay) / Self.fall
            guard time > 0, time < 1 else { continue }
            let progress = Self.curve.value(at: time)
            var layer = context
            layer.translateBy(x: piece.x * size.width + piece.drift * progress,
                              y: -20 + progress * (size.height * 1.05 + 20))
            layer.rotate(by: .degrees(piece.spin * progress))
            // Fades over the last stretch so nothing pops out of view.
            layer.opacity = min(1, (1 - time) / 0.15)
            let shape = piece.isRound
                ? Path(ellipseIn: CGRect(x: -4, y: -4, width: 8, height: 8))
                : Path(roundedRect: CGRect(x: -4, y: -6, width: 8, height: 12), cornerRadius: 2)
            layer.fill(shape, with: .color(piece.color))
        }
    }
}

#Preview {
    @Previewable @State var count = 0
    Button("Celebrate") { count += 1 }
        .buttonStyle(.primary)
        .padding()
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .brandBackground()
        .overlay { ConfettiView(trigger: count) }
}
