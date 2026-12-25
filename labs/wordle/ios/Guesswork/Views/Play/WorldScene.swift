import SwiftUI

/// The Playground world: sky, sun or moon, mountains, hills, the windmill,
/// trees, clouds and balloons, drawn flat in layers with the web game's
/// positions and colours. It sits behind every Playground screen.
///
/// Day in the light scheme, night in dark; `SkyClock` turns one into the other.
/// Everything is a function of the clock, so several scenes on screen agree
/// and nothing is stored per frame.
struct WorldScene: View {
    /// Where things stand: the fraction of the height at which the tower's
    /// base (and Hunch's feet) meet the meadow. The crest of the hill shows
    /// just above it, so things placed on this line look planted.
    static let groundLine: CGFloat = 0.62

    private let ground: CGFloat?
    private let quiet: Bool?
    private let height: Double?
    private let night: Double?
    private let still: Bool

    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.scenePhase) private var phase
    @Environment(\.worldGround) private var sharedGround
    @Environment(\.worldQuiet) private var sharedQuiet
    @Environment(\.worldHeight) private var sharedHeight
    @State private var onScreen = true

    /// Each argument left out is read from the environment (`worldGround`,
    /// `worldQuiet`, `worldHeight`), so a screen can steer the scene that
    /// `brandBackground()` made for it.
    /// - Parameters:
    ///   - ground: the ground line as a fraction of the height.
    ///   - quiet: during a round, everything but sky, hills and two trees steps away.
    ///   - height: floors climbed above the meadow; the land sinks and the sky deepens.
    ///   - night: a fixed time of day, 0 (day) to 1 (night), for pictures.
    ///   - still: one unmoving frame, as under Reduce Motion.
    init(ground: CGFloat? = nil, quiet: Bool? = nil, height: Double? = nil, night: Double? = nil, still: Bool = false) {
        self.ground = ground
        self.quiet = quiet
        self.height = height
        self.night = night
        self.still = still
    }

    var body: some View {
        let calm = reduceMotion || still
        Group {
            if calm {
                picture(night: night ?? restingNight, time: Self.stillTime, calm: true)
            } else {
                TimelineView(.animation(minimumInterval: 1.0 / 30, paused: phase != .active || !onScreen)) { timeline in
                    picture(night: night ?? liveNight(at: timeline.date),
                            time: timeline.date.timeIntervalSinceReferenceDate, calm: false)
                }
            }
        }
        .ignoresSafeArea()
        .allowsHitTesting(false)
        .accessibilityHidden(true)
        .onAppear { onScreen = true }
        .onDisappear { onScreen = false }
        .onChange(of: scheme, initial: true) { old, new in
            // The first call only lines the clock up; a real change turns the sky.
            SkyClock.shared.follow(night: new == .dark, animated: old != new && !calm)
        }
    }

    /// A moment when the drifting clouds and balloons leave the sun in clear sky.
    private static let stillTime = 1360.0

    private var target: Double { scheme == .dark ? 1 : 0 }

    /// The clock speaks for this scene unless it is set for the other scheme
    /// (two previews side by side, say).
    private var followsClock: Bool { SkyClock.shared.pending || SkyClock.shared.to == target }

    private var restingNight: Double { followsClock ? SkyClock.shared.to : target }

    private func liveNight(at date: Date) -> Double {
        followsClock ? SkyClock.shared.night(at: date) : target
    }

    private func picture(night: Double, time: Double, calm: Bool) -> some View {
        let quiet = self.quiet ?? sharedQuiet
        let lift = max(0, height ?? sharedHeight)
        let line = Double(ground ?? sharedGround ?? Self.groundLine)
        return WorldPicture(time: time, night: night, quiet: quiet ? 1 : 0, lift: lift, ground: line,
                            calm: calm, pressed: SkyClock.shared.pressed)
            .animation(calm ? nil : .easeInOut(duration: 1), value: quiet)
            .animation(calm ? nil : .smooth(duration: 0.8), value: lift)
            .animation(calm ? nil : .smooth(duration: 0.6), value: line)
    }
}

// MARK: Layout guides

extension WorldScene {
    /// The y of the ground line in a scene of this size.
    static func groundY(in size: CGSize, ground: CGFloat = groundLine) -> CGFloat {
        size.height * ground
    }

    /// Points per world unit; one block of the web's tower is one unit wide.
    /// The world shrinks when the ground is raised so the sun keeps clear sky.
    static func unit(in size: CGSize, ground: CGFloat = groundLine) -> CGFloat {
        let spot = skySpot(in: size)
        let fit = min(size.width, 560) / 8
        let room = (size.height * ground - spot.center.y - spot.radius) / 4.6
        return max(12, min(fit, room))
    }

    /// Where the sun (or moon) hangs, for placing `SkyButton` over it.
    static func skySpot(in size: CGSize) -> (center: CGPoint, radius: CGFloat) {
        let short = size.height < 700
        let wide = size.width >= 700
        let radius: CGFloat = short ? 23 : wide ? 40 : 31
        return (CGPoint(x: size.width * (short ? 0.885 : 0.81), y: short ? 88 : 118), radius)
    }
}

extension EnvironmentValues {
    /// The ground line for the scene behind this view; nil keeps `WorldScene.groundLine`.
    @Entry var worldGround: CGFloat? = nil
    /// True during a round: the scene clears to sky, hills and two trees.
    @Entry var worldQuiet: Bool = false
    /// Floors climbed above the meadow.
    @Entry var worldHeight: Double = 0
}

extension View {
    /// Moves the ground line of the scene behind this view (apply after `brandBackground()`).
    func worldGround(_ fraction: CGFloat?) -> some View { environment(\.worldGround, fraction) }
    /// Clears the scene behind this view for a round.
    func worldQuiet(_ quiet: Bool) -> some View { environment(\.worldQuiet, quiet) }
    /// Tells the scene behind this view how high the tower has grown, in floors.
    func worldHeight(_ floors: Double) -> some View { environment(\.worldHeight, floors) }
}

// MARK: One frame

/// What one frame depends on.
private struct Shot {
    var time: Double
    var night: Double
    var quiet: Double
    var lift: Double
    var ground: Double
    var calm: Bool
    var pressed: Bool
}

/// The canvas. Quiet, lift and ground animate through SwiftUI; time and night
/// arrive already resolved.
private struct WorldPicture: View, Animatable {
    var time: Double
    var night: Double
    var quiet: Double
    var lift: Double
    var ground: Double
    var calm: Bool
    var pressed: Bool

    var animatableData: AnimatablePair<Double, AnimatablePair<Double, Double>> {
        get { AnimatablePair(quiet, AnimatablePair(lift, ground)) }
        set {
            quiet = newValue.first
            lift = newValue.second.first
            ground = newValue.second.second
        }
    }

    var body: some View {
        let shot = Shot(time: time, night: night, quiet: quiet, lift: lift, ground: ground, calm: calm, pressed: pressed)
        Canvas(opaque: true) { context, size in
            Painter.draw(&context, size: size, shot: shot)
        }
    }
}

// MARK: Colour

