#if !APPCLIP
import SwiftUI

/// How a course looks: its colours, its drawing, and one picture for each unit: a topic's drawing, or a yoga pose by number.
/// Keep in step with `looks` in web/learn.jsx.
struct LearnLook {
    let family: String
    let art: String
    var units: [String] = []

    private static let all: [String: LearnLook] = [
        "poses": .init(family: "Lifestyle", art: "yoga-fitness", units: ["007", "017", "022", "033", "045", "057", "063", "070"]),
        "ai": .init(family: "Tech", art: "artificial-intelligence", units: ["smartphones", "odd-one-out", "computer-science", "math-computing", "photography", "languages", "true-false-myths", "cybersecurity"]),
        "logic": .init(family: "Gaming", art: "chess", units: ["sherlock-holmes", "computer-science", "odd-one-out", "chess", "board-games", "social-media"]),
        "mind": .init(family: "Science", art: "psychology", units: ["psychology", "odd-one-out", "money", "sherlock-holmes", "football", "tea-coffee"]),
        "big": .init(family: "Arts", art: "course-big", units: ["tea-coffee", "true-false-myths", "waterways", "psychology", "odd-one-out", "books", "chess", "psychology"]),
        "maths": .init(family: "Science", art: "math-computing", units: ["math-computing", "brands", "money", "tea-coffee", "football", "board-games"]),
        "money": .init(family: "Business", art: "money", units: ["brands", "money", "history", "currencies", "weather", "cybersecurity"]),
        "yoga": .init(family: "India", art: "yoga-fitness", units: ["021", "history", "012", "046", "nature", "medicine"]),
        "hatha": .init(family: "Challenges", art: "030", units: ["books", "fruits-spices", "waterways", "013", "023", "022"]),
        "texts": .init(family: "Arts", art: "indian-books", units: ["books", "indian-books", "varanasi", "ramayana-mahabharata", "021", "psychology", "026", "022"]),
        "body": .init(family: "Food", art: "human-body", units: ["013", "human-body", "indian-food", "biology", "psychology", "fruits-spices"]),
        "health": .init(family: "Science", art: "medicine", units: ["medicine", "nature", "odd-one-out", "030", "021", "chemistry"]),
    ]
    /// A course that isn't listed gets the plain look.
    static func of(_ path: String) -> LearnLook { all[path] ?? .init(family: "Mixed", art: "mixed") }
    var paint: Paint { .of(family) }
    /// The colours of the units along a course: its own first, then the others in turn.
    func land(_ n: Int) -> Paint {
        let rest = ["Lifestyle", "Science", "Food", "India", "Arts", "Gaming"].filter { $0 != family }, at = n % (rest.count + 1)
        return .of(at == 0 ? family : rest[at - 1])
    }
}

/// A figure on its own, to stand on a page's colour.
struct PoseCut: View {
    let id: String
    var body: some View { if let image = Bundled.image(named: "pose-cut-\(id).webp") { Image(uiImage: image).resizable().scaledToFit() } }
}

struct CourseArt: View {
    let path: String
    var body: some View { let art = LearnLook.of(path).art; if art.first?.isNumber == true { PoseCut(id: art) } else { TileArt(name: art) } }
}

private struct UnitArt: View {
    let path: String
    let n: Int
    var body: some View {
        let units = LearnLook.of(path).units
        if !units.indices.contains(n) { if n == 0 { CourseArt(path: path) } }
        else if units[n].first?.isNumber == true { PoseCut(id: units[n]) }
        else { TileArt(name: units[n]) }
    }
}

/// A unit or a course in the list of challenges. Units are numbered: ai3 is the third in ai.
struct LearnSquare: View {
    @Environment(\.arena) private var arena
    let lesson: LessonRef
    var size: CGFloat = 62

    var body: some View {
        Group {
            if let n = Int(lesson.id.dropFirst(lesson.path.count)) { UnitArt(path: lesson.path, n: n - 1) } else { CourseArt(path: lesson.path) }
        }
        .padding(size * 0.05).frame(width: size, height: size).background(LearnLook.of(lesson.path).paint.bg)
        .clipShape(.card(size * 0.3))
        .overlay { if arena != nil { RoundedRectangle.card(size * 0.3).strokeBorder(.arena.opacity(0.4), lineWidth: 2) } }
        .accessibilityHidden(true)
    }
}

