import SwiftUI

/// The larger crayon pictures: what stands behind the bird at Home, on a profile and on the Daily Quiz walk.
/// Drawn in crayons/scenes and copied here by scripts/ios-art.ts as `scene-<name>.webp`.
func sceneImage(_ name: String) -> UIImage? { Bundled.image(named: "scene-\(name).webp") }

/// The hills a bird stands on: a crayon edge cut out of the page's own colour, so they suit every page.
/// Keep the sizes in step with `.hill` in home.css.
struct Hills: View {
    let colour: Color
    /// How far the tops of the two hills are from the bottom, before their edge is added.
    let back: CGFloat
    let front: CGFloat
    /// How much of its edge each hill adds.
    var lift: (back: CGFloat, front: CGFloat) = (0.5, 0.6)

    var body: some View {
        GeometryReader { g in
            let wide = max(g.size.width, 560)
            ZStack(alignment: .bottom) {
                hill("hill-back", colour.mix(with: .white, by: 0.12), wide, edge: 0.2, height: back + wide * 0.2 * lift.back)
                hill("hill-front", colour.ground, wide, edge: 0.14, height: front + wide * 0.14 * lift.front)
            }
            .frame(width: g.size.width, height: g.size.height, alignment: .bottom)
        }
        .clipped()
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    @ViewBuilder private func hill(_ name: String, _ colour: Color, _ wide: CGFloat, edge: CGFloat, height: CGFloat) -> some View {
        if let image = sceneImage(name) {
            // The picture is the edge; the ground below it is plain, and starts inside the picture so no line shows.
            ZStack(alignment: .top) {
                Image(uiImage: image).renderingMode(.template).resizable().frame(width: wide, height: wide * image.size.height / image.size.width)
                Rectangle().padding(.top, wide * edge)
            }
            .foregroundStyle(colour)
            .frame(width: wide, height: max(height, 1), alignment: .top)
            .clipped()
        }
    }
}

/// What a bird stands in front of on a page about a player: the backdrop they picked, or hills in their bird's colour.
struct BirdStageScene: View {
    let look: Int

    var body: some View {
        GeometryReader { g in
            if let name = Look.backdrop(look), let image = sceneImage("back-\(name)") {
                Image(uiImage: image).resizable().scaledToFill()
                    .frame(width: g.size.width, height: g.size.height, alignment: .top).clipped()
            } else {
                Look.stage(look)
                    .overlay { Hills(colour: Look.stage(look), back: g.size.height * 0.3, front: g.size.height * 0.2, lift: (0.5, 0.55)) }
            }
        }
        .animation(.easeInOut(duration: 0.3), value: look)
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}

extension Look {
    /// The backdrop a player picked, by name.
    static func backdrop(_ avatar: Int) -> String? { item(.back, BirdLook(avatar).back)?.id }
}

/// Behind the bird at Home: a picture for the suggestion, on hills in its colour. `floor` is the height of the words and buttons below.
struct HomeScene: View {
    let pick: HomePick
    let floor: CGFloat
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        GeometryReader { g in
            let side = min(g.size.width * 1.12, g.size.height * 0.59, 640)
            ZStack {
                pick.paint.bg
                picture(side)
                    .id(pick.id)
                    .transition(reduceMotion ? .opacity : .scale(scale: 0.75).combined(with: .opacity))
                    .position(x: g.size.width / 2, y: (g.size.height - floor + 24) / 2)
                Hills(colour: pick.paint.bg, back: floor + 76, front: floor + 46)
            }
        }
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    @ViewBuilder private func picture(_ side: CGFloat) -> some View {
        switch pick.kind {
        case .daily: melting(sceneImage("daily"), side)
        case .quick: melting(sceneImage("mixed"), side)
        // A topic's own picture steps back behind the bird: its light and dark, in the page's colour.
        case .topic(let quiz):
            melting(tileImage(quiz.id) ?? tileImage("category-" + quiz.category.lowercased().replacingOccurrences(of: " ", with: "-")), side * 0.92)
                .opacity(0.34).blendMode(.luminosity)
        #if !APPCLIP
        case .learn(_, let course):
            let art = LearnLook.of(course).art
            // A figure's head would show above the bird's, so those get the yoga drawing.
            melting(tileImage(art.first?.isNumber == true ? "yoga-fitness" : art), side * 0.92)
                .opacity(0.34).blendMode(.luminosity)
        #endif
        }
    }

