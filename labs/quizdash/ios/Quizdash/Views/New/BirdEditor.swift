import SwiftUI

// MARK: Drawings

/// A small drawing made of filled and stroked paths, written from the web's own code (see BirdArt.swift).
struct BirdDrawing {
    enum Ink { case tint, none, edge, hex(String) }
    struct Layer {
        let path: Path
        let fill: Ink, stroke: Ink
        let width: Double, opacity: Double
        let round: Bool
        init(_ d: String, fill: Ink, stroke: Ink, width: Double, opacity: Double, round: Bool) {
            path = Path(svg: d); self.fill = fill; self.stroke = stroke; self.width = width; self.opacity = opacity; self.round = round
        }
    }
    let width: Double, height: Double
    let layers: [Layer]
}

extension Path {
    /// Reads an SVG path: M L H V C S Q T Z, absolute or relative. Arcs aren't used by these drawings.
    init(svg d: String) {
        self.init()
        var numbers: [Double] = [], command: Character = "M", at = CGPoint.zero, start = CGPoint.zero, last: CGPoint?
        func flush(_ path: inout Path) {
            var i = 0
            let relative = command.isLowercase, kind = Character(command.uppercased())
            func point(_ x: Double, _ y: Double) -> CGPoint { relative ? CGPoint(x: at.x + x, y: at.y + y) : CGPoint(x: x, y: y) }
            let step = [Character: Int](uniqueKeysWithValues: [("M", 2), ("L", 2), ("H", 1), ("V", 1), ("C", 6), ("S", 4), ("Q", 4), ("T", 2)])[kind] ?? 0
            if kind == "Z" { path.closeSubpath(); at = start; last = nil; return }
            var first = true
            while step > 0, i + step <= numbers.count {
                let n = Array(numbers[i..<i + step])
                switch kind {
                case "M":
                    let p = point(n[0], n[1])
                    if first { path.move(to: p); start = p } else { path.addLine(to: p) }
                    at = p; last = nil
                case "L": at = point(n[0], n[1]); path.addLine(to: at); last = nil
                case "H": at = CGPoint(x: relative ? at.x + n[0] : n[0], y: at.y); path.addLine(to: at); last = nil
                case "V": at = CGPoint(x: at.x, y: relative ? at.y + n[0] : n[0]); path.addLine(to: at); last = nil
                case "C":
                    let a = point(n[0], n[1]), b = point(n[2], n[3]), end = point(n[4], n[5])
                    path.addCurve(to: end, control1: a, control2: b); last = b; at = end
                case "S":
                    let a = last.map { CGPoint(x: 2 * at.x - $0.x, y: 2 * at.y - $0.y) } ?? at, b = point(n[0], n[1]), end = point(n[2], n[3])
                    path.addCurve(to: end, control1: a, control2: b); last = b; at = end
                case "Q":
                    let a = point(n[0], n[1]), end = point(n[2], n[3])
                    path.addQuadCurve(to: end, control: a); last = a; at = end
                default:
                    let a = last.map { CGPoint(x: 2 * at.x - $0.x, y: 2 * at.y - $0.y) } ?? at, end = point(n[0], n[1])
                    path.addQuadCurve(to: end, control: a); last = a; at = end
                }
                first = false
                i += step
            }
        }
        var token = ""
        func push() { if let n = Double(token) { numbers.append(n) }; token = "" }
        for c in d {
            if c.isLetter && c != "e" {
                push(); flush(&self)
                numbers = []; command = c
                if c == "z" || c == "Z" { flush(&self); command = "M" }
            } else if c == "-" {
                push(); token = "-"
            } else if c == "." {
                if token.contains(".") { push() }
                token.append(c)
            } else if c.isNumber {
                token.append(c)
            } else { push() }
        }
        push(); flush(&self)
    }
}

/// One of the drawings in a colour.
struct DrawingView: View {
    let drawing: BirdDrawing
    let tint: Color