nonisolated private struct RGB {
    var r: Double
    var g: Double
    var b: Double

    init(_ hex: UInt32) {
        r = Double((hex >> 16) & 0xFF) / 255
        g = Double((hex >> 8) & 0xFF) / 255
        b = Double(hex & 0xFF) / 255
    }

    init(r: Double, g: Double, b: Double) {
        self.r = r
        self.g = g
        self.b = b
    }

    static let white = RGB(0xFFFFFF)

    func mix(_ other: RGB, _ t: Double) -> RGB {
        RGB(r: r + (other.r - r) * t, g: g + (other.g - g) * t, b: b + (other.b - b) * t)
    }

    /// Tinting, as a light would.
    func times(_ tint: RGB) -> RGB { RGB(r: r * tint.r, g: g * tint.g, b: b * tint.b) }

    func color(_ opacity: Double = 1) -> Color { Color(.sRGB, red: r, green: g, blue: b, opacity: opacity) }
}

/// The web scene's colours (`client/scenery.js`).
nonisolated private enum Palette {
    // Sky by height climbed: top and bottom of the gradient.
    static let heights: [Double] = [0, 5, 10, 15, 21]
    static let dayTop = [RGB(0x4DB5FF), RGB(0x3C93FF), RGB(0x6A5CF0), RGB(0x2B1A78), RGB(0x0D0628)]
    static let dayLow = [RGB(0xD9F4FF), RGB(0xB5E2FF), RGB(0xFFB3CF), RGB(0xB25BE0), RGB(0x35186E)]
    static let nightTop = [RGB(0x1A1152), RGB(0x180F50), RGB(0x170C49), RGB(0x0F0734), RGB(0x080319)]
    static let nightLow = [RGB(0x7A4FC4), RGB(0x5F3FB8), RGB(0x4B2EA6), RGB(0x33207C), RGB(0x1E0F4C)]
    static let duskTop = RGB(0x6B46C8)
    static let duskLow = RGB(0xFF8F55)

    // What night and dusk do to things.
    static let nightLand = RGB(0x7FA0DC)
    static let duskLand = RGB(0xFFC79C)
    static let nightToy = RGB(0xB9B4EE)
    static let nightPeak = RGB(0x5A49A8)
    static let cloudNight = RGB(0x9C84E6)
    static let cloudQuietDay = RGB(0xB5DCFF)
    static let cloudQuietNight = RGB(0x5B41AC)
    static let cloudDusk = RGB(0xFFA98A)

    static let star = RGB(0xFFF6D6)
    static let cloudBelly = RGB(0xC3CCFB)
    static let glass = RGB(0x7FB6D9)
    static let lamp = RGB(0xFFC552)
    static let sailWood = RGB(0x8F5C36)
    static let bird = RGB(0x3A4A7A)
    static let firefly = RGB(0xFFEB7A)
    static let rope = RGB(0xE9DCC8)

    static let sun = RGB(0xFFD23E)
    static let sunEdge = RGB(0xFFB62A)
    static let sunRay = RGB(0xFFB52E)
    static let sunInk = RGB(0x6B3A00)
    static let sunBlush = RGB(0xFF8A5C)
    static let moon = RGB(0xF1EAFF)
    static let moonEdge = RGB(0xCFC2F5)
    static let moonCrater = RGB(0xCDBFF0)
    static let moonInk = RGB(0x5A4794)

    private static func at(_ list: [RGB], _ height: Double) -> RGB {
        var i = 0
        while i < list.count - 2, height > heights[i + 1] { i += 1 }
        let t = min(max((height - heights[i]) / (heights[i + 1] - heights[i]), 0), 1)
        return list[i].mix(list[i + 1], t)
    }

    static func sky(height: Double, night: Double) -> (top: RGB, low: RGB) {
        let dusk = sin(.pi * night)
        let top = at(dayTop, height).mix(at(nightTop, height), night).mix(duskTop, dusk * 0.5)
        let low = at(dayLow, height).mix(at(nightLow, height), night)
            .mix(duskLow, dusk * 0.85 * min(max(1 - height / 14, 0), 1))
        return (top, low)
    }
}

// MARK: Geometry helpers

/// The web's camera, flattened: things further back are smaller and sit
/// nearer eye level. Output is in world units with y pointing down the
/// screen, measured from the tower's base.
nonisolated private enum Lens {
    static let distance = 35.0
    static let eye = 3.0

    static func scale(_ z: Double) -> Double { distance / (distance - z) }

    static func point(_ x: Double, _ y: Double, _ z: Double) -> CGPoint {
        let s = scale(z)
        return CGPoint(x: x * s, y: -((y - eye) * s + eye))
    }
}

/// The web's seeded generator, so the meadow never reshuffles itself.
nonisolated private struct Dice {
    var seed = 7

    mutating func roll(_ low: Double, _ high: Double) -> Double {
        seed = (seed * 16807) % 2_147_483_647
        return low + Double(seed) / 2_147_483_647 * (high - low)
    }
}

// Shapes are written with y up, as in the web source, and flipped here.

private nonisolated func polygon(_ points: [(Double, Double)]) -> Path {
    var path = Path()
    path.addLines(points.map { CGPoint(x: $0.0, y: -$0.1) })
    path.closeSubpath()
    return path
}

private nonisolated func oval(_ x: Double, _ y: Double, _ rx: Double, _ ry: Double? = nil) -> Path {
    let ry = ry ?? rx
    return Path(ellipseIn: CGRect(x: x - rx, y: -y - ry, width: rx * 2, height: ry * 2))
}

/// A box centred on a point.
private nonisolated func slab(_ x: Double, _ y: Double, _ w: Double, _ h: Double, corner: Double = 0) -> Path {
    Path(roundedRect: CGRect(x: x - w / 2, y: -y - h / 2, width: w, height: h),
         cornerRadius: min(corner, min(w, h) / 2))
}

/// The top half of an ellipse, standing on its flat side.
private nonisolated func dome(_ x: Double, _ y: Double, _ rx: Double, _ ry: Double, steps: Int = 24) -> Path {
    polygon((0...steps).map { step in
        let a = Double.pi * Double(step) / Double(steps)
        return (x + cos(a) * rx, y + sin(a) * ry)
    })
}

/// An open arc, for smiles and closed eyes.
private nonisolated func arc(_ x: Double, _ y: Double, _ r: Double, from: Double, to: Double) -> Path {
    var path = Path()
    path.addLines((0...12).map { step in
        let a = from + (to - from) * Double(step) / 12
        return CGPoint(x: x + cos(a) * r, y: -(y + sin(a) * r))
    })
    return path
}

private nonisolated func merged(_ paths: [Path]) -> Path {
    var all = Path()
    for path in paths { all.addPath(path) }
    return all
}

/// A shape with the web's two-colour paint: bottom, then top.
nonisolated private struct Part {
    let path: Path
    let top: RGB
    let bottom: RGB
    let y0: CGFloat
    let y1: CGFloat
    let isFlat: Bool

    init(_ path: Path, _ bottom: UInt32, _ top: UInt32? = nil, span: ClosedRange<Double>? = nil) {
        self.path = path
        self.bottom = RGB(bottom)
        self.top = RGB(top ?? bottom)
        isFlat = top == nil
        let box = path.boundingRect
        y0 = span.map { CGFloat($0.lowerBound) } ?? box.minY
        y1 = span.map { CGFloat($0.upperBound) } ?? box.maxY
    }
}

// MARK: The model, built once