private func plural(_ n: Int, _ one: String) -> String { "\(n) \(one)\(n == 1 ? "" : "s")" }

extension LearnProgress {
    func done(_ unit: LearnIndex.Unit) -> Int { unit.steps.count { ideas[$0.id]?.done != nil } }
    func steps(_ path: LearnIndex.Path) -> (done: Int, all: Int) { (path.units.reduce(0) { $0 + done($1) }, path.units.reduce(0) { $0 + $1.steps.count }) }
    func line(_ path: LearnIndex.Path) -> String {
        let steps = steps(path)
        return steps.done > 0 ? "\(steps.done) of \(steps.all) steps" : plural(path.units.count, "unit")
    }
}

// MARK: Learn

/// Your next lesson, what is due for review, and every subject.
struct LearnHome: View {
    @Environment(LearnStore.self) private var learn
    @Environment(Router.self) private var router
    @Environment(\.scenePhase) private var phase

    var body: some View {
        let overview = learn.overview
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                BigTitle("Learn")
                if let first = overview.first, let path = learn.index.path(first.path), let n = path.units.firstIndex(where: { $0.id == first.unit }) {
                    CarryOnCard(path: path, n: n, next: first.next, begun: first.begun)
                }
                if overview.due > 0 { dueCard(overview.due) }
                Text("Subjects").font(.system(size: 24, weight: .heavy)).tracking(-0.8).padding(.top, 10).accessibilityAddTraits(.isHeader)
                SubjectTiles(subjects: learn.index.subjects)
            }
            .padding(.horizontal, Theme.gutter).padding(.bottom, 24)
            .frame(maxWidth: 620).frame(maxWidth: .infinity)
            .underBar()
        }
        .scrollIndicators(.hidden)
        .smallTitle("Learn")
        .background(Theme.background.ignoresSafeArea())
        .task { await learn.refresh() }
        .onChange(of: phase) { if phase == .active { Task { await learn.refresh() } } }
    }

    private func dueCard(_ due: Int) -> some View {
        Button { FX.play(.lesson); router.lesson = .reviews } label: {
            HStack(spacing: 14) {
                Image(systemName: "arrow.counterclockwise").font(.system(size: 21, weight: .bold)).frame(width: 46, height: 46)
                    .foregroundStyle(Color(hex: "#15141a")).background(Color(hex: "#ffc928"), in: .card(16)).accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 2) {
                    Text("\(plural(due, "idea")) to review").font(.system(size: 18, weight: .heavy)).tracking(-0.4)
                    Text("A question on each, so they stick").font(.subheadline).foregroundStyle(.secondary)
                }
                Spacer(minLength: 0)
                Image(systemName: "chevron.right").font(.headline).foregroundStyle(.secondary).accessibilityHidden(true)
            }
            .multilineTextAlignment(.leading).padding(14).background(Theme.raised, in: .card(26)).contentShape(.card(26))
        }
        .buttonStyle(PressScale())
    }
}

/// The next lesson, ready to start.
private struct CarryOnCard: View {
    @Environment(LearnStore.self) private var learn
    @Environment(Router.self) private var router
    let path: LearnIndex.Path
    let n: Int
    let next: String
    let begun: Bool

