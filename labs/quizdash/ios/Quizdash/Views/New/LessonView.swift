#if !APPCLIP
import SwiftUI

/// One run of Learn: a step, a unit check or today's reviews. No clock: it waits for the player at every question.
struct LessonView: View {
    @Environment(LearnStore.self) private var learn
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let launch: LearnLaunch
    @State private var ask: Ask?
    /// What is being played now, which moves on from `launch` at the end of a lesson.
    @State private var playing: LearnLaunch?

    var body: some View {
        let lesson = learn.lesson, paint = lesson.map { LearnLook.of($0.path).paint } ?? .of("Mixed")
        VStack(spacing: 0) {
            GameBar(needsRoom: true) { close(lesson) } middle: {
                if let trick = lesson?.trick { TrickProgress(marks: trick.marks) }
                else if let lesson, let count = lesson.count, [.ask, .why].contains(lesson.stage) { LessonProgress(marks: lesson.marks ?? [], count: count, at: lesson.at) }
            }
            .zIndex(1)
            ZStack {
                // Made ready during the opening, and stays in place under the questions a trick asks. It has its own margins, so nothing it draws is cut at the sides.
                if let lesson, lesson.trick != nil {
                    let on = lesson.stage == .trick
                    TrickView(learn: learn, paint: paint, begun: lesson.stage != .scene, on: on).id(learn.round)
                        .frame(maxWidth: 600).ignoresSafeArea(.container, edges: .bottom)
                        .opacity(on ? 1 : 0).allowsHitTesting(on)
                }
                Group {
                    if let lesson { stage(lesson) } else { Color.clear }
                }
                .frame(maxWidth: 560).padding(.horizontal, Theme.m + 4)
            }
            .frame(maxHeight: .infinity)
        }
        .background { GameScene(colour: paint.bg, hills: lesson?.stage != .end, place: lesson?.stage == .end && lesson?.end?.course != nil ? .theatre : nil) }
        .arena(paint)
        .animation(.app(reduceMotion), value: lesson?.stage)
        .animation(.app(reduceMotion), value: lesson?.at)
        .ask($ask)
        .onAppear { if playing == nil { play(launch) } }
        .interactiveDismissDisabled()
    }

    private func play(_ next: LearnLaunch) { playing = next; learn.open(next) }

    private func close(_ lesson: Lesson?) {
        // A trick keeps its place, so leaving one loses nothing.
        guard let lesson, lesson.trick == nil, [.ask, .why].contains(lesson.stage) else { return dismiss() }
        let what = switch lesson.kind { case .step: "Leave this step?"; case .check: "Leave the check?"; case .review: "Leave your reviews?" }
        ask = Ask(face: .sad, paint: "Challenges", title: what, note: "These answers won’t be saved, so you’ll start from the first question next time.", yes: "Leave", no: "Keep going") { dismiss() }
    }

    @ViewBuilder private func stage(_ lesson: Lesson) -> some View {
        switch lesson.stage {
        case .loading:
            VStack(spacing: 18) { ProgressView().controlSize(.large); Text("Getting your questions…").font(.title2.weight(.heavy)) }
        case .failed:
            EmptyNote(art: "Offline", title: "These questions aren’t on your phone yet",
                      text: "Connect to the internet and open them once. After that, they work offline too.", button: "Try again") { if let playing { play(playing) } }
                .foregroundStyle(LearnLook.of(lesson.path).paint.ink, LearnLook.of(lesson.path).paint.ink.opacity(0.85))
        case .scene:
            SceneStage(title: lesson.title, scene: lesson.scene ?? "")
        case .trick:
            EmptyView()
        case .ask, .why:
            if let question = lesson.question { Playing(lesson: lesson, question: question).id("\(learn.round) \(lesson.at)").transition(.question(reduceMotion)) }
        case .end:
            if let end = lesson.end, let course = end.course { CourseEnd(course: course, asked: end.asked ?? []) { dismiss() } }
            else if let end = lesson.end { LessonEnd(lesson: lesson, end: end, play: play) { dismiss() } }
        }
    }
}