nonisolated private enum Model {
    // Hills: centre, then half-widths. Flattened half-domes.
    private static let hills: [(x: Double, y: Double, z: Double, sx: Double, sy: Double, sz: Double)] = [
        (0, -9, -2, 26, 9, 12), (-13, -5.4, -14, 15, 8.4, 6), (12, -6, -17, 16, 10, 6), (2, -7, -26, 30, 10, 6),
    ]

    /// How high the land is under a point.
    static func ground(_ x: Double, _ z: Double) -> Double {
        var best = -99.0
        for hill in hills {
            let dx = (x - hill.x) / hill.sx
            let dz = (z - hill.z) / hill.sz
            let v = 1 - dx * dx - dz * dz
            if v > 0 { best = max(best, hill.y + hill.sy * v.squareRoot()) }
        }
        return best
    }

    struct Layer {
        let part: Part
        /// How much smaller than life it is drawn; also how much it moves as the view rises.
        let depth: Double
    }

    private static func hill(_ index: Int, _ bottom: UInt32, _ top: UInt32, fade: Double) -> Layer {
        let hill = hills[index]
        let s = Lens.scale(hill.z)
        let base = Lens.point(hill.x, hill.y, hill.z)
        let rx = hill.sx * s
        let ry = hill.sy * s
        var path = Path()
        path.move(to: CGPoint(x: base.x - rx, y: base.y + 60))
        for step in 0...96 {
            let a = Double.pi * (1 - Double(step) / 96)
            path.addLine(to: CGPoint(x: base.x + cos(a) * rx, y: base.y - sin(a) * ry))
        }
        path.addLine(to: CGPoint(x: base.x + rx, y: base.y + 60))
        path.closeSubpath()
        let crest = Double(base.y) - ry
        return Layer(part: Part(path, bottom, top, span: crest...(crest + fade)), depth: s)
    }

    static let frontHill = hill(0, 0x4FAE42, 0x8AE05F, fade: 7.5)
    static let leftHill = hill(1, 0x3F9A4C, 0x79D365, fade: 5.4)
    static let rightHill = hill(2, 0x3F9A4C, 0x7FD86A, fade: 5.8)
    static let farHill = hill(3, 0x5DBB74, 0xA9EBAE, fade: 4.2)

    // Mountains: five peaks with snow, far enough to be haze.
    static let peakDepth = Lens.scale(-38)
    static let range: (rock: Part, snow: Part, shade: Path) = {
        var rock = Path()
        var snow = Path()
        var shade = Path()
        for (x, h, w) in [(-11.5, 4.6, 5.4), (-5.5, 5.4, 4.6), (0.5, 7.4, 5.4), (8.5, 9.0, 6.6), (14.0, 7.0, 5.0)] {
            let apex = Lens.point(x, h - 0.5, -38)
            let foot = Lens.point(x, -0.5, -38).y
            let half = w * peakDepth
            // A point on the face: across in half-widths, down as a share of the height.
            func face(_ across: Double, _ down: Double) -> CGPoint {
                CGPoint(x: apex.x + across * half, y: apex.y + down * (foot - apex.y))
            }
            rock.addLines([face(0, 0), face(-1, 1), face(1, 1)])
            rock.closeSubpath()
            snow.addLines([face(0, 0), face(-0.3, 0.3), face(-0.12, 0.22), face(-0.02, 0.34), face(0.13, 0.21), face(0.3, 0.3)])
            snow.closeSubpath()
            shade.addLines([face(0, 0), face(0.22, 1), face(1, 1)])
            shade.closeSubpath()
        }
        return (Part(rock, 0xB9D9F6, 0x7FA9E3), Part(snow, 0xE8F3FF, 0xFFFFFF), shade)
    }()

    // Woods along the skyline, small enough to read as far away.
    static let farWoodsDepth = Lens.scale(-24)
    static let midWoodsDepth = Lens.scale(-14.5)
    static let woods: (farCones: Path, farBalls: Path, midCones: Path, midBalls: Path) = {
        var dice = Dice()
        var paths = [Path(), Path(), Path(), Path()]
        for i in 0..<26 {
            let far = i % 3 == 0
            let x = dice.roll(-13, 14)
            let z = far ? dice.roll(-25, -23) : dice.roll(-16, -13)
            // Keep clear of the windmill, wherever it stands.
            if abs(x - 5.4) < 1.6 || abs(x - 3.05) < 1.4 { continue }
            let size = dice.roll(0.4, 0.75)
            let s = Lens.scale(z)
            let base = Lens.point(x, ground(x, z), z)
            let k = size * s
            if i % 2 == 1 {
                paths[far ? 0 : 2].addLines([CGPoint(x: base.x - 0.55 * k, y: base.y + 0.2 * k),
                                             CGPoint(x: base.x + 0.55 * k, y: base.y + 0.2 * k),
                                             CGPoint(x: base.x, y: base.y - 1.8 * k)])
                paths[far ? 0 : 2].closeSubpath()
            } else {
                paths[far ? 1 : 3].addEllipse(in: CGRect(x: base.x - 0.8 * k, y: base.y - 1.4 * k, width: 1.6 * k, height: 1.8 * k))
            }
        }
        return (paths[0], paths[1], paths[2], paths[3])
    }()

    // Trees. Only the first two stay for a round.
    struct Tree {
        let isPine: Bool
        let hasFruit: Bool
        let index: Int
        let at: CGPoint
        let scale: Double
        let depth: Double
        /// 0 everywhere, 1 on phones only, 2 on wide screens only.
        let only: Int
    }

    static let trees: [Tree] = {
        // x, z, size, pine, fruit, only
        let spots: [(Double, Double, Double, Bool, Bool, Int)] = [
            (-4.7, -3.5, 1.1, true, false, 0), (-6, -5, 1.42, true, false, 0), (4.9, -3.4, 1.06, false, true, 0),
            (6.9, -5.5, 1.5, true, false, 0), (-3.3, -6.4, 0.95, false, false, 0), (7.7, -2.7, 0.92, false, false, 0),
            (-2.6, -7.4, 1.1, true, false, 1), (3, -7.4, 1.1, true, false, 2), (-8.2, -2.6, 1.15, true, false, 0),
            (-10, -4.4, 1.2, false, true, 0), (10, -4.2, 1.35, true, false, 0), (-12.5, -3.4, 1.4, true, false, 0),
            (12.6, -3, 1.2, false, false, 0),
        ]
        return spots.enumerated().map { index, spot in
            let s = Lens.scale(spot.1)
            // Sunk a touch so no trunk shows daylight above the crest in front of it.
            let at = Lens.point(spot.0, ground(spot.0, spot.1) - 0.08, spot.1)
            return (spot.1, Tree(isPine: spot.3, hasFruit: spot.4, index: index, at: at, scale: spot.2 * s, depth: s, only: spot.5))
        }
        .sorted { $0.0 < $1.0 }
        .map(\.1)
    }()

    static let pine: [Part] = {
        var parts = [Part(polygon([(-0.21, -0.05), (0.21, -0.05), (0.13, 0.65), (-0.13, 0.65)]), 0x6D4022, 0xA06A3C)]
        let low: [UInt32] = [0x25774A, 0x2B8450, 0x329158, 0x3B9E5E, 0x46AB64]
        let high: [UInt32] = [0x4FB765, 0x59C26B, 0x66CD72, 0x74D87A, 0x8BE488]
        for i in 0..<5 {
            let w = 0.92 - Double(i) * 0.165
            let h = 0.86 - Double(i) * 0.05
            let y = 0.86 + Double(i) * 0.43
            parts.append(Part(polygon([(-w, y - h / 2), (w, y - h / 2), (0, y + h / 2)]), low[i], high[i]))
        }
        return parts
    }()

    /// The side of a pine away from the light.
    static let pineShade: Path = merged((0..<5).map { i in
        let w = 0.92 - Double(i) * 0.165
        let h = 0.86 - Double(i) * 0.05
        let y = 0.86 + Double(i) * 0.43
        return polygon([(0.12 * w, y - h / 2), (w, y - h / 2), (0, y + h / 2)])
    })

    private static let oakBalls: [(Double, Double, Double)] = [
        (0, 1.5, 0.74), (-0.56, 1.2, 0.52), (0.58, 1.24, 0.54), (-0.3, 1.82, 0.5), (0.34, 1.86, 0.48), (0.05, 1.14, 0.5), (-0.05, 2.1, 0.36),
    ]

    static let oak: [Part] = [
        Part(polygon([(-0.24, -0.07), (0.24, -0.07), (0.12, 0.97), (-0.12, 0.97)]), 0x6D4022, 0xA87143),
        Part(merged(oakBalls.map { oval($0.0, $0.1, $0.2, $0.2 * 0.92) }), 0x2C8A4B, 0x7FDC6C),
    ]

    /// Lit clumps on the oak's upper left.
    static let oakLight: Path = merged(oakBalls.map { oval($0.0 - $0.2 * 0.28, $0.1 + $0.2 * 0.3, $0.2 * 0.42, $0.2 * 0.3) })

    static let oakFruit: Path = merged([(-0.5, 1.28), (0.28, 1.06), (0.62, 1.5), (-0.12, 1.78), (0.02, 1.36)].map { oval($0.0, $0.1, 0.085) })

    // The windmill, seen from the front, standing on its origin.
    static let mill: [Part] = {
        let timber: (UInt32, UInt32) = (0x7A4A2A, 0xA86F43)
        var parts: [Part] = []
        func add(_ path: Path, _ bottom: UInt32, _ top: UInt32? = nil) { parts.append(Part(path, bottom, top)) }

        // A bush and two sacks of flour at the foot.
        add(merged([oval(-1, 0.24, 0.34), oval(-1.32, 0.18, 0.26)]), 0x2C8A4B, 0x86DE70)
        add(merged([oval(0.92, 0.22, 0.24, 0.26), oval(1.16, 0.18, 0.2, 0.22)]), 0xC9A877, 0xF1DCB2)
        // Stone base, cream tower, and the tower's shaded side.
        add(polygon([(-0.98, -0.03), (0.98, -0.03), (0.86, 0.47), (-0.86, 0.47)]), 0x8F8794, 0xC9C1CC)
        add(polygon([(-0.82, 0.41), (0.82, 0.41), (0.5, 2.91), (-0.5, 2.91)]), 0xF0DDC0, 0xFFFAF0)
        add(polygon([(0.36, 0.41), (0.82, 0.41), (0.5, 2.91), (0.22, 2.91)]), 0xE6CFAE, 0xF3E6CF)
        // Timber: three upright beams and three bands.
        add(merged([0.88, 0.02, -0.85].map { lean in
            polygon([(lean * 0.82 - 0.03, 0.45), (lean * 0.82 + 0.03, 0.45), (lean * 0.5 + 0.03, 2.87), (lean * 0.5 - 0.03, 2.87)])
        }), timber.0, timber.1)
        add(merged([(0.52, 0.86), (1.62, 0.69), (2.86, 0.53)].map { slab(0, $0.0, $0.1 * 2, 0.1, corner: 0.05) }), timber.0, timber.1)
        // Steps, then the door in its frame.
        add(merged([slab(0, 0.05, 0.62, 0.12, corner: 0.03), slab(0, 0.17, 0.5, 0.12, corner: 0.03)]), 0xA79FAE, 0xDCD5E0)
        add(merged([slab(0, 0.68, 0.46, 0.72, corner: 0.05), oval(0, 1.02, 0.23)]), timber.0, timber.1)
        add(merged([slab(0, 0.66, 0.34, 0.6, corner: 0.04), oval(0, 0.95, 0.17)]), 0xB3353F, 0xE85A5F)
        add(oval(0.1, 0.68, 0.035), 0xFFD24A)
        // The gallery halfway up, with its railing.
        add(slab(0, 1.24, 2.12, 0.09, corner: 0.03), 0x8B5833, 0xBB8050)
        add(merged((0..<9).map { slab(-1 + Double($0) * 0.25, 1.45, 0.045, 0.36) } + [slab(0, 1.64, 2.06, 0.06, corner: 0.03)]), timber.0, timber.1)
        // Window frames.
        add(merged([oval(0, 2.06, 0.215), oval(0.4, 2.36, 0.11, 0.17)]), timber.0, timber.1)
        // The cap: shingled, with a gilded ball.
        add(slab(0, 3.6, 0.056, 0.3), timber.0, timber.1)
        add(dome(0, 2.86, 0.66, 0.74), 0xB92F3D, 0xF2646A)
        add(merged([(3.08, 0.6), (3.26, 0.5), (3.42, 0.37)].map { slab(0, $0.0, $0.1 * 2, 0.045, corner: 0.02) }), 0xA82A38)
        add(slab(0, 2.88, 1.4, 0.12, corner: 0.06), 0x8F2431, 0xC53D49)
        add(oval(0, 3.82, 0.085), 0xE09A00, 0xFFD860)
        return parts
    }()

    static let millGlass: Path = merged([oval(0, 2.06, 0.16), oval(0.4, 2.36, 0.07, 0.12)])
    static let millGlow: Path = merged([oval(0, 2.06, 0.36), oval(0.4, 2.36, 0.24, 0.3)])
    /// Where the sails turn, above the mill's origin.
    static let hubHeight = 2.9

    // Four sails about the hub.
    static let sails: (cloth: Part, wood: Path, hub: Part) = {
        var cloth = Path()
        var wood = Path()
        for i in 0..<4 {
            let turn = CGAffineTransform(rotationAngle: Double(i) * .pi / 2)
            cloth.addPath(slab(0.2, 1.22, 0.3, 1.42).applying(turn))
            var bars = [slab(0, 1, 0.075, 2), slab(0.37, 1.22, 0.035, 1.46), slab(-0.1, 1.22, 0.035, 1.46)]
            for j in 0..<7 { bars.append(slab(0.135, 0.52 + Double(j) * 0.235, 0.5, 0.03)) }
            wood.addPath(merged(bars).applying(turn))
        }
        return (Part(cloth, 0xFFF3DC, 0xFFFFFF, span: -1.9...1.9), wood, Part(oval(0, 0, 0.15), 0xC98A00, 0xFFD24A))
    }()

    // A cloud: eight puffs on a flat underside.
    static let cloudPuffs = Part(merged([
        (0, 0.22, 0.86), (-0.86, 0, 0.6), (0.92, 0.02, 0.66), (-0.44, 0.46, 0.56),
        (0.52, 0.5, 0.58), (-1.5, -0.14, 0.36), (1.6, -0.14, 0.4), (0.1, -0.1, 0.6),
    ].map { oval($0.0, $0.1, $0.2 * 1.12, $0.2 * 0.86) }), 0xC9D2FF, 0xFFFFFF)
    static let cloudBelly: Path = oval(0.04, -0.34, 1.7, 0.26)

    /// Things that wander across the sky and turn back at the edges.
    struct Drifter {
        let x: Double
        let y: Double
        let z: Double
        let size: Double
        let speed: Double
        let span: Double
        /// Low ones keep to the side away from the sun; this is how near the middle they come.
        let inner: Double?
        /// Stays through a round (every other cloud).
        let stays: Bool

        func position(at time: Double, wide: Bool) -> Double {
            var start = x
            var low = -span
            var high = span
            if let inner {
                if wide { low = inner } else { start = -x; high = -inner }
            }
            let range = high - low
            var p = (start - low + speed * time).truncatingRemainder(dividingBy: range * 2)
            if p < 0 { p += range * 2 }
            return low + (p <= range ? p : range * 2 - p)
        }
    }

    static let clouds: [Drifter] = {
        let spots: [(Double, Double, Double, Double, Double)] = [
            (1.2, 6.5, -10, 0.82, -0.17), (4.9, 7.4, -11, 1, 0.22), (-5.6, 9.4, -12, 1.3, -0.13), (3.6, 10.6, -13, 1.15, 0.19),
            (6.4, 5.3, -18, 1, -0.24), (-2.5, 12, -11, 0.95, 0.15), (5, 13.2, -12, 1.3, -0.2), (-5, 14.4, -10, 1.05, 0.25),
        ]
        return spots.enumerated().map { i, c in
            Drifter(x: c.0, y: c.1, z: c.2, size: c.3, speed: c.4, span: 11, inner: c.1 < 8 ? -0.8 : nil, stays: i % 2 == 0)
        }
    }()

    struct Balloon {
        let drift: Drifter
        let first: RGB
        let second: RGB
        let trim: RGB
    }

    static let balloons: [Balloon] = [
        Balloon(drift: Drifter(x: 0.6, y: 8.3, z: -12, size: 0.7, speed: -0.1, span: 8, inner: -0.6, stays: false),
                first: RGB(0xFF5C8A), second: RGB(0xFFF6F0), trim: RGB(0xFFD24A)),
        Balloon(drift: Drifter(x: 4.2, y: 11, z: -11, size: 0.92, speed: -0.1, span: 8, inner: nil, stays: false),
                first: RGB(0xFFC933), second: RGB(0xFF7A3D), trim: RGB(0x8B5CFF)),
        Balloon(drift: Drifter(x: 3, y: 6.2, z: -19, size: 0.56, speed: -0.1, span: 8, inner: -0.6, stays: false),
                first: RGB(0x19B5A5), second: RGB(0xF2FFFB), trim: RGB(0xFF7A3D)),
    ]

    // A balloon about the middle of its envelope: gores from the outside in.
    static let balloonGores: [Path] = [1, 0.8, 0.52, 0.2].map { oval(0, 0, $0, 1.14) }
    static let balloonShine: Path = oval(0, 0, 1, 1.14)
    static let balloonTrim: Path = merged([polygon([(-0.5, -0.94), (0.5, -0.94), (0.3, -1.2), (-0.3, -1.2)]), oval(0, 1.16, 0.09)])
    static let balloonBand: Path = arc(0, 0.06, 1, from: .pi * 1.06, to: .pi * 1.94).applying(CGAffineTransform(scaleX: 1, y: 0.16))
    static let balloonRopes: Path = {
        var path = Path()
        for x in [-0.28, -0.1, 0.1, 0.28] {
            path.move(to: CGPoint(x: x, y: 1.2))
            path.addLine(to: CGPoint(x: x * 0.82, y: 1.7))
        }
        return path
    }()
    static let balloonBasket: [Part] = [
        Part(slab(0, -1.86, 0.5, 0.36, corner: 0.07), 0x8D5A2F, 0xC98A4E),
        Part(slab(0, -1.68, 0.56, 0.08, corner: 0.035), 0x7A4A26),
        Part(merged([oval(-0.28, -1.9, 0.07, 0.1), oval(0.28, -1.9, 0.07, 0.1)]), 0xB99868, 0xE9CF9F),
    ]

    // The meadow in front of the crest: stepping stones, grass, rocks,
    // flowers, toadstools and the fence. Each is placed by the lens once.
    static let meadow: [Part] = {
        var dice = Dice(seed: 91)
        /// A shape made about its own foot, set down on the ground at a spot.
        func plant(_ shape: Path, _ x: Double, _ z: Double, _ size: Double = 1) -> Path {
            let s = Lens.scale(z) * size
            let foot = Lens.point(x, ground(x, z), z)
            return shape.applying(CGAffineTransform(a: s, b: 0, c: 0, d: s, tx: foot.x, ty: foot.y))
        }

        var stones = Path()
        for (i, spot) in [(1.9, 2.5), (2.35, 1.7), (2.5, 0.8), (2.35, -0.1), (2.6, -1), (3.1, -1.9)].enumerated() {
            stones.addPath(plant(oval(0, 0.02, 0.3 - Double(i) * 0.012, 0.085 - Double(i) * 0.004), spot.0, spot.1))
        }

        var grass = Path()
        for _ in 0..<64 {
            let x = dice.roll(-8, 8)
            let z = dice.roll(-5, 3.4)
            let size = dice.roll(0.7, 1.25)
            // Tufts beyond the crest would hang in the air.
            guard z > -1.5 else { continue }
            for j in -1...1 {
                let lean = CGAffineTransform(rotationAngle: Double(j) * 0.4)
                let blade = polygon([(-0.03, 0), (0.03, 0), (0, j == 0 ? 0.26 : 0.18)]).applying(lean)
                grass.addPath(plant(blade.applying(CGAffineTransform(translationX: Double(j) * 0.05, y: 0)), x, z, size))
            }
        }

        var rocks = Path()
        for (x, z, size) in [(-2.8, -0.6, 0.24), (-3.1, -0.4, 0.15), (4.5, 0.4, 0.22), (-6.2, 0.6, 0.3), (6.4, 1.4, 0.26)] {
            rocks.addPath(plant(dome(0, -0.05, size, size * 0.95, steps: 7), x, z))
        }

        var stems = Path()
        var petals = [Path(), Path(), Path(), Path()]
        var hearts = [Path(), Path()]
        let patches = [(-3.5, 1.4), (-4.8, -0.4), (4.1, 1.2), (5.4, -0.5), (-1.9, 2.5), (3.1, 2.6)]
        for i in 0..<22 {
            let patch = patches[i % patches.count]
            let x = patch.0 + dice.roll(-0.8, 0.8)
            let z = patch.1 + dice.roll(-0.6, 0.6)
            let colour = (i % patches.count + (i % 5 == 0 ? 1 : 0)) % 4
            let size = dice.roll(0.75, 1.15)
            stems.addPath(plant(slab(0, 0.12, 0.03, 0.24), x, z, size))
            for p in 0..<5 {
                let a = Double(p) / 5 * 2 * .pi
                petals[colour].addPath(plant(oval(cos(a) * 0.062, 0.25 + sin(a) * 0.062, 0.046), x, z, size))
            }
            hearts[colour == 2 ? 1 : 0].addPath(plant(oval(0, 0.25, 0.036), x, z, size))
        }

        var stalks = Path()
        var caps = Path()
        var spots = Path()
        for (x, z, size) in [(-5.35, 0.9, 1.0), (-5.1, 1.05, 0.7), (3.65, -0.9, 0.85)] {
            stalks.addPath(plant(slab(0, 0.1, 0.1, 0.22, corner: 0.03), x, z, size))
            caps.addPath(plant(dome(0, 0.19, 0.17, 0.15, steps: 12), x, z, size))
            for (a, b) in [(0.2, 0.7), (1.6, 0.4), (2.6, 0.75)] {
                spots.addPath(plant(oval(cos(a) * 0.1, 0.21 + b * 0.1, 0.026), x, z, size))
            }
        }

        // A picket fence wandering along the right.
        var posts = Path()
        var rails = Path()
        var last: CGPoint?
        var lastScale = 1.0
        for i in 0..<9 {
            let x = 4 + Double(i) * 0.56
            let z = -1.5 - Double(i) * 0.2
            posts.addPath(plant(polygon([(-0.05, -0.02), (0.05, -0.02), (0.05, 0.5), (0, 0.6), (-0.05, 0.5)]), x, z))
            let foot = Lens.point(x, ground(x, z), z)
            let s = Lens.scale(z)
            if let last {
                for h in [0.16, 0.34] {
                    rails.addLines([CGPoint(x: last.x, y: last.y - (h + 0.03) * lastScale), CGPoint(x: foot.x, y: foot.y - (h + 0.03) * s),
                                    CGPoint(x: foot.x, y: foot.y - (h - 0.03) * s), CGPoint(x: last.x, y: last.y - (h - 0.03) * lastScale)])
                    rails.closeSubpath()
                }
            }
            last = foot
            lastScale = s
        }

        return [
            Part(stones, 0xC9B48A, 0xF3E3BA), Part(grass, 0x57B84B), Part(rocks, 0x8D93A8, 0xCFD5E4),
            Part(stems, 0x3C9440), Part(petals[0], 0xFF5C8A), Part(petals[1], 0xFFFFFF), Part(petals[2], 0xFFD24A), Part(petals[3], 0xB48CFF),
            Part(hearts[0], 0xFFD24A), Part(hearts[1], 0xFF9F2E),
            Part(stalks, 0xE9DCC8, 0xFFF8EA), Part(caps, 0xD8344A, 0xFF6372), Part(spots, 0xFFFFFF),
            Part(rails, 0xF3EAD9), Part(posts, 0xE6D9C4, 0xFFFFFF),
        ]
    }()

    /// Fireflies over the meadow: the bright middles, then their glow.
    static let fireflies: (core: Path, glow: Path) = {
        var dice = Dice(seed: 33)
        var core = Path()
        var glow = Path()
        for _ in 0..<34 {
            let x = dice.roll(-6.5, 6.5)
            let z = dice.roll(-4.5, 2.5)
            let p = Lens.point(x, ground(x, z) + dice.roll(0.25, 1.5), z)
            core.addEllipse(in: CGRect(x: p.x - 0.035, y: p.y - 0.035, width: 0.07, height: 0.07))
            glow.addEllipse(in: CGRect(x: p.x - 0.1, y: p.y - 0.1, width: 0.2, height: 0.2))
        }
        return (core, glow)
    }()

    /// Stars in three sets that twinkle out of step. In widths of the screen.
    static let stars: [Path] = {
        var dice = Dice(seed: 420)
        var sets = [Path(), Path(), Path()]
        for i in 0..<150 {
            let x = dice.roll(0, 1)
            let y = dice.roll(0, 2.3)
            let r = dice.roll(0.0016, 0.0042)
            sets[i % 3].addEllipse(in: CGRect(x: x - r, y: y - r, width: r * 2, height: r * 2))
        }
        return sets
    }()

    // Sun and moon, one unit in radius.
    static let sunRays: Path = merged((0..<10).map { i in
        let a = Double(i) * .pi / 5
        let short = i % 2 == 1
        let reach = short ? 1.42 : 1.5
        return slab(0, 0, 0.24, (short ? 0.16 : 0.34) + 0.24, corner: 0.12)
            .applying(CGAffineTransform(rotationAngle: a - .pi / 2))
            .applying(CGAffineTransform(translationX: cos(a) * reach, y: sin(a) * reach))
    })
    static let disc: Path = oval(0, 0, 1)
    static let sunEyes: Path = merged([oval(-0.3, 0.1, 0.1), oval(0.3, 0.1, 0.1)])
    static let sunBlush: Path = merged([oval(-0.52, -0.14, 0.14, 0.11), oval(0.52, -0.14, 0.14, 0.11)])
    static let sunSmile: Path = arc(0, -0.06, 0.2, from: .pi, to: .pi * 2)
    static let moonCraters: Path = merged([(-0.52, 0.46, 0.19), (0.56, 0.4, 0.13), (0.34, -0.58, 0.2), (-0.62, -0.34, 0.12)].map { oval($0.0, $0.1, $0.2) })
    static let moonFace: Path = merged([
        arc(-0.28, 0.1, 0.13, from: .pi, to: .pi * 2), arc(0.28, 0.1, 0.13, from: .pi, to: .pi * 2), arc(0, -0.16, 0.1, from: .pi, to: .pi * 2),
    ])
}

