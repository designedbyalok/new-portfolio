import SwiftUI

/// An award for how you play, not how much. Each is won once and kept in `earned` as feat-<id>.1.
/// Keep in step with `feats` in public/awards.js.
struct Feat: Identifiable, Hashable {
    let id: String
    let name: String
    let how: String
    let won: String
    let color: String
    /// A count to work toward. The others happen in a single match.
    var need: Int?
    var key: String { "feat-\(id).1" }

    static let all = [
        Feat(id: "win", name: "First Win", how: "Win a match", won: "You won your first match.", color: "#ffbe1a"),
        Feat(id: "perfect", name: "Flawless", how: "Get every question right in a match", won: "Every question right in one match.", color: "#f0383c"),
        Feat(id: "week", name: "On Fire", how: "Play 7 days in a row", won: "You played 7 days in a row.", color: "#ff7a1f", need: 7),
        Feat(id: "friend", name: "Friendly Rival", how: "Beat a friend in a live match", won: "You beat a friend in a live match.", color: "#2ea7f2"),
        Feat(id: "explorer", name: "Explorer", how: "Play 10 different topics", won: "You played 10 different topics.", color: "#e8a400", need: 10),
        Feat(id: "party", name: "Life of the Party", how: "Win a party game", won: "You won a party game.", color: "#ff4f9a")
    ]

    func progress(_ profile: ProfileStore) -> (have: Int, need: Int, done: Bool) {
        let need = need ?? 1
        let done = profile.earned[key] != nil || id == "week" && profile.earned["days.7"] != nil
        let have = done ? need : id == "week" ? profile.daily?.count ?? 0 : id == "explorer" ? profile.stats.values.count { $0.total > 0 } : 0
        return (min(have, need), need, done || have >= need)
    }
}

/// What an award's key stands for, and how far the player is toward it.
struct AwardInfo: Identifiable {
    let key: String
    let name: String
    /// The picture: a tier's XP or a feat's id.
    let look: String
    let color: Color
    var topic: String?
    let have: Int
    let need: Int
    let done: Bool
    /// Whether there is a count to show.
    let counted: Bool
    let note: String
    let left: String
    var id: String { key }
    var share: Double { done ? 1 : counted ? Double(have) / Double(max(1, need)) : 0 }

    init?(_ key: String, profile: ProfileStore, catalog: CatalogStore) {
        let parts = key.split(separator: ".").map(String.init)
        guard parts.count == 2 else { return nil }
        self.key = key
        if parts[0].hasPrefix("feat-") {
            guard let feat = Feat.all.first(where: { $0.key == key }) else { return nil }
            let state = feat.progress(profile)
            name = feat.name; look = feat.id; color = Color(hex: feat.color)
            have = state.have; need = state.need; done = state.done; counted = feat.need != nil
            note = state.done ? feat.won : feat.how + "."
            left = feat.need != nil && !state.done ? "\(state.have) of \(state.need)" : feat.how
        } else {
            guard let tier = AwardTier.all.first(where: { String($0.xp) == parts[1] }) else { return nil }
            let xp = profile.stats[parts[0]]?.xp ?? 0, title = catalog.title(parts[0]).titleCased
            name = tier.name.titleCased; look = String(tier.xp); color = Color(hex: tier.color); topic = parts[0]
            have = min(xp, tier.xp); need = tier.xp; done = xp >= tier.xp; counted = true
            note = done ? "You earned \(tier.xp) XP in \(title)." : "Earn \(tier.xp - xp) more XP in \(title)."
            left = done ? title : "\(tier.xp - xp) XP to go"
        }
    }
}

// MARK: Medal

/// The outline a medal is struck on, in a 100 by 100 box. The same outlines as the web's.
struct MedalOutline: Shape {
    let look: String

