import SwiftUI

// The Playground bottom card: what a system sheet becomes in that look. A
// lilac card as tall as what it holds (up to about two thirds of the screen),
// with no scrim, so the meadow stays in view above it. A card that names a
// `HunchSheet` also acts out its scene: blocks spell the sheet's word on the
// raised ground and Hunch stands on them.
//
// It is presented as a clear full-screen cover with its own motion, so
// `dismiss`, VoiceOver's modal focus and nested sheets all work as they do
// on a system sheet. In Paper every `playCard` is a plain `.sheet`.

// MARK: API

extension View {
    /// A bottom card in Playground, a system sheet in Paper.
    ///
    /// The content is offered up to 66 % of the screen height and, like a
    /// sheet's, scrolls itself when it can be taller. The card hugs the
    /// content's ideal height when that is less (or the height published
    /// with `playCardFit`). Apply after `brandBackground()` so the scene
    /// behind can be raised for the block word.
    /// - Parameters:
    ///   - sheet: the scene acted out above the card. It also tells Hunch (`sheetOpened` / `sheetClosed`).
    ///   - wordLength: for `.wordLength`, how many blocks to show.
    ///   - dismissible: drag down, tap outside, the close button and VoiceOver's escape all close it.
    func playCard<Item: Identifiable, Content: View>(item: Binding<Item?>, sheet: @escaping (Item) -> HunchSheet,
                                                     wordLength: Int = 5, dismissible: Bool = true,
                                                     @ViewBuilder content: @escaping (Item) -> Content) -> some View {
        modifier(PlayCardPresenter(item: item, paper: true,
                                   scene: { PlayCardScene(sheet: sheet($0), wordLength: wordLength, dismissible: dismissible) },
                                   onHeight: nil, card: content))
    }

    /// The same with one scene for every item, or none: with `sheet` nil the
    /// card shows no block word and leaves Hunch and the scene to the screen.
    func playCard<Item: Identifiable, Content: View>(item: Binding<Item?>, sheet: HunchSheet? = nil,
                                                     wordLength: Int = 5, dismissible: Bool = true,
                                                     @ViewBuilder content: @escaping (Item) -> Content) -> some View {
        modifier(PlayCardPresenter(item: item, paper: true,
                                   scene: { _ in PlayCardScene(sheet: sheet, wordLength: wordLength, dismissible: dismissible) },
                                   onHeight: nil, card: content))
    }

    /// A bottom card in Playground, a system sheet in Paper.
    func playCard<Content: View>(isPresented: Binding<Bool>, sheet: HunchSheet? = nil, wordLength: Int = 5,
                                 dismissible: Bool = true, @ViewBuilder content: @escaping () -> Content) -> some View {
        let item = Binding<PlayCardFlag?>(get: { isPresented.wrappedValue ? PlayCardFlag() : nil },
                                          set: { if $0 == nil { isPresented.wrappedValue = false } })
        return modifier(PlayCardPresenter(item: item, paper: true,
                                          scene: { _ in PlayCardScene(sheet: sheet, wordLength: wordLength, dismissible: dismissible) },
                                          onHeight: nil, card: { _ in content() }))
    }

    /// Playground only (nothing is shown in Paper): for a screen that keeps
    /// its own Paper sheets. `scene` is asked per item; `onHeight` is told how
    /// much of the screen the card covers, from the bottom edge, and 0 when it goes.
    func playCardOnly<Item: Identifiable, Content: View>(item: Binding<Item?>, scene: @escaping (Item) -> PlayCardScene,
                                                         onHeight: ((CGFloat) -> Void)? = nil,
                                                         @ViewBuilder content: @escaping (Item) -> Content) -> some View {
        modifier(PlayCardPresenter(item: item, paper: false, scene: scene, onHeight: onHeight, card: content))
    }

    /// Tells the card this content is on how tall it wants to be, when its
    /// ideal height does not say (a scroll view with a pinned bar, a list).
    func playCardFit(_ height: CGFloat) -> some View {
        preference(key: PlayCardFitKey.self, value: height)
    }
}

/// How one card is staged.
struct PlayCardScene {
    /// The block word and Hunch's mood above the card. Nil shows neither.
    var sheet: HunchSheet?
    var wordLength = 5
    var dismissible = true
    /// The small close button in the card's top right corner.
    var showsClose = true
}

/// The height a card's content asks for. Zero leaves it to the content's ideal height.
struct PlayCardFitKey: PreferenceKey {
    static let defaultValue: CGFloat = 0
    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) { value = max(value, nextValue()) }
}

/// The one item of a card presented with a Bool.
struct PlayCardFlag: Identifiable {
    let id = 0
}

enum PlayCardMetrics {
    /// The most of the screen a card takes.
    static let share: CGFloat = 0.66
    /// Where the ground is raised to while a block word shows.
    static let ground: CGFloat = 0.3
    static let maxWidth: CGFloat = 520
}