/// How far a trick has come, screen by screen.
private struct TrickProgress: View {
    let marks: [Lesson.Trick.Mark]
    var body: some View {
        ProgressSegments(count: marks.count) { i in
            switch marks[i] { case .right: .right; case .wrong: .wrong; case .on: .on; case .ahead: .ahead }
        }
        .padding(.trailing, Theme.xs)
    }
}

private struct LessonProgress: View {
    let marks: [Bool]
    let count: Int
    let at: Int
    var body: some View {
        ProgressSegments(count: count) { i in i < marks.count ? (marks[i] ? .right : .wrong) : i == at ? .on : .ahead }.padding(.trailing, Theme.xs)
    }
}

/// The scene that opens a step, for someone new to the subject.
private struct SceneStage: View {
    @Environment(LearnStore.self) private var learn
    @Environment(ProfileStore.self) private var profile
    let title: String
    let scene: String

    var body: some View {
        VStack(spacing: 12) {
            BirdView(look: profile.avatar, act: BirdAct(mood: "happy", move: "wave"), whole: "yes").frame(maxHeight: 250).accessibilityHidden(true)
            Text(title).font(.headline).opacity(0.85)
            Text(scene).font(.system(size: 27, weight: .heavy)).tracking(-0.7).minimumScaleFactor(0.6).layoutPriority(1).accessibilityAddTraits(.isHeader)
            Spacer(minLength: 12)
            PrimaryButton(title: "Start") { learn.next() }
        }
        .multilineTextAlignment(.center).frame(maxHeight: .infinity).padding(.bottom, Theme.m)
    }
}

/// A question, then the reason under it. When both don't fit, the page goes to the answers, just above the reason.
private struct Playing: View {
    @Environment(LearnStore.self) private var learn
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var place = ScrollPosition(edge: .top)
    let lesson: Lesson
    let question: Question

    private var caption: String {
        if let caption = lesson.trick?.caption { return caption }
        if lesson.retry == true { return "One more try" }
        if lesson.kind == .check, let unit = lesson.unit, let about = lesson.about, !about.hasPrefix(unit + ".") { return "From another unit" }
        return "Question \(lesson.at + 1) of \(lesson.kind == .step ? 6 : lesson.count ?? 0)"
    }
    private var name: String { lesson.kind == .check ? "Unit check" : lesson.kind == .review ? learn.index.path(lesson.path)?.title ?? lesson.title : lesson.title }

    var body: some View {
        let answered = lesson.stage == .why
        VStack(spacing: 10) {
            GeometryReader { g in
                ScrollView {
                        AtLeast(height: g.size.height) {
                            QuestionStage(question: question, caption: "\(name) · \(caption)", quiz: nil, enabled: !answered,
                                          chosen: lesson.mine?.answer, reveal: answered ? lesson.key : nil, learning: true) { learn.submit($0) }
                                .padding(.bottom, 6)
                        }
                    }
                    .scrollIndicators(.hidden).scrollBounceBehavior(.basedOnSize)
                    .scrollPosition($place)
                    // Room at the sides for the ring around the right answer.
                    .scrollClipDisabled().mask(Rectangle().padding(.horizontal, -12).padding(.bottom, -8))
            }
            if answered { Why(lesson: lesson).transition(reduceMotion ? .opacity : .move(edge: .bottom).combined(with: .opacity)) }
        }
        .padding(.bottom, Theme.xs)
        .task(id: answered) {
            // Once the reason has taken its room, bring the answers back into view.
            guard answered, (try? await Task.sleep(for: .milliseconds(380))) != nil else { return }
            withAnimation(.app(reduceMotion)) { place.scrollTo(edge: .bottom) }
        }
    }
}

/// Gives its view the height it wants, or `height` when that is more.
private struct AtLeast: Layout {
    let height: CGFloat
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        guard let view = subviews.first else { return .zero }
        let width = proposal.width ?? view.sizeThatFits(.unspecified).width
        return CGSize(width: width, height: max(height, view.sizeThatFits(ProposedViewSize(width: width, height: nil)).height))
    }
    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        subviews.first?.place(at: bounds.origin, proposal: ProposedViewSize(bounds.size))
    }
}

/// The reason, once a question is answered.
private struct Why: View {
    @Environment(LearnStore.self) private var learn
    @AccessibilityFocusState private var focused: Bool
    let lesson: Lesson

