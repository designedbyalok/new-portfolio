import SwiftUI
import simd

// Hunch: a letter block that came to life. A flat port of the web game's
// client/hunch.js: the same parts in the same body units (his body is 1.86
// wide, origin at its centre, y up), the same moods, and the same springs.

/// How Hunch feels: a face and a stance.
enum HunchMood: String, CaseIterable, Identifiable, Sendable {
    case idle, happy, joy, think, oops, sad, wow, worried, sleep, smug

    var id: String { rawValue }

    /// The word VoiceOver reads after his name.
    var spoken: String {
        switch self {
        case .idle: "relaxed"
        case .happy: "happy"
        case .joy: "overjoyed"
        case .think: "thinking"
        case .oops: "wincing"
        case .sad: "sad"
        case .wow: "amazed"
        case .worried: "worried"
        case .sleep: "asleep"
        case .smug: "smug"
        }
    }
}

/// One-shot movements, on top of whatever mood he is in.
enum HunchAction: Equatable, Sendable {
    /// A jump. 1 is a normal hop.
    case hop(Double)
    /// Full turns on the spot, with a hop.
    case spin(Int)
    /// A head-shake.
    case shake
    /// The right arm up and waggling, for this many seconds.
    case wave(Double)
    /// The mouth flaps for this many seconds.
    case talk(Double)
    /// Two spins, then dancing until the mood next changes.
    case dance
    /// What a tap does: at random a spin, a big hop, or a squash and a wave.
    case poke
    case blink
    /// A small bob, for each letter typed.
    case tick
    /// Eyes follow a direction, -1 to 1 each way.
    case look(x: Double, y: Double)
    case lookAhead
    /// The hat he is wearing falls onto his head from above.
    case dropHat
    /// Stops dancing, waving and talking.
    case stop
}

/// Actions on their way to a `HunchView`. Keep one in state (or use
/// `HunchBrain.action`) and call `send`; every view showing it plays each
/// action once. A view that appears later does not replay old ones.
struct HunchCue: Equatable, Sendable {
    private(set) var count = 0
    private(set) var recent: [HunchAction] = []

    mutating func send(_ actions: HunchAction...) {
        count += actions.count
        recent = Array((recent + actions).suffix(12))
    }

    /// The actions sent after the first `seen`.
    func since(_ seen: Int) -> [HunchAction] {
        Array(recent.suffix(max(0, min(count - seen, recent.count))))
    }
}

// MARK: The view

/// Hunch. `size` is the width of his body; the view itself is a little wider
/// (his arms) and taller (his feet and hat): see `frame(size:hat:)`. Jumps
/// and waves draw outside that frame, so give him headroom, not a clip.
struct HunchView: View {
    let mood: HunchMood
    let tint: Color
    let hat: Hat
    let size: CGFloat
    /// One-shot movements to play.
    var action = HunchCue()
    /// What he is saying, for VoiceOver.
    var line: String?
    /// A picture: no breathing, no blinking, not tappable.
    var still = false
    /// Called when he is tapped, after his own reaction.
    var onPoke: (() -> Void)?

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.scenePhase) private var scenePhase
    @State private var rig = HunchRig()
    @State private var visible = false

    init(mood: HunchMood, tint: Color, hat: Hat, size: CGFloat, action: HunchCue = HunchCue(), line: String? = nil,
         still: Bool = false, onPoke: (() -> Void)? = nil) {
        self.mood = mood
        self.tint = tint
        self.hat = hat
        self.size = size
        self.action = action
        self.line = line
        self.still = still
        self.onPoke = onPoke
    }

    /// The space he takes in a layout: body, hanging arms, feet and hat.
    static func frame(size: CGFloat, hat: Hat) -> CGSize {
        let u = size / 1.86
        return CGSize(width: 2.5 * u, height: (HunchPainter.top + hat.headroom + HunchPainter.bottom) * u)
    }

    private var u: CGFloat { size / 1.86 }
    private var calm: Bool { still || reduceMotion }
    // Room around the layout frame for jumps, raised arms and a falling hat.
    private var padX: CGFloat { 0.9 * u }
    private var padTop: CGFloat { 2.2 * u }
    private var padBottom: CGFloat { 0.3 * u }

    var body: some View {
        let frame = Self.frame(size: size, hat: hat)
        let figure = Color.clear
            .frame(width: frame.width, height: frame.height)
            .overlay(alignment: .topLeading) {
                drawing
                    .frame(width: frame.width + padX * 2, height: frame.height + padTop + padBottom)
                    .offset(x: -padX, y: -padTop)
                    .allowsHitTesting(false)
            }
        if still {
            figure.accessibilityHidden(true)
        } else {
            figure
                .contentShape(Rectangle())
                .onTapGesture(perform: poke)
                .onAppear { visible = true }
                .onDisappear { visible = false }
                .accessibilityElement(children: .ignore)
                .accessibilityLabel("Hunch, \(mood.spoken)")
                .accessibilityValue(HunchLine.plain(line ?? ""))
                .accessibilityAddTraits(.isButton)
                .accessibilityAction(.default, poke)
        }
    }

    @ViewBuilder private var drawing: some View {
        let u = u
        let origin = CGPoint(x: padX + 1.25 * u, y: padTop + (HunchPainter.top + hat.headroom) * u)
        let font = Theme.letter(0.86 * u)
        let _ = rig.sync(mood: mood, tint: tint, hat: hat, cue: action, calm: calm)
        if calm {
            // Reduce Motion: he holds the mood's pose, and a new mood fades in.
            let pose = rig.pose
            ZStack {
                Canvas { context, _ in HunchPainter.draw(pose, in: &context, origin: origin, unit: u, font: font) }
                    .id(mood)
                    .transition(.opacity)
            }
            .animation(still ? nil : .easeInOut(duration: 0.2), value: mood)
        } else {
            // Breathing and blinking never stop, so the clock runs only while he is on screen.
            TimelineView(.animation(paused: !visible || scenePhase != .active)) { timeline in
                let pose = rig.step(to: timeline.date)
                Canvas { context, _ in HunchPainter.draw(pose, in: &context, origin: origin, unit: u, font: font) }
            }
        }
    }

    private func poke() {
        if !calm { rig.perform(.poke) }
        onPoke?()
    }
}

