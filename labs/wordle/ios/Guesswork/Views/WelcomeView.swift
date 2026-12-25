import SwiftUI

/// The first-run sheet: what Guesswork is, a name, and a way in.
/// Closing it any way counts as seen (RootView sets the flag on dismiss).
struct WelcomeView: View {
    @Environment(AccountStore.self) private var account
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var flipped = false
    @State private var wave = HunchCue()

    var body: some View {
        Group {
            if Theme.isPlay { meadow } else { page }
        }
        .scrollDismissesKeyboard(.interactively)
        .brandBackground()
        // Playground: Hunch and the name have the sky to themselves, and the hills crest behind them.
        .worldQuiet(true)
        .worldGround(Theme.isPlay ? 0.34 : nil)
        .presentationDetents([.large])
        .presentationDragIndicator(.visible)
        .interactiveDismissDisabled(false)
        .onAppear { flipped = true }
        // Signing in from here is as good as tapping Start.
        .onChange(of: account.isSignedIn) { _, signedIn in
            if signedIn { dismiss() }
        }
    }

    private var page: some View {
        ScrollView {
            VStack(spacing: Theme.l) {
                VStack(spacing: Theme.m) {
                    Text("A word game, turn by turn").eyebrow()
                    wordmark
                    tagline
                }
                reasons
                name
                start
            }
            .padding(.horizontal, Theme.l)
            .padding(.top, Theme.xl + Theme.s)
            .padding(.bottom, Theme.l)
        }
    }

    /// Playground: the name in blocks with Hunch waving from the top of it,
    /// out in the sky, and everything to read on a lilac card below.
    private var meadow: some View {
        let top = UnevenRoundedRectangle(topLeadingRadius: Theme.Play.sheetRadius, topTrailingRadius: Theme.Play.sheetRadius, style: .continuous)
        return ScrollView {
            VStack(spacing: 0) {
                VStack(spacing: 0) {
                    HunchView(mood: .joy, tint: Theme.Play.purple, hat: HunchStore.shared.hat, size: 52, action: wave)
                    blocks
                    Text("A word game, turn by turn")
                        .eyebrow()
                        .skyLabel()
                        .padding(.top, Theme.m)
                }
                // Clear of the sheet's grabber, with room for a raised arm.
                .padding(.top, 52)
                .padding(.bottom, Theme.l)
                VStack(spacing: Theme.l) {
                    tagline
                    reasons
                    name
                    start
                }
                .padding(Theme.l)
                .frame(maxWidth: .infinity)
                .background {
                    ZStack {
                        top.fill(Theme.Play.sheetLip).offset(y: -6)
                        top.fill(Theme.Play.lilac)
                    }
                    // On down past the end, for the bounce at the bottom of the scroll.
                    .padding(.bottom, -900)
                }
            }
        }
        .onAppear {
            if !reduceMotion { wave.send(.wave(2.4)) }
        }
    }

    /// GUESS over WORK as blocks in the cover's colours, dropping in once.
    private var blocks: some View {
        let side: CGFloat = 44
        return VStack(spacing: 4) {
            ForEach(Array(HunchStage.logo.enumerated()), id: \.offset) { line, row in
                HStack(spacing: 4) {
                    ForEach(Array(row.enumerated()), id: \.offset) { index, block in
                        BlockFace(letter: block.letter, kind: block.kind, side: side)
                            .offset(y: flipped || reduceMotion ? 0 : -side * 4)
                            .opacity(flipped ? 1 : 0)
                            .animation(reduceMotion ? .easeOut(duration: 0.2)
                                                    : .spring(response: 0.42, dampingFraction: 0.6).delay(0.3 + Double(index) * 0.05 + Double(1 - line) * 0.12),
                                       value: flipped)
                    }
                }
            }
        }
        .accessibilityElement()
        .accessibilityLabel("Guesswork")
        .accessibilityAddTraits(.isHeader)
    }

    private var tagline: some View {
        Text("One shared board, one turn each.\nNo guess limit.")
            .font(Theme.display(20, relativeTo: .title3))
            .foregroundStyle(Theme.fg)
            .multilineTextAlignment(.center)
    }

    private var reasons: some View {
        VStack(alignment: .leading, spacing: Theme.m) {
            value("calendar", .correct, "A new Daily Thread every day", "Five words, one hidden theme")
            value("person.2.fill", .present, "Play with friends", "Share a link, pass the phone or get matched")
            value("hand.thumbsup.fill", .absent, "No ads, no account needed", "Open it and play")
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private var name: some View {
        VStack(alignment: .leading, spacing: Theme.s) {
            Text("What should we call you?")
                .font(Theme.bodyStrong)
                .foregroundStyle(Theme.fg)
            ProfileNameEntry(prompt: "Your name")
                .font(Theme.body)
                .padding(.horizontal, Theme.m)
                .frame(minHeight: 50)
                .surfaceCard(radius: Theme.radiusSmall)
                .onSubmit { dismiss() }
        }
    }

    private var start: some View {
        VStack(spacing: Theme.m) {
            Button("Start playing") { dismiss() }
                .buttonStyle(.primaryLarge)
            if !account.isSignedIn {
                Text("or sign in to keep your streak everywhere")
                    .font(Theme.caption)
                    .foregroundStyle(Theme.secondary)
                SignInButtons()
            }
        }
    }

    /// GUESS over WORK in tiles, coloured as on the web cover, flipping in once.
    private var wordmark: some View {
        VStack(spacing: 5) {
            TileRow(word: "GUESS", statuses: [.correct, .absent, .present, .correct, .correct], size: 48,
                    revealed: flipped, lead: .milliseconds(300), stagger: .milliseconds(110))
            TileRow(word: "WORK", statuses: [.absent, .correct, .present, .correct], size: 48,
                    revealed: flipped, lead: .milliseconds(850), stagger: .milliseconds(110))
        }
        .accessibilityElement()
        .accessibilityLabel("Guesswork")
        .accessibilityAddTraits(.isHeader)
    }

    /// One reason to play: a glyph on a tile, a title and a line.
    private func value(_ symbol: String, _ status: TileStatus, _ title: String, _ detail: String) -> some View {
        HStack(spacing: Theme.m) {
            if Theme.isPlay {
                BlockFace(letter: "", status: status, side: 42)
                    .overlay(alignment: .top) {
                        Image(systemName: symbol)
                            .font(.system(size: 17, weight: .semibold))
                            .foregroundStyle(Theme.tileInk(status))
                            .frame(width: 42, height: 42 - BlockFace.depth(for: 42))
                    }
                    .accessibilityHidden(true)
            } else {
                Image(systemName: symbol)
                    .font(.system(size: 17, weight: .semibold))
                    .foregroundStyle(.white)
                    .frame(width: 40, height: 40)
                    .background(RoundedRectangle(cornerRadius: 10, style: .continuous).fill(Theme.tile(status)))
                    .accessibilityHidden(true)
            }
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(Theme.bodyStrong)
                    .foregroundStyle(Theme.fg)
                Text(detail)
                    .font(Theme.caption)
                    .foregroundStyle(Theme.secondary)
            }
        }
        .accessibilityElement(children: .combine)
    }
}

#Preview("Welcome") {
    Color.clear.sheet(isPresented: .constant(true)) {
        WelcomeView()
            .environment(Profile.shared)
            .environment(AccountStore.shared)
    }
}