    var body: some View {
        let right = lesson.right == true, last = lesson.trick == nil && lesson.marks?.count == lesson.count
        VStack(alignment: .leading, spacing: 10) {
            VStack(alignment: .leading, spacing: 4) {
                Label(right ? "That’s right" : "Not quite", systemImage: right ? "checkmark.circle.fill" : "xmark.circle.fill")
                    .font(.system(size: 20, weight: .heavy)).foregroundStyle(right ? Theme.winFill : Theme.lossFill)
                Text(lesson.why ?? "").font(.body).fixedSize(horizontal: false, vertical: true)
            }
            .accessibilityElement(children: .combine).accessibilityFocused($focused)
            if let sources = lesson.sources, !sources.isEmpty {
                VStack(alignment: .leading, spacing: 0) {
                    ForEach(sources, id: \.self) { source in
                        Link(destination: source.url) {
                            Label(source.name, systemImage: "link").font(.footnote.weight(.medium)).lineLimit(1).underline()
                                .frame(maxWidth: .infinity, minHeight: 30, alignment: .leading).contentShape(.rect)
                        }
                        .accessibilityLabel("Source: \(source.name)")
                    }
                }
                .foregroundStyle(Color(hex: "#5c5966"))
            }
            Button(last ? "See how you did" : "Continue") { FX.play(.tap); learn.next() }.buttonStyle(ChunkyStyle())
        }
        .padding(16).arenaCard(26)
        .task { try? await Task.sleep(for: .milliseconds(400)); focused = true }
    }
}