// MARK: Moods

/// What a mood asks of the face and arms. smile: -1 sad to 1 happy; open: 0 to 1.
private struct HunchFace {
    var smile: Double
    var open: Double
    var lid: Double
    var brow: Double
    var arms: Double
    var lean: Double
    var look: SIMD2<Double>?
    var arcs = false
    var shut = false
    /// Hand to chin.
    var chin = false
}

private extension HunchMood {
    var face: HunchFace {
        switch self {
        case .idle: HunchFace(smile: 0.55, open: 0, lid: 1, brow: 0, arms: 0.35, lean: 0)
        case .happy: HunchFace(smile: 1, open: 0.55, lid: 1, brow: 0.1, arms: 1.1, lean: 0)
        case .joy: HunchFace(smile: 1, open: 1, lid: 1, brow: 0.2, arms: 2.5, lean: 0, arcs: true)
        case .think: HunchFace(smile: 0.1, open: 0, lid: 0.85, brow: 0.12, arms: 0.5, lean: 0.1, look: [-0.5, 0.7], chin: true)
        case .oops: HunchFace(smile: -0.5, open: 0, lid: 1, brow: 0.16, arms: 0.6, lean: -0.06)
        case .sad: HunchFace(smile: -0.9, open: 0, lid: 0.7, brow: 0.2, arms: 0.15, lean: -0.05, look: [0, -0.7])
        case .wow: HunchFace(smile: 0.2, open: 0.8, lid: 1.2, brow: 0.22, arms: 1.7, lean: 0)
        case .worried: HunchFace(smile: -0.35, open: 0.2, lid: 1.1, brow: 0.2, arms: 0.9, lean: 0)
        case .sleep: HunchFace(smile: 0.3, open: 0.1, lid: 1, brow: 0, arms: 0.1, lean: 0.13, look: [0, -0.4], shut: true)
        case .smug: HunchFace(smile: 0.9, open: 0, lid: 0.55, brow: -0.06, arms: 0.5, lean: 0.06)
        }
    }
}

// MARK: The rig

/// Everything the painter needs for one frame.
private struct HunchPose {
    var y = 0.0
    var turn = 0.0
    var lean = 0.0
    var squash = 1.0
    var smile = 0.55
    var open = 0.0
    var lid = 1.0
    var brow = 0.0
    var armL = 0.35
    var armR = 0.35
    var lookX = 0.0
    var lookY = 0.0
    var cheek = 0.45
    var arcs = false
    var shut = false
    var color = SIMD3<Double>(0.545, 0.361, 1)
    var hat = Hat.bare
    /// How far above his head a falling hat still is.
    var hatLift = 0.0
    var propeller = 0.0
    var footL = 0.0
    var footR = 0.0
}

/// A number that chases a target with some bounce.
private struct HunchSpring {
    var value: Double
    var target: Double
    var v = 0.0
    let k: Double
    let c: Double

    init(_ value: Double, _ stiffness: Double, _ damping: Double) {
        self.value = value
        target = value
        k = stiffness
        c = damping
    }

    mutating func step(_ dt: Double) {
        v += ((target - value) * k - v * c) * dt
        value += v * dt
    }

    mutating func snap() {
        value = target
        v = 0
    }
}