/// Scrolling content over actions pinned to the bottom of a card. It tells
/// the card its full height, so the card fits it exactly when there is room.
struct PlayCardScaffold<Content: View, Bar: View>: View {
    var alignment: HorizontalAlignment = .center
    @ViewBuilder let content: Content
    @ViewBuilder let bar: Bar
    @State private var contentHeight: CGFloat = 0
    @State private var barHeight: CGFloat = 0

    var body: some View {
        VStack(spacing: 0) {
            ScrollView {
                VStack(alignment: alignment, spacing: 14) { content }
                    .frame(maxWidth: .infinity, alignment: Alignment(horizontal: alignment, vertical: .top))
                    .padding(.horizontal, 18)
                    .padding(.top, 20)
                    // Room for the last card's thick edge.
                    .padding(.bottom, 12)
                    .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { contentHeight = $0 }
            }
            .scrollBounceBehavior(.basedOnSize)
            .scrollFade()
            // As tall as its content when the card has the room.
            .frame(idealHeight: contentHeight > 0 ? contentHeight : nil, maxHeight: contentHeight > 0 ? contentHeight : nil)
            VStack(spacing: 10) { bar }
                .padding(.horizontal, 18)
                .padding(.bottom, 12)
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { barHeight = $0 }
        }
        .playCardFit(contentHeight > 0 ? contentHeight + barHeight : 0)
    }
}

/// Plain content on a card, scrolling when the card has less room than it
/// needs. For content with no scroll view of its own.
struct PlayCardScroll<Content: View>: View {
    @ViewBuilder let content: Content
    @State private var height: CGFloat = 0

    var body: some View {
        ScrollView {
            content
                .frame(maxWidth: .infinity)
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { height = $0 }
        }
        .scrollBounceBehavior(.basedOnSize)
        .frame(idealHeight: height > 0 ? height : nil)
        .playCardFit(height)
    }
}

// MARK: Presenting

/// What the cover shows. A class, so the cover follows it wherever it is hosted.
@Observable private final class PlayCardState<Item> {
    /// The item on the card; kept while the card slides away.
    var shown: Item?
    /// The cover is presented.
    var up = false
    /// The card has slid in.
    var visible = false
    /// How much of the screen the card covers, from the bottom edge.
    var height: CGFloat = 0
}

private struct PlayCardPresenter<Item: Identifiable, Card: View>: ViewModifier {
    @Binding var item: Item?
    /// Show a system sheet in Paper.
    let paper: Bool
    let scene: (Item) -> PlayCardScene
    let onHeight: ((CGFloat) -> Void)?
    let card: (Item) -> Card

    @Environment(HunchBrain.self) private var brain: HunchBrain?
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var state = PlayCardState<Item>()
    @State private var closing: Task<Void, Never>?
    /// The sheet Hunch has been told about.
    @State private var told: HunchSheet?

    private var wanted: Item? { Theme.isPlay ? item : nil }

    /// A block word is on stage: the ground behind is raised for it.
    private var staged: Bool {
        guard state.visible, let shown = state.shown else { return false }
        return scene(shown).sheet != nil
    }

    private var paperItem: Binding<Item?> {
        guard paper else { return .constant(nil) }
        return Binding(get: { Theme.isPlay ? nil : item }, set: { if !Theme.isPlay { item = $0 } })
    }

    /// `dismiss` inside the card lands here: it asks for the close, and the
    /// cover itself goes once the card has slid away.
    private var cover: Binding<Bool> {
        Binding(get: { state.up }, set: { if !$0, state.up { item = nil } })
    }

    func body(content: Content) -> some View {
        content
            .transformEnvironment(\.worldGround) { if staged { $0 = PlayCardMetrics.ground } }
            .transformEnvironment(\.worldQuiet) { if staged { $0 = false } }
            .sheet(item: paperItem) { card($0) }
            .fullScreenCover(isPresented: cover) {
                PlayCardHost(state: state, scene: scene, close: { item = nil }, card: card)
            }
            .onChange(of: wanted?.id, initial: true) { sync() }
            .onChange(of: state.visible ? state.height : 0) { _, height in onHeight?(height) }
            .onDisappear {
                if told != nil { brain?.sheetClosed() }
                told = nil
            }
    }

    private func sync() {
        if let wanted {
            closing?.cancel()
            closing = nil
            tell(scene(wanted).sheet)
            state.shown = wanted
            if state.up {
                // Back before it had gone, or one card straight after another.
                if !state.visible { withAnimation(reduceMotion ? .easeOut(duration: 0.15) : Theme.Play.sheetIn) { state.visible = true } }
            } else {
                quietly { state.up = true }
            }
        } else if state.up {
            tell(nil)
            withAnimation(reduceMotion ? .easeOut(duration: 0.15) : Theme.Play.sheetOut) { state.visible = false }
            closing = Task {
                try? await Task.sleep(for: .seconds(reduceMotion ? 0.16 : 0.27))
                guard !Task.isCancelled else { return }
                quietly { state.up = false }
                state.shown = nil
                state.height = 0
            }
        }
    }

