import SwiftUI

/// How one answer looks at a moment in the round.
enum AnswerState: Equatable {
    case idle, chosen, correct, wrong, dimmed
}

/// Four full-width answers stacked in thumb reach. Each row is at least 56 points tall
/// and grows with Dynamic Type; long answers wrap instead of truncating.
/// The other name of each option, when every option is a yoga pose: Sanskrit under English, English under Sanskrit.
/// Where the question is about the names, the other name would give the answer away, so it waits until it is answered.
/// Keep in step with web/pose-names.js.
enum PoseNames {
    private static let pairs: [[String]] = Bundle.main.url(forResource: "pose-names", withExtension: "json")
        .flatMap { try? Data(contentsOf: $0) }.flatMap { try? JSONDecoder().decode([[String]].self, from: $0) } ?? []
    private static let sanskrit = Dictionary(pairs.map { ($0[0], $0[1]) }, uniquingKeysWith: { a, _ in a })
    private static let english = Dictionary(pairs.map { ($0[1], $0[0]) }, uniquingKeysWith: { a, _ in a })

    static func others(prompt: String, options: [String], answered: Bool) -> [String] {
        guard !options.isEmpty else { return [] }
        let isEnglish = options.allSatisfy { sanskrit[$0] != nil }
        guard isEnglish || options.allSatisfy({ english[$0] != nil }) else { return [] }
        let asksName = prompt.range(of: #"sanskrit|asana|\bmeans?\b|\bnamed?\b|\bcalled?\b|\bknown\b|\bword\b"#, options: [.regularExpression, .caseInsensitive]) != nil
        guard answered || (isEnglish && !asksName) else { return [] }
        return options.compactMap { isEnglish ? sanskrit[$0] : english[$0] }
    }
}

/// An option, with a pose's second name under it.
struct OptionText: View {
    let text: String
    let other: String?
    let weight: Font.Weight