    /// The picture shows whole at the top and melts away under the feet.
    @ViewBuilder private func melting(_ image: UIImage?, _ side: CGFloat) -> some View {
        if let image {
            Image(uiImage: image).resizable().scaledToFit().frame(width: side, height: side)
                .mask { LinearGradient(stops: [.init(color: .black, location: 0.52), .init(color: .clear, location: 0.92)], startPoint: .top, endPoint: .bottom) }
        }
    }
}

/// The Daily Quiz's walk: your bird strolling past hills, clouds and flowers, popping the question blocks that float by.
/// One unit is the bird's own measure, and it walks `speed` of them a second, so the ground must too. Keep it in step with
/// `.trail` in home.css and web/trail.jsx.
struct DailyWalk: View {
    let stage: ChallengeModel.Stage
    @Environment(ProfileStore.self) private var profile
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var act = BirdAct(mood: "cool", move: nil)
    /// When the block now in the air set off.
    @State private var block: Date?

    private static let speed = 0.77, every = 6.5
    /// The words and buttons at the bottom, above the phone's own bottom edge.
    static let floor: CGFloat = 252

    /// Where everything goes on a screen of this size.
    private struct Plan {
        let w: CGFloat, h: CGFloat, top: CGFloat, bottom: CGFloat, u: CGFloat, soles: CGFloat
        init(_ size: CGSize, _ edges: EdgeInsets) {
            w = size.width; h = size.height
            let foot = DailyWalk.floor + edges.bottom
            top = 62 + edges.top + (h - edges.top - foot - 18) * 0.16
            bottom = h - foot + 44
            let tall = bottom - top
            u = min(tall * 0.183, w * 0.219)
            soles = bottom - (tall * 0.675 - 2.81 * u)
        }
        var tall: CGFloat { bottom - top }
        /// How long a block takes to float in from the edge to the bird.
        var flight: Double { Double((w / 2 + u * 1.2) / u) / DailyWalk.speed }
    }

    var body: some View {
        GeometryReader { g in
            let full = CGSize(width: g.size.width + g.safeAreaInsets.leading + g.safeAreaInsets.trailing, height: g.size.height + g.safeAreaInsets.top + g.safeAreaInsets.bottom)
            let plan = Plan(full, g.safeAreaInsets)
            ZStack(alignment: .topLeading) {
                Color(hex: "#ffc02e")
                TimelineView(.animation(paused: reduceMotion)) { world(plan, reduceMotion ? 0 : $0.date.timeIntervalSinceReferenceDate) }
                BirdView(look: profile.avatar, act: act, whole: "tall", walk: !reduceMotion) {
                    FX.play(.tap)
                    act = BirdAct(turn: act.turn + 1, mood: "cool", move: "wave")
                }
                .frame(width: plan.w, height: plan.tall * 1.35)
                .offset(y: plan.bottom - plan.tall * 1.35)
                .accessibilityLabel("Say hi to your bird")
                if let block { TimelineView(.animation) { floating(plan, $0.date.timeIntervalSince(block)) } }
            }
            .frame(width: full.width, height: full.height)
            .clipped()
            .ignoresSafeArea()
            .task(id: stage == .intro) { await float(plan) }
        }
        .onChange(of: stage) { if stage == .countdown { feel("happy") } }
    }

    private func feel(_ mood: String, _ move: String? = nil) { act = BirdAct(turn: act.turn + 1, mood: mood, move: move) }

    /// Sends a block over every few seconds while you decide.
    private func float(_ plan: Plan) async {
        block = nil
        guard stage == .intro, !reduceMotion else { return }
        do {
            try await Task.sleep(for: .seconds(0.9))
            while true {
                block = .now
                // It leaves the ground a little before, to be at the top as the block arrives.
                try await Task.sleep(for: .seconds(plan.flight - 0.44))
                feel("cool", "jump")
                try await Task.sleep(for: .seconds(0.44))
                FX.play(.point)
                try await Task.sleep(for: .seconds(0.8))
                block = nil
                feel("happy")
                try await Task.sleep(for: .seconds(1.3))
                feel("cool")
                try await Task.sleep(for: .seconds(max(0.5, Self.every - plan.flight - 2.1)))
            }
        } catch { block = nil }
    }

    private func part(_ t: Double, _ seconds: Double) -> CGFloat { CGFloat((t / seconds).truncatingRemainder(dividingBy: 1)) }

    private func picture(_ name: String, _ width: CGFloat, _ height: CGFloat? = nil) -> some View {
        Group { if let image = sceneImage(name) { Image(uiImage: image).resizable().aspectRatio(height == nil ? image.size.width / image.size.height : nil, contentMode: .fit) } }
            .frame(width: width, height: height)
    }