/// Hunch's body in motion: the springs and timers of hunch.js, stepped once a frame.
private final class HunchRig {
    private var y = 0.0
    private var vy = 0.0
    private var turn = HunchSpring(0, 90, 11)
    private var lean = HunchSpring(0, 150, 10)
    private var squash = HunchSpring(1, 260, 11)
    private var smile = HunchSpring(0.55, 160, 15)
    private var open = HunchSpring(0, 220, 16)
    private var lid = HunchSpring(1, 300, 22)
    private var brow = HunchSpring(0, 200, 15)
    private var armL = HunchSpring(0.35, 150, 9)
    private var armR = HunchSpring(0.35, 150, 9)
    private var lookX = HunchSpring(0, 120, 14)
    private var lookY = HunchSpring(0, 120, 14)
    private var cheek = HunchSpring(0.45, 120, 14)

    private var color = SIMD3<Double>(0.545, 0.361, 1)
    private var colorTo = SIMD3<Double>(0.545, 0.361, 1)
    private var tinted = false

    /// The mood asked for, and the one showing (a poke borrows the face for a moment).
    private var asked: HunchMood?
    private var showing = HunchMood.idle
    private var borrowedUntil: Double?
    private var dancing = false
    private var waving = 0.0
    private var talking = 0.0
    private var blink = 0.0
    private var nextBlink = 1.6
    private var time = Double.random(in: 0..<9)
    private var gaze: SIMD2<Double>?
    /// Turn impulses still to come (the head-shake).
    private var impulses: [(at: Double, v: Double)] = []
    private var hat = Hat.bare
    private var hatLift: Double?
    private var hatV = 0.0
    private var propeller = 0.0

    private var seen: Int?
    private var last: Date?
    private var calm = false

    /// Takes the view's inputs. Safe to call on every body pass.
    func sync(mood: HunchMood, tint: Color, hat: Hat, cue: HunchCue, calm: Bool) {
        self.calm = calm
        if asked != mood {
            asked = mood
            borrowedUntil = nil
            show(mood)
        }
        colorTo = rgb(tint)
        if !tinted { color = colorTo; tinted = true }
        if self.hat != hat {
            self.hat = hat
            hatLift = nil
        }
        if let seen, cue.count != seen {
            cue.since(seen).forEach(perform)
        }
        seen = cue.count
        if calm { settle() }
    }

    private func show(_ mood: HunchMood) {
        let face = mood.face
        showing = mood
        smile.target = face.smile
        open.target = face.open
        lid.target = face.lid
        brow.target = face.brow
        armL.target = face.arms
        // A negative angle swings the arm in front of him, hand to chin.
        armR.target = face.chin ? -0.95 : face.arms
        lean.target = face.lean
        cheek.target = face.smile > 0.6 ? 0.85 : 0.45
        let look = face.look ?? gaze ?? .zero
        lookX.target = look.x
        lookY.target = look.y
        dancing = false
    }

    private func borrow(_ mood: HunchMood, for seconds: Double) {
        show(mood)
        borrowedUntil = time + seconds
    }

    private func hop(_ power: Double) {
        guard y <= 0.01 else { return }
        vy = 4.6 * power
        squash.v = 3.4 * power
    }

    private func spin(_ turns: Int) {
        turn.value -= .pi * 2 * Double(turns)
        hop(1.15)
    }

    func perform(_ action: HunchAction) {
        // Under Reduce Motion he does not move at all.
        guard !calm else { return }
        switch action {
        case .hop(let power): hop(power)
        case .spin(let turns): spin(turns)
        case .shake:
            turn.v = 13
            impulses += [(time + 0.11, -13), (time + 0.22, 8)]
        case .wave(let seconds): waving = seconds
        case .talk(let seconds): talking = max(talking, seconds)
        case .dance:
            spin(2)
            dancing = true
        case .poke:
            let roll = Double.random(in: 0..<1)
            if roll < 0.3 {
                borrow(.joy, for: 1.3)
                spin(1)
            } else if roll < 0.6 {
                borrow(.wow, for: 1.0)
                hop(1.25)
            } else {
                borrow(.happy, for: 1.2)
                squash.v = -9
                waving = 1
            }
        case .blink: blink = 1
        case .tick:
            squash.v -= 1.5
            lean.v += Double.random(in: -0.8...0.8)
        case .look(let x, let y):
            gaze = [min(1, max(-1, x)), min(1, max(-1, y))]
            if showing.face.look == nil, let gaze {
                lookX.target = gaze.x
                lookY.target = gaze.y
            }
        case .lookAhead:
            gaze = nil
            if showing.face.look == nil {
                lookX.target = 0
                lookY.target = 0
            }
        case .dropHat:
            guard hat != .bare else { return }
            hatLift = 3
            hatV = 0
        case .stop:
            dancing = false
            waving = 0
            talking = 0
        }
    }