    private func tell(_ sheet: HunchSheet?) {
        guard sheet != told else { return }
        if let sheet { brain?.sheetOpened(sheet) } else { brain?.sheetClosed() }
        told = sheet
    }

    /// The cover arrives and leaves with no system slide: the card moves itself.
    private func quietly(_ change: () -> Void) {
        var transaction = Transaction()
        transaction.disablesAnimations = true
        withTransaction(transaction, change)
    }
}

// MARK: The cover

private struct PlayCardHost<Item: Identifiable, Card: View>: View {
    let state: PlayCardState<Item>
    let scene: (Item) -> PlayCardScene
    let close: () -> Void
    let card: (Item) -> Card

    @Environment(HunchBrain.self) private var brain: HunchBrain?
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var drag: CGFloat = 0
    @State private var fit: CGFloat = 0
    @State private var cardHeight: CGFloat = 0

    var body: some View {
        GeometryReader { geo in
            let insets = geo.safeAreaInsets
            let full = geo.size.height + insets.top + insets.bottom
            // The card's own share, less what its ground adds under the home indicator.
            // With the keyboard up the bottom inset is the keyboard: the card may
            // then use all the room above it, or its fields end up under its button.
            let typing = insets.bottom > 120
            let most = typing ? max(160, (geo.size.height - 12).rounded())
                              : max(160, (full * PlayCardMetrics.share - insets.bottom).rounded())
            let look = state.shown.map(scene) ?? PlayCardScene()
            ZStack(alignment: .bottom) {
                Color.clear
                    .contentShape(Rectangle())
                    .ignoresSafeArea()
                    .onTapGesture { if look.dismissible { close() } }
                    .accessibilityHidden(true)
                if let sheet = look.sheet {
                    PlayCardStage(sheet: sheet, wordLength: look.wordLength, brain: brain,
                                  side: Self.blockSide(full: full, width: geo.size.width),
                                  ground: full * PlayCardMetrics.ground - insets.top)
                        .opacity(state.visible ? 1 : 0)
                        .id(sheet)
                }
                if let item = state.shown {
                    board(item, look: look, most: most, bottom: insets.bottom)
                        .id(item.id)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom)
        }
        .presentationBackground(.clear)
        .preferredColorScheme(Profile.shared.appearance.scheme)
        .onAppear {
            withAnimation(reduceMotion ? .easeOut(duration: 0.15) : Theme.Play.sheetIn) { state.visible = true }
        }
    }

    /// A block of the word above the card: a little larger than the scene's own unit, so it reads.
    private static func blockSide(full: CGFloat, width: CGFloat) -> CGFloat {
        let unit = WorldScene.unit(in: CGSize(width: width, height: full), ground: PlayCardMetrics.ground)
        return min(34, max(24, (unit * 1.3).rounded()))
    }

    private func board(_ item: Item, look: PlayCardScene, most: CGFloat, bottom: CGFloat) -> some View {
        let top = UnevenRoundedRectangle(topLeadingRadius: Theme.Play.sheetRadius, topTrailingRadius: Theme.Play.sheetRadius, style: .continuous)
        // Nothing scrolls in a card that fits what it holds, so it can be dragged from anywhere.
        let hugging = cardHeight < most - 1
        return PlayCardFit(most: most, fit: fit) {
            card(item)
                .environment(\.closeCard, close)
                .frame(maxWidth: .infinity)
        }
        .onPreferenceChange(PlayCardFitKey.self) { fit = $0.rounded(.up) }
        // A phone with no home indicator still gets air under the last button.
        .padding(.bottom, bottom > 0 ? 0 : 8)
        .clipShape(top)
        .overlay(alignment: .topTrailing) {
            if look.dismissible, look.showsClose { closeButton }
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { height in
            cardHeight = height
            state.height = height + bottom
        }
        .playSheetBackground()
        .frame(maxWidth: PlayCardMetrics.maxWidth)
        .offset(y: reduceMotion ? 0 : (state.visible ? drag : most + bottom + 12))
        .opacity(reduceMotion && !state.visible ? 0 : 1)
        .simultaneousGesture(pull(dismissible: look.dismissible, anywhere: hugging))
        .accessibilityElement(children: .contain)
        .accessibilityAddTraits(.isModal)
        .accessibilityAction(.escape) { if look.dismissible { close() } }
    }

    private var closeButton: some View {
        Button(action: close) {
            Image(systemName: "xmark").font(.system(size: 14, weight: .bold))
        }
        .buttonStyle(ThickEdgeButtonStyle(fill: Theme.surface, edge: Theme.Play.edgeColor, radius: 14, depth: 3, height: 40, width: 40))
        .frame(minWidth: Theme.tap, minHeight: Theme.tap)
        .contentShape(Rectangle())
        .padding(.top, 8)
        .padding(.trailing, 10)
        .accessibilityLabel("Close")
    }

    private func pull(dismissible: Bool, anywhere: Bool) -> some Gesture {
        DragGesture(minimumDistance: 12)
            .onChanged { value in
                guard dismissible, anywhere || value.startLocation.y < 56 else { return }
                drag = max(0, value.translation.height)
            }
            .onEnded { value in
                guard drag > 0 else { return }
                if drag > 90 || value.predictedEndTranslation.height > 260 {
                    close()
                } else {
                    withAnimation(reduceMotion ? nil : .snappy(duration: 0.25)) { drag = 0 }
                }
            }
    }
}

/// As tall as the content wants, up to `most`. The content gets that whole
/// height, so a scroll view inside scrolls when there is more.
private nonisolated struct PlayCardFit: Layout {
    var most: CGFloat
    /// The height the content published, or 0.
    var fit: CGFloat

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let width = proposal.width ?? 390
        guard let view = subviews.first else { return CGSize(width: width, height: 0) }
        return CGSize(width: width, height: height(of: view, width: width))
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        subviews.first?.place(at: bounds.origin, proposal: ProposedViewSize(bounds.size))
    }

    private func height(of view: LayoutSubview, width: CGFloat) -> CGFloat {
        if fit > 0 { return min(fit, most) }
        let ideal = view.sizeThatFits(ProposedViewSize(width: width, height: nil)).height
        // A list or a navigation stack has no height of its own: give it the lot.
        guard ideal.isFinite, ideal >= 60, ideal < most else { return most }
        return ideal.rounded(.up)
    }
}

// MARK: The scene above a card

/// The sheet's word in blocks on the raised ground, with Hunch on top.
private struct PlayCardStage: View {
    let sheet: HunchSheet
    let wordLength: Int
    let brain: HunchBrain?
    let side: CGFloat
    /// The ground line, measured from the top of the safe area.
    let ground: CGFloat

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var landed = false