    /// One picture repeated past the edge of the screen. The width has to be the picture's own shape, or gaps show between the copies.
    private func strip(_ name: String, _ width: CGFloat, _ height: CGFloat, _ screen: CGFloat) -> some View {
        HStack(spacing: 0) { ForEach(0..<Int((screen / width).rounded(.up)) + 1, id: \.self) { _ in picture(name, width, height) } }
    }

    private func world(_ p: Plan, _ t: Double) -> some View {
        let u = p.u, dawn = 6.6 * u, far = 9.2 * u, near = 6.4 * u, tile = 8 * u
        return ZStack(alignment: .topLeading) {
            picture("walk-rays", dawn, dawn).rotationEffect(.degrees(Double(part(t, 80)) * 360)).offset(x: (p.w - dawn) / 2, y: p.soles - 0.7 * u - dawn)
            picture("walk-sun", dawn * 0.53, dawn * 0.53).offset(x: (p.w - dawn * 0.53) / 2, y: p.soles - 0.7 * u - dawn * 0.765)
            cloud("walk-cloud-a", 1.7 * u, 0.06, p, part(t + 9, 46))
            cloud("walk-cloud-b", 1.1 * u, 0.25, p, part(t + 38, 62))
            cloud("walk-cloud-a", 1.25 * u, -0.03, p, part(t + 22, 54))
            strip("walk-far", far, 2.3 * u, p.w).offset(x: -far * part(t, 60), y: p.soles - 2.7 * u)
            strip("walk-near", near, 1.6 * u, p.w).offset(x: -near * part(t, 19), y: p.soles - 2 * u)
            Color(hex: "#43c78c").frame(width: p.w, height: max(1, p.h - p.soles - 0.3 * u)).offset(y: p.soles + 0.3 * u)
            strip("walk-verge", tile, 1.6 * u, p.w)
                .offset(x: -tile * part(t, 8 / Self.speed), y: p.soles - 0.8 * u)
        }
        .fixedSize()
        .frame(width: p.w, height: p.h, alignment: .topLeading)
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    private func cloud(_ name: String, _ width: CGFloat, _ top: CGFloat, _ p: Plan, _ along: CGFloat) -> some View {
        picture(name, width).opacity(0.92).offset(x: p.w - along * (p.w + width), y: p.top + top * p.tall)
    }

    /// The block on its way, then the pop.
    private func floating(_ p: Plan, _ t: Double) -> some View {
        let away = max(0, 1 - t / p.flight) * Double(p.w / 2 + p.u * 1.2), since = t - p.flight, burst = min(1, max(0, since / 0.26))
        return ZStack {
            picture("walk-block", p.u * 0.96).scaleEffect(1 + 0.4 * burst).opacity(1 - burst).offset(x: away, y: -0.2 * p.u * burst)
            if since > 0, since < 0.62 {
                let out = 1 - pow(1 - since / 0.62, 3)
                ForEach(0..<8, id: \.self) { i in
                    let a = Double(i) / 8 * .pi * 2
                    Circle().fill([Color.white, Color(hex: "#7a3be8"), Color(hex: "#ff4f7b")][i % 3])
                        .frame(width: p.u * 0.18 * (1 - out), height: p.u * 0.18 * (1 - out))
                        .offset(x: cos(a) * 0.95 * p.u * out, y: sin(a) * 0.95 * p.u * out)
                }
            }
        }
        .frame(width: p.u, height: p.u)
        .position(x: p.w / 2, y: p.soles - 5.22 * p.u)
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}

extension Color {
    /// The ground of the nearer hill, for whatever carries on below it.
    var ground: Color { mix(with: .black, by: 0.09) }
}

/// Where a page is set, behind its hills. Drawn in crayons/backdrops; keep the sizes in step with `.at` in home.css.
enum Setting: String {
    case fair, kites, dusk, summit, letter, start, gate, lights, theatre
    /// How a game went: ahead, level or behind.
    static func after(_ diff: Int) -> Setting { diff > 0 ? .fair : diff < 0 ? .dusk : .kites }
}

/// The scene, and what floats in it as a picture of its own.
private struct PlaceView: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let place: Setting
    @State private var shown = false
    @State private var aloft = false
    static let side: CGFloat = 720

    private var drift: (x: CGFloat, y: CGFloat, seconds: Double) {
        switch place {
        case .dusk, .summit: (14, 0, 11)
        case .start, .gate: (1, -2, 3)
        case .kites: (6, -4, 4)
        default: (4, -7, 6)
        }
    }

    var body: some View {
        ZStack {
            picture(place.rawValue)
            picture(place.rawValue + "-air").offset(x: aloft ? drift.x : 0, y: aloft ? drift.y : 0)
        }
        .frame(width: Self.side, height: Self.side)
        .opacity(shown ? 1 : 0).offset(y: shown || reduceMotion ? 0 : 14)
        .onAppear {
            withAnimation(.easeOut(duration: reduceMotion ? 0.2 : 0.7)) { shown = true }
            if !reduceMotion { withAnimation(.easeInOut(duration: drift.seconds).repeatForever(autoreverses: true)) { aloft = true } }
        }
    }

    @ViewBuilder private func picture(_ name: String) -> some View {
        if let image = sceneImage("at-" + name) { Image(uiImage: image).resizable() }
    }
}

/// A strip across the page that repeats from the middle, however wide the page is.
private struct Garland: View {
    let name: String
    let width: CGFloat