    /// Jump straight to the resting pose.
    private func settle() {
        if let asked, showing != asked { show(asked) }
        borrowedUntil = nil
        y = 0
        vy = 0
        turn.target = 0
        turn.snap(); lean.snap(); squash.snap(); smile.snap(); open.snap(); lid.snap(); brow.snap()
        armL.snap(); armR.snap(); lookX.snap(); lookY.snap(); cheek.snap()
        color = colorTo
        dancing = false
        waving = 0
        talking = 0
        blink = 0
        impulses = []
        hatLift = nil
        last = nil
    }

    /// Moves time on to `date` and returns the pose to draw.
    func step(to date: Date) -> HunchPose {
        // A long gap (he was off screen) is not played back.
        let dt = last.map { min(0.05, max(0, date.timeIntervalSince($0))) } ?? 0
        last = date
        guard dt > 0 else { return pose }
        time += dt

        if let until = borrowedUntil, time >= until {
            borrowedUntil = nil
            show(asked ?? .idle)
        }
        while let next = impulses.first, next.at <= time {
            turn.v = next.v
            impulses.removeFirst()
        }
        if let lift = hatLift {
            hatV -= 46 * dt
            let now = max(0, lift + hatV * dt)
            hatLift = now == 0 ? nil : now
            if now == 0 { squash.v -= 7 }
        }

        var left = dt
        while left > 0 {
            let h = min(left, 1.0 / 120)
            turn.step(h); lean.step(h); squash.step(h); smile.step(h); open.step(h); lid.step(h); brow.step(h)
            armL.step(h); armR.step(h); lookX.step(h); lookY.step(h); cheek.step(h)
            left -= 1.0 / 120
        }

        if y > 0 || vy > 0 {
            vy -= 15 * dt
            y += vy * dt
            if y <= 0 {
                y = 0
                squash.v = min(-2, vy * 1.1)
                vy = 0
            }
        }
        waving = max(0, waving - dt)
        talking = max(0, talking - dt)
        nextBlink -= dt
        if nextBlink < 0 {
            blink = 1
            nextBlink = 1.8 + Double.random(in: 0..<3.4)
        }
        blink = max(0, blink - dt * 8)
        color += (colorTo - color) * min(1, dt * 5)
        propeller += dt * (dancing || y > 0.02 ? 22 : 5)
        return pose
    }

    var pose: HunchPose {
        let breathe = calm ? 0 : sin(time * 2.1) * 0.012
        let beat = dancing ? sin(time * 9) : 0
        let chat = talking > 0 ? abs(sin(time * 17)) * 0.6 : 0
        let wav = waving > 0 ? sin(time * 13) * 0.4 : 0
        let face = showing.face
        return HunchPose(
            y: y + abs(beat) * 0.16,
            turn: turn.value + lookX.value * 0.3,
            lean: lean.value + beat * 0.16,
            squash: min(1.45, max(0.6, squash.value + breathe)),
            smile: min(1, max(-1, smile.value)),
            open: max(0, open.value, chat),
            lid: max(0.05, lid.value * (1 - blink)),
            brow: brow.value,
            armL: armL.value + beat * 0.35,
            armR: (waving > 0 ? 2.5 + wav : armR.value) - beat * 0.35,
            lookX: lookX.value,
            lookY: lookY.value,
            cheek: cheek.value,
            arcs: face.arcs,
            shut: face.shut,
            color: color,
            hat: hat,
            hatLift: hatLift ?? 0,
            propeller: propeller,
            footL: (y > 0.05 ? -0.04 : 0) + max(0, -beat) * 0.18,
            footR: (y > 0.05 ? -0.04 : 0) + max(0, beat) * 0.18
        )
    }

    private func rgb(_ color: Color) -> SIMD3<Double> {
        var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
        UIColor(color).getRed(&r, green: &g, blue: &b, alpha: &a)
        return [Double(r), Double(g), Double(b)]
    }
}

// MARK: Hat sizes

extension Hat {
    /// How far the hat rises above the top of his body, in body units.
    var headroom: CGFloat {
        switch self {
        case .bare, .shades: 0
        case .party: 1.12
        case .beanie: 0.9
        case .propeller: 0.76
        case .wizard: 1.24
        case .crown: 0.7
        }
    }
}

// MARK: The painter

/// Draws one pose. Everything is in body units with y up, as in hunch.js.
private enum HunchPainter {
    /// From his centre to the top of his body, and to the ground.
    static let top: CGFloat = 0.89
    static let bottom: CGFloat = 1.19

    static let ink = Color(hex: 0x1D1233)
    static let pink = Color(hex: 0xFF8FB8)
    static let mouth = Color(hex: 0x4A1030)
    static let tongue = Color(hex: 0xFF6F91)
    static let shadow = Color(red: 20 / 255, green: 8 / 255, blue: 50 / 255)

    static func shade(_ c: SIMD3<Double>, _ by: Double) -> Color {
        Color(red: c.x * by, green: c.y * by, blue: c.z * by)
    }