    var body: some View {
        let unit = path.units[n], step = unit.steps.first { $0.id == next }, paint = LearnLook.of(path.id).paint, progress = learn.progress
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .top, spacing: 8) {
                VStack(alignment: .leading, spacing: 5) {
                    Text(path.title).font(.subheadline.weight(.bold))
                    Text(step?.title ?? "Unit check").font(.system(size: 30, weight: .black)).tracking(-1.2).minimumScaleFactor(0.7)
                        .fixedSize(horizontal: false, vertical: true).accessibilityAddTraits(.isHeader)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                UnitArt(path: path.id, n: n).frame(width: 148, height: 138).accessibilityHidden(true)
            }
            .frame(minHeight: 138, alignment: .top)
            HStack(spacing: 6) {
                ForEach(unit.steps) { s in
                    Capsule().fill(paint.ink.opacity(progress.ideas[s.id]?.done != nil ? 1 : s.id == next ? 0.55 : 0.18)).frame(height: 9)
                }
            }
            .padding(.top, 14).padding(.bottom, 16)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("\(progress.done(unit)) of \(unit.steps.count) steps done in \(unit.title)")
            Button(begun ? "Carry on" : "Start") { FX.play(.lesson); router.lesson = step.map { .step($0.id) } ?? .check(unit.id) }
                .buttonStyle(ArenaPress(edge: paint.bg.mix(with: .black, by: 0.38)))
        }
        .foregroundStyle(paint.ink)
        .padding(18).background(paint.bg, in: .card(32))
    }
}

/// Every subject as a tile. The first is widest and the second is tall, so the page isn't a plain grid.
private struct SubjectTiles: View {
    let subjects: [LearnIndex.Subject]
    private let unit: CGFloat = 116, gap: CGFloat = 10

    var body: some View {
        let rest = Array(subjects.dropFirst()), block = rest.count >= 3 ? Array(rest.prefix(3)) : [], more = Array(rest.dropFirst(block.count))
        VStack(spacing: gap) {
            if let first = subjects.first { SubjectTile(subject: first, size: .wide).frame(height: unit * 2) }
            if block.count == 3 {
                HStack(spacing: gap) {
                    SubjectTile(subject: block[0], size: .tall)
                    VStack(spacing: gap) { SubjectTile(subject: block[1], size: .small); SubjectTile(subject: block[2], size: .small) }
                }
                .frame(height: unit * 2 + gap)
            }
            if more.count % 2 == 1, let odd = more.first { SubjectTile(subject: odd, size: .small).frame(height: unit) }
            LazyVGrid(columns: [GridItem(.flexible(), spacing: gap), GridItem(.flexible())], spacing: gap) {
                ForEach(more.dropFirst(more.count % 2)) { SubjectTile(subject: $0, size: .small).frame(height: unit) }
            }
        }
    }
}

private struct SubjectTile: View {
    enum Size { case wide, tall, small }
    @Environment(LearnStore.self) private var learn
    @Environment(Router.self) private var router
    let subject: LearnIndex.Subject
    let size: Size

    var body: some View {
        // One course needs no page in between.
        let many = subject.courses.count > 1, course = subject.courses.first?.id ?? "", paint = many ? Paint.of("Lifestyle") : LearnLook.of(course).paint
        Button { FX.play(.course); router.go(many ? .subject(subject.id) : .course(course)) } label: {
            ZStack(alignment: .bottomTrailing) {
                paint.bg
                Group {
                    if subject.id == "yoga" { PoseCut(id: "007").padding(.trailing, 8).padding(.bottom, 10).padding(.top, 24).frame(maxWidth: 250) }
                    else { CourseArt(path: course).frame(width: size == .small ? 84 : 142, height: size == .small ? 84 : 142).offset(x: 6, y: 8) }
                }
                .accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 3) {
                    Text(subject.title).font(.system(size: size == .wide ? 36 : 19, weight: size == .wide ? .black : .heavy)).tracking(size == .wide ? -1.4 : -0.5)
                        .lineLimit(3).minimumScaleFactor(0.75).frame(maxWidth: size == .small ? 104 : .infinity, alignment: .leading)
                    Text(many ? plural(subject.courses.count, "course") : learn.index.path(course).map(learn.progress.line) ?? "").font(.footnote.weight(.semibold))
                }
                .multilineTextAlignment(.leading).foregroundStyle(paint.ink).padding(14)
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            }
            .clipShape(.card(26)).contentShape(.card(26))
        }
        .buttonStyle(PressScale())
    }
}

// MARK: A subject

/// Several courses on one subject, easiest first. One that isn't ready says so, and can't be opened.
struct SubjectPage: View {
    @Environment(LearnStore.self) private var learn
    @Environment(Router.self) private var router
    let id: String