    var body: some View {
        VStack(alignment: .leading, spacing: 1) {
            Text(text).font(.body.weight(weight))
            if let other { Text(other).font(.footnote.weight(.medium)).opacity(0.72) }
        }
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

struct AnswerList: View {
    let options: [String]
    var others: [String] = []
    let state: (Int) -> AnswerState
    let enabled: Bool
    /// Leaves out the ones that are neither right nor picked.
    var brief = false
    /// Mascots of whoever chose an answer, shown on it after the reveal.
    var faces: (Int) -> [Int] = { _ in [] }
    let pick: (Int) -> Void

    var body: some View {
        VStack(spacing: 10) {
            ForEach(Array(options.enumerated()), id: \.offset) { i, option in
                if !brief || state(i) != .dimmed {
                    AnswerRow(index: i, text: option, other: others.indices.contains(i) ? others[i] : nil, state: state(i), faces: faces(i)) { pick(i) }
                        .disabled(!enabled)
                        .modifier(Cascade(index: i))
                }
            }
        }
    }
}

/// Four playful colors for the answer badges, so answers are easy to tell apart at a glance.
let answerColors: [Color] = [.purple, .orange, .teal, .pink]

/// Answers pop in one after another, fast enough not to cost thinking time.
struct Cascade: ViewModifier {
    let index: Int
    @State private var shown = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func body(content: Content) -> some View {
        content
            .opacity(shown || reduceMotion ? 1 : 0)
            .offset(y: shown || reduceMotion ? 0 : 26)
            .onAppear { withAnimation(.spring(duration: 0.34, bounce: 0.3).delay(0.04 * Double(index))) { shown = true } }
    }
}

private struct Bounce {
    var scale = 1.0
    var x = 0.0
}

private struct AnswerRow: View {
    let index: Int
    let text: String
    let other: String?
    let state: AnswerState
    let faces: [Int]
    let action: () -> Void
    @Environment(\.arena) private var arena
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        Button(action: action) {
            HStack(spacing: 12) {
                Text(["A", "B", "C", "D"][index % 4])
                    .font(.subheadline.weight(.heavy))

                    .frame(width: 34, height: 34)
                    .background(foreground.opacity(state == .idle || state == .dimmed ? 0.07 : 0.2), in: .card(11))
                    .accessibilityHidden(true)
                OptionText(text: text, other: other, weight: .semibold)
                HStack(spacing: faces.count > 2 ? -14 : 4) {
                    ForEach(faces, id: \.self) { face in
                        AvatarView(index: face, size: 30)
                            .overlay(Circle().strokeBorder(.white, lineWidth: 2))
                            .transition(.scale.combined(with: .opacity))
                    }
                }
                if let icon {
                    Image(systemName: icon)
                        .font(.title3.weight(.bold))
                        .transition(.scale.combined(with: .opacity))
                }
            }
            .foregroundStyle(foreground)
            .padding(.leading, 11).padding(.trailing, 16)
            .padding(.vertical, 10)
            .frame(minHeight: 58)
            .contentShape(.card(20))
        }
        .buttonStyle(AnswerPress(fill: solid, edge: arena?.edge ?? .black.opacity(0.25), down: state != .idle, ring: state == .correct || state == .wrong))
        .opacity(state == .dimmed ? 0.55 : 1)
        .animation(.snappy(duration: 0.25), value: state)
        // The right answer pops; a wrong pick shakes. Still with Reduce Motion.
        .keyframeAnimator(initialValue: Bounce(), trigger: reduceMotion ? .idle : state) { row, value in
            row.scaleEffect(value.scale).offset(x: value.x)
        } keyframes: { _ in
            KeyframeTrack(\.scale) {
                SpringKeyframe(state == .correct && !reduceMotion ? 1.05 : 1, duration: 0.16)
                SpringKeyframe(1, duration: 0.3, spring: .bouncy)
            }
            KeyframeTrack(\.x) {
                let d = state == .wrong && !reduceMotion ? 9.0 : 0
                LinearKeyframe(-d, duration: 0.06)
                LinearKeyframe(d, duration: 0.08)
                LinearKeyframe(-d * 0.6, duration: 0.08)
                LinearKeyframe(d * 0.3, duration: 0.07)
                SpringKeyframe(0, duration: 0.15)
            }
        }
        .accessibilityValue(accessibilityValue)
    }

    private var icon: String? {
        switch state {
        case .chosen: "lock.fill"
        case .correct: "checkmark.circle.fill"
        case .wrong: "xmark.circle.fill"
        default: nil
        }
    }
    /// White until you pick. Yours turns dark at once; the verdict turns it green or red.
    private var solid: Color {
        switch state {
        case .chosen: Color(hex: "#15141a")
        case .correct: Theme.winFill
        case .wrong: Theme.lossFill
        default: .white
        }
    }
    private var foreground: Color { state == .idle || state == .dimmed ? Color(hex: "#15141a") : .white }
    private var accessibilityValue: String {
        switch state {
        case .chosen: "Your answer"
        case .correct: "Correct answer"
        case .wrong: "Your answer, wrong"
        default: ""
        }
    }
}

/// An answer stands on a thick edge, and stays pressed onto it once the round has moved on.
struct AnswerPress: ButtonStyle {
    let fill: Color
    let edge: Color
    let down: Bool
    var ring = false

    func makeBody(configuration: Configuration) -> some View {
        let sunk = down || configuration.isPressed
        configuration.label
            .background(fill, in: .card(20))
            .overlay { if ring { RoundedRectangle.card(23).inset(by: -3).strokeBorder(.white, lineWidth: 3) } }
            .offset(y: sunk ? 5 : 0)
            .background { RoundedRectangle.card(20).fill(edge).offset(y: 5).opacity(sunk ? 0 : 1) }
            .padding(.bottom, 5)
            .compositingGroup()
            .animation(.snappy(duration: 0.1), value: sunk)
    }
}

/// Gentle press feedback for custom buttons.
struct PressScale: ButtonStyle {
    var depth = 0.96
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? depth : 1)
            .animation(.snappy(duration: 0.2), value: configuration.isPressed)
    }
}

/// One segment per question: solid when you got it, an outline when you didn't.
struct ProgressSegments: View {
    enum Mark { case ahead, on, right, wrong }
    let count: Int
    let mark: (Int) -> Mark

    var body: some View {
        HStack(spacing: 5) {
            ForEach(0..<count, id: \.self) { i in
                Group {
                    switch mark(i) {
                    case .ahead: Capsule().fill(.arena.opacity(0.16))
                    case .on: Capsule().fill(.arena.opacity(0.5))
                    case .right: Capsule().fill(.arena)
                    case .wrong: Capsule().strokeBorder(.arena.opacity(0.55), lineWidth: 2)
                    }
                }
                .frame(height: 10)
            }
        }
        .accessibilityHidden(true)
    }
}

