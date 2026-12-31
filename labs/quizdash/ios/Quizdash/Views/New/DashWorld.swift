import SwiftUI

/// One clock for the crayon worlds, so they carry on unbroken from the splash to the welcome. It can be brought gently to
/// rest and started again: while Home is being built nothing can move, so nothing should be moving.
@MainActor final class WorldClock {
    static let shared = WorldClock()
    /// How long it takes to stop, or to get going.
    static let ease = 0.4
    private var base = 0.0, mark = Date.now, running = true

    func time(_ now: Date) -> Double {
        let s = max(0, now.timeIntervalSince(mark)), d = Self.ease
        if running { return base + (s < d ? s * s / (2 * d) : s - d / 2) }
        return base + (s < d ? s - s * s / (2 * d) : d / 2)
    }
    func run(_ on: Bool) {
        guard on != running else { return }
        let now = Date.now
        (base, mark, running) = (time(now), now, on)
    }
}

/// Moves drawings the way crayon ones do: in small jumps, twelve a second. `smooth` moves on every frame instead, for
/// pictures that fill the screen, where the jumps look like a stutter.
private struct Flipbook<Content: View>: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var smooth = false
    @ViewBuilder let content: (Double) -> Content

    var body: some View {
        TimelineView(.animation(minimumInterval: smooth ? nil : 1 / 12, paused: reduceMotion)) { context in
            // Held at a moment when everything is in its place.
            let t = WorldClock.shared.time(context.date)
            content(reduceMotion ? 0 : smooth ? t : (t * 12).rounded(.down) / 12)
        }
    }
}

/// One crayon picture, placed by its top left corner.
private struct Piece: View {
    let name: String
    let width: CGFloat
    var body: some View {
        if let image = sceneImage(name) { Image(uiImage: image).resizable().scaledToFit().frame(width: width) }
    }
}
private extension View {
    func corner(_ x: CGFloat, _ y: CGFloat) -> some View { fixedSize().frame(width: 0, height: 0, alignment: .topLeading).position(x: x, y: y) }
}
private func wave(_ t: Double, _ seconds: Double, _ shift: Double = 0) -> CGFloat { CGFloat(sin((t / seconds + shift) * 2 * .pi)) }

/// The place the app opens on: rings of sunrise over a fairground, and the hill Dash lives behind. Drawn in crayons/scenes/start.js.
/// `ground` is how far down the top of that hill is.
struct DashWorld: View {
    static let pictures = ["sky", "star", "cloud", "balloon", "rocket", "puff", "far", "wheel", "mid", "near", "left", "right", "wing"].map { "scene-start-\($0).webp" } + ["sunny.webp"]
    /// Everything is where it belongs. Before that, the sun is a point and the hills are below the screen.
    let up: Bool
    let ground: CGFloat
    /// Dash is out from behind the hill. Nil when someone else stands on it.
    var dash: Bool?
    /// The flowers at the bottom corners. Leave them out when buttons go there.
    var flowers = true
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        GeometryReader { g in
            let w = g.size.width, h = g.size.height
            // Drawn for a phone 402 wide; the stage reaches 99 past each side of it.
            let k = w < 500 ? w / 402 : max(1.25, w / 600), left = w / 2 - 300 * k, up = up || reduceMotion
            let sky = max(880 * k, 2.1 * hypot(w / 2, ground - 120 * k))
            Flipbook(smooth: true) { t in
                ZStack {
                    Piece(name: "start-sky", width: sky)
                        .rotationEffect(.degrees(t * 7))
                        .scaleEffect(up ? 1 : 0.04)
                        .position(x: w / 2, y: ground - 120 * k)
                        .animation(.spring(duration: 0.75, bounce: 0.18), value: up)
                    Group {
                        ForEach(0..<5, id: \.self) { i in
                            let spot = [(0.09, 380.0, 26.0), (0.86, 402, 20), (0.63, 356, 16), (0.4, 420, 18), (0.72, 440, 14)][i]
                            Piece(name: "start-star", width: spot.2 * k)
                                .scaleEffect(1 + 0.16 * wave(t, 1.4, Double(i) * 0.3))
                                .position(x: w * spot.0, y: ground - spot.1 * k)
                        }
                        cloud(t, 26, at: 220, 120, w, k)
                        cloud(t + 15, 34, at: 150, 92, w, k)
                        balloon(t, w, k)
                        rocket(t, w, k)
                    }
                    .opacity(up ? 1 : 0).animation(.easeOut(duration: 0.3).delay(0.25), value: up)
                    ZStack {
                        Piece(name: "start-far", width: 600 * k).corner(left, ground - 178 * k)
                        Piece(name: "start-wheel", width: 150 * k)
                            .rotationEffect(.degrees(t * 24))
                            .position(x: left + 152 * k, y: ground - 126 * k)
                    }
                    .offset(y: up ? 0 : 420 * k).animation(.spring(duration: 0.6, bounce: 0.28).delay(0.08), value: up)
                    Piece(name: "start-mid", width: 600 * k).corner(left, ground - 92 * k)
                        .offset(y: up ? 0 : 380 * k).animation(.spring(duration: 0.6, bounce: 0.26).delay(0.15), value: up)
                    if let dash { bird(t, dash || reduceMotion, w, k) }
                    ZStack {
                        // The picture's own green, for as far down as the screen goes.
                        Color(hex: "#0a5c3c").frame(height: h).position(x: w / 2, y: ground + 300 * k + h / 2)
                        Piece(name: "start-near", width: 600 * k).corner(left, ground - 8 * k)
                    }
                    .offset(y: up ? 0 : h - ground + 40).animation(.spring(duration: 0.55, bounce: 0.2).delay(0.08), value: up)
                    if flowers {
                        Group {
                            Piece(name: "start-left", width: 170 * k).rotationEffect(.degrees(1.6 * wave(t, 3)), anchor: .bottom).corner(-6 * k, h - 200 * k)
                            Piece(name: "start-right", width: 170 * k).rotationEffect(.degrees(1.6 * wave(t, 3.4, 0.4)), anchor: .bottom).corner(w - 164 * k, h - 200 * k)
                        }
                        .offset(y: up ? 0 : 260 * k).animation(.spring(duration: 0.6, bounce: 0.3).delay(0.32), value: up)
                    }
                }
            }
        }
        .clipped()
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    private func cloud(_ t: Double, _ seconds: Double, at above: CGFloat, _ width: CGFloat, _ w: CGFloat, _ k: CGFloat) -> some View {
        let along = CGFloat((t / seconds + 0.12).truncatingRemainder(dividingBy: 1))
        return Piece(name: "start-cloud", width: width * k).position(x: -width * k + along * (w + 2 * width * k), y: ground - above * k)
    }