    var body: some View {
        let paint = Paint.of("Lifestyle")
        ScrollView {
            if let subject = learn.index.subject(id) {
                VStack(spacing: 0) {
                    VStack(alignment: .leading, spacing: 0) {
                        Text(subject.title).font(.system(size: 46, weight: .black)).tracking(-1.8).accessibilityAddTraits(.isHeader)
                        Group { if id == "yoga" { PoseCut(id: "019") } else { CourseArt(path: subject.courses.first?.id ?? "") } }
                            .frame(maxWidth: .infinity).frame(height: 210).accessibilityHidden(true)
                    }
                    .foregroundStyle(paint.ink).padding(.horizontal, Theme.gutter).frame(maxWidth: 620)
                    VStack(spacing: 12) {
                        ForEach(subject.courses) { course in
                            if let path = learn.index.path(course.id) {
                                Button { FX.play(.course); router.go(.course(course.id)) } label: { CourseCard(course: course, path: path) }.buttonStyle(PressScale(depth: 0.98))
                            } else { CourseCard(course: course, path: nil) }
                        }
                    }
                    .padding(.horizontal, Theme.gutter).padding(.top, 20).padding(.bottom, 40)
                    .frame(maxWidth: 620).frame(maxWidth: .infinity)
                    .background { UnevenRoundedRectangle(topLeadingRadius: 34, topTrailingRadius: 34, style: .continuous).fill(Theme.background).padding(.bottom, -900) }
                }
            } else {
                EmptyNote(art: "Hidden", title: "That isn’t here", text: "It may have moved, or it isn’t ready yet.")
            }
        }
        .scrollIndicators(.hidden)
        .colourTop(learn.index.subject(id)?.title ?? "", on: paint, colour: 270)
        .background(paint.bg.ignoresSafeArea())
    }
}

/// A course at a glance: a short walk towards its drawing, with a stone for each unit. Stones fill as steps are done, and Dash stands where the player is.
/// Keep in step with `UnitWalk` in web/learn.jsx.
private struct UnitWalk: View {
    @Environment(LearnStore.self) private var learn
    let path: LearnIndex.Path
    let ink: Color, face: Color
    /// Whether the walk leads on to a drawing beside it.
    var tail = true
    private static let rise: [CGFloat] = [56, 40, 60, 34, 50, 30, 52, 34]

    var body: some View {
        let units = path.units, begun = learn.progress.steps(path).done > 0
        let now = begun ? units.firstIndex { learn.progress.done($0) < $0.steps.count } : nil
        GeometryReader { area in
            let points = units.indices.map { CGPoint(x: (Double($0) + 0.5) / Double(units.count) * area.size.width, y: Self.rise[$0 % Self.rise.count]) }
            WalkLine(points: points, tail: tail).stroke(ink.opacity(0.3), style: .init(lineWidth: 4, lineCap: .round, dash: [0.1, 9]))
            ForEach(Array(units.enumerated()), id: \.element.id) { n, unit in
                let part = Double(learn.progress.done(unit)) / Double(max(1, unit.steps.count))
                ZStack {
                    Ellipse().fill(ink.opacity(0.24)).offset(y: 4)
                    Ellipse().fill(.white)
                    if part > 0 { Slice(part: part).fill(ink).clipShape(.ellipse) }
                    if part >= 1 { Image(systemName: "checkmark").font(.system(size: 10, weight: .black)).foregroundStyle(face) }
                    if part == 0 { Text("\(n + 1)").font(.system(size: 13, weight: .heavy)).foregroundStyle(Color(red: 0.08, green: 0.08, blue: 0.1)) }
                }
                .frame(width: 28, height: 24)
                .overlay(alignment: .bottom) {
                    if n == now, let dash = Bundled.image(named: "dash-3d.webp") { Image(uiImage: dash).resizable().scaledToFit().frame(width: 42).fixedSize().offset(y: -12) }
                }
                .position(points[n])
            }
        }
        .frame(height: 80)
        .accessibilityElement(children: .ignore).accessibilityLabel(learn.progress.line(path))
    }