/// The question's clock: a ring that empties over `total` seconds, with the seconds left in tabular figures.
struct TimerRing: View {
    let deadline: Date
    let active: Bool
    var total: Double = 10
    var size: CGFloat = 44

    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 30, paused: !active)) { context in
            let left = active ? max(0, deadline.timeIntervalSince(context.date)) : 0
            ZStack {
                Circle().stroke(.arena.opacity(0.16), lineWidth: 5)
                Circle()
                    .trim(from: 0, to: left / total)
                    .stroke(.arena, style: StrokeStyle(lineWidth: 5, lineCap: .round))
                    .rotationEffect(.degrees(-90))
                Text("\(Int(left.rounded(.up)))")
                    .font(.subheadline.weight(.semibold).monospacedDigit())
                    .opacity(active ? 1 : 0)
            }
            .frame(width: size, height: size)
            .accessibilityElement()
            .accessibilityHidden(!active)
            .accessibilityLabel("\(Int(left.rounded(.up))) seconds left")
        }
    }
}

/// Big countdown numerals before a match. Counts down with a numeric transition.
struct CountdownNumber: View {
    let deadline: Date

    var body: some View {
        TimelineView(.periodic(from: .now, by: 0.25)) { context in
            let left = max(0, deadline.timeIntervalSince(context.date))
            Text(left > 0.4 ? "\(Int(left.rounded(.up)))" : "Go")
                .font(.system(.largeTitle, weight: .bold).monospacedDigit())
                .scaleEffect(1.6)
                .contentTransition(.numericText(countsDown: true))
                .animation(.snappy, value: Int(left.rounded(.up)))
                .frame(height: 80)
        }
    }
}

/// Player on the scoreboard: avatar, name, a status line and the score.
struct PlayerChip: View {
    let avatar: Int
    let name: String
    let detail: String
    let score: Int
    var trailing = false

    var body: some View {
        HStack(spacing: 10) {
            if !trailing { AvatarView(index: avatar, size: 36) }
            VStack(alignment: trailing ? .trailing : .leading, spacing: 1) {
                Text(name).font(.subheadline.weight(.semibold)).lineLimit(1)
                Text(detail).font(.caption).foregroundStyle(.secondary).lineLimit(1)
            }
            if trailing { AvatarView(index: avatar, size: 36) }
        }
        .frame(maxWidth: .infinity, alignment: trailing ? .trailing : .leading)
        .overlay(alignment: trailing ? .leading : .trailing) {
            Text("\(score)")
                .font(.title2.weight(.heavy).monospacedDigit())

                .contentTransition(.numericText(value: Double(score)))
                .animation(.snappy, value: score)
                .keyframeAnimator(initialValue: 1.0, trigger: score) { text, scale in text.scaleEffect(scale) } keyframes: { _ in
                    SpringKeyframe(1.45, duration: 0.15)
                    SpringKeyframe(1, duration: 0.35, spring: .bouncy)
                }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(name), \(score) points, \(detail)")
    }
}

/// Avatar and name for the versus and results screens.
struct Fighter: View {
    let avatar: Int
    let name: String
    /// Slide in from this side on appear: -1 from the leading edge, 1 from the trailing edge, 0 for none.
    var enterFrom: CGFloat = 0
    var crowned = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var shown = false