    var body: some View {
        Canvas { context, size in
            let k = min(size.width / drawing.width, size.height / drawing.height)
            context.translateBy(x: (size.width - drawing.width * k) / 2, y: (size.height - drawing.height * k) / 2)
            context.scaleBy(x: k, y: k)
            func ink(_ ink: BirdDrawing.Ink) -> Color? {
                switch ink {
                case .tint: tint
                case .none: nil
                case .edge: Color(uiColor: .systemBackground)
                case .hex(let hex): Self.colour(hex)
                }
            }
            for layer in drawing.layers {
                if let fill = ink(layer.fill) { context.fill(layer.path, with: .color(fill.opacity(layer.opacity))) }
                if let stroke = ink(layer.stroke) {
                    context.stroke(layer.path, with: .color(stroke.opacity(layer.opacity)),
                                   style: StrokeStyle(lineWidth: layer.width, lineCap: layer.round ? .round : .butt, lineJoin: .round))
                }
            }
        }
        .aspectRatio(drawing.width / drawing.height, contentMode: .fit)
        .accessibilityHidden(true)
    }

    /// #rgb, #rrggbb or #rrggbbaa.
    private static func colour(_ hex: String) -> Color {
        var h = String(hex.dropFirst())
        if h.count == 3 { h = h.map { "\($0)\($0)" }.joined() }
        guard h.count == 8, let v = UInt32(h, radix: 16) else { return Color(hex: "#" + h) }
        return Color(red: Double(v >> 24 & 255) / 255, green: Double(v >> 16 & 255) / 255, blue: Double(v >> 8 & 255) / 255, opacity: Double(v & 255) / 255)
    }
}

// MARK: The whole look

/// Everything in an avatar number: the bird, its feathers, what it wears and its clothes' colours. See public/looks.js.
struct BirdLook: Hashable {
    var mascot = 0, head = 0, eyes = 0, back = 0, title = 0, kind = 0, hoodie = 0, shorts = 0, shoes = 0

    init(_ avatar: Int) {
        var rest = max(0, avatar)
        func take(_ room: Int) -> Int { defer { rest /= room }; return rest % room }
        mascot = take(12); head = take(32); eyes = take(16); back = take(32); title = take(128); kind = take(8)
        hoodie = take(16); shorts = take(16); shoes = take(16)
    }
    var avatar: Int {
        [(shoes, 16), (shorts, 16), (hoodie, 16), (kind, 8), (title, 128), (back, 32), (eyes, 16), (head, 32), (mascot, 12)]
            .reduce(0) { $0 * $1.1 + $1.0 }
    }
    subscript(part: Look.Part) -> Int {
        get { switch part { case .head: head; case .eyes: eyes; case .back: back; case .title: title } }
        set { switch part { case .head: head = newValue; case .eyes: eyes = newValue; case .back: back = newValue; case .title: title = newValue } }
    }

    /// Feather colours, in the order they are stored: name, feathers, hoodie. Keep in step with `birds` in web/bird-art.js.
    static let birds: [(name: String, fur: String, hood: String)] = [
        ("Sky", "#2ea7f2", "#b5e61d"), ("Coral", "#ff6a55", "#1f3b73"), ("Mint", "#1fbf90", "#ff8f1f"), ("Grape", "#8a55f0", "#ffd23f"),
        ("Sunny", "#ffc21a", "#e8432f"), ("Berry", "#ec4b93", "#0f8f9c"), ("Ocean", "#2353d8", "#ff7a59"), ("Tangerine", "#ff8c1a", "#7a3be8"),
        ("Forest", "#2f8f4a", "#ffd23f"), ("Lilac", "#bd93fb", "#33107a"), ("Night", "#3f3f5c", "#ff5d8f"), ("Snow", "#f3f5fa", "#e8432f")]
    /// Dash comes in the same colours, but his own orange is first and Zip's blue takes Tangerine's place.
    static func palette(_ kind: Int) -> [(name: String, fur: String, hood: String)] {
        guard kind == 0 else { return birds }
        var all = birds
        all[0] = ("Flame", "#ff6d12", "#73c21e"); all[7] = birds[0]
        return all
    }
    /// Colours for the clothes. The first is how each piece comes.
    static let dyes: [(name: String, hex: String)] = [("Cherry", "#e8432f"), ("Tangerine", "#ff8a1f"), ("Sunny", "#ffd23f"), ("Lime", "#8fd11f"),
        ("Forest", "#2f8f4a"), ("Teal", "#12a39a"), ("Sky", "#2ea7f2"), ("Navy", "#1f3b73"), ("Grape", "#7a3be8"), ("Pink", "#ff5e99"),
        ("Cream", "#f3ead8"), ("Charcoal", "#2b2b33")]
}