    private nonisolated struct WalkLine: Shape {
        let points: [CGPoint], tail: Bool
        func path(in rect: CGRect) -> SwiftUI.Path {
            SwiftUI.Path { line in
                guard let first = points.first, let last = points.last else { return }
                line.move(to: first)
                for (a, b) in zip(points, points.dropFirst()) { let m = (a.x + b.x) / 2; line.addCurve(to: b, control1: .init(x: m, y: a.y), control2: .init(x: m, y: b.y)) }
                if tail { line.addCurve(to: .init(x: rect.maxX + rect.width * 0.06, y: 48), control1: .init(x: rect.maxX, y: last.y), control2: .init(x: rect.maxX, y: 48)) }
            }
        }
    }
    private nonisolated struct Slice: Shape {
        let part: Double
        func path(in rect: CGRect) -> SwiftUI.Path {
            SwiftUI.Path { p in
                let middle = CGPoint(x: rect.midX, y: rect.midY)
                p.move(to: middle)
                p.addArc(center: middle, radius: rect.width, startAngle: .degrees(-90), endAngle: .degrees(-90 + part * 360), clockwise: false)
                p.closeSubpath()
            }
        }
    }
}

private struct CourseCard: View {
    @Environment(LearnStore.self) private var learn
    let course: LearnIndex.Course
    let path: LearnIndex.Path?

    var body: some View {
        let paint = LearnLook.of(course.id).paint, soon = path == nil
        VStack(alignment: .leading, spacing: 5) {
            Text(soon ? "Coming soon" : course.level ?? "").font(.footnote.weight(.bold))
            Text(course.title).font(.system(size: 26, weight: .black)).tracking(-1).fixedSize(horizontal: false, vertical: true).padding(.trailing, soon ? 92 : 0)
            Text(course.about ?? "").font(.subheadline.weight(.medium)).fixedSize(horizontal: false, vertical: true).padding(.trailing, course.id == "poses" ? 0 : 96)
            if course.id == "poses" {
                HStack(spacing: 8) {
                    ForEach(["017", "034", "041"], id: \.self) { pose in
                        if let image = Bundled.image(named: "pose-\(pose).webp") { Image(uiImage: image).resizable().scaledToFit().clipShape(.card(14)) }
                    }
                }
                .padding(.top, 8).accessibilityHidden(true)
            }
            if let path {
                UnitWalk(path: path, ink: paint.ink, face: paint.bg, tail: course.id != "poses")
                    .padding(.trailing, course.id == "poses" ? 0 : 112).padding(.top, 18)
            }
        }
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .leading).padding(18)
        .background(alignment: .bottomTrailing) {
            if course.id != "poses" { CourseArt(path: course.id).frame(width: 104, height: 104).opacity(soon ? 0.55 : 1)
                .padding(.trailing, soon ? 0 : 12).padding(.bottom, soon ? -6 : 14).accessibilityHidden(true) }
        }
        .foregroundStyle(soon ? AnyShapeStyle(.primary) : AnyShapeStyle(paint.ink))
        .background(soon ? paint.bg.opacity(0.26) : paint.bg)
        .clipShape(.card(28)).contentShape(.card(28))
        .accessibilityElement(children: .combine)
    }
}

// MARK: A course

/// A whole course as one walk: a land for each unit, and Dash on the next step. Everything is open.
struct CoursePage: View {
    @Environment(LearnStore.self) private var learn
    @State private var arrived = false
    @State private var place = ScrollPosition()
    /// The colours of the unit now behind the bar, so its title and buttons stay readable from one land to the next.
    @State private var under: Paint?
    let id: String

    private static let ways: [(id: String, title: String, note: String)] = [
        ("new", "New to This", "Each step opens with a short scene."), ("basics", "Know the Basics", "Each step goes straight to the questions."),
        ("test", "Test Me", "Take a unit check first. It shows which steps you need."),
    ]