    static func box(_ cx: CGFloat, _ cy: CGFloat, _ w: CGFloat, _ h: CGFloat, _ r: CGFloat) -> Path {
        Path(roundedRect: CGRect(x: cx - w / 2, y: cy - h / 2, width: w, height: h), cornerRadius: min(r, w / 2, h / 2), style: .continuous)
    }

    static func pill(_ cx: CGFloat, _ cy: CGFloat, _ w: CGFloat, _ h: CGFloat) -> Path {
        Path(roundedRect: CGRect(x: cx - w / 2, y: cy - h / 2, width: w, height: h), cornerRadius: min(w, h) / 2)
    }

    static func oval(_ cx: CGFloat, _ cy: CGFloat, _ w: CGFloat, _ h: CGFloat) -> Path {
        Path(ellipseIn: CGRect(x: cx - w / 2, y: cy - h / 2, width: w, height: h))
    }

    /// Half an ellipse standing on `base`. A negative `ry` hangs below it.
    static func dome(_ cx: CGFloat, _ base: CGFloat, _ rx: CGFloat, _ ry: CGFloat, closed: Bool = true) -> Path {
        var path = Path()
        for step in 0...24 {
            let a = CGFloat.pi * CGFloat(step) / 24
            let point = CGPoint(x: cx + cos(a) * rx, y: base + sin(a) * ry)
            if step == 0 { path.move(to: point) } else { path.addLine(to: point) }
        }
        if closed { path.closeSubpath() }
        return path
    }

    static func round(_ width: CGFloat) -> StrokeStyle { StrokeStyle(lineWidth: width, lineCap: .round, lineJoin: .round) }

    static func draw(_ pose: HunchPose, in context: inout GraphicsContext, origin: CGPoint, unit u: CGFloat, font: Font) {
        var ctx = context
        ctx.translateBy(x: origin.x, y: origin.y)
        ctx.scaleBy(x: u, y: -u)

        let tint = shade(pose.color, 1)
        let limb = shade(pose.color, 0.82)
        let up = min(1, pose.y / 1.4)

        // The shadow shrinks and fades as he jumps.
        var ground = ctx
        ground.translateBy(x: 0, y: -bottom)
        ground.scaleBy(x: 1 - up * 0.45, y: 0.16 * (1 - up * 0.3))
        ground.opacity = 1 - up * 0.6
        ground.fill(oval(0, 0, 2.7, 2.7), with: .radialGradient(Gradient(colors: [shadow.opacity(0.42), shadow.opacity(0)]),
                                                                center: .zero, startRadius: 0.1, endRadius: 1.35))

        var root = ctx
        root.translateBy(x: 0, y: pose.y)
        root.fill(pill(-0.42, -1.02 + pose.footL, 0.4, 0.34), with: .color(limb))
        root.fill(pill(0.42, -1.02 + pose.footR, 0.4, 0.34), with: .color(limb))

        // Squash and stretch keeps his volume; the lean turns about his middle.
        var body = root
        let q = pose.squash
        body.translateBy(x: 0, y: (q - 1) * 0.85)
        body.rotate(by: .radians(pose.lean))
        body.scaleBy(x: 1 / q.squareRoot(), y: q)

        // A turn about the upright axis, flattened: the face slides and
        // narrows, and a side of the block comes into view.
        let c = cos(pose.turn)
        let s = sin(pose.turn)
        let half = 0.93 * abs(c) + 0.75 * abs(s)
        let panel = (c >= 0 ? 1 : -1) * 0.75 * s
        let shape = box(0, 0, half * 2, 1.78, 0.44)

        if pose.armL >= 0 { arm(&body, side: -1, angle: pose.armL, turn: c, color: limb) }
        if pose.armR >= 0 { arm(&body, side: 1, angle: pose.armR, turn: c, color: limb) }

        // The thick edge, then the lit face of the block.
        body.fill(shape.offsetBy(dx: 0, dy: -0.1), with: .color(shade(pose.color, 0.72)))
        body.fill(shape, with: .color(tint))
        var lit = body
        lit.clip(to: shape)
        lit.fill(Path(CGRect(x: -half, y: 0.3, width: half * 2, height: 0.59)),
                 with: .linearGradient(Gradient(colors: [.white.opacity(0), .white.opacity(0.2)]), startPoint: CGPoint(x: 0, y: 0.3), endPoint: CGPoint(x: 0, y: 0.89)))
        lit.fill(Path(CGRect(x: -half, y: -0.89, width: half * 2, height: 0.32)),
                 with: .linearGradient(Gradient(colors: [.black.opacity(0.1), .black.opacity(0)]), startPoint: CGPoint(x: 0, y: -0.89), endPoint: CGPoint(x: 0, y: -0.57)))
        if abs(s) > 0.02 {
            // The side that has turned toward us, a shade darker, with its letter.
            let edge = 0.93 * abs(c)
            let strip = panel > 0 ? CGRect(x: -half, y: -0.89, width: half + panel - edge, height: 1.78)
                                  : CGRect(x: panel + edge, y: -0.89, width: half - panel - edge, height: 1.78)
            lit.fill(Path(strip), with: .color(.black.opacity(0.1)))
            letter(s > 0 ? "W" : "G", in: &lit, x: strip.midX, squeeze: abs(s), unit: u, font: font)
        }
        if c < 0 { letter("?", in: &lit, x: panel, squeeze: -c, unit: u, font: font) }

        if c > 0.02 {
            var face = body
            face.translateBy(x: panel, y: 0)
            face.scaleBy(x: c, y: 1)
            features(pose, in: &face)
            if pose.hat == .shades { shades(in: &face) }
        }

        if pose.hat != .bare, pose.hat != .shades {
            var crown = body
            crown.translateBy(x: 0, y: 0.86 + pose.hatLift)
            // A falling hat fades in below the top of the canvas.
            crown.opacity = min(1, max(0, (2.2 - pose.hatLift) / 0.8))
            hat(pose.hat, in: &crown, turn: c, propeller: pose.propeller)
        }

        if pose.armL < 0 { arm(&body, side: -1, angle: pose.armL, turn: c, color: limb) }
        if pose.armR < 0 { arm(&body, side: 1, angle: pose.armR, turn: c, color: limb) }
    }

