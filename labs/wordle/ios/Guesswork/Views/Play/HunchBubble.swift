import SwiftUI

// Hunch's speech bubble: white by day and by night, with a tail pointing
// down at him (world.css `.say`).

/// Hunch's lines mark their bold words with `<b>`, as the web game does.
enum HunchLine {
    /// The line with its markup taken out, for VoiceOver and for counting letters.
    nonisolated static func plain(_ markup: String) -> String {
        markup.replacingOccurrences(of: "<b>", with: "").replacingOccurrences(of: "</b>", with: "")
    }

    /// A name or message from outside, made safe to put inside a line.
    nonisolated static func safe(_ text: String) -> String { plain(text) }

    /// The line with its bold words in the bubble's purple.
    static func styled(_ markup: String, size: CGFloat = 17) -> AttributedString {
        var out = AttributedString()
        var rest = Substring(markup)
        var bold = false
        while !rest.isEmpty {
            let tag = bold ? "</b>" : "<b>"
            let end = rest.range(of: tag)?.lowerBound ?? rest.endIndex
            var run = AttributedString(String(rest[..<end]))
            run.font = Theme.text(size, bold ? .semibold : .medium)
            run.foregroundColor = bold ? HunchBubble.boldInk : HunchBubble.ink
            out += run
            rest = end == rest.endIndex ? "" : rest[end...].dropFirst(tag.count)
            bold.toggle()
        }
        return out
    }
}

/// The bubble over Hunch's head. Give it `HunchBrain.line`; with nil or an
/// empty line it takes no space. It is as wide as its words, up to 270
/// points (or the width it is offered) and two lines, and the type shrinks
/// before a third line starts. In an overlay add `.fixedSize()` so a narrow
/// host does not squeeze it.
struct HunchBubble: View {
    let text: String?
    /// Where along the bottom edge the tail points, 0 to 1.
    var tail: CGFloat = 0.5

    static let ink = Color(hex: 0x2B1A4D)
    static let boldInk = Color(hex: 0x7A45F0)
    private static let lift = Color(red: 25 / 255, green: 20 / 255, blue: 90 / 255).opacity(0.2)

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var pop: CGFloat = 1

    private var shown: String? {
        guard let text, !text.isEmpty else { return nil }
        return text
    }

    var body: some View {
        ZStack {
            if let shown {
                HugWidth(most: 270) {
                    Text(HunchLine.styled(shown))
                        .multilineTextAlignment(.center)
                        .lineLimit(2)
                        .minimumScaleFactor(0.7)
                        .scaleEffect(pop)
                        .padding(.horizontal, 16)
                        .padding(.vertical, 10)
                        .frame(minWidth: 56)
                        .background {
                            BubbleShape(tail: tail).fill(Self.lift).offset(y: 5)
                            BubbleShape(tail: tail).fill(.white)
                        }
                        // Room for the tail and the hard shadow under it.
                        .padding(.bottom, BubbleShape.drop + 5)
                }
                    .transition(reduceMotion ? .opacity : .scale(scale: 0.7, anchor: UnitPoint(x: tail, y: 1)).combined(with: .opacity))
            }
        }
        .animation(reduceMotion ? .easeInOut(duration: 0.15) : .spring(response: 0.3, dampingFraction: 0.55), value: shown == nil)
        // Hunch himself carries the line as his VoiceOver value.
        .accessibilityHidden(true)
        .onChange(of: shown) { old, new in
            guard let new else { return }
            announce(new)
            // A new line on a bubble that is already up pops its words.
            guard old != nil, !reduceMotion else { return }
            pop = 0.7
            withAnimation(.spring(response: 0.34, dampingFraction: 0.45)) { pop = 1 }
        }
    }

    /// Reads a new line out without cutting off what VoiceOver is saying.
    private func announce(_ line: String) {
        guard UIAccessibility.isVoiceOverRunning else { return }
        var spoken = AttributedString(HunchLine.plain(line))
        spoken.accessibilitySpeechAnnouncementPriority = .low
        AccessibilityNotification.Announcement(spoken).post()
    }
}

/// As wide as its content wants, up to `most` (and up to what it is offered).
private nonisolated struct HugWidth: Layout {
    var most: CGFloat

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        guard let view = subviews.first else { return .zero }
        return view.sizeThatFits(ProposedViewSize(width: min(proposal.width ?? most, most), height: nil))
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        subviews.first?.place(at: bounds.origin, proposal: ProposedViewSize(width: bounds.width, height: bounds.height))
    }
}

/// A rounded box with a small rounded diamond hanging from its bottom edge.
private struct BubbleShape: Shape {
    var tail: CGFloat
    /// How far the tail hangs below the box.
    static let drop: CGFloat = 10

    nonisolated func path(in rect: CGRect) -> Path {
        var path = Path(roundedRect: rect, cornerRadius: min(20, rect.height / 2), style: .continuous)
        let x = min(max(rect.minX + rect.width * tail, rect.minX + 22), rect.maxX - 22)
        let square = CGRect(x: -9, y: -9, width: 18, height: 18)
        let turn = CGAffineTransform(translationX: x, y: rect.maxY - 2.5).rotated(by: .pi / 4)
        path.addPath(Path(roundedRect: square, cornerRadius: 4).applying(turn))
        return path
    }
}

/// Hunch with his bubble floating over his head, both run by a brain. The
/// bubble does not take part in layout: leave about 80 points clear above
/// him, and keep him at least 140 points from either side of the screen.
struct HunchWithBubble: View {
    let brain: HunchBrain
    var size: CGFloat = 70
    /// Leave nil to wear the hat from `HunchStore`.
    var hat: Hat?

    var body: some View {
        HunchView(mood: brain.mood, tint: brain.tint, hat: hat ?? brain.hat, size: size, action: brain.action, line: brain.line) {
            brain.poked()
        }
        .overlay(alignment: .top) {
            HunchBubble(text: brain.line)
                .fixedSize()
                .alignmentGuide(.top) { $0[.bottom] + 2 }
                .allowsHitTesting(false)
        }
    }
}

#Preview("Bubble") {
    VStack(spacing: 24) {
        HunchBubble(text: "Boop!")
        HunchBubble(text: "I know a word. <b>Guess it!</b>")
        HunchBubble(text: "<b>Perfect!</b> How did you do that?", tail: 0.2)
        HunchBubble(text: "Psst. <b>Tap the bulb</b> if you're stuck. Take your time. I'm a block.")
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(Color(hex: 0x4DB5FF))
}

#Preview("Hunch talking") {
    @Previewable @State var brain = HunchBrain()
    VStack(spacing: 30) {
        Spacer()
        HunchWithBubble(brain: brain, size: 96)
        HStack {
            Button("Cover") { brain.onCover() }
            Button("Group") { brain.onSetup(tab: .group) }
            Button("Night") { brain.skyTurned(night: true) }
            Button("Hats") { brain.sheetOpened(.hats) }
            Button("Close") { brain.sheetClosed() }
        }
        .buttonStyle(.outline)
        .padding(.bottom, 40)
    }
    .frame(maxWidth: .infinity)
    .background(Color(hex: 0x4DB5FF))
}