    var body: some View {
        let paint = LearnLook.of(id).paint, state = learn.overview.paths[id], last = learn.index.path(id).map { LearnLook.of(id).land($0.units.count - 1) } ?? paint
        ScrollView {
            if let path = learn.index.path(id) {
                VStack(spacing: 0) {
                    top(path, paint, state?.way ?? "new")
                    ForEach(Array(path.units.enumerated()), id: \.element.id) { n, unit in
                        Land(path: path, unit: unit, n: n, now: state?.now?.unit == unit.id ? state?.now?.next : nil) { arrive(at: $0, in: path) }
                            .onGeometryChange(for: Bool.self) { let box = $0.frame(in: .scrollView); return box.minY < 0 && box.maxY >= 0 } action: { if $0 { under = LearnLook.of(id).land(n) } }
                    }
                    if let note = learn.index.subjects.first(where: { $0.courses.contains { $0.id == id } })?.note {
                        Text(note).font(.footnote).multilineTextAlignment(.center).foregroundStyle(last.ink)
                            .padding(.horizontal, Theme.gutter).padding(.bottom, 30).frame(maxWidth: .infinity).background(last.bg)
                    }
                }
                .background(alignment: .bottom) { last.bg.frame(height: 1200).offset(y: 900) }
                .coordinateSpace(.named("course"))
            } else {
                EmptyNote(art: "Hidden", title: "That isn’t here", text: "It may have moved, or it isn’t ready yet.")
            }
        }
        .scrollIndicators(.hidden)
        .scrollPosition($place)
        .colourTop(learn.index.path(id)?.title ?? "", on: under ?? paint)
        .background(paint.bg.ignoresSafeArea())
    }

    /// Goes to the next stone, once: coming back from a lesson keeps the place.
    private func arrive(at y: CGFloat, in path: LearnIndex.Path) {
        guard !arrived, y > 0 else { return }
        arrived = true
        if learn.progress.steps(path).done > 0 { place.scrollTo(y: max(0, y - 380)) }
    }

    private func top(_ path: LearnIndex.Path, _ paint: Paint, _ way: String) -> some View {
        VStack(alignment: .leading, spacing: 16) {
            Text(path.title).font(.system(size: 38, weight: .black)).tracking(-1.5).fixedSize(horizontal: false, vertical: true).accessibilityAddTraits(.isHeader)
            VStack(spacing: 10) {
                HStack(spacing: 4) {
                    ForEach(Self.ways, id: \.id) { item in
                        let on = item.id == way
                        Button { guard !on else { return }; FX.play(.select); withAnimation(.snappy) { learn.choose(item.id, for: id) } } label: {
                            Text(item.title).font(.system(size: 13, weight: .bold)).lineLimit(1).minimumScaleFactor(0.7)
                                .padding(.horizontal, 6).frame(maxWidth: .infinity, minHeight: 44)
                                .foregroundStyle(on ? Color(hex: "#15141a") : paint.ink).background(on ? .white : .clear, in: .capsule).contentShape(.capsule)
                        }
                        .buttonStyle(PressScale()).accessibilityAddTraits(on ? .isSelected : [])
                    }
                }
                .padding(4).background(paint.soft, in: .capsule)
                .accessibilityElement(children: .contain).accessibilityLabel("How much you know")
                Text(Self.ways.first { $0.id == way }?.note ?? "").font(.subheadline.weight(.medium)).multilineTextAlignment(.center).frame(maxWidth: .infinity)
            }
        }
        .foregroundStyle(paint.ink).padding(.horizontal, Theme.gutter).padding(.bottom, 8)
        .frame(maxWidth: 460)
    }
}

/// One unit: its name, then a stone for each step along a winding trail, with its check at the end.
private struct Land: View {
    @Environment(LearnStore.self) private var learn
    let path: LearnIndex.Path
    let unit: LearnIndex.Unit
    let n: Int
    /// The next step's id or "check", when it is in this unit.
    let now: String?
    /// Told how far down the course the next step is.
    let found: (CGFloat) -> Void

    /// Where each stone sits across a strip 375 wide. The next is `row` lower.
    private static let across: [CGFloat] = [84, 196, 286, 214, 104, 150, 262]
    private static let row: CGFloat = 84

