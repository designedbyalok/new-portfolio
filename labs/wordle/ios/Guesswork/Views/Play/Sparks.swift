import SwiftUI

/// The Playground celebration: bursts of little squares thrown up from the
/// winning row, in place of Paper's confetti. Put it in an overlay and bump
/// `trigger` to start one. Draws nothing, and costs nothing, in between, and
/// nothing at all under Reduce Motion.
struct SparksView: View {
    let trigger: Int
    /// Where the winning row is, as a share of this view.
    var origin: UnitPoint = UnitPoint(x: 0.5, y: 0.4)
    /// The width of one block in points; nil sizes it from the view's width.
    var unit: CGFloat?

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var show: SparkShow?

    var body: some View {
        ZStack {
            if let show {
                // The timeline only exists while sparks are in the air.
                TimelineView(.animation) { timeline in
                    Canvas { context, size in
                        show.draw(in: context, at: timeline.date,
                                  origin: CGPoint(x: size.width * origin.x, y: size.height * origin.y),
                                  unit: Double(unit ?? min(size.width, 560) / 8))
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
            show = .win()
        }
        .task(id: show?.id) {
            guard let show else { return }
            try? await Task.sleep(for: .seconds(show.length))
            if !Task.isCancelled { self.show = nil }
        }
    }
}

/// The small puff of sparks when a block lands and takes its colour. Overlay
/// it on the block and bump `trigger`; it draws past the block's edges.
/// The web throws 12 for a correct letter, 7 for a present one, none for absent.
struct LandingPuff: View {
    let trigger: Int
    var tint: Color = .white
    var count = 7
    /// The block's width in points.
    var side: CGFloat = 48

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var show: SparkShow?

    var body: some View {
        Color.clear
            .overlay {
                if let show {
                    TimelineView(.animation) { timeline in
                        Canvas { context, size in
                            show.draw(in: context, at: timeline.date,
                                      origin: CGPoint(x: size.width / 2, y: size.height / 2), unit: Double(side))
                        }
                    }
                    // Room for the sparks to fly; an overlay may spill past its view.
                    .frame(width: side * 7, height: side * 7)
                }
            }
            .allowsHitTesting(false)
            .accessibilityHidden(true)
            .onChange(of: trigger) { old, new in
                guard new > old, !reduceMotion, count > 0 else { return }
                show = .landing(tint: tint, count: count)
            }
            .task(id: show?.id) {
                guard let show else { return }
                try? await Task.sleep(for: .seconds(show.length))
                if !Task.isCancelled { self.show = nil }
            }
    }
}

// MARK: The sparks

private extension Color {
    init(spark hex: UInt32) {
        self.init(.sRGB, red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255,
                  blue: Double(hex & 0xFF) / 255, opacity: 1)
    }
}

/// The web world's spark colours (`client/world.js`).
private enum SparkColors {
    static let row: [Color] = [Color(spark: 0xFFC933), Color(spark: 0xFF5C8A), .white, Color(spark: 0x8B5CFF)]
    static let finale: [Color] = [Color(spark: 0xFFC933), Color(spark: 0xFF5C8A), Color(spark: 0x3B8BFF), Color(spark: 0x2FB86E), .white]
    static let pairs: [[Color]] = [
        [Color(spark: 0xFF5C8A), Color(spark: 0xFFD24A)],
        [Color(spark: 0x3B8BFF), .white],
        [Color(spark: 0x2FB86E), Color(spark: 0xFFD24A)],
    ]
}

/// One square. Positions are in blocks, y up, from the show's origin; its
/// path is worked out from the time alone, so nothing is stepped per frame.
private struct Spark {
    let born: Double
    let life: Double
    let x: Double
    let y: Double
    let vx: Double
    let vy: Double
    let turn: Double
    let spin: Double
    let size: Double
    let color: Color
}

private struct SparkShow {
    /// The web's numbers: 0.13-block squares falling at 9.5 blocks/s².
    private static let side = 0.13
    private static let gravity = 9.5

    let id = UUID()
    let start = Date.now
    private var sparks: [Spark] = []
    /// When the last spark is gone, in seconds from the start.
    private(set) var length = 0.0

    private mutating func burst(x: Double, y: Double, colors: [Color], count: Int = 10,
                                power: Double = 3.2, up: Double = 2.4, after delay: Double = 0) {
        for i in 0..<count {
            let angle = Double.random(in: 0..<(2 * .pi))
            let speed = Double.random(in: 0.4...1) * power
            let life = Double.random(in: 0.6...1.15)
            sparks.append(Spark(born: delay, life: life, x: x, y: y,
                                vx: cos(angle) * speed, vy: sin(angle) * speed * 0.8 + up,
                                turn: .random(in: 0...6), spin: .random(in: -9...9),
                                size: .random(in: 0.7...1.5), color: colors[i % colors.count]))
            length = max(length, delay + life)
        }
    }

    /// The win: the row pops block by block, a few bursts overhead, then
    /// three big ones on the fanfare's last chord (1.15 s in).
    static func win() -> SparkShow {
        var show = SparkShow()
        for i in 0..<5 {
            show.burst(x: (Double(i) - 2) * 1.07, y: 0.7, colors: SparkColors.row, count: 9, power: 4, up: 4, after: Double(i) * 0.08)
        }
        for i in 0..<5 {
            show.burst(x: .random(in: -2.6...2.6), y: .random(in: 1.5...3.6), colors: SparkColors.pairs[i % 3],
                       count: 22, power: 4.6, up: 0.6, after: 0.35 + Double(i) * 0.33)
        }
        for x in [-2.0, 0, 2] {
            show.burst(x: x, y: 1.6, colors: SparkColors.finale, count: 24, power: 6.5, up: 3.4, after: 1.15)
        }
        return show
    }

    /// A block landing: its colour and white, from just above its middle.
    static func landing(tint: Color, count: Int) -> SparkShow {
        var show = SparkShow()
        show.burst(x: 0, y: 0.1, colors: [tint, .white], count: count)
        return show
    }

    func draw(in context: GraphicsContext, at date: Date, origin: CGPoint, unit: Double) {
        let elapsed = date.timeIntervalSince(start)
        for spark in sparks {
            let t = elapsed - spark.born
            guard t > 0, t < spark.life else { continue }
            // Shrinks away over its last 0.4 s, as the web's do.
            let side = Self.side * spark.size * unit * min(1, (spark.life - t) * 2.5)
            var layer = context
            layer.translateBy(x: origin.x + (spark.x + spark.vx * t) * unit,
                              y: origin.y - (spark.y + spark.vy * t - Self.gravity / 2 * t * t) * unit)
            layer.rotate(by: .radians(spark.turn + spark.spin * t))
            layer.fill(Path(roundedRect: CGRect(x: -side / 2, y: -side / 2, width: side, height: side), cornerRadius: side * 0.22),
                       with: .color(spark.color))
        }
    }
}

#Preview("Win") {
    @Previewable @State var count = 0
    Button("Celebrate") { count += 1 }
        .buttonStyle(.borderedProminent)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom)
        .padding(.bottom, 80)
        .background(WorldScene())
        .overlay { SparksView(trigger: count) }
}

#Preview("Landing") {
    @Previewable @State var count = 0
    Button { count += 1 } label: {
        RoundedRectangle(cornerRadius: 11, style: .continuous)
            .fill(Color(spark: 0x2FB86E))
            .frame(width: 60, height: 60)
            .overlay { LandingPuff(trigger: count, tint: Color(spark: 0x2FB86E), count: 12, side: 60) }
    }
    .buttonStyle(.plain)
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(WorldScene(still: true))
}