    /// An arm hangs from its shoulder; the angle swings it out and up (0 is straight down).
    static func arm(_ ctx: inout GraphicsContext, side: Double, angle: Double, turn: Double, color: Color) {
        var arm = ctx
        arm.translateBy(x: side * 0.9 * turn, y: -0.12)
        arm.rotate(by: .radians(side * angle))
        arm.fill(pill(0, -0.28, 0.27, 0.61), with: .color(color))
    }

    static func letter(_ text: String, in ctx: inout GraphicsContext, x: CGFloat, squeeze: CGFloat, unit u: CGFloat, font: Font) {
        // A sliver of a side is too narrow to read: the letter fades in as it turns.
        guard squeeze > 0.3 else { return }
        var label = ctx
        label.opacity = min(1, (squeeze - 0.3) / 0.25)
        label.translateBy(x: x, y: 0)
        // Text is laid out in points, the right way up.
        label.scaleBy(x: squeeze / u, y: -1 / u)
        label.draw(label.resolve(Text(text).font(font).foregroundStyle(.white.opacity(0.92))), at: .zero, anchor: .center)
    }

    static func features(_ pose: HunchPose, in face: inout GraphicsContext) {
        for side in [-1.0, 1.0] {
            let x = side * 0.36
            var cheeks = face
            cheeks.opacity = min(1, max(0, pose.cheek))
            cheeks.fill(oval(side * 0.64, -0.12, 0.26, 0.18), with: .color(pink))

            if pose.arcs {
                // Happy eyes: an upside-down U.
                face.stroke(dome(x, 0.14, 0.2, 0.2, closed: false), with: .color(ink), style: round(0.11))
            } else if pose.shut {
                // The same curve the other way up: asleep.
                face.stroke(dome(x, 0.26, 0.2, -0.2, closed: false), with: .color(ink), style: round(0.11))
            } else {
                var eye = face
                eye.translateBy(x: x, y: 0.2)
                eye.scaleBy(x: 1, y: pose.lid)
                let white = oval(0, 0, 0.497, 0.605)
                eye.fill(white, with: .color(.white))
                eye.clip(to: white)
                let px = pose.lookX * 0.1
                let py = pose.lookY * 0.1
                eye.fill(oval(px, py, 0.3, 0.3), with: .color(ink))
                eye.fill(oval(px + 0.05, py + 0.06, 0.1, 0.1), with: .color(.white))
            }

            var brow = face
            brow.translateBy(x: x, y: 0.58 + max(0, pose.brow) * 0.4)
            brow.rotate(by: .radians(side * (pose.smile < 0 ? -0.35 : -0.1 - pose.brow * 0.4)))
            brow.fill(pill(0, 0, 0.32, 0.08), with: .color(ink))
        }

        if pose.open > 0.08 {
            var open = face
            open.translateBy(x: 0, y: -0.2)
            open.scaleBy(x: 0.75 + pose.open * 0.3, y: 0.05 + pose.open * 1.05)
            var shape = Path()
            shape.move(to: CGPoint(x: -0.3, y: 0))
            shape.addQuadCurve(to: CGPoint(x: 0.3, y: 0), control: CGPoint(x: 0, y: 0.05))
            shape.addCurve(to: CGPoint(x: -0.3, y: 0), control1: CGPoint(x: 0.3, y: -0.42), control2: CGPoint(x: -0.3, y: -0.42))
            open.fill(shape, with: .color(mouth))
            open.clip(to: shape)
            open.fill(oval(0, -0.24, 0.28, 0.154), with: .color(tongue))
        } else {
            let w = 0.2 + abs(pose.smile) * 0.08
            let ends = -0.26 + pose.smile * 0.1
            var line = Path()
            line.move(to: CGPoint(x: -w, y: ends))
            line.addQuadCurve(to: CGPoint(x: w, y: ends), control: CGPoint(x: 0, y: -0.26 - pose.smile * 0.2))
            face.stroke(line, with: .color(ink), style: round(0.084))
        }
    }