    private func balloon(_ t: Double, _ w: CGFloat, _ k: CGFloat) -> some View {
        Piece(name: "start-balloon", width: 104 * k)
            .rotationEffect(.degrees(-4 + 3 * wave(t, 4)))
            .position(x: w / 2 - 122 * k, y: ground - (298 + 9 * wave(t, 3.2)) * k)
    }

    /// Climbs out from behind the hills every nine seconds, leaving puffs. Standing still, it is on its way up.
    private func rocket(_ t: Double, _ w: CGFloat, _ k: CGFloat) -> some View {
        let trip = reduceMotion ? 0.62 : max(0, (t.truncatingRemainder(dividingBy: 9) - 0.55) / 2.6)
        func height(_ p: Double) -> CGFloat { (-60 + 640 * CGFloat(p * p)) * k }
        return ZStack {
            ForEach(1..<6, id: \.self) { i in
                let p = trip - Double(i) * 0.075
                Piece(name: "start-puff", width: CGFloat(16 + i * 7) * k)
                    .opacity(p > 0 && trip < 1.5 ? 0.95 - Double(i) * 0.15 : 0)
                    .position(x: w / 2 + (128 + 26 * p + 5 * wave(Double(i), 2.3)) * k, y: ground - height(max(0, p)) + 78 * k)
            }
            Piece(name: "start-rocket", width: 66 * k)
                .rotationEffect(.degrees(8 + 1.5 * wave(t, 0.5)))
                .position(x: w / 2 + (128 + 26 * min(trip, 2)) * k, y: ground - height(min(trip, 2)))
        }
    }

    private func bird(_ t: Double, _ out: Bool, _ w: CGFloat, _ k: CGFloat) -> some View {
        ZStack {
            // Each sleeve starts under a shoulder.
            wing(t, k).position(x: w / 2 - 74 * k, y: ground - 54 * k)
            wing(t, k).scaleEffect(x: -1).position(x: w / 2 + 74 * k, y: ground - 54 * k)
            if let dash = Bundled.image(named: "sunny.webp") {
                Image(uiImage: dash).resizable().frame(width: 216 * k, height: 216 * k)
                    .rotationEffect(.degrees(2.2 * wave(t, 1.6)), anchor: .bottom)
                    .position(x: w / 2, y: ground - (78 - 3 * wave(t, 0.8)) * k)
            }
        }
        .offset(y: out ? 0 : 260 * k)
        .animation(.spring(duration: 0.6, bounce: 0.45), value: out)
        // Not there at all until the hill is up to hide behind.
        .opacity(out ? 1 : 0).animation(.linear(duration: 0.05), value: out)
    }
    private func wing(_ t: Double, _ k: CGFloat) -> some View {
        Piece(name: "start-wing", width: 112 * k).rotationEffect(.degrees(-40 + 8 * wave(t, 0.8)), anchor: .bottom)
    }
}