/// The last check of a course: its medal, and what the course came to.
private struct CourseEnd: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let course: Lesson.End.Finished
    let asked: [String]
    let close: () -> Void
    @State private var landed = false
    @State private var lowered = false
    @State private var aside = false
    @State private var width: CGFloat = 400
    @State private var act = BirdAct(mood: "happy", move: nil)

    var body: some View {
        ScrollView {
            VStack(spacing: 7) {
                // The medal hangs from the top of the screen and the bird dances in front of it, then steps aside. The dance ends with
                // an arm held out towards the medal, so everyone sees it. Then it claps.
                ZStack(alignment: .bottom) {
                    MedalView(look: "course-\(course.id)", tone: .clear)
                        .background(alignment: .top) {
                            HStack { cord; Spacer(); cord }.frame(width: Self.medal * 0.41, height: 700).offset(y: -700 + Self.medal * 0.035)
                        }
                        .frame(width: Self.medal, height: Self.medal)
                        .modifier(Swinging(from: -0.45))
                        .offset(y: lowered || reduceMotion ? 0 : -560)
                        .frame(height: Self.stage, alignment: .top)
                    BirdView(look: profile.avatar, act: act, whole: "yes").frame(height: 215)
                        .offset(x: aside ? -min(width / 2 - 42, 195) : 0)
                }
                .frame(height: Self.stage)
                .accessibilityHidden(true)
                Text("Course finished").font(.system(size: 46, weight: .black)).tracking(-1.6).minimumScaleFactor(0.6).lineLimit(1)
                    .scaleEffect(landed || reduceMotion ? 1 : 0.4).accessibilityAddTraits(.isHeader)
                Text(course.title).font(.system(size: 19, weight: .bold)).padding(.top, -8)
                HStack(spacing: 8) {
                    sum(course.checks, "check passed", "checks passed")
                    // Checks can be passed without doing the steps.
                    if course.steps > 0 { sum(course.steps, "step done", "steps done") }
                    if course.learned > 0 { sum(course.learned, "idea learned", "ideas learned") }
                }
            }
            .multilineTextAlignment(.center).padding(.bottom, Theme.m)
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
        .scrollClipDisabled()
        .scrollIndicators(.hidden).scrollBounceBehavior(.basedOnSize)
        .floatingBar {
            VStack(spacing: 10) {
                DareButton(lesson: LessonRef(id: course.id, path: course.id, title: course.title), asked: asked, close: close)
                PrimaryButton(title: "See other subjects") { router.path = []; router.tab = .learn; close() }
            }
            .padding(.bottom, Theme.xs)
        }
        .onHill(birdHeight: Self.stage)
        .overlay { Confetti().ignoresSafeArea() }
        .task {
            guard !reduceMotion else { aside = true; return }
            withAnimation(.easeOut(duration: 0.7)) { lowered = true }
            act = BirdAct(turn: 1, mood: "happy", move: "dance")
            do {
                try await Task.sleep(for: .seconds(0.65))
                FX.play(.medal)
                try await Task.sleep(for: .seconds(1.85))
                withAnimation(.easeInOut(duration: 0.9)) { aside = true }
                try await Task.sleep(for: .seconds(2.6))
                for turn in 2...4 {
                    act = BirdAct(turn: turn, mood: "grin", move: "clap")
                    try await Task.sleep(for: .seconds(3.2))
                }
            } catch {}
        }
        .onAppear {
            withAnimation(reduceMotion ? .easeInOut(duration: 0.2) : .spring(duration: 0.7, bounce: 0.45).delay(0.15)) { landed = true }
        }
    }

    private static let medal: CGFloat = 340, stage: CGFloat = 384
    private var cord: some View { Rectangle().fill(Color(hex: "#8a5a16")).frame(width: 4) }

    private func sum(_ n: Int, _ one: String, _ many: String) -> some View {
        VStack(spacing: 1) {
            Text("\(n)").font(.system(size: 32, weight: .heavy)).tracking(-1)
            Text(n == 1 ? one : many).font(.system(size: 13.5, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.75)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 12).padding(.horizontal, 6).arenaCard(22)
        .accessibilityElement(children: .combine)
    }
}

/// Seven questions from what was just finished, for a friend to answer too.
private struct DareButton: View {
    @Environment(FriendStore.self) private var friends
    @Environment(Router.self) private var router
    let lesson: LessonRef
    let asked: [String]
    let close: () -> Void
    @State private var choosing = false

    var body: some View {
        Button {
            FX.play(.tap)
            if friends.list?.friends.isEmpty == false { choosing = true } else { start(nil) }
        } label: {
            Label("Challenge a friend", systemImage: "paperplane").font(.system(size: 17, weight: .bold))
                .frame(maxWidth: .infinity, minHeight: 54).background(.arena.opacity(0.14), in: .capsule).contentShape(.capsule)
        }
        .buttonStyle(PressScale())
        .sheet(isPresented: $choosing) { ChallengeWhoSheet { start($0?.pid) } }
    }

    private func start(_ pid: String?) {
        close()
        router.show(.learn(lesson, seen: asked, to: pid))
    }
}

/// How it went, the idea to take away, and what comes next.
private struct LessonEnd: View {
    @Environment(LearnStore.self) private var learn
    @Environment(ProfileStore.self) private var profile
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let lesson: Lesson
    let end: Lesson.End
    let play: (LearnLaunch) -> Void
    let close: () -> Void
    @State private var landed = false
    @State private var act = BirdAct(mood: "happy", move: nil)

    private var good: Bool { lesson.kind == .check ? end.passed : Double(end.score) >= Double(end.of) * 0.7 }
    private var headline: String {
        lesson.kind == .check ? (end.passed ? "Passed!" : "Not yet") : end.score == end.of ? "Perfect!" : good ? "Nicely done" : "Good try"
    }
    private var score: String {
        let line = "\(end.score) of \(end.of) right"
        return lesson.kind == .step ? line + " first time" : lesson.kind == .check && !end.passed ? line + ". You need 8 to pass." : line
    }
    private func title(_ id: String) -> String { learn.index.step(id)?.title ?? "" }

    var body: some View {
        ScrollView {
            VStack(spacing: 14) {
                BirdView(look: profile.avatar, act: act, whole: "yes", finale: good).frame(height: 210).zIndex(2).accessibilityHidden(true)
                Text(headline).font(.system(size: 54, weight: .black)).tracking(-1.8).minimumScaleFactor(0.6).lineLimit(1)
                    .scaleEffect(landed || reduceMotion ? 1 : 0.4).accessibilityAddTraits(.isHeader)
                Text(score).font(.system(size: 17, weight: .bold))
                if lesson.kind == .step, let idea = lesson.idea { card("The idea", idea, .system(size: 19, weight: .bold)) }
                if lesson.kind == .step, let tip = lesson.tip { card("Try it today", tip, .system(size: 17, weight: .medium)) }
                if !end.learned.isEmpty {
                    Label(end.learned.count == 1 ? "You’ve learned “\(title(end.learned[0]))”" : "You’ve learned \(end.learned.count) ideas", systemImage: "star.fill").font(.headline)
                }
                if lesson.kind == .step {
                    Text(end.missed.isEmpty ? "You’ll get a question on this again in a week." : "You’ll get a question on this again tomorrow.").font(.subheadline.weight(.medium))
                } else if !end.missed.isEmpty { goOver }
            }
            .multilineTextAlignment(.center).padding(.bottom, Theme.m)
        }
        .scrollIndicators(.hidden).scrollBounceBehavior(.basedOnSize)
        .floatingBar {
            VStack(spacing: 10) {
                if lesson.kind == .check, end.passed, let unit = lesson.unit {
                    DareButton(lesson: LessonRef(id: unit, path: lesson.path, title: lesson.title), asked: end.asked ?? [], close: close)
                }
                next
            }
            .padding(.bottom, Theme.xs)
        }
        .onHill(birdHeight: 210, place: .summit)
        .overlay { if lesson.kind == .check && end.passed { Confetti().ignoresSafeArea() } }
        .onAppear {
            act = good ? BirdAct(turn: 1, mood: "happy", move: "dance") : BirdAct(turn: 1, mood: "wry", move: "clap")
            withAnimation(reduceMotion ? .easeInOut(duration: 0.2) : .spring(duration: 0.7, bounce: 0.45).delay(0.15)) { landed = true }
        }
    }

    private func card(_ title: String, _ text: String, _ font: Font) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title).font(.footnote.weight(.bold)).foregroundStyle(Color(hex: "#5c5966"))
            Text(text).font(font).tracking(-0.3).fixedSize(horizontal: false, vertical: true)
        }
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .leading).padding(18).arenaCard(26)
    }

    /// The steps behind what was missed, one press away.
    private var goOver: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(lesson.kind == .check ? "Worth going over" : "Back again tomorrow").font(.footnote.weight(.bold)).foregroundStyle(Color(hex: "#5c5966")).padding(.top, 14).padding(.bottom, 2)
            ForEach(end.missed, id: \.self) { id in
                Button { FX.play(.lesson); play(.step(id)) } label: {
                    HStack { Text(title(id)).font(.system(size: 17, weight: .bold)); Spacer(); Image(systemName: "chevron.right").font(.subheadline.weight(.bold)).opacity(0.5).accessibilityHidden(true) }
                        .frame(minHeight: 48).contentShape(.rect)
                }
                .buttonStyle(PressScale(depth: 0.98))
            }
        }
        .multilineTextAlignment(.leading).padding(.horizontal, 18).padding(.bottom, 6).arenaCard(26)
    }

    @ViewBuilder private var next: some View {
        if lesson.kind == .review, end.left > 0 { button("Review \(end.left) more", .reviews) }
        else if let onward = end.onward {
            Button { FX.play(.lesson); play(onward.next == "check" ? .check(onward.unit) : .step(onward.next)) } label: {
                VStack(spacing: 1) {
                    Text("Next unit")
                    Text(onward.title).font(.footnote.weight(.semibold)).opacity(0.75)
                }
                .lineLimit(1).minimumScaleFactor(0.7).padding(.horizontal, 12)
            }
            .buttonStyle(GlowButtonStyle())
        }
        else if let id = end.next, id != "check" { button("Next: \(title(id))", .step(id)) }
        else if end.next != nil, let unit = lesson.unit { button(lesson.kind == .check ? "Try the check again" : "Take the unit check", .check(unit)) }
        else { PrimaryButton(title: "Done") { close() } }
    }
    private func button(_ title: String, _ launch: LearnLaunch) -> some View {
        Button { FX.play(.lesson); play(launch) } label: { Text(title).lineLimit(1).minimumScaleFactor(0.7).padding(.horizontal, 12) }.buttonStyle(GlowButtonStyle())
    }
}
#endif