// MARK: Painting

private enum Painter {
    private static func clamp(_ value: Double) -> Double { min(max(value, 0), 1) }
    private static func smooth(_ t: Double) -> Double { t * t * (3 - 2 * t) }

    private static func fill(_ context: GraphicsContext, _ part: Part, _ tint: RGB) {
        if part.isFlat {
            context.fill(part.path, with: .color(part.top.times(tint).color()))
        } else {
            context.fill(part.path, with: .linearGradient(
                Gradient(colors: [part.top.times(tint).color(), part.bottom.times(tint).color()]),
                startPoint: CGPoint(x: 0, y: part.y0), endPoint: CGPoint(x: 0, y: part.y1)))
        }
    }

    static func draw(_ context: inout GraphicsContext, size: CGSize, shot: Shot) {
        let w = Double(size.width)
        let h = Double(size.height)
        guard w > 1, h > 1 else { return }
        let gy = h * shot.ground
        let u = Double(WorldScene.unit(in: size, ground: CGFloat(shot.ground)))
        let wide = w >= 700
        let t = shot.time
        let night = clamp(shot.night)
        let warm = sin(.pi * night) * 0.6
        let lift = shot.lift

        // Night is a tint over the day's colours, with a warm dusk between.
        let land = RGB.white.mix(Palette.nightLand, night).mix(Palette.duskLand, warm * 0.5)
        let toy = RGB.white.mix(Palette.nightToy, night)
        let haze = RGB.white.mix(Palette.nightPeak, night).mix(Palette.duskLand, warm * 0.6)
        let air = RGB.white.mix(Palette.cloudNight, night)
            .mix(Palette.cloudQuietDay.mix(Palette.cloudQuietNight, night), shot.quiet * 0.8)
            .mix(Palette.cloudDusk, warm * 0.7)
        /// How much of each guest is left while a round is on.
        let guest = max(0, 1 - shot.quiet * 1.04)

        // Sky.
        let sky = Palette.sky(height: lift, night: night)
        context.fill(Path(CGRect(origin: .zero, size: size)), with: .linearGradient(
            Gradient(colors: [sky.top.color(), sky.low.color()]),
            startPoint: .zero, endPoint: CGPoint(x: 0, y: min(h, gy + lift * u))))

        let starry = max(clamp((lift - 8) / 7), night * 0.85)
        if starry > 0.02 {
            var stars = context
            stars.scaleBy(x: w, y: w)
            for (i, set) in Model.stars.enumerated() {
                let twinkle = shot.calm ? 0.9 : 0.82 + 0.18 * sin(t * 1.3 + Double(i) * 2.1)
                stars.fill(set, with: .color(Palette.star.color(starry * twinkle)))
            }
        }

        // The sun sinks through the first half of a turn; the moon climbs through the second.
        let spot = WorldScene.skySpot(in: size)
        let show = (1 - shot.quiet) * clamp(1 - (lift - 9) / 4)
        if show > 0.03 {
            let radius = Double(spot.radius) * (shot.pressed ? 1.1 : 1) * show
            let rock = shot.calm ? 0 : sin(t * 0.9) * 0.06
            let sunUp = 1 - smooth(clamp(night / 0.56))
            if sunUp > 0.01 {
                let at = CGPoint(x: spot.center.x + (1 - sunUp) * w * 0.1, y: spot.center.y + (1 - sunUp) * h * 0.52)
                sun(context, at: at, radius: radius, rock: rock, rays: shot.calm ? 0.3 : t * 0.25)
            }
            let moonUp = smooth(clamp((night - 0.44) / 0.56))
            if moonUp > 0.01 {
                let at = CGPoint(x: spot.center.x - (1 - moonUp) * w * 0.1, y: spot.center.y + (1 - moonUp) * h * 0.52)
                moon(context, at: at, radius: radius, rock: rock)
            }
        }

        // Past fifteen floors the meadow is out of sight below.
        guard lift < 15 else { return }

        var world = context
        world.translateBy(x: w / 2, y: gy)
        world.scaleBy(x: u, y: u)
        /// A layer at a depth: further ones sink more slowly as the view climbs.
        func layer(_ depth: Double) -> GraphicsContext {
            var g = world
            g.translateBy(x: 0, y: lift * depth)
            return g
        }
        /// A thing standing at a spot in a layer, drawn about its own origin.
        func stand(_ at: CGPoint, depth: Double, scale: Double) -> GraphicsContext {
            var g = layer(depth)
            g.translateBy(x: at.x, y: at.y)
            g.scaleBy(x: scale, y: scale)
            return g
        }
        /// False when something this big at this spot is off the screen.
        func inView(_ at: CGPoint, depth: Double, reach: Double) -> Bool {
            let x = at.x * u
            let y = gy + (at.y + lift * depth) * u
            let r = reach * u
            return abs(x) < w / 2 + r && y > -r && y < h + r
        }

        // Mountains.
        let peaks = layer(Model.peakDepth)
        fill(peaks, Model.range.rock, haze)
        peaks.fill(Model.range.shade, with: .color(Palette.nightPeak.color(0.12)))
        fill(peaks, Model.range.snow, haze)

        // Far hill, the two middle hills, and the woods on their skylines.
        fill(layer(Model.farHill.depth), Model.farHill.part, land)
        let farWoods = layer(Model.farWoodsDepth)
        farWoods.fill(Model.woods.farCones, with: .color(RGB(0x4FA862).times(land).color()))
        farWoods.fill(Model.woods.farBalls, with: .color(RGB(0x5AB268).times(land).color()))
        fill(layer(Model.rightHill.depth), Model.rightHill.part, land)
        fill(layer(Model.leftHill.depth), Model.leftHill.part, land)
        let midWoods = layer(Model.midWoodsDepth)
        midWoods.fill(Model.woods.midCones, with: .color(RGB(0x3A8F55).times(land).color()))
        midWoods.fill(Model.woods.midBalls, with: .color(RGB(0x4FA862).times(land).color()))

        if guest > 0.08 {
            mill(stand: stand, wide: wide, guest: guest, land: land, night: night, sails: 0.4 + (shot.calm ? 0 : t * 0.62))
        }

        // In the air: clouds, balloons, birds.
        for cloud in Model.clouds {
            let size = cloud.size * (cloud.stays ? 1 : guest)
            guard size > cloud.size * 0.08 else { continue }
            let depth = Lens.scale(cloud.z)
            let at = Lens.point(cloud.position(at: t, wide: wide), cloud.y, cloud.z)
            guard inView(at, depth: depth, reach: 2.3 * size * depth) else { continue }
            let g = stand(at, depth: depth, scale: size * depth)
            g.fill(Model.cloudBelly, with: .color(Palette.cloudBelly.times(air).color()))
            fill(g, Model.cloudPuffs, air)
        }
        if guest > 0.08 {
            for balloon in Model.balloons {
                let drift = balloon.drift
                let depth = Lens.scale(drift.z)
                let bob = shot.calm ? 0 : sin(t * 0.8 + drift.span) * 0.25
                let at = Lens.point(drift.position(at: t, wide: wide), drift.y + bob, drift.z)
                let size = drift.size * guest * depth
                guard inView(at, depth: depth, reach: 2.4 * size) else { continue }
                self.balloon(stand(at, depth: depth, scale: size), balloon, toy: toy)
            }
        }
        let birds = clamp(1 - night / 0.4) * (1 - shot.quiet)
        if birds > 0.02 {
            let depth = Lens.scale(-15)
            let x = shot.calm ? -3 : -14 + (t * 0.55).truncatingRemainder(dividingBy: 26)
            let lead = Lens.point(x, 4.3 + (shot.calm ? 0 : sin(t * 0.5) * 0.3), -15)
            var wings = Path()
            for i in 0..<5 {
                let body = CGPoint(x: lead.x + (Double(i) * 0.42 - 0.8) * depth, y: lead.y + abs(Double(i) - 2) * 0.16 * depth)
                let flap = 1.15 + (shot.calm ? 0.2 : sin(t * 7 + Double(i) * 0.9) * 0.42)
                wings.move(to: CGPoint(x: body.x - sin(flap) * 0.24 * depth, y: body.y - cos(flap) * 0.24 * depth))
                wings.addLine(to: body)
                wings.addLine(to: CGPoint(x: body.x + sin(flap) * 0.24 * depth, y: body.y - cos(flap) * 0.24 * depth))
            }
            layer(depth).stroke(wings, with: .color(Palette.bird.color(birds)),
                                style: StrokeStyle(lineWidth: 0.045 * depth, lineCap: .round, lineJoin: .round))
        }

        // Trees stand behind the crest of the near hill, which hides their feet.
        for tree in Model.trees {
            if tree.only == (wide ? 1 : 2) { continue }
            let size = tree.scale * (tree.index < 2 ? 1 : guest)
            guard size > tree.scale * 0.08, inView(tree.at, depth: tree.depth, reach: 3.6 * size) else { continue }
            var g = stand(tree.at, depth: tree.depth, scale: size)
            if !shot.calm { g.rotate(by: .radians(sin(t * 1.1 + Double(tree.index)) * 0.018)) }
            if tree.isPine {
                for part in Model.pine { fill(g, part, land) }
                g.fill(Model.pineShade, with: .color(RGB(0x0E3A2A).color(0.16)))
            } else {
                for part in Model.oak { fill(g, part, land) }
                g.fill(Model.oakLight, with: .color(RGB(0xA8F089).times(land).color(0.32)))
                if tree.hasFruit { g.fill(Model.oakFruit, with: .color(RGB(0xE8485A).times(land).color())) }
            }
        }

        fill(layer(Model.frontHill.depth), Model.frontHill.part, land)

        if guest > 0.08 {
            var meadow = layer(1)
            meadow.scaleBy(x: guest, y: guest)
            meadow.opacity = guest
            for part in Model.meadow { fill(meadow, part, land) }
        }

        let glow = night * (1 - shot.quiet) * (shot.calm ? 0.7 : 0.6 + sin(t * 2.2) * 0.3)
        if glow > 0.02 {
            var flies = layer(1)
            if !shot.calm { flies.translateBy(x: sin(t * 0.35) * 0.3, y: -sin(t * 0.6) * 0.16) }
            flies.fill(Model.fireflies.glow, with: .color(Palette.firefly.color(glow * 0.28)))
            flies.fill(Model.fireflies.core, with: .color(Palette.firefly.color(glow)))
        }
    }