// MARK: Editor

/// Try anything on. Wear it keeps the look once everything on it is yours.
struct BirdEditorPage: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dismiss) private var dismiss
    @State private var trying = BirdLook(0)
    @State private var tab = Tab.bird
    @State private var act = BirdAct(mood: "happy", move: "wave")
    @State private var past: [BirdLook] = []

    enum Tab: String, CaseIterable, Identifiable {
        case bird = "Bird", clothes = "Clothes", head = "Hats", eyes = "Glasses", back = "Backdrop", title = "Title"
        var id: Self { self }
        var part: Look.Part? { switch self { case .head: .head; case .eyes: .eyes; case .back: .back; case .title: .title; default: nil } }
        /// How close the camera comes.
        var frame: String { switch self { case .head, .eyes: "head"; case .title: "face"; default: "yes" } }
    }

    private var saved: BirdLook { BirdLook(profile.avatar) }
    /// What you already wear stays yours.
    private func goal(_ part: Look.Part, _ i: Int) -> Look.Goal {
        saved[part] == i ? Look.Goal(have: 1, need: 1) : profile.goal(Look.item(part, i))
    }
    private var locked: Look.Part? {
        let shut = Look.Part.allCases.filter { trying[$0] > 0 && !goal($0, trying[$0]).done }
        return tab.part.flatMap { shut.contains($0) ? $0 : nil } ?? shut.first
    }

    var body: some View {
        let colour = Look.stage(trying.avatar), same = trying.avatar == profile.avatar
        VStack(spacing: 0) {
            ZStack(alignment: .bottom) {
                colour
                Ellipse().fill(colour.mix(with: .black, by: 0.14)).frame(height: 170).padding(.horizontal, -90).offset(y: 85)
                BirdView(look: trying.avatar, act: act, whole: tab.frame)
                    .padding(.top, 70)
                if let title = Look.item(.title, trying.title)?.name {
                    Text(title).font(.system(size: 15, weight: .heavy)).foregroundStyle(Color(hex: "#15141a"))
                        .padding(.horizontal, 14).frame(height: 32).background(.white, in: .capsule).padding(.bottom, 14)
                        .id(title).transition(.scale(scale: 0.7).combined(with: .opacity))
                }
            }
            .clipped()
            .overlay(alignment: .bottomLeading) {
                if !past.isEmpty {
                    Button { FX.play(.back); withAnimation(.snappy) { trying = past.removeLast() } } label: {
                        Image(systemName: "arrow.uturn.backward").font(.system(size: 17, weight: .bold)).frame(width: 44, height: 44).contentShape(.circle)
                    }
                    .buttonStyle(PressScale()).glassCircle().foregroundStyle(Color(hex: "#15141a")).padding(14)
                    .accessibilityLabel("Undo")
                }
            }
            panel(same)
        }
        .ignoresSafeArea(edges: .top)
        .background(Theme.background.ignoresSafeArea())
        .colourHeader(dark: false)
        .navigationBarTitleDisplayMode(.inline)
        .tint(Color(hex: "#15141a"))
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) { Button("Surprise me", systemImage: "shuffle", action: shuffle).tint(Color(hex: "#15141a")) }
        }
        .onAppear { trying = saved }
        .animation(reduceMotion ? nil : .spring(duration: 0.35, bounce: 0.3), value: trying)
    }

    private func panel(_ same: Bool) -> some View {
        VStack(spacing: 12) {
            ScrollView(.horizontal) {
                HStack(spacing: 6) {
                    ForEach(Tab.allCases) { t in
                        Button { FX.play(.select); withAnimation(.snappy) { tab = t } } label: {
                            Text(t.rawValue).font(.system(size: 16, weight: .bold)).tracking(-0.3)
                                .padding(.horizontal, 16).frame(height: 42)
                                .foregroundStyle(tab == t ? Color(uiColor: .systemBackground) : Color.primary)
                                .background(tab == t ? AnyShapeStyle(Color.primary) : AnyShapeStyle(Theme.fill), in: .capsule)
                        }
                        .buttonStyle(PressScale())
                        .accessibilityAddTraits(tab == t ? .isSelected : [])
                    }
                }
                .padding(.horizontal, Theme.gutter)
            }
            .scrollIndicators(.hidden)
            Group {
                switch tab {
                case .bird: birdTab
                case .clothes: clothesTab
                default: rail(tab.part ?? .head)
                }
            }
            .frame(height: 262, alignment: .top)
            Text(note).font(.system(size: 14.5)).foregroundStyle(.secondary).multilineTextAlignment(.center)
                .lineLimit(2).frame(minHeight: 38).padding(.horizontal, Theme.gutter)
            if let locked {
                Button { FX.play(.tap); wear { $0[locked] = saved[locked] } } label: { bar("Take it off", solid: false) }.buttonStyle(PressScale())
            } else {
                Button {
                    FX.play(.found)
                    profile.avatar = trying.avatar
                    past = []
                    act = BirdAct(turn: act.turn + 1, mood: "proud", move: reduceMotion ? nil : "dance")
                } label: { bar(same ? "Wearing this" : "Wear it", solid: true) }
                .buttonStyle(PressScale()).disabled(same).opacity(same ? 0.5 : 1)
            }
        }
        .padding(.top, 14).padding(.bottom, 8)
    }

    private func bar(_ title: String, solid: Bool) -> some View {
        Text(title).font(.headline)
            .foregroundStyle(solid ? Color(uiColor: .systemBackground) : Color.primary)
            .frame(maxWidth: .infinity, minHeight: 54)
            .background(solid ? AnyShapeStyle(Color.primary) : AnyShapeStyle(Theme.fill), in: .capsule)
            .padding(.horizontal, Theme.gutter)
    }

    private var note: String {
        if let locked, let item = Look.item(locked, trying[locked]) {
            let state = goal(locked, trying[locked])
            return "\(item.name): \(rule(item)). \(state.have.formatted()) of \(state.need.formatted()) so far."
        }
        switch tab {
        case .title: return "Your title shows under your name and before each match."
        case .bird: return "Tap a feather to change your bird’s colour."
        default: return ""
        }
    }

    /// What earns an item, in a few words.
    private func rule(_ item: Look.Item) -> String {
        guard let need = item.need else { return "yours from the start" }
        if let days = need.days { return "play \(days) days in a row" }
        return "earn \((need.xp ?? 0).formatted()) XP \(need.topic.map { "in " + $0 } ?? need.category.map { "in " + $0 } ?? "across all topics")"
    }

    // MARK: Changing

    /// Puts something on, remembers what was there, and has the bird show it off.
    private func wear(_ mood: String = "happy", _ move: String? = nil, change: (inout BirdLook) -> Void) {
        var next = trying
        change(&next)
        guard next != trying else { return }
        past.append(trying)
        if past.count > 20 { past.removeFirst() }
        trying = next
        act = BirdAct(turn: act.turn + 1, mood: mood, move: reduceMotion ? nil : move)
    }

    private func shuffle() {
        FX.play(.select)
        wear("laugh", "spin") { look in
            look.mascot = Int.random(in: 0..<12)
            look.hoodie = Int.random(in: 0...BirdLook.dyes.count); look.shorts = Int.random(in: 0...BirdLook.dyes.count); look.shoes = Int.random(in: 0...BirdLook.dyes.count)
            for part in [Look.Part.head, .eyes, .back] {
                let open = Look.items(part).indices.filter { goal(part, $0).done }
                look[part] = open.randomElement() ?? 0
            }
        }
    }

    // MARK: Tabs

    private var birdTab: some View {
        let colours = BirdLook.palette(trying.kind)
        return VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 10) {
                ForEach(0..<2, id: \.self) { kind in
                    let on = trying.kind == kind
                    Button { FX.play(.select); wear("happy", "wave") { if $0.kind != kind { $0.kind = kind; $0.mascot = 0 } } } label: {
                        Text(kind == 0 ? "Dash" : "Zip").font(.system(size: 17, weight: .bold))
                            .frame(maxWidth: .infinity, minHeight: 48)
                            .foregroundStyle(Color.primary)
                            .background(Theme.fill, in: .card(18))
                            .overlay { if on { RoundedRectangle.card(18).strokeBorder(Color.primary, lineWidth: 3) } }
                    }
                    .buttonStyle(PressScale())
                    .accessibilityAddTraits(on ? .isSelected : [])
                }
            }
            heading("Feathers", colours[trying.mascot].name)
            // A fan of tail feathers, one for each colour. Yours stands taller.
            HStack(alignment: .bottom, spacing: -8) {
                ForEach(colours.indices, id: \.self) { i in
                    let on = trying.mascot == i, turn = Double(i) / Double(colours.count - 1) * 2 - 1
                    Button { FX.play(.select); wear("happy", "spin") { $0.mascot = i } } label: {
                        DrawingView(drawing: .feather, tint: Color(hex: colours[i].fur))
                            .frame(height: 118)
                            .rotationEffect(.degrees(turn * 16), anchor: .bottom)
                            .offset(y: on ? -18 : abs(turn) * 10)
                            .contentShape(.rect)
                    }
                    .buttonStyle(PressScale())
                    .zIndex(on ? 20 : 10 - abs(turn) * 9)
                    .accessibilityLabel(colours[i].name)
                    .accessibilityAddTraits(on ? .isSelected : [])
                }
            }
            .frame(maxWidth: .infinity).padding(.top, 12)
        }
        .padding(.horizontal, Theme.gutter)
    }

    private var clothesTab: some View {
        let own = [BirdLook.palette(trying.kind)[trying.mascot].hood, "#45464c", "#f7f7f4"]
        return VStack(alignment: .leading, spacing: 4) {
            piece("Hoodie", .hoodie, own[0], trying.hoodie) { i in wear("proud") { $0.hoodie = i } }
            piece("Shorts", .shorts, own[1], trying.shorts) { i in wear("happy", "jump") { $0.shorts = i } }
            piece("Shoes", .shoes, own[2], trying.shoes) { i in wear("happy", "dance") { $0.shoes = i } }
        }
    }

    /// One piece of clothing in every colour, each drawn as the piece itself.
    private func piece(_ name: String, _ drawing: BirdDrawing, _ own: String, _ on: Int, pick: @escaping (Int) -> Void) -> some View {
        let list = [("Original", own)] + BirdLook.dyes.map { ($0.name, $0.hex) }
        return VStack(alignment: .leading, spacing: 2) {
            heading(name, list[min(on, list.count - 1)].0).padding(.horizontal, Theme.gutter)
            ScrollViewReader { proxy in
                ScrollView(.horizontal) {
                    HStack(spacing: 8) {
                        ForEach(list.indices, id: \.self) { i in
                            Button { FX.play(.select); pick(i) } label: {
                                DrawingView(drawing: drawing, tint: Color(hex: list[i].1))
                                    .frame(width: 58, height: 49)
                                    .padding(.horizontal, 7).padding(.vertical, 5)
                                    .background(i == on ? AnyShapeStyle(Color.primary.opacity(0.1)) : AnyShapeStyle(.clear), in: .card(16))
                                    .overlay { if i == on { RoundedRectangle.card(16).strokeBorder(Color.primary, lineWidth: 2.5) } }
                                    .scaleEffect(i == on ? 1 : 0.9)
                            }
                            .buttonStyle(PressScale())
                            .id(i)
                            .accessibilityLabel("\(name), \(list[i].0)")
                            .accessibilityAddTraits(i == on ? .isSelected : [])
                        }
                    }
                    .padding(.horizontal, Theme.gutter)
                }
                .scrollIndicators(.hidden)
                // Open with the one you wear in view.
                .onAppear { proxy.scrollTo(on, anchor: .center) }
            }
        }
    }

    private func heading(_ name: String, _ chosen: String) -> some View {
        HStack(spacing: 8) {
            Text(name).font(.system(size: 17, weight: .heavy))
            Text(chosen).font(.system(size: 15, weight: .semibold)).foregroundStyle(.secondary)
        }
    }

    /// Hats, glasses, backdrops or titles: yours first to tap, locked ones with how far you are.
    @ViewBuilder private func rail(_ part: Look.Part) -> some View {
        let items = Look.items(part)
        ScrollView {
            if part == .title {
                FlowRow(spacing: 8) {
                    ForEach(items.indices, id: \.self) { i in
                        let done = goal(part, i).done, on = trying[part] == i
                        Button { FX.play(.select); wear("proud") { $0[part] = i } } label: {
                            HStack(spacing: 5) {
                                Text(items[i]?.name ?? "No title")
                                if !done { Image(systemName: "lock.fill").font(.system(size: 11, weight: .bold)) }
                            }
                            .font(.system(size: 15, weight: .bold))
                            .padding(.horizontal, 14).frame(height: 40)
                            .foregroundStyle(on ? Color(uiColor: .systemBackground) : Color.primary.opacity(done ? 1 : 0.55))
                            .background(on ? AnyShapeStyle(Color.primary) : AnyShapeStyle(Theme.fill), in: .capsule)
                        }
                        .buttonStyle(PressScale())
                        .accessibilityLabel("\(items[i]?.name ?? "No title")\(done ? "" : ", locked")")
                        .accessibilityAddTraits(on ? .isSelected : [])
                    }
                }
                .padding(.horizontal, Theme.gutter)
            } else {
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 10), count: 4), spacing: 12) {
                    ForEach(items.indices, id: \.self) { i in
                        let state = goal(part, i), on = trying[part] == i
                        let name = items[i]?.name ?? (part == .head ? "No hat" : part == .eyes ? "Classic" : "Plain")
                        Button { FX.play(.select); wear(part == .eyes ? "wink" : part == .back ? "wow" : "happy", part == .head ? "jump" : nil) { $0[part] = i } } label: {
                            VStack(spacing: 5) {
                                ZStack {
                                    RoundedRectangle.card(20).fill(Theme.fill)
                                    if let item = items[i], let image = Bundled.image(named: item.picture) {
                                        Image(uiImage: image).resizable().aspectRatio(contentMode: part == .back ? .fill : .fit)
                                            .padding(part == .back ? 0 : 9).saturation(state.done ? 1 : 0.2).opacity(state.done ? 1 : 0.7)
                                    } else if part == .back {
                                        Look.stage(trying.avatar)
                                    } else {
                                        Image(systemName: "circle.slash").font(.system(size: 26, weight: .semibold)).foregroundStyle(.secondary)
                                    }
                                    if !state.done {
                                        VStack {
                                            HStack { Spacer(); Image(systemName: "lock.fill").font(.system(size: 11, weight: .bold)).foregroundStyle(.white).frame(width: 24, height: 24).background(.black.opacity(0.55), in: .circle) }
                                            Spacer()
                                            Capsule().fill(.black.opacity(0.18)).frame(height: 6)
                                                .overlay(alignment: .leading) { GeometryReader { g in Capsule().fill(Color.primary).frame(width: max(6, g.size.width * Double(state.have) / Double(max(1, state.need)))) } }
                                        }
                                        .padding(7)
                                    }
                                }
                                .aspectRatio(1, contentMode: .fit)
                                .clipShape(.card(20))
                                .overlay { if on { RoundedRectangle.card(20).strokeBorder(Color.primary, lineWidth: 3) } }
                                Text(name).font(.system(size: 12.5, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.8).foregroundStyle(Color.primary)
                            }
                        }
                        .buttonStyle(PressScale())
                        .accessibilityLabel("\(name)\(state.done ? "" : ". Locked")")
                        .accessibilityAddTraits(on ? .isSelected : [])
                    }
                }
                .padding(.horizontal, Theme.gutter)
            }
        }
        .scrollIndicators(.hidden)
    }
}

/// Lays chips out in rows, wrapping to the next when one is full.
struct FlowRow: Layout {
    var spacing: CGFloat = 8

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let width = proposal.width ?? .infinity
        var x: CGFloat = 0, y: CGFloat = 0, row: CGFloat = 0
        for view in subviews {
            let size = view.sizeThatFits(.unspecified)
            if x > 0, x + size.width > width { x = 0; y += row + spacing; row = 0 }
            x += size.width + spacing; row = max(row, size.height)
        }
        return CGSize(width: width == .infinity ? x : width, height: y + row)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        var x = bounds.minX, y = bounds.minY, row: CGFloat = 0
        for view in subviews {
            let size = view.sizeThatFits(.unspecified)
            if x > bounds.minX, x + size.width > bounds.maxX { x = bounds.minX; y += row + spacing; row = 0 }
            view.place(at: CGPoint(x: x, y: y), proposal: ProposedViewSize(size))
            x += size.width + spacing; row = max(row, size.height)
        }
    }
}
