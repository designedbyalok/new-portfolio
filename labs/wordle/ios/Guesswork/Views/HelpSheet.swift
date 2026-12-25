import SwiftUI

/// A row of small tiles with a status each, for examples. Read out as the word.
struct TileRow: View {
    let word: String
    /// One per letter; nil is a plain, unrevealed tile.
    let statuses: [TileStatus?]
    var size: CGFloat = 34
    /// Set to have the tiles start plain and flip to their colours once this is true.
    /// Left nil, the row is simply shown finished.
    var revealed: Bool?
    /// Wait before the first flip, and between one tile and the next.
    var lead: Duration = .zero
    var stagger: Duration = .zero
    var label: String?

    var body: some View {
        HStack(spacing: max(3, size * 0.12)) {
            ForEach(Array(word.enumerated()), id: \.offset) { index, letter in
                let status = index < statuses.count ? statuses[index] : nil
                if let revealed {
                    FlipTile(letter: String(letter), status: status, size: size, revealed: revealed, delay: lead + stagger * index)
                } else {
                    MiniTile(letter: String(letter), status: status, size: size)
                }
            }
        }
        .accessibilityElement()
        .accessibilityLabel(label ?? word)
    }
}

/// A small tile that turns over to show its colour, like a guess being marked.
struct FlipTile: View {
    let letter: String
    let status: TileStatus?
    var size: CGFloat = 34
    let revealed: Bool
    var delay: Duration = .zero

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var shown = false
    @State private var angle = 0.0
    @State private var pop: CGFloat = 1

    var body: some View {
        MiniTile(letter: letter, status: shown ? status : nil, size: size)
            .rotation3DEffect(.degrees(angle), axis: (x: 1, y: 0, z: 0))
            .scaleEffect(pop)
            .task(id: revealed) {
                guard revealed, status != nil else {
                    shown = false
                    return
                }
                // Reduce Motion: the finished tile, with no turn.
                guard !reduceMotion else {
                    shown = true
                    return
                }
                try? await Task.sleep(for: delay)
                guard !Task.isCancelled else { return }
                // A block does not turn over: it takes its colour and bounces, as when Hunch lands on it.
                guard !Theme.isPlay else {
                    shown = true
                    pop = 0.8
                    withAnimation(.spring(response: 0.3, dampingFraction: 0.45)) { pop = 1 }
                    return
                }
                withAnimation(.easeIn(duration: 0.23)) { angle = 90 }
                try? await Task.sleep(for: .milliseconds(230))
                shown = true
                withAnimation(.easeOut(duration: 0.23)) { angle = 0 }
            }
    }
}

/// How to play: the web game's rules, with real tiles as the examples.
struct HelpSheet: View {
    @Environment(Profile.self) private var profile
    @State private var flipped = false
    private var dismiss = SheetCloser()

    private static let about = URL(string: "https://designedbyalok.com/ideas/guesswork")!

    init() {}

    var body: some View {
        Group {
            if Theme.isPlay { card } else { sheet }
        }
        .onAppear {
            profile.seenHelp = true
            flipped = true
        }
    }