    private static func mill(stand: (CGPoint, Double, Double) -> GraphicsContext, wide: Bool, guest: Double,
                             land: RGB, night: Double, sails turn: Double) {
        // Phones see only the middle of the meadow, so the windmill steps in.
        let x = wide ? 5.4 : 3.05
        let z = wide ? -13.6 : -13.2
        let depth = Lens.scale(z)
        let g = stand(Lens.point(x, Model.ground(x, z) - 0.12, z), depth, (wide ? 1.02 : 0.86) * guest * depth)
        for part in Model.mill { fill(g, part, land) }

        // The windows light up after dark.
        let lit = smooth(clamp((night - 0.45) / 0.4))
        if lit > 0.05 { g.fill(Model.millGlow, with: .color(Palette.lamp.color(0.22 * lit))) }
        g.fill(Model.millGlass, with: .color(Palette.glass.times(land).mix(Palette.lamp, lit).color()))

        var sails = g
        sails.translateBy(x: 0, y: -Model.hubHeight)
        var blades = sails
        blades.rotate(by: .radians(turn))
        fill(blades, Model.sails.cloth, land)
        blades.fill(Model.sails.wood, with: .color(Palette.sailWood.times(land).color()))
        fill(sails, Model.sails.hub, land)
    }

    private static func balloon(_ g: GraphicsContext, _ balloon: Model.Balloon, toy: RGB) {
        let trim = balloon.trim.times(toy).color()
        g.stroke(Model.balloonRopes, with: .color(Palette.rope.times(toy).color()), lineWidth: 0.03)
        for part in Model.balloonBasket { fill(g, part, toy) }
        g.fill(Model.balloonTrim, with: .color(trim))
        for (i, gore) in Model.balloonGores.enumerated() {
            g.fill(gore, with: .color((i % 2 == 0 ? balloon.first : balloon.second).times(toy).color()))
        }
        // A soft light from the upper left, to round it.
        g.fill(Model.balloonShine, with: .radialGradient(
            Gradient(colors: [.white.opacity(0.34), .white.opacity(0), .black.opacity(0.12)]),
            center: CGPoint(x: -0.36, y: -0.48), startRadius: 0, endRadius: 2))
        g.stroke(Model.balloonBand, with: .color(trim), style: StrokeStyle(lineWidth: 0.09, lineCap: .round))
    }