    var body: some View {
        let paint = LearnLook.of(path.id).land(n), stops = unit.steps.map(\.id) + ["check"], here = now.flatMap(stops.firstIndex)
        // The trail opens up before the next step, so Dash can stand there without covering a name.
        let room: CGFloat = (here ?? 0) > 0 ? 66 : 0
        let points = stops.indices.map { k in CGPoint(x: Self.across[k % Self.across.count], y: 36 + CGFloat(k) * Self.row + (k >= here ?? 99 ? room : 0)) }
        VStack(spacing: 0) {
            header(paint).padding(.bottom, here == 0 ? 46 : 0)
            GeometryReader { g in
                let k = g.size.width / 375
                ZStack(alignment: .topLeading) {
                    Trail(points: points).stroke(paint.ink.opacity(0.28), style: StrokeStyle(lineWidth: 7, lineCap: .round, dash: [1, 17]))
                    ForEach(Array(stops.enumerated()), id: \.element) { i, stop in
                        Stone(path: path, unit: unit, step: i < unit.steps.count ? unit.steps[i] : nil, number: i + 1, here: i == here, left: points[i].x >= 190, ink: paint.ink)
                            .frame(maxWidth: .infinity, alignment: points[i].x >= 190 ? .trailing : .leading)
                            .padding(points[i].x >= 190 ? .trailing : .leading, points[i].x >= 190 ? g.size.width - points[i].x * k - 31 : points[i].x * k - 31)
                            .onGeometryChange(for: CGFloat.self) { $0.frame(in: .named("course")).midY } action: { if i == here { found($0) } }
                            .padding(.top, points[i].y - 30)
                    }
                }
            }
            .frame(height: CGFloat(stops.count) * Self.row + room)
        }
        .frame(maxWidth: 460).padding(.top, n > 0 ? 34 : 14).padding(.bottom, 34)
        .frame(maxWidth: .infinity)
        .foregroundStyle(paint.ink)
        .background {
            paint.bg.overlay(alignment: .top) {
                if n > 0 { Shore(flip: n % 2 == 1).fill(paint.bg).frame(height: 46).offset(y: -45) }
            }
        }
    }

    private func header(_ paint: Paint) -> some View {
        HStack(alignment: .top) {
            VStack(alignment: .leading, spacing: 3) {
                Text("Unit \(n + 1)").font(.subheadline.weight(.bold))
                Text(unit.title).font(.system(size: 30, weight: .black)).tracking(-1.1).fixedSize(horizontal: false, vertical: true).accessibilityAddTraits(.isHeader)
                if learn.kept.contains(unit.id) {
                    Label("Works offline", systemImage: "checkmark.icloud.fill").font(.footnote.weight(.semibold)).padding(.top, 4)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading).padding(.top, 10)
            UnitArt(path: path.id, n: n).frame(width: 156, height: 140).accessibilityHidden(true)
        }
        .padding(.horizontal, Theme.gutter).frame(minHeight: 150, alignment: .top)
    }
}

/// The dotted line between the stones.
private struct Trail: Shape {
    let points: [CGPoint]
    nonisolated func path(in rect: CGRect) -> Path {
        Path { p in
            let k = rect.width / 375
            var last: CGPoint?
            for point in points {
                let to = CGPoint(x: point.x * k, y: point.y)
                if let from = last { p.addCurve(to: to, control1: CGPoint(x: from.x, y: to.y - 34), control2: CGPoint(x: to.x, y: to.y - 50)) } else { p.move(to: to) }
                last = to
            }
        }
    }
}

/// The wavy top edge of a land.
private struct Shore: Shape {
    let flip: Bool
    nonisolated func path(in rect: CGRect) -> Path {
        let x = { (v: CGFloat) in rect.width * v / 375 }
        return Path { p in
            if flip {
                p.move(to: CGPoint(x: 0, y: 30))
                p.addCurve(to: CGPoint(x: x(210), y: 24), control1: CGPoint(x: x(70), y: 0), control2: CGPoint(x: x(150), y: 6))
                p.addCurve(to: CGPoint(x: rect.width, y: 16), control1: CGPoint(x: x(270), y: 42), control2: CGPoint(x: x(330), y: 44))
            } else {
                p.move(to: CGPoint(x: 0, y: 14))
                p.addCurve(to: CGPoint(x: x(190), y: 20), control1: CGPoint(x: x(60), y: 44), control2: CGPoint(x: x(130), y: 40))
                p.addCurve(to: CGPoint(x: rect.width, y: 30), control1: CGPoint(x: x(250), y: 0), control2: CGPoint(x: x(310), y: 2))
            }
            p.addLine(to: CGPoint(x: rect.width, y: rect.height)); p.addLine(to: CGPoint(x: 0, y: rect.height)); p.closeSubpath()
        }
    }
}

private struct Stone: View {
    @Environment(LearnStore.self) private var learn
    @Environment(Router.self) private var router
    let path: LearnIndex.Path
    let unit: LearnIndex.Unit
    /// Nil for the unit check.
    let step: LearnIndex.Step?
    let number: Int
    let here: Bool
    /// Its name is on the left.
    let left: Bool
    let ink: Color