    var body: some View {
        VStack(spacing: Theme.s) {
            AvatarView(index: avatar, size: 92)
                .overlay(Circle().strokeBorder(crowned ? Color(hex: "#FFC045") : Theme.border, lineWidth: crowned ? 3 : 1))
                .shadow(color: crowned ? Color.orange.opacity(0.38) : Color.black.opacity(0.12), radius: 14, y: 6)
                .overlay(alignment: .top) {
                    if crowned {
                        Image(systemName: "crown.fill")
                            .font(.title2)
                            .foregroundStyle(.yellow.gradient)
                            .shadow(color: .orange.opacity(0.5), radius: 6)
                            .offset(y: -30)
                            .phaseAnimator(reduceMotion ? [0.0] : [0.0, 1.0]) { crown, p in crown.offset(y: -p * 5) }
                                animation: { _ in .easeInOut(duration: 0.8) }
                            .accessibilityLabel("Winner")
                    }
                }
            VStack(spacing: 1) {
                Text(name).font(.headline).lineLimit(1).minimumScaleFactor(0.8)
                TitleText(avatar: avatar).font(.caption.weight(.semibold)).opacity(0.85)
            }
        }
        .frame(maxWidth: .infinity)
        .offset(x: shown || reduceMotion || enterFrom == 0 ? 0 : enterFrom * 160)
        .opacity(shown || enterFrom == 0 ? 1 : 0)
        .onAppear { withAnimation(.spring(duration: 0.55, bounce: 0.4)) { shown = true } }
    }
}

/// A short celebratory burst of confetti. Draws nothing with Reduce Motion.
struct Confetti: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var start = Date()
    private let pieces: [(x: Double, speed: Double, spin: Double, color: Color, size: Double)] = (0..<70).map { _ in
        (Double.random(in: 0...1), Double.random(in: 0.55...1.1), Double.random(in: -6...6),
         [Color.purple, .orange, .yellow, .teal, .pink, .green].randomElement()!, Double.random(in: 6...11))
    }

    var body: some View {
        if !reduceMotion {
            TimelineView(.animation) { context in
                let t = context.date.timeIntervalSince(start)
                Canvas { ctx, size in
                    guard t < 3.2 else { return }
                    for p in pieces {
                        let y = -20 + t * p.speed * size.height * 0.55 + 0.5 * 260 * t * t * 0.3
                        let x = p.x * size.width + sin(t * 3 + p.spin) * 18
                        var piece = ctx
                        piece.opacity = max(0, 1 - max(0, t - 2.2))
                        piece.translateBy(x: x, y: y)
                        piece.rotate(by: .radians(t * p.spin))
                        piece.fill(Path(CGRect(x: -p.size / 2, y: -p.size / 4, width: p.size, height: p.size / 2)), with: .color(p.color))
                    }
                }
            }
            .allowsHitTesting(false)
            .accessibilityHidden(true)
        }
    }
}

/// One result: a value over its label, in its own color.
struct StatTile: View {
    let value: String
    let label: LocalizedStringKey
    let symbol: String
    let tint: Color

    var body: some View {
        VStack(spacing: 4) {
            Image(systemName: symbol).font(.subheadline.weight(.bold)).foregroundStyle(tint)
            Text(value).font(.system(.title, weight: .black).monospacedDigit())
                .contentTransition(.numericText()).lineLimit(1).minimumScaleFactor(0.6)
            Text(label).font(.footnote.weight(.semibold)).foregroundStyle(.arena.opacity(0.85))
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 14)
        .glassCard(radius: 24, tint: tint)
        .accessibilityElement(children: .combine)
    }
}

/// Side by side, or stacked when text is set to the accessibility sizes.
struct AdaptiveStack<Content: View>: View {
    var spacing: CGFloat = 10
    var vertical: VerticalAlignment = .center
    var horizontal: HorizontalAlignment = .center
    @ViewBuilder var content: Content
    @Environment(\.dynamicTypeSize) private var type

    var body: some View {
        let layout = type.isAccessibilitySize ? AnyLayout(VStackLayout(alignment: horizontal, spacing: spacing))
                                              : AnyLayout(HStackLayout(alignment: vertical, spacing: spacing))
        layout { content }
    }
}

/// The topic's art in whatever room is left between the prompt and the answers.
/// It shrinks on small screens and with large text, and leaves when there is no room.
struct TopicBadge: View {
    let quiz: Quiz
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var shown = false

    var body: some View {
        GeometryReader { g in
            let size = min(quiz.hasScene ? 170 : 150, g.size.height - 20)
            if size > 64 {
                Group {
                    if quiz.hasScene {
                        FocalArt(quiz: quiz).frame(width: min(g.size.width, size * 1.7), height: size)
                            .clipShape(.card(26)).overlay(RoundedRectangle.card(26).strokeBorder(.arena.opacity(0.25)))
                            .shadow(color: .black.opacity(0.35), radius: 16, y: 8)
                    } else {
                        FloatingIcon(path: quiz.cover, size: size)
                    }
                }
                .scaleEffect(shown || reduceMotion ? 1 : 0.6)
                .opacity(shown ? 1 : 0)
                .frame(width: g.size.width, height: g.size.height)
            }
        }
        .onAppear { withAnimation(.spring(duration: 0.45, bounce: 0.4)) { shown = true } }
    }
}