    private static func sun(_ context: GraphicsContext, at: CGPoint, radius: Double, rock: Double, rays turn: Double) {
        var g = context
        g.translateBy(x: at.x, y: at.y)
        g.scaleBy(x: radius, y: radius)
        g.fill(Path(ellipseIn: CGRect(x: -3.75, y: -3.75, width: 7.5, height: 7.5)), with: .radialGradient(
            Gradient(stops: [.init(color: Color(.sRGB, red: 1, green: 0.94, blue: 0.67, opacity: 0.95), location: 0),
                             .init(color: Color(.sRGB, red: 1, green: 0.84, blue: 0.35, opacity: 0.5), location: 0.28),
                             .init(color: Color(.sRGB, red: 1, green: 0.75, blue: 0.24, opacity: 0), location: 1)]),
            center: .zero, startRadius: 0, endRadius: 3.75))
        var rays = g
        rays.rotate(by: .radians(turn))
        rays.fill(Model.sunRays, with: .color(Palette.sunRay.color()))
        g.rotate(by: .radians(rock))
        g.fill(Model.disc, with: .radialGradient(
            Gradient(colors: [RGB(0xFFE26A).color(), Palette.sun.color(), Palette.sunEdge.color()]),
            center: CGPoint(x: -0.3, y: -0.35), startRadius: 0, endRadius: 1.5))
        g.fill(Model.sunBlush, with: .color(Palette.sunBlush.color(0.6)))
        g.fill(Model.sunEyes, with: .color(Palette.sunInk.color()))
        g.stroke(Model.sunSmile, with: .color(Palette.sunInk.color()), style: StrokeStyle(lineWidth: 0.09, lineCap: .round, lineJoin: .round))
    }