    nonisolated private static func wavy(_ n: Double, _ r: Double, _ depth: Double) -> [CGPoint] {
        (0..<180).map { i in
            let t = Double(i) / 180 * .pi * 2, k = r + depth * cos(n * t)
            return CGPoint(x: 50 + k * sin(t), y: 50 - k * cos(t))
        }
    }
    nonisolated private static func sided(_ n: Int, _ r: Double, _ turn: Double = 0) -> [CGPoint] {
        (0..<n).map { i in
            let t = (Double(i) / Double(n) + turn) * .pi * 2
            return CGPoint(x: 50 + r * sin(t), y: 50 - r * cos(t))
        }
    }

    nonisolated func path(in rect: CGRect) -> Path {
        var path = Path()
        switch look {
        case "win":
            path.move(to: CGPoint(x: 50, y: 7))
            path.addCurve(to: CGPoint(x: 88, y: 16), control1: CGPoint(x: 63, y: 14), control2: CGPoint(x: 76, y: 16))
            path.addCurve(to: CGPoint(x: 50, y: 93), control1: CGPoint(x: 88, y: 50), control2: CGPoint(x: 80, y: 76))
            path.addCurve(to: CGPoint(x: 12, y: 16), control1: CGPoint(x: 20, y: 76), control2: CGPoint(x: 12, y: 50))
            path.addCurve(to: CGPoint(x: 50, y: 7), control1: CGPoint(x: 24, y: 16), control2: CGPoint(x: 37, y: 14))
        default:
            let points: [CGPoint] = switch look {
            case "100", "friend": Self.wavy(12, 42, 2.4)
            case "week": Self.wavy(8, 40.5, 3.8)
            case "900": Self.wavy(22, 43, 1.5)
            case "400", "party": Self.sided(6, 43)
            case "perfect": Self.sided(8, 43.5, 1.0 / 16)
            default: Self.wavy(1, 44, 0)
            }
            path.addLines(points)
        }
        path.closeSubpath()
        let k = min(rect.width, rect.height) / 100
        return path.applying(CGAffineTransform(scaleX: k, y: k)).offsetBy(dx: rect.minX, dy: rect.minY)
    }
}

/// The award itself: its shape set into a medal. One you're working toward is plain metal,
/// and its colour rises as you get closer.
struct MedalView: View {
    @Environment(\.colorScheme) private var scheme
    let look: String
    var share: Double = 1
    let tone: Color

    var body: some View {
        let clay = share < 1, dark = scheme == .dark
        let face = clay ? Color(hex: dark ? "#45454d" : "#dadae0") : tone.mix(with: .white, by: 0.42)
        let edge = clay ? Color(hex: dark ? "#2b2b32" : "#b4b4be") : tone.mix(with: .black, by: 0.26)
        let well = clay ? Color(hex: dark ? "#53535c" : "#ebebef") : tone.mix(with: .white, by: 0.82)
        GeometryReader { g in
            let side = g.size.width, outline = MedalOutline(look: look), join = StrokeStyle(lineWidth: side * 0.08, lineJoin: .round)
            ZStack {
                outline.fill(edge).overlay(outline.stroke(edge, style: join)).offset(y: side * 0.06)
                outline.fill(face).overlay(outline.stroke(face, style: join))
                outline.fill(well).overlay(outline.stroke(edge.opacity(0.28), lineWidth: side * 0.016)).scaleEffect(0.74)
                Path { p in
                    p.move(to: CGPoint(x: 22, y: 40))
                    p.addCurve(to: CGPoint(x: 48, y: 15), control1: CGPoint(x: 24, y: 26), control2: CGPoint(x: 34, y: 17))
                    p.addCurve(to: CGPoint(x: 27, y: 41), control1: CGPoint(x: 38, y: 21), control2: CGPoint(x: 30, y: 29))
                    p.closeSubpath()
                }
                .applying(CGAffineTransform(scaleX: side / 100, y: side / 100))
                .fill(.white.opacity(clay ? 0.16 : 0.5))
                if let image = Bundled.image(named: "medal-\(look).webp") {
                    let picture = Image(uiImage: image).resizable().scaledToFit().frame(width: side * 0.62, height: side * 0.62).offset(y: -side * 0.02)
                    picture.saturation(clay ? 0 : 1).contrast(clay ? 0.5 : 1).opacity(clay ? 0.8 : 1)
                        .shadow(color: .black.opacity(0.2), radius: 1.5, y: 2)
                    if share > 0 && share < 1 {
                        picture.mask(alignment: .bottom) { Rectangle().frame(height: side * 0.62 * share) }
                    }
                }
            }
            .frame(width: side, height: side)
        }
        .aspectRatio(1, contentMode: .fit)
        .accessibilityHidden(true)
    }
}