    /// Playground: the rules on a bottom card, which supplies the lilac ground and the close button.
    private var card: some View {
        GameSheetScaffold {
            VStack(alignment: .leading, spacing: Theme.l) { rules }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 6)
        } bar: {
            Button("Got it") { dismiss() }
                .buttonStyle(.primaryLarge)
        }
    }

    private var sheet: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Theme.l) { rules }
            .padding(.horizontal, Theme.l)
            .padding(.top, Theme.xl)
            .padding(.bottom, Theme.m)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .safeAreaInset(edge: .bottom) {
            Button("Got it") { dismiss() }
                .buttonStyle(.primaryLarge)
                .padding(.horizontal, Theme.l)
                .padding(.vertical, Theme.s)
                .background(.bar)
        }
        .brandBackground()
        .presentationDetents([.large])
        .presentationDragIndicator(.visible)
    }

    @ViewBuilder private var rules: some View {
        VStack(alignment: .leading, spacing: Theme.s) {
            Text("How to play")
                .font(Theme.title)
                .foregroundStyle(Theme.fg)
                .accessibilityAddTraits(.isHeader)
            Text("Guess the word. There's no limit on tries.")
                .font(Theme.text(18, relativeTo: .title3))
                .foregroundStyle(Theme.fg)
        }

        VStack(alignment: .leading, spacing: Theme.s) {
            bullet("Each guess must be a real word of the right length. Five letters to start; you can pick four to eight.")
            bullet("The colour of the tiles changes to show how close your guess was.")
            bullet("Take as many guesses as you need. A round only ends when the word is solved or someone gives up.")
        }

        section("Examples") {
            example("WEARY", at: 0, .correct, order: 0, "**W** is in the word and in the right spot.",
                    spoken: "Weary. W is in the word and in the right spot.")
            example("PILLS", at: 1, .present, order: 1, "**I** is in the word but in the wrong spot.",
                    spoken: "Pills. I is in the word but in the wrong spot.")
            example("VAGUE", at: 3, .absent, order: 2, "**U** is not in the word in any spot.",
                    spoken: "Vague. U is not in the word in any spot.")
        }

        section("The ladder", symbol: "stairs") {
            TileRow(word: "45678", statuses: [.correct, .correct, .present, nil, nil], size: 30,
                    label: "Four, five, six, seven, then eight letters")
            note("Solve a word and the next one is a letter longer, from four letters up to eight. Turn **Ladder up** off to stay on one length.")
        }

        section("Hints", symbol: "lightbulb") {
            note("**Where to start?** Every round opens with a free clue, like Nature or Food.")
            if Theme.isPlay {
                note("**Stuck?** Tap the light bulb: the first letter, a description, then one more letter. Or give up to see the word.")
            } else {
                note("**Stuck?** Turn over the hint cards above the board: the first letter, a description, then one more letter. Or give up to see the word.")
            }
            note("Hints are free, they don't use a turn, and everyone in the room sees them.")
        }

        if Theme.isPlay {
            section("Hunch", symbol: "face.smiling") {
                note("**Hunch knows the word.** He hops along each guess to show its colours, and on your own he turns from blue to red as you get closer.")
                note("Every finished round earns XP. Levels bring him new hats: tap the star to choose one.")
            }
        }

        section("The Thread", symbol: "point.topleft.down.to.point.bottomright.curvepath") {
            note("Five words, four letters to eight, that share a hidden theme. Solve them, then name the theme for 2 extra points.")
            note("**Every day** there's a new Daily Thread: five words that share a hidden theme. It changes at midnight.")
            note("Finish one each day and your streak grows. You'll find it on the Stats tab.")
        }

        section("Playing together", symbol: "person.2") {
            note("**Playing together?** Everyone shares one board and takes a turn each. Each row shows who played it.")
            note("Open a room and send the link or the code, pass one phone around, or get matched with someone at random. A room holds up to 8 players.")
            note("**On the clock.** Online, each turn is timed: 60 seconds at four letters, up to 2 minutes at eight. Run out and the turn moves on. Anyone can pause the game.")
        }

        section("The Insider", symbol: "eye") {
            note("For three or more players. One of you secretly knows the word and quietly steers the room away from it. You get eight guesses, then everyone votes on who it was.")
        }

        section("Hard mode", symbol: "flame") {
            TileRow(word: "CRANE", statuses: [nil, .correct, .present, nil, nil], size: 30,
                    label: "Crane. R is in the right spot, A is in the wrong spot.")
            note("Revealed letters must be reused. Here every later guess needs **R** second and an **A** somewhere.")
        }

        Link(destination: Self.about) {
            HStack(spacing: Theme.m) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("About Guesswork")
                        .font(Theme.bodyStrong)
                        .foregroundStyle(Theme.fg)
                    Text("Why it exists and what's built in")
                        .font(Theme.caption)
                        .foregroundStyle(Theme.secondary)
                }
                Spacer()
                Image(systemName: "arrow.up.right")
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundStyle(Theme.tertiary)
            }
            .padding(Theme.m)
            .surfaceCard(radius: Theme.radiusSmall)
        }

        if Theme.isPlay {
            // The key recordings' licence asks for the credit where they are heard.
            Link(destination: KeyClicks.creditLink) {
                Text(KeyClicks.credit)
                    .font(Theme.caption)
                    .foregroundStyle(Theme.secondary)
                    .underline()
                    .multilineTextAlignment(.leading)
                    .frame(maxWidth: .infinity, minHeight: Theme.tap, alignment: .leading)
                    .contentShape(Rectangle())
            }
        }
    }

    // MARK: Pieces

    private func section(_ title: String, symbol: String? = nil, @ViewBuilder content: () -> some View) -> some View {
        VStack(alignment: .leading, spacing: Theme.s + Theme.xs) {
            HStack(spacing: 6) {
                if let symbol {
                    Image(systemName: symbol)
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(Theme.secondary)
                        .accessibilityHidden(true)
                }
                Text(title).eyebrow()
            }
            .accessibilityAddTraits(.isHeader)
            content()
        }
    }

    private func note(_ text: LocalizedStringKey) -> some View {
        Text(text)
            .font(Theme.body)
            .foregroundStyle(Theme.fg)
            .fixedSize(horizontal: false, vertical: true)
    }

    private func bullet(_ text: LocalizedStringKey) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: Theme.s) {
            Circle()
                .fill(Theme.tertiary)
                .frame(width: 5, height: 5)
                .alignmentGuide(.firstTextBaseline) { $0[.bottom] + 4 }
                .accessibilityHidden(true)
            note(text)
        }
    }

    /// A word with one tile marked, and what that mark means.
    private func example(_ word: String, at index: Int, _ status: TileStatus, order: Int, _ caption: LocalizedStringKey,
                         spoken: String) -> some View {
        var statuses = [TileStatus?](repeating: nil, count: word.count)
        statuses[index] = status
        return VStack(alignment: .leading, spacing: 6) {
            // The marked tiles turn over one after another each time the sheet opens.
            TileRow(word: word, statuses: statuses, revealed: flipped, lead: .milliseconds(350 + 260 * order))
            note(caption)
        }
        .accessibilityElement()
        .accessibilityLabel(spoken)
    }
}

#Preview("How to play") {
    Color.clear.brandBackground().playCard(isPresented: .constant(true), sheet: .help) {
        HelpSheet().environment(Profile.shared)
    }
    .environment(HunchBrain())
}