    private static func moon(_ context: GraphicsContext, at: CGPoint, radius: Double, rock: Double) {
        var g = context
        g.translateBy(x: at.x, y: at.y)
        g.scaleBy(x: radius, y: radius)
        g.fill(Path(ellipseIn: CGRect(x: -3.5, y: -3.5, width: 7, height: 7)), with: .radialGradient(
            Gradient(stops: [.init(color: Color(.sRGB, red: 0.89, green: 0.84, blue: 1, opacity: 0.8), location: 0),
                             .init(color: Color(.sRGB, red: 0.75, green: 0.67, blue: 1, opacity: 0.3), location: 0.3),
                             .init(color: Color(.sRGB, red: 0.63, green: 0.55, blue: 1, opacity: 0), location: 1)]),
            center: .zero, startRadius: 0, endRadius: 3.5))
        g.rotate(by: .radians(rock))
        g.fill(Model.disc, with: .radialGradient(
            Gradient(colors: [.white, Palette.moon.color(), Palette.moonEdge.color()]),
            center: CGPoint(x: -0.3, y: -0.35), startRadius: 0, endRadius: 1.5))
        g.fill(Model.moonCraters, with: .color(Palette.moonCrater.color()))
        g.stroke(Model.moonFace, with: .color(Palette.moonInk.color()), style: StrokeStyle(lineWidth: 0.075, lineCap: .round, lineJoin: .round))
    }
}

// MARK: Previews

#Preview("Day") {
    WorldScene()
        .preferredColorScheme(.light)
}

#Preview("Night") {
    WorldScene()
        .preferredColorScheme(.dark)
}

#Preview("Reduce Motion") {
    // One still frame, as drawn when Reduce Motion is on.
    WorldScene(still: true)
}

#Preview("Above a card") {
    WorldScene(ground: 0.3)
        .overlay(alignment: .bottom) {
            UnevenRoundedRectangle(topLeadingRadius: 32, topTrailingRadius: 32)
                .fill(Color(.sRGB, red: 0.95, green: 0.93, blue: 1))
                .containerRelativeFrame(.vertical) { height, _ in height * 0.66 }
                .ignoresSafeArea()
        }
}

#Preview("During a round") {
    @Previewable @State var quiet = true
    WorldScene(quiet: quiet)
        .overlay { Toggle("Quiet", isOn: $quiet).labelsHidden() }
}