// MARK: Page

/// Every award: the one you are closest to, the ones for how you play, then four for each topic you have played.
struct AwardsPage: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    @State private var shown: AwardInfo?

    private func info(_ key: String) -> AwardInfo? { AwardInfo(key, profile: profile, catalog: catalog) }

    var body: some View {
        let played = profile.played(catalog), feats = Feat.all.compactMap { info($0.key) }
        let got = feats.count(where: \.done) + played.reduce(0) { sum, p in sum + AwardTier.all.count { p.stats.xp >= $0.xp } }
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                Text("Awards").font(.system(size: 44, weight: .black)).tracking(-1.5).accessibilityAddTraits(.isHeader)
                Text(got > 0 ? "You’ve won \(got) so far." : "Your first award is waiting.")
                    .font(.body.weight(.semibold)).foregroundStyle(.secondary).padding(.top, -10).padding(.bottom, 4)
                if let next = nextAward(played) { nextUp(next) }
                section("How You Play", count: "\(feats.count(where: \.done)) of \(feats.count)", columns: 3) {
                    ForEach(feats) { tile($0) }
                }
                if played.isEmpty {
                    section("In Every Topic", count: nil, columns: 4) {
                        ForEach(AwardTier.all) { tier in
                            VStack(spacing: 2) {
                                MedalView(look: String(tier.xp), share: 0, tone: Color(hex: tier.color)).frame(maxWidth: 88).padding(.bottom, 10)
                                Text(tier.name.titleCased).font(.system(size: 13, weight: .bold)).multilineTextAlignment(.center)
                                Text("\(tier.xp) XP").font(.system(size: 12.5)).foregroundStyle(.secondary)
                            }
                        }
                    }
                    Button { FX.play(.tap); router.path.removeAll() } label: {
                        Text("Pick a topic").font(.headline).foregroundStyle(Color(uiColor: .systemBackground))
                            .frame(maxWidth: .infinity, minHeight: 54).background(Color.primary, in: .capsule)
                    }
                    .buttonStyle(PressScale())
                } else {
                    ForEach(played, id: \.quiz.id) { entry in
                        section(entry.quiz.title.titleCased, count: "\(AwardTier.all.count { entry.stats.xp >= $0.xp }) of \(AwardTier.all.count)", columns: 4) {
                            ForEach(AwardTier.all) { tier in
                                if let award = info(tier.key(entry.quiz.id)) { tile(award) }
                            }
                        }
                    }
                }
            }
            .padding(.horizontal, Theme.gutter).padding(.bottom, 30)
            .frame(maxWidth: 620).frame(maxWidth: .infinity)
        }
        .scrollIndicators(.hidden)
        .background(Theme.background.ignoresSafeArea())
        .navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(.hidden, for: .navigationBar)
        .tint(Color.primary)
        .sheet(item: $shown) { AwardSheet(award: $0) }
    }

    /// The award the player is closest to.
    private func nextAward(_ played: [(quiz: Quiz, stats: TopicStats)]) -> AwardInfo? {
        let tiers = played.compactMap { p in AwardTier.all.first { $0.xp > p.stats.xp }.flatMap { info($0.key(p.quiz.id)) } }
        let ahead = (tiers + Feat.all.filter { $0.need != nil }.compactMap { info($0.key) }).filter { !$0.done && $0.have > 0 }
        return ahead.max { $0.share < $1.share } ?? info("feat-win.1").flatMap { $0.done ? nil : $0 }
    }

    private func nextUp(_ a: AwardInfo) -> some View {
        Button { FX.play(.open); shown = a } label: {
            HStack(spacing: 14) {
                VStack(alignment: .leading, spacing: 3) {
                    Text("Next award").font(.system(size: 14, weight: .semibold)).foregroundStyle(.secondary)
                    Text(a.name).font(.system(size: 25, weight: .heavy)).tracking(-1)
                    Text(a.topic.map { "\(a.left) in \(catalog.title($0).titleCased)" } ?? (a.counted ? "\(a.note.dropLast()), \(a.left) so far" : a.note))
                        .font(.system(size: 15)).multilineTextAlignment(.leading)
                    if a.counted {
                        Capsule().fill(Color.primary.opacity(0.1)).frame(height: 10)
                            .overlay(alignment: .leading) { GeometryReader { g in Capsule().fill(a.color).frame(width: max(10, g.size.width * a.share)) } }
                            .padding(.top, 8)
                    }
                }
                Spacer(minLength: 0)
                MedalView(look: a.look, share: a.share, tone: a.color).frame(width: 112)
            }
            .foregroundStyle(Color.primary)
            .padding(.leading, 20).padding(.trailing, 16).padding(.vertical, 18)
            .background(a.color.opacity(0.17), in: .card(28)).contentShape(.card(28))
        }
        .buttonStyle(PressScale())
    }

    private func section<Tiles: View>(_ name: String, count: String?, columns: Int, @ViewBuilder tiles: () -> Tiles) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text(name).font(.system(size: 20, weight: .heavy)).tracking(-0.5).lineLimit(1).accessibilityAddTraits(.isHeader)
                Spacer()
                if let count { Text(count).font(.subheadline.weight(.semibold)).foregroundStyle(.secondary) }
            }
            .padding(.horizontal, 6)
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8, alignment: .top), count: columns), spacing: 12) { tiles() }
        }
        .padding(.horizontal, 12).padding(.top, 16).padding(.bottom, 12)
        .background(Theme.fill, in: .card(28))
    }

    private func tile(_ a: AwardInfo) -> some View {
        Button { FX.play(.open); shown = a } label: {
            VStack(spacing: 2) {
                MedalView(look: a.look, share: a.share, tone: a.color).frame(maxWidth: 88)
                    .shadow(color: .black.opacity(0.13), radius: 4, y: 5).padding(.bottom, 12)
                Text(a.name).font(.system(size: 14, weight: .bold)).tracking(-0.2).multilineTextAlignment(.center).lineLimit(2)
                Text(a.done ? "Earned" : a.topic != nil ? "\(a.need - a.have) to go" : a.counted ? a.left : "Not yet")
                    .font(.system(size: 12.5, weight: a.done ? .semibold : .regular))
                    .foregroundStyle(a.done ? AnyShapeStyle(a.color.mix(with: .primary, by: 0.38)) : AnyShapeStyle(.secondary))
            }
            .foregroundStyle(Color.primary)
            .frame(maxWidth: .infinity).padding(.vertical, 6).contentShape(.rect)
        }
        .buttonStyle(PressScale())
        .accessibilityLabel("\(a.name)\(a.topic.map { ", " + catalog.title($0) } ?? ""). \(a.done ? "Earned" : a.left)")
    }
}