    // MARK: Hats

    static let hatPink = Color(hex: 0xFF5C8A)
    static let hatGold = Color(hex: 0xFFD24A)
    static let hatTeal = Color(hex: 0x19B5A5)
    static let hatCream = Color(hex: 0xF6F1E7)
    static let hatRed = Color(hex: 0xFF5A4D)
    static let hatBlue = Color(hex: 0x3B8BFF)
    static let hatLens = Color(hex: 0x17121F)
    static let hatWizard = Color(hex: 0x4B3BD6)
    static let hatStar = Color(hex: 0xFFE68A)
    static let hatGlow = Color(hex: 0xFFB800)
    static let hatCrown = Color(hex: 0xFFC21A)
    static let hatCrownDark = Color(hex: 0xD99E0B)

    /// Two glossy lenses and a bridge, on the face over the eyes.
    static func shades(in face: inout GraphicsContext) {
        for x in [-0.36, 0.36] {
            face.fill(box(x, 0.2, 0.6, 0.4, 0.12), with: .color(hatLens))
            face.fill(pill(x - 0.1, 0.31, 0.24, 0.055), with: .color(.white.opacity(0.22)))
        }
        face.fill(box(0, 0.28, 0.2, 0.07, 0.03), with: .color(hatLens))
    }

    /// Hats sit on an anchor just inside the top of his body.
    static func hat(_ hat: Hat, in ctx: inout GraphicsContext, turn: Double, propeller: Double) {
        switch hat {
        case .bare, .shades:
            break

        case .party:
            // Tilted to his left.
            var g = ctx
            g.translateBy(x: 0.22 * turn, y: 0)
            g.rotate(by: .radians(-0.2))
            var cone = Path()
            cone.move(to: CGPoint(x: -0.42, y: -0.025))
            cone.addLine(to: CGPoint(x: 0, y: 0.925))
            cone.addLine(to: CGPoint(x: 0.42, y: -0.025))
            cone.addQuadCurve(to: CGPoint(x: -0.42, y: -0.025), control: CGPoint(x: 0, y: -0.12))
            g.fill(cone, with: .color(hatPink))
            var rings = g
            rings.clip(to: cone)
            for i in 0..<3 {
                let r = 0.36 - Double(i) * 0.12
                let y = 0.18 + Double(i) * 0.27
                var ring = Path()
                ring.move(to: CGPoint(x: -r, y: y))
                ring.addQuadCurve(to: CGPoint(x: r, y: y), control: CGPoint(x: 0, y: y - 0.09))
                rings.stroke(ring, with: .color(hatGold), style: round(0.075))
            }
            g.fill(oval(0, 0.96, 0.26, 0.26), with: .color(.white))

        case .beanie:
            ctx.fill(oval(0, 0.72, 0.4, 0.4), with: .color(hatCream))
            ctx.fill(dome(0, 0.02, 0.763, 0.59), with: .color(hatTeal))
            ctx.fill(pill(0, 0.06, 1.77, 0.26), with: .color(hatCream))

        case .propeller:
            let cap = dome(0, 0, 0.66, 0.475)
            ctx.fill(cap, with: .color(hatRed))
            var wedges = ctx
            wedges.clip(to: cap)
            wedges.fill(Path(CGRect(x: 0, y: 0, width: 0.7, height: 0.5)), with: .color(hatBlue))
            wedges.fill(dome(0, 0, 0.33, 0.475), with: .color(hatGold))
            ctx.fill(oval(0, -0.01, 0.84, 0.14), with: .color(hatBlue))
            ctx.fill(box(0, 0.56, 0.08, 0.22, 0.03), with: .color(hatCream))
            // The blade turns about the stem, so from the front it narrows and widens.
            let width = 0.95 * abs(cos(propeller)) + 0.17 * abs(sin(propeller))
            ctx.fill(pill(0, 0.68, width, 0.07), with: .color(hatGold))
            ctx.fill(oval(0, 0.68, 0.16, 0.16), with: .color(hatRed))

        case .wizard:
            ctx.fill(oval(0, 0.02, 1.96, 0.3), with: .color(hatWizard))
            var cone = Path()
            cone.move(to: CGPoint(x: -0.56, y: 0.02))
            cone.addLine(to: CGPoint(x: -0.15, y: 0.62))
            cone.addQuadCurve(to: CGPoint(x: 0.27, y: 1.2), control: CGPoint(x: -0.02, y: 0.98))
            cone.addQuadCurve(to: CGPoint(x: 0.13, y: 0.66), control: CGPoint(x: 0.2, y: 0.95))
            cone.addLine(to: CGPoint(x: 0.56, y: 0.02))
            cone.addQuadCurve(to: CGPoint(x: -0.56, y: 0.02), control: CGPoint(x: 0, y: -0.1))
            ctx.fill(cone, with: .color(hatWizard))
            var trim = ctx
            trim.clip(to: cone)
            trim.fill(Path(CGRect(x: -0.6, y: 0.3, width: 1.2, height: 1)),
                      with: .linearGradient(Gradient(colors: [.white.opacity(0), .white.opacity(0.14)]), startPoint: CGPoint(x: 0, y: 0.3), endPoint: CGPoint(x: 0, y: 1.2)))
            var band = Path()
            band.move(to: CGPoint(x: -0.6, y: 0.14))
            band.addQuadCurve(to: CGPoint(x: 0.6, y: 0.14), control: CGPoint(x: 0, y: 0))
            trim.stroke(band, with: .color(hatGold), style: StrokeStyle(lineWidth: 0.11))
            for (x, y) in [(0.2, 0.36), (-0.2, 0.55), (0.02, 0.24)] {
                ctx.fill(oval(x, y, 0.2, 0.2), with: .color(hatGlow.opacity(0.35)))
                ctx.fill(oval(x, y, 0.11, 0.11), with: .color(hatStar))
            }

        case .crown:
            // Seven points around the band: four behind, three in front.
            let jewels = [hatPink, hatBlue, hatTeal]
            func point(_ index: Int, half: CGFloat, color: Color) {
                let a = Double(index) / 7 * .pi * 2 + .pi / 2
                let x = cos(a) * 0.54
                var spike = Path()
                spike.move(to: CGPoint(x: x - half, y: 0.25))
                spike.addLine(to: CGPoint(x: x, y: 0.59))
                spike.addLine(to: CGPoint(x: x + half, y: 0.25))
                spike.closeSubpath()
                ctx.fill(spike, with: .color(color))
                ctx.fill(oval(x, 0.62, 0.14, 0.14), with: .color(jewels[index % 3]))
            }
            for index in [3, 4, 2, 5] { point(index, half: 0.1, color: hatCrownDark) }
            var ring = Path()
            ring.move(to: CGPoint(x: -0.5, y: 0.01))
            ring.addLine(to: CGPoint(x: -0.56, y: 0.31))
            ring.addLine(to: CGPoint(x: 0.56, y: 0.31))
            ring.addLine(to: CGPoint(x: 0.5, y: 0.01))
            ring.addQuadCurve(to: CGPoint(x: -0.5, y: 0.01), control: CGPoint(x: 0, y: -0.07))
            ctx.fill(ring, with: .color(hatCrown))
            ctx.fill(Path(CGRect(x: -0.55, y: 0.25, width: 1.1, height: 0.04)), with: .color(.white.opacity(0.3)))
            for index in [1, 6, 0] { point(index, half: 0.16, color: hatCrown) }
        }
    }
}