    private var letters: [String] { sheet.word(wordLength: wordLength).map(String.init) }

    private func kind(_ index: Int, _ letter: String) -> BlockKind {
        switch sheet {
        case .paused: return .absent
        case .hats: return letter.first?.isNumber == true ? .gold : .purple
        default: return [BlockKind.purple, .correct, .present][index % 3]
        }
    }

    var body: some View {
        VStack(spacing: 0) {
            if let brain {
                HunchWithBubble(brain: brain, size: side * 1.7)
            }
            HStack(spacing: max(2, side * 0.07)) {
                ForEach(Array(letters.enumerated()), id: \.offset) { index, letter in
                    BlockFace(letter: letter, kind: kind(index, letter), side: side)
                        .offset(y: landed || reduceMotion ? 0 : -side * 4)
                        .opacity(landed ? 1 : 0)
                        .animation(reduceMotion ? .easeOut(duration: 0.15)
                                                : .spring(response: 0.42, dampingFraction: 0.6).delay(Double(index) * 0.05), value: landed)
                }
            }
            .accessibilityHidden(true)
        }
        .frame(maxWidth: .infinity)
        .frame(height: max(0, ground), alignment: .bottom)
        .frame(maxHeight: .infinity, alignment: .top)
        .onAppear { landed = true }
    }
}

// MARK: Previews

#if DEBUG
private struct PlayCardPreview: View {
    private struct Shown: Identifiable {
        let sheet: HunchSheet
        var id: String { sheet.rawValue }
    }

    @State private var shown: Shown? = Shown(sheet: .help)
    @State private var brain = HunchBrain()

    var body: some View {
        VStack(spacing: 12) {
            ForEach([HunchSheet.menu, .help, .hats, .giveUp, .wordLength], id: \.self) { sheet in
                Button(sheet.word()) { shown = Shown(sheet: sheet) }.buttonStyle(.outline)
            }
        }
        .padding(40)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .brandBackground()
        .playCard(item: $shown, sheet: { $0.sheet }) { item in
            PlayCardScaffold {
                Text(item.sheet.word()).font(Theme.heading).foregroundStyle(Theme.fg)
                Text("A card as tall as what it holds. Drag it down, tap the meadow or use the close button.")
                    .font(Theme.body)
                    .foregroundStyle(Theme.secondary)
                    .multilineTextAlignment(.center)
            } bar: {
                Button("Got it") { shown = nil }.buttonStyle(.primaryLarge)
            }
        }
        .environment(brain)
    }
}

#Preview("Bottom card") {
    PlayCardPreview()
}
#endif