/// One award up close: tilt it by dragging, see how to win it, or share it.
struct AwardSheet: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let award: AwardInfo
    @State private var lean = CGSize.zero
    @State private var turning = false

    var body: some View {
        let a = award
        VStack(spacing: 10) {
            HStack { Spacer(); CloseButton(label: "Close") { dismiss() } }
            ZStack {
                if a.done {
                    AwardRays(tone: a.color).frame(width: 330, height: 330)
                        .rotationEffect(.degrees(turning ? 360 : 0))
                        .animation(reduceMotion ? nil : .linear(duration: 26).repeatForever(autoreverses: false), value: turning)
                }
                MedalView(look: a.look, share: a.share, tone: a.color).frame(width: 196)
                    .shadow(color: .black.opacity(0.2), radius: 14, y: 14)
                    .rotation3DEffect(.degrees(reduceMotion ? 0 : lean.width), axis: (x: 0, y: 1, z: 0), perspective: 0.6)
                    .rotation3DEffect(.degrees(reduceMotion ? 0 : -lean.height), axis: (x: 1, y: 0, z: 0), perspective: 0.6)
                    .gesture(DragGesture(minimumDistance: 0)
                        .onChanged { lean = CGSize(width: max(-23, min(23, $0.translation.width / 4)), height: max(-19, min(19, $0.translation.height / 4))) }
                        .onEnded { _ in withAnimation(.spring(duration: 0.4, bounce: 0.4)) { lean = .zero } })
            }
            .frame(height: 232)
            Text(a.name).font(.system(size: 28, weight: .heavy)).tracking(-0.8)
            Text(a.note).foregroundStyle(.secondary).multilineTextAlignment(.center)
            if a.done {
                if let stamp = profile.earned[a.key] {
                    Text(Date(timeIntervalSince1970: stamp / 1000).formatted(date: .long, time: .omitted)).font(.subheadline).foregroundStyle(.secondary)
                }
            } else if a.counted {
                Capsule().fill(Color.primary.opacity(0.1)).frame(height: 10)
                    .overlay(alignment: .leading) { GeometryReader { g in Capsule().fill(a.color).frame(width: max(10, g.size.width * a.share)) } }
                    .frame(maxWidth: 240).padding(.top, 6)
                Text("\(a.have) of \(a.need)\(a.topic == nil ? "" : " XP")").font(.subheadline).foregroundStyle(.secondary)
            }
            Spacer(minLength: 8)
            if a.done {
                ShareLink(item: a.topic.map { Config.publicSite.appending(path: "quiz/\($0)/") } ?? Config.publicSite,
                          message: Text("I earned \(a.name) on Quizdash. Can you match it?")) { button("Share award", "square.and.arrow.up") }
            } else {
                Button {
                    FX.play(.tap)
                    dismiss()
                    if let topic = a.topic, let quiz = catalog.quiz(topic) { router.go(.topic(quiz, size: 7, source: "award")) } else { router.path.removeAll() }
                } label: { button(a.topic.map { "Play \(catalog.title($0).titleCased)" } ?? (["friend", "party"].contains(a.look) ? "Play with friends" : "Pick a topic"), nil) }
                .buttonStyle(PressScale())
            }
        }
        .padding(20)
        .presentationDetents([.height(560)])
        .presentationCornerRadius(34)
        .presentationBackground(Theme.background)
        .onAppear { turning = true }
    }

    private func button(_ title: String, _ symbol: String?) -> some View {
        HStack(spacing: 8) {
            if let symbol { Image(systemName: symbol) }
            Text(title)
        }
        .font(.headline).foregroundStyle(Color(uiColor: .systemBackground))
        .frame(maxWidth: .infinity, minHeight: 54).background(Color.primary, in: .capsule)
    }
}

/// Soft rays behind an award you hold.
private struct AwardRays: View {
    let tone: Color

    var body: some View {
        Canvas { context, size in
            let c = CGPoint(x: size.width / 2, y: size.height / 2), r = size.width / 2
            for i in 0..<15 {
                let a = Double(i) * 24 * .pi / 180, b = a + 12 * .pi / 180
                var p = Path()
                p.move(to: c)
                p.addArc(center: c, radius: r, startAngle: .radians(a), endAngle: .radians(b), clockwise: false)
                p.closeSubpath()
                context.fill(p, with: .color(tone.opacity(0.34)))
            }
        }
        .mask { RadialGradient(colors: [.black, .black, .clear], center: .center, startRadius: 0, endRadius: 165) }
        .accessibilityHidden(true)
    }
}