    var body: some View {
        let idea = step.flatMap { learn.progress.ideas[$0.id] }, check = step == nil ? learn.progress.checks[unit.id] : nil
        let done = step == nil ? check?.passed != nil : idea?.done != nil
        let note: String? = step == nil ? check.map { $0.passed != nil ? "Passed, \($0.best) of 10" : "Best \($0.best) of 10" }
            : idea?.learned != nil ? "Learned" : done ? "Done" : idea?.missed == true ? "Missed in a check" : nil
        Button { FX.play(.lesson); router.lesson = step.map { .step($0.id) } ?? .check(unit.id) } label: {
            HStack(spacing: 13) {
                if left { name(note) }
                face(done: done, learned: idea?.learned != nil).accessibilityHidden(true)
                if !left { name(note) }
            }
            .contentShape(.rect)
        }
        .buttonStyle(StonePress(done: done, exam: step == nil, here: here))
        .accessibilityLabel(step?.title ?? "Unit check").accessibilityValue([here ? "Next" : nil, note].compactMap(\.self).joined(separator: ", "))
    }

    private func name(_ note: String?) -> some View {
        VStack(alignment: left ? .trailing : .leading, spacing: 1) {
            Text(step?.title ?? "Unit check").font(.system(size: 17, weight: .bold)).tracking(-0.3).lineLimit(2)
            if let note { Text(note).font(.footnote.weight(.semibold)) }
        }
        .multilineTextAlignment(left ? .trailing : .leading).foregroundStyle(ink)
        .frame(maxWidth: 164, alignment: left ? .trailing : .leading)
    }

    @ViewBuilder private func face(done: Bool, learned: Bool) -> some View {
        Group {
            if learned { Image(systemName: "star.fill") }
            else if done { Image(systemName: "checkmark") }
            else if step != nil { Text("\(number)") }
            else { Image(systemName: "flag.fill") }
        }
        .font(.system(size: 22, weight: .heavy))
        .foregroundStyle(done ? .white : Color(hex: "#15141a"))
        .frame(width: 62, height: 54)
        .modifier(StoneTop())
        .overlay(alignment: .bottom) {
            if here, let dash = Bundled.image(named: "dash-3d.webp") {
                Image(uiImage: dash).resizable().scaledToFit().frame(width: 92).offset(y: -34).fixedSize().allowsHitTesting(false)
            }
        }
    }
}

/// The stone itself, which sinks onto its edge when pressed.
private struct StoneTop: ViewModifier {
    @Environment(\.stone) private var stone
    func body(content: Content) -> some View {
        let shape = RoundedRectangle(cornerRadius: stone.exam ? 20 : 27, style: .continuous)
        content.background(stone.done ? Color(hex: "#15141a") : .white, in: shape)
            .offset(y: stone.down ? 5 : 0)
            .background { shape.fill(stone.here ? Color(hex: "#ff8a1f") : .black.opacity(0.2)).offset(y: 7) }
            .animation(.snappy(duration: 0.1), value: stone.down)
    }
}
private nonisolated struct StoneState: Equatable, Sendable { var done = false, exam = false, here = false, down = false }
private extension EnvironmentValues { @Entry var stone = StoneState() }
private struct StonePress: ButtonStyle {
    let done: Bool
    let exam: Bool
    let here: Bool
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.environment(\.stone, StoneState(done: done, exam: exam, here: here, down: configuration.isPressed))
    }
}
#endif
