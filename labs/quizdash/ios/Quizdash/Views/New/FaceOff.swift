import SwiftUI

/// A bundled picture from Resources/Art. As a mask it takes the foreground colour.
struct ArtPicture: View {
    let name: String
    var mask = false
    var body: some View {
        if let image = Bundled.image(named: name + ".webp") {
            Image(uiImage: image).renderingMode(mask ? .template : .original).resizable()
        }
    }
}

/// One player's half of the versus screen: a band of their own colour with a crowd, in a boxing ring or a dojo, and their bird ready to fight.
/// The web has the same one: web/bout.jsx, with its moves under "Two birds" in public/home.css. The pictures come from scripts/scenes.ts.
///
/// Every count is a beat: 3 they glare, 2 the rival taunts and yours fumes, 1 both wind up, 0 both swing.
struct FaceOff: View {
    /// Nobody yet when empty: outlines of who it might be, one after another.
    let look: Int?
    var mine = false
    let karate: Bool
    /// When the first question starts. Empty while looking for a player.
    var deadline: Date?
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var pieces: [String: UIImage] = [:]
    @State private var here = false
    @State private var arrived: Date?
    /// The first deadline it was given. The next one belongs to the question, and arrives while this is still leaving.
    @State private var start: Date?

    private static let guesses = [0, Look.kindBase, 96, Look.kindBase + 108, 48, Look.kindBase + 24]
    private static let tilt: CGFloat = 24, night = Color(hex: "#1a1030")

    static func beat(_ deadline: Date, _ now: Date) -> Int {
        let left = deadline.timeIntervalSince(now)
        return left > 0.4 ? min(3, Int(left.rounded(.up))) : 0
    }
    /// Boxing one match, karate the next. The search for a player and the match it finds have different ids but share one.
    private static var match = "", searching = false, isKarate = Bool.random()
    static func karate(for id: String, ready: Bool) -> Bool {
        if id != match {
            if !(ready && searching) { isKarate.toggle() }
            match = id
        }
        searching = !ready
        return isKarate
    }

    private var band: Color { look.map(BirdPortrait.band) ?? Color(hex: "#4a494f") }

