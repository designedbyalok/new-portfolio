import SwiftUI

/// How one answer looks at a moment in the round.
enum AnswerState: Equatable {
    case idle, chosen, correct, wrong, dimmed
}

/// Four full-width answers stacked in thumb reach. Each row is at least 56 points tall
/// and grows with Dynamic Type; long answers wrap instead of truncating.
struct AnswerList: View {
    let options: [String]
    let state: (Int) -> AnswerState
    let enabled: Bool
    let pick: (Int) -> Void

    var body: some View {
        VStack(spacing: 10) {
            ForEach(Array(options.enumerated()), id: \.offset) { i, option in
                AnswerRow(index: i, text: option, state: state(i)) { pick(i) }
                    .disabled(!enabled)
            }
        }
    }
}

/// Four playful colors for the answer badges, so answers are easy to tell apart at a glance.
let answerColors: [Color] = [.purple, .orange, .teal, .pink]

private struct Bounce {
    var scale = 1.0
    var x = 0.0
}

private struct AnswerRow: View {
    let index: Int
    let text: String
    let state: AnswerState
    let action: () -> Void
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        Button(action: action) {
            HStack(spacing: 12) {
                Text(["A", "B", "C", "D"][index % 4])
                    .font(.subheadline.weight(.heavy))
                    .fontDesign(.rounded)
                    .foregroundStyle(.primary)
                    .frame(width: 32, height: 32)
                    .background(answerColors[index % 4].opacity(0.18).gradient, in: .card(10))
                    .overlay(RoundedRectangle.card(10).strokeBorder(answerColors[index % 4].opacity(0.55)))
                    .opacity(state == .dimmed ? 0.4 : 1)
                    .accessibilityHidden(true)
                Text(text)
                    .font(.body.weight(.medium))
                    .multilineTextAlignment(.leading)
                    .frame(maxWidth: .infinity, alignment: .leading)
                if let icon {
                    Image(systemName: icon)
                        .font(.body.weight(.semibold))
                        .foregroundStyle(tint)
                        .transition(.scale.combined(with: .opacity))
                }
            }
            .foregroundStyle(state == .dimmed ? .secondary : .primary)
            .padding(.horizontal, Theme.m)
            .padding(.vertical, 14)
            .frame(minHeight: 56)
            .glassCard(radius: 18, tint: state == .idle || state == .dimmed ? nil : tint)
            .overlay(RoundedRectangle(cornerRadius: 18, style: .continuous).strokeBorder(stroke, lineWidth: state == .idle || state == .dimmed ? 0 : 2))
            .shadow(color: state == .idle || state == .dimmed ? .clear : tint.opacity(0.45), radius: 12)
            .contentShape(.card(16))
        }
        .buttonStyle(PressScale())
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
    private var tint: Color {
        switch state {
        case .correct: Theme.win
        case .wrong: Theme.loss
        default: Theme.accent
        }
    }
    private var fill: Color {
        switch state {
        case .correct: Theme.win.opacity(0.14)
        case .wrong: Theme.loss.opacity(0.14)
        case .chosen: Theme.accent.opacity(0.14)
        default: Theme.fill
        }
    }
    private var stroke: Color { tint }
    private var accessibilityValue: String {
        switch state {
        case .chosen: "Your answer"
        case .correct: "Correct answer"
        case .wrong: "Your answer, wrong"
        default: ""
        }
    }
}

/// Gentle press feedback for custom buttons.
struct PressScale: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .animation(.snappy(duration: 0.2), value: configuration.isPressed)
    }
}

/// One thin segment per question.
struct ProgressSegments: View {
    let count: Int
    let color: (Int) -> Color

    var body: some View {
        HStack(spacing: Theme.xs) {
            ForEach(0..<count, id: \.self) { i in
                Capsule().fill(color(i)).frame(height: 4)
            }
        }
        .animation(.smooth, value: (0..<count).map { color($0).description })
        .accessibilityHidden(true)
    }
}

/// Ten-second clock: a ring that empties, with the seconds left in tabular figures.
struct TimerRing: View {
    let deadline: Date
    let active: Bool
    var total: Double = 10
    var size: CGFloat = 44

    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 30, paused: !active)) { context in
            let left = active ? max(0, deadline.timeIntervalSince(context.date)) : 0
            ZStack {
                Circle().stroke(Color.secondary.opacity(0.2), lineWidth: 3.5)
                Circle()
                    .trim(from: 0, to: left / total)
                    .stroke(left < 3 ? Theme.loss : Theme.accent, style: StrokeStyle(lineWidth: 3.5, lineCap: .round))
                    .rotationEffect(.degrees(-90))
                Text("\(Int(left.rounded(.up)))")
                    .font(.subheadline.weight(.semibold).monospacedDigit())
            }
            .frame(width: size, height: size)
            .accessibilityElement()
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
                .font(.system(.largeTitle, design: .rounded, weight: .bold).monospacedDigit())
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
                .fontDesign(.rounded)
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
            AvatarView(index: avatar, size: 88)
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
            Text(name).font(.headline).fontDesign(.rounded).lineLimit(1).minimumScaleFactor(0.8)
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

/// A small statistic: a value over a label.
struct StatTile: View {
    let value: String
    let label: String
    var tint = Theme.accent

    var body: some View {
        VStack(spacing: 2) {
            Text(value).font(.title3.weight(.bold).monospacedDigit())
            Text(label).font(.caption).foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 14)
        .glassCard(radius: 18, tint: tint)
        .accessibilityElement(children: .combine)
    }
}

/// Background for full-screen game views: the moving gradient, led by the topic's color.
struct GameBackground: View {
    var tint: Color = Theme.accent

    var body: some View {
        let palette = AccentTheme.current.palette
        MeshBackground(colors: [tint, palette[0], palette[2], tint, palette[1]], strength: 1.1)
            .animation(.smooth(duration: 0.8), value: tint)
    }
}

/// For questions without a picture: the topic's artwork, tilted a little, so the space
/// above the answers carries the topic's character instead of sitting empty.
struct TopicBadge: View {
    let quiz: Quiz?
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var shown = false

    var body: some View {
        if let quiz {
            CoverImage(path: quiz.cover, color: quiz.color, ratio: 1, radius: 28)
                .frame(width: 132)
                .shadow(color: Color(hex: quiz.color).opacity(0.4), radius: 18, y: 10)
                .rotationEffect(.degrees(shown || reduceMotion ? -4 : -14))
                .scaleEffect(shown || reduceMotion ? 1 : 0.7)
                .opacity(shown ? 1 : 0)
                .frame(maxWidth: .infinity)
                .onAppear { withAnimation(.spring(duration: 0.5, bounce: 0.5).delay(0.1)) { shown = true } }
        }
    }
}