// MARK: Previews

#Preview("Moods") {
    ScrollView {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 3), spacing: 36) {
            ForEach(HunchMood.allCases) { mood in
                VStack(spacing: 6) {
                    HunchView(mood: mood, tint: Color(hex: 0x8B5CFF), hat: .bare, size: 64)
                    Text(mood.rawValue).font(Theme.caption)
                }
            }
        }
        .padding(.top, 60)
    }
    .background(Color(hex: 0x4DB5FF))
}

#Preview("Hats") {
    ScrollView {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 3), spacing: 36) {
            ForEach(Array(Hat.allCases.enumerated()), id: \.element) { index, hat in
                VStack(spacing: 6) {
                    HunchView(mood: .happy, tint: HunchBrain.tints[index], hat: hat, size: 64)
                    Text(hat.name).font(Theme.caption)
                }
            }
        }
        .padding(.top, 80)
    }
    .background(Color(hex: 0x4DB5FF))
}

#Preview("Actions") {
    @Previewable @State var cue = HunchCue()
    let actions: [(String, HunchAction)] = [("Hop", .hop(1)), ("Spin", .spin(1)), ("Shake", .shake), ("Wave", .wave(1.5)), ("Talk", .talk(1.2)),
                                            ("Dance", .dance), ("Poke", .poke), ("Blink", .blink), ("Hat", .dropHat)]
    VStack(spacing: 40) {
        Spacer()
        HunchView(mood: .idle, tint: Color(hex: 0x8B5CFF), hat: .propeller, size: 96, action: cue)
        LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 3)) {
            ForEach(actions, id: \.0) { name, action in
                Button(name) { cue.send(action) }.buttonStyle(.outline)
            }
        }
        .padding()
    }
    .background(Color(hex: 0x4DB5FF))
}