    var body: some View {
        GeometryReader { g in
            let deadline = start ?? deadline
            let w = g.size.width, h = g.size.height, rise = min(92, max(34, h * 0.24))
            TimelineView(.animation(minimumInterval: reduceMotion ? 0.25 : 1 / 60)) { context in
                let now = context.date, t = reduceMotion ? 0 : now.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 3600)
                let left = deadline.map { $0.timeIntervalSince(now) }, beat = deadline.map { Self.beat($0, now) }
                let since = arrived.map { now.timeIntervalSince($0) } ?? 0
                ZStack(alignment: .top) {
                    ArtPicture(name: "bout-band", mask: true).foregroundStyle(look == nil ? Color(hex: "#2c2b30") : band.mix(with: .white, by: 0.48))
                        .frame(width: w + 18, height: h - rise).offset(y: rise)
                    arena(width: w + 18, height: h - rise - 18, t: t, beat: beat, since: since)
                        .offset(y: rise + 9)
                    Group {
                        if look == nil { outline(t, width: w, height: h - 12) } else { bird(t, beat, left, width: w, height: h - 12) }
                    }
                    .frame(width: w, height: h - 12, alignment: .bottom)
                    .clipShape(Floor(tilt: Self.tilt))
                    if deadline != nil, !mine, !reduceMotion {
                        let part = (since - 0.2) / 0.55
                        ArtPicture(name: "bout-hit").frame(width: min(w * 0.7, 300), height: min(w * 0.7, 300) * 200 / 240)
                            .scaleEffect(0.4 + 0.95 * max(0, part)).opacity(part < 0 || part > 1 ? 0 : part < 0.3 ? part / 0.3 : (1 - part) / 0.7)
                            .offset(y: h * 0.3)
                    }
                }
                .frame(width: w, height: h, alignment: .top)
                .offset(x: mine && deadline != nil && !reduceMotion ? knock(since) : 0)
            }
            .offset(x: here || reduceMotion ? 0 : (mine ? w : -w) * 1.12)
        }
        .task(id: [look ?? -1, karate ? 1 : 0]) {
            if let look { pieces = await BirdPortrait.pieces(look, red: mine, karate: karate) }
            guard !Task.isCancelled else { return }
            if !mine {
                // The thud in this cue lands with the hit drawn on the rival's arrival.
                if look != nil, deadline != nil, arrived == nil { FX.play(.bolt) }
                arrived = .now
            }
            withAnimation(reduceMotion ? nil : .spring(duration: deadline != nil && !mine ? 0.42 : 0.5, bounce: 0.28)) { here = true }
        }
        .onChange(of: deadline != nil, initial: true) { _, ready in
            if ready, start == nil { start = deadline }
            if mine, ready { arrived = .now }
        }
        .accessibilityHidden(true)
        // The rays reach far past the band. Cropping hides them, but they would still take taps meant for the bar above.
        .allowsHitTesting(false)
    }

    // MARK: Behind the bird

    private func arena(width w: CGFloat, height h: CGFloat, t: Double, beat: Int?, since: Double) -> some View {
        let near = band.mix(with: Self.night, by: 0.2), far = band.mix(with: Self.night, by: 0.1), cheer = beat == 0 ? 0.16 : 0.42
        let twang = beat != nil && !reduceMotion && since > 0.24 ? 9 * exp(-(since - 0.24) * 5) * sin((since - 0.24) * 26) : 0
        return ZStack {
            band
            if karate { strip("bout-wall", 400 / 300, h * 1.1, w, mask: true).foregroundStyle(band.mix(with: Self.night, by: 0.22)).opacity(0.55) }
            ArtPicture(name: "bout-rays", mask: true).foregroundStyle(band.mix(with: .white, by: 0.38))
                .frame(width: max(w * 1.5, 620), height: max(w * 1.5, 620)).rotationEffect(.degrees(t * 9))
                .frame(width: w, height: h)
            Group {
                near.frame(width: w + 40, height: h * 0.36).position(x: w / 2, y: h * 1)
                crowd(far, h * 0.38, w).offset(x: 45, y: -7 * swing(t, cheer, cheer)).position(x: w / 2, y: h * 0.54)
                crowd(near, h * 0.44, w).offset(y: -7 * swing(t, cheer)).position(x: w / 2, y: h * 0.66)
                strip(karate ? "bout-mat" : "bout-ropes", karate ? 400 / 90 : 400 / 110, h * (karate ? 0.34 : 0.38), w)
                    .offset(y: twang).position(x: w / 2, y: h * (karate ? 0.89 : 0.74))
                strip(karate ? "bout-lamps" : "bout-flags", karate ? 400 / 150 : 400 / 70, h * (karate ? 0.46 : 0.25), w)
                    .transformEffect(.init(a: 1, b: 0, c: CGFloat(0.07 * (swing(t, beat == nil ? 1.8 : 0.5) * 2 - 1)), d: 1, tx: 0, ty: 0))
                    .position(x: w / 2, y: h * (karate ? 0.26 : 0.185))
            }
            .frame(width: w, height: h)
            .rotationEffect(.degrees(-3.4))
        }
        .frame(width: w, height: h)
        .mask { ArtPicture(name: "bout-band") }
    }

    private func crowd(_ colour: Color, _ height: CGFloat, _ width: CGFloat) -> some View {
        ZStack {
            strip("bout-crowd", 800 / 130, height, width, mask: true).foregroundStyle(colour)
            strip("bout-faces", 800 / 130, height, width, mask: true).foregroundStyle(band.mix(with: .white, by: 0.1)).opacity(0.75)
        }
    }
    /// A picture whose ends join, repeated until it is wide enough.
    private func strip(_ name: String, _ ratio: CGFloat, _ height: CGFloat, _ width: CGFloat, mask: Bool = false) -> some View {
        HStack(spacing: 0) {
            ForEach(0..<Int((width + 110) / (height * ratio)) + 2, id: \.self) { _ in ArtPicture(name: name, mask: mask).frame(width: height * ratio, height: height) }
        }
        .frame(width: width, height: height)
    }

    // MARK: The bird

    private func outline(_ t: Double, width: CGFloat, height: CGFloat) -> some View {
        let n = Self.guesses[Int(t / 0.9) % Self.guesses.count]
        return ZStack {
            if let image = BirdPortrait.outline(n, karate: karate) {
                Image(uiImage: image).renderingMode(.template).resizable().scaledToFit().foregroundStyle(.black.opacity(0.7))
            }
            Text("?").font(.system(size: min(84, height * 0.36), weight: .black)).rotationEffect(.degrees(-5 + 11 * swing(t, 0.5))).offset(y: -height * 0.16)
        }
        .frame(maxHeight: height, alignment: .bottom)
    }

    /// How one piece sits: moved by a share of the bird's size, turned and scaled around a point in it.
    private struct Move {
        var x = 0.0, y = 0.0, turn = 0.0, size = 1.0
        var shown = 1.0
        var around = UnitPoint.bottom
    }

    private func bird(_ t: Double, _ beat: Int?, _ left: Double?, width: CGFloat, height: CGFloat) -> some View {
        let w = min(width, height * 360 / 373), h = w * 373 / 360
        let step = swing(t, karate ? 1 : 0.5), still = beat == 0 || reduceMotion
        let face = beat == 0 ? "yell" : beat == 2 && !mine ? "smug" : "mad"
        return ZStack {
            piece("steam", steam(beat, left), beat)
            piece("trunk", Move(), beat)
            if karate { piece("sash", Move(turn: -5 + 11 * swing(t, 0.5), around: UnitPoint(x: 0.5, y: 0.88)), beat) }
            ZStack {
                if karate { piece("tails", Move(turn: -5 + 11 * swing(t, 0.36), around: UnitPoint(x: 0.28, y: 0.32)), beat) }
                piece(face, Move(), beat)
            }
            .modifier(Placed(move: head(t, beat), size: CGSize(width: w, height: h)))
            if karate {
                piece("pose " + pose(t, beat), stance(t, beat, left), beat)
            } else {
                piece("jab back", guardMove(t, beat), beat, beat == 1 ? Move(x: 0.03, y: -0.05) : nil)
                if beat == 0 { piece("swish", Move(), beat) }
                piece("jab lead", jab(t, beat), beat, beat == 1 ? Move(x: -0.09, y: 0.05, turn: -20) : beat == 0 ? Move(x: 0.04, y: -0.14, turn: 10, size: 1.24) : nil)
            }
        }
        .frame(width: w, height: h)
        // The footwork, then the lean of this beat.
        .scaleEffect(x: still ? 1 : 1.012 - 0.017 * step, y: still ? 1 : 0.985 + 0.027 * step, anchor: .bottom)
        .offset(y: still ? 0 : -0.03 * h * step)
        .rotationEffect(.degrees(beat == 1 ? -6 : beat == 0 ? 6 : 0), anchor: .bottom)
        .offset(x: w * (beat == 1 ? -0.05 : beat == 0 ? 0.04 : 0), y: h * (beat == 1 ? 0.01 : beat == 0 ? 0.02 : 0))
        .animation(reduceMotion ? nil : .easeOut(duration: beat == 0 ? 0.13 : 0.26), value: beat)
        .scaleEffect(x: mine ? -1 : 1)
    }

    @ViewBuilder private func piece(_ name: String, _ move: Move, _ beat: Int?, _ lean: Move? = nil) -> some View {
        if let image = pieces[name] {
            GeometryReader { g in
                Image(uiImage: image).resizable().contentTransition(.identity)
                    .modifier(Placed(move: move, size: g.size))
                    .modifier(Placed(move: lean ?? Move(around: move.around), size: g.size))
                    .animation(reduceMotion ? nil : .easeOut(duration: beat == 0 ? 0.13 : 0.24), value: beat)
            }
            // Faces and poses cut, like a flip book. Fading would show both at once.
            .id(name)
            .transition(.identity)
        }
    }
    private struct Placed: ViewModifier {
        let move: Move
        let size: CGSize
        func body(content: Content) -> some View {
            content.scaleEffect(move.size, anchor: move.around).rotationEffect(.degrees(move.turn), anchor: move.around)
                .offset(x: move.x * size.width, y: move.y * size.height).opacity(move.shown)
        }
    }

    // MARK: Moves

    /// Back and forth between 0 and 1, `half` seconds each way.
    private func swing(_ t: Double, _ half: Double, _ late: Double = 0) -> Double { reduceMotion ? 0 : (1 - cos(.pi * (t - late) / half)) / 2 }

    /// Yours takes the knock when the rival lands.
    private func knock(_ since: Double) -> CGFloat {
        let s = since - 0.26
        return s < 0 || s > 0.6 ? 0 : 10 * exp(-s * 6) * sin(s * 17)
    }
    private func head(_ t: Double, _ beat: Int?) -> Move {
        let neck = UnitPoint(x: 0.5, y: 0.62)
        if beat == 2, !mine { return Move(y: -0.02 * swing(t, 0.5), turn: -5 + 11 * swing(t, 0.5), around: neck) }
        if beat == 2 { return Move(x: reduceMotion ? 0 : -0.009 + 0.018 * swing(t, 0.09), around: neck) }
        let s = swing(t, 0.5, 0.09)
        return Move(y: -0.015 * s, turn: -1.5 * s, around: neck)
    }
    /// Two puffs, one after the other, while yours is being teased.
    private func steam(_ beat: Int?, _ left: Double?) -> Move {
        guard mine, beat == 2, let left, !reduceMotion else { return Move(shown: 0) }
        let s = 2 - left, part = (s / 0.48).truncatingRemainder(dividingBy: 1)
        guard s >= 0, s < 0.96 else { return Move(shown: 0) }
        return Move(y: 0.08 - 0.18 * part, size: 0.8 + 0.35 * part, shown: part < 0.35 ? part / 0.35 : (1 - part) / 0.65, around: UnitPoint(x: 0.5, y: 0.3))
    }
    private static let elbow = UnitPoint(x: 0.5, y: 0.9)
    private func guardMove(_ t: Double, _ beat: Int?) -> Move {
        let s = swing(t, 0.5, 0.14)
        return Move(x: 0.01 * s, y: -0.03 * s, around: Self.elbow)
    }
    private func jab(_ t: Double, _ beat: Int?) -> Move {
        // Warming up: two quick ones, then back on guard.
        if beat == nil, !reduceMotion {
            let s = t.truncatingRemainder(dividingBy: 2.6) / 2.6
            let hit = { (at: Double) in max(0, 1 - abs(s - at) / 0.07) }
            let one = hit(0.58), two = hit(0.74)
            if one + two > 0 { return Move(x: 0.13 * one + 0.15 * two, y: -0.09 * one - 0.13 * two, turn: 9 * one + 12 * two, around: Self.elbow) }
        }
        if beat == 2, !mine { let s = swing(t, 0.25); return Move(x: 0.04 - 0.02 * s, y: -0.07 + 0.03 * s, turn: -7 + 16 * s, around: Self.elbow) }
        let s = swing(t, beat == 1 ? 0.12 : 0.5, 0.05)
        return Move(x: -0.01 * s, y: 0.03 * s, around: Self.elbow)
    }
    /// Karate cuts between whole poses. Waiting, it practises them.
    private func pose(_ t: Double, _ beat: Int?) -> String {
        switch beat {
        case 0: "kick"
        case 1: "crane"
        case 2: mine ? "guard" : "crane"
        case 3: "guard"
        default: (1.8..<3.4).contains(t.truncatingRemainder(dividingBy: 4)) ? "crane" : "guard"
        }
    }
    private func stance(_ t: Double, _ beat: Int?, _ left: Double?) -> Move {
        let hip = UnitPoint(x: 0.5, y: 0.8)
        switch pose(t, beat) {
        case "kick":
            let s = reduceMotion ? 1 : min(1, max(0, (0.4 - (left ?? 0)) / 0.18)), out = 1 - (1 - s) * (1 - s)
            return Move(x: -0.09 * (1 - out), y: 0.09 * (1 - out), size: 0.8 + 0.2 * out, around: hip)
        case "crane": let s = swing(t, 0.3); return Move(y: -0.03 * s, turn: 1.5 * s, around: hip)
        default:
            if beat == 2, mine { return Move(x: reduceMotion ? 0 : -0.009 + 0.018 * swing(t, 0.09), around: hip) }
            let s = swing(t, 1, 0.1); return Move(x: -0.01 * s, y: 0.03 * s, around: hip)
        }
    }

    /// Where the bird is cut off, along the band's lower edge. Open at the top, so nothing swung high is lost.
    private struct Floor: Shape {
        let tilt: CGFloat
        nonisolated func path(in r: CGRect) -> Path {
            Path { $0.addLines([CGPoint(x: 0, y: -120), CGPoint(x: r.maxX, y: -120), CGPoint(x: r.maxX, y: r.maxY - tilt), CGPoint(x: 0, y: r.maxY)]); $0.closeSubpath() }
        }
    }
}