/// Dash at home, leaning out of the window. What is outside changes with what you are doing.
struct DashHouse: View {
    enum Outside { case waving, post, key, letter }
    let outside: Outside
    /// Little room, so just the window.
    var close = false
    @State private var home = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        GeometryReader { g in
            let w = g.size.width, h = g.size.height
            // The window's middle is 380, 218 in the picture.
            let k = close ? max(0.6, w / 720) : max(min(h / 408, 1.15), w / 740), left = w / 2 - 380 * k, top = close ? h * 0.47 - 208 * k : h - 398 * k
            let out = home || reduceMotion
            Flipbook { t in
                ZStack {
                    Color(hex: "#2f1f9e")
                    Piece(name: "home-back", width: 760 * k).corner(left, top)
                    ForEach(0..<3, id: \.self) { i in
                        let p = (t / 3.6 + Double(i) / 3).truncatingRemainder(dividingBy: 1)
                        Piece(name: "home-puff", width: CGFloat(18 + p * 26) * k).opacity(reduceMotion ? 0 : 0.9 * (1 - p))
                            .position(x: left + (462 + 12 * wave(p, 0.9)) * k, y: top + CGFloat(42 - p * 74) * k)
                    }
                    ForEach(0..<4, id: \.self) { i in
                        let spot = [(286.0, 60.0, 17.0), (500, 92, 13), (232, 118, 14), (566, 128, 16)][i]
                        Piece(name: "start-star", width: spot.2 * k).scaleEffect(1 + 0.3 * wave(t, 1.6, Double(i) * 0.27))
                            .position(x: left + spot.0 * k, y: top + spot.1 * k)
                    }
                    if let dash = Bundled.image(named: "sunny.webp") {
                        Image(uiImage: dash).resizable().frame(width: 184 * k, height: 184 * k)
                            .rotationEffect(.degrees(2.4 * wave(t, 2.2)), anchor: .bottom)
                            .scaleEffect(out ? 1 : 0.5, anchor: .bottom)
                            .position(x: left + 380 * k, y: top + (206 - 2 * wave(t, 1.1)) * k)
                    }
                    Piece(name: "start-wing", width: 74 * k)
                        .rotationEffect(.degrees(-20 + (outside == .waving ? 15 : 4) * wave(t, outside == .waving ? 0.7 : 2.2)), anchor: .bottom)
                        .scaleEffect(x: -1).scaleEffect(out ? 1 : 0.2, anchor: .bottomLeading)
                        .position(x: left + 458 * k, y: top + 206 * k)
                    Piece(name: "home-box", width: 220 * k).corner(left + 270 * k, top + 236 * k)
                    thing(t, k, left, top).transition(reduceMotion ? .opacity : .scale(scale: 0.3).combined(with: .opacity))
                }
                .animation(.spring(duration: 0.55, bounce: 0.4).delay(0.1), value: home)
            }
        }
        .clipped()
        .allowsHitTesting(false)
        .accessibilityHidden(true)
        .onAppear { home = true }
    }

    /// The post box stands by the house. A code arrives in it; a key hangs from the wing when a password is lost.
    @ViewBuilder private func thing(_ t: Double, _ k: CGFloat, _ left: CGFloat, _ top: CGFloat) -> some View {
        let x = left + 190 * k, y = top + 226 * k
        if outside != .waving || !close {
            if outside == .letter {
                Piece(name: "home-flag", width: 34 * k).position(x: x + 78 * k, y: y + 10 * k)
            }
            Piece(name: "home-post", width: 92 * k).corner(x, y)
        }
        if outside == .letter {
            Piece(name: "home-letter", width: 52 * k)
                .rotationEffect(.degrees(-10 + 5 * wave(t, 0.9)))
                .position(x: x + 26 * k, y: y + (2 - 7 * abs(wave(t, 1.4))) * k)
        } else if outside == .key {
            Piece(name: "home-key", width: 62 * k)
                .rotationEffect(.degrees(12 * wave(t, 1.5)), anchor: .top)
                .position(x: left + 500 * k, y: top + 194 * k)
        }
    }
}