    var body: some View {
        if let image = sceneImage(name) {
            let height = width * image.size.height / image.size.width
            GeometryReader { g in
                let count = Int((g.size.width / width).rounded(.up)) + 1 | 1
                HStack(spacing: 0) { ForEach(0..<count, id: \.self) { _ in Image(uiImage: image).resizable().frame(width: width, height: height) } }
                    .frame(width: g.size.width)
            }
            .frame(height: height)
        }
    }
}

/// The stage a course's medal hangs over: curtains at the page's edges, and spotlights.
private struct Theatre: View {
    var body: some View {
        GeometryReader { g in
            let height: CGFloat = 640, wide = min(max(g.size.width * 0.42, 360), 560)
            ZStack(alignment: .top) {
                if let beams = sceneImage("at-beams") { Image(uiImage: beams).resizable().frame(width: 720, height: height) }
                if let curtain = sceneImage("at-curtain") {
                    Image(uiImage: curtain).resizable().frame(width: wide, height: height).frame(width: g.size.width, alignment: .leading)
                    Image(uiImage: curtain).resizable().frame(width: wide, height: height).scaleEffect(x: -1).frame(width: g.size.width, alignment: .trailing)
                }
                Garland(name: "at-valance", width: 400)
            }
            .frame(width: g.size.width, height: height, alignment: .top)
        }
    }
}

/// Behind a game: its topic's colour, with hills that rise just above the answers. Results stand on a hill of their own.
struct GameScene: View {
    let colour: Color
    var hills = true
    var place: Setting?

    var body: some View {
        ZStack {
            colour
            // The horizon shows between the picture and the answers.
            if hills {
                // Under a letter the ground is higher, so the invitation's words stand on it.
                let ground = place == .letter ? 0.475 : 0.41
                GeometryReader { g in
                    if let place, place != .theatre, place != .lights {
                        PlaceView(place: place).id(place).position(x: g.size.width / 2, y: g.size.height * (1 - ground) + 34 - PlaceView.side / 2).transition(.opacity)
                    }
                    Hills(colour: colour, back: g.size.height * ground, front: g.size.height * (ground - 0.05))
                }
                .transition(.opacity)
            }
            if place == .theatre { Theatre().transition(.opacity) }
            if place == .lights { Garland(name: "at-lights", width: 480).padding(.top, 56).frame(maxHeight: .infinity, alignment: .top).transition(.opacity) }
        }
        .animation(.easeOut(duration: 0.4), value: hills)
        .animation(.easeOut(duration: 0.4), value: place)
        .ignoresSafeArea()
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}

extension View {
    /// Stands the bird at the top of a result page on a hill. The page below is that hill's ground, and scrolls with it.
    func onHill(birdHeight: CGFloat, place: Setting? = nil) -> some View { modifier(OnHill(birdHeight: birdHeight, place: place)) }
}

private struct OnHill: ViewModifier {
    @Environment(\.arena) private var arena
    let birdHeight: CGFloat
    let place: Setting?
    @State private var scrolled: CGFloat = 0

    func body(content: Content) -> some View {
        if let arena {
            content
                .environment(\.arena, ArenaColors(bg: arena.bg.ground, ink: arena.ink, edge: arena.edge))
                .onScrollGeometryChange(for: CGFloat.self) { $0.contentOffset.y + $0.contentInsets.top } action: { scrolled = $1 }
                .background(alignment: .top) {
                    VStack(spacing: 0) {
                        Hills(colour: arena.bg, back: 38, front: 12).frame(height: birdHeight)
                            .background(alignment: .bottom) { if let place { PlaceView(place: place).offset(y: 4) } }
                        arena.bg.ground.frame(height: 4000)
                    }
                    .padding(.horizontal, -60)
                    .offset(y: -scrolled)
                    .frame(height: 0, alignment: .top)
                    .allowsHitTesting(false)
                    .accessibilityHidden(true)
                }
        } else { content }
    }
}
