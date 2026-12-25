import SwiftUI

// The game's own keyboard: three letter rows, then Enter and Delete on a row
// of their own so both are easy to hit whatever the word length. Taps are
// always passed to the model, which knows whether it is your turn.

private nonisolated enum KeyMetrics {
    static let gap: CGFloat = 4
    static let rowGap: CGFloat = 7
    /// Playground's caps carry their own edge, so the rows sit closer.
    static let playRowGap: CGFloat = 5
    static let maxWidth: CGFloat = 520
    static let deleteWidth: CGFloat = 96
}

private extension View {
    /// Keys grow a little on taller screens, and never drop under the 44pt target.
    func keyHeight() -> some View {
        containerRelativeFrame(.vertical) { height, _ in min(54, max(Theme.tap, height * 0.064)) }
    }
}

struct KeyboardView: View {
    let game: GameModel
    @FocusState private var focused: Bool

    private static let rows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].map { row in row.map { String($0) } }

    var body: some View {
        keys
            .frame(maxWidth: KeyMetrics.maxWidth)
            .padding(.horizontal, Theme.isPlay ? 8 : 6)
            .padding(.top, Theme.isPlay ? 12 : 10)
            .padding(.bottom, Theme.isPlay ? 10 : Theme.s)
            .frame(maxWidth: .infinity)
            .background { panel.ignoresSafeArea(edges: .bottom) }
            .accessibilityElement(children: .contain)
            .accessibilityLabel("On-screen keyboard")
            // A hardware keyboard types into the board too.
            .focusable()
            .focusEffectDisabled()
            .focused($focused)
            .onKeyPress(phases: [.down, .repeat]) { press in handle(press) }
            .onAppear { focused = true }
            // A sheet takes the focus while it is up; take it back for the next word.
            // The round number changes while the round-end sheet is still closing,
            // so also ask again once typing is possible and the sheet has gone.
            .onChange(of: game.room.roundNumber) { focused = true }
            .onChange(of: game.canType) { _, can in if can { focused = true } }
            .onChange(of: game.showRoundEnd) { _, showing in
                guard !showing else { return }
                Task {
                    try? await Task.sleep(for: .seconds(0.5))
                    focused = true
                }
            }
    }

    @ViewBuilder private var keys: some View {
        if Theme.isPlay { playKeys } else { paperKeys }
    }

    /// Mechanical keycaps in a case. The case stays solid when it is not your
    /// turn; only the legends fade.
    private var playKeys: some View {
        let dimmed = !game.canType
        return VStack(spacing: KeyMetrics.playRowGap) {
            ForEach(Self.rows, id: \.self) { row in
                KeyRow {
                    ForEach(row, id: \.self) { letter in
                        let status = game.shownKeyboard[letter] ?? game.shownKeyboard[letter.lowercased()]
                        Button(letter) { game.type(letter) }
                            .buttonStyle(PlayKeyStyle(look: .letter(status), dimmed: dimmed))
                            .accessibilityLabel(status.map { "\(letter), \($0.rawValue)" } ?? letter)
                            .accessibilityAddTraits(.isKeyboardKey)
                    }
                }
            }
            HStack(spacing: Theme.s) {
                Button("Enter") {
                    FX.entered()
                    game.submit()
                }
                .buttonStyle(PlayKeyStyle(look: game.canSubmit ? .enter : .plain, dimmed: dimmed, wide: true))
                DeleteKey(game: game)
            }
        }
    }

    private var paperKeys: some View {
        VStack(spacing: KeyMetrics.rowGap) {
            ForEach(Self.rows, id: \.self) { row in
                KeyRow {
                    ForEach(row, id: \.self) { letter in
                        LetterKey(letter: letter, status: game.shownKeyboard[letter] ?? game.shownKeyboard[letter.lowercased()]) {
                            game.type(letter)
                        }
                    }
                }
            }
            HStack(spacing: Theme.s) {
                Button("Enter") { game.submit() }
                    .buttonStyle(EnterKeyStyle(ready: game.canSubmit))
                DeleteKey(game: game)
            }
            .padding(.top, 1)
        }
        .opacity(game.canType ? 1 : 0.5)
        .animation(.easeOut(duration: 0.25), value: game.canType)
    }

    @ViewBuilder private var panel: some View {
        if Theme.isPlay {
            KeyCase()
        } else {
            let shape = UnevenRoundedRectangle(topLeadingRadius: Theme.radius, topTrailingRadius: Theme.radius, style: .continuous)
            shape.fill(Theme.surface).overlay(shape.strokeBorder(Theme.border, lineWidth: 1))
        }
    }

    private func handle(_ press: KeyPress) -> KeyPress.Result {
        guard press.modifiers.subtracting([.shift, .capsLock]).isEmpty else { return .ignored }
        switch press.key {
        case .return:
            if press.phase == .down { game.submit() }
            return .handled
        case .delete:
            // A held key only repeats while it can do something, so "not your turn" is said once.
            if press.phase == .down || game.canType { game.backspace() }
            return .handled
        default:
            guard press.phase == .down, press.characters.count == 1, let character = press.characters.first,
                  character.isASCII, character.isLetter else { return .ignored }
            game.type(String(character))
            return .handled
        }
    }
}

// MARK: Layout

/// Lays keys out on a ten-key grid, centred, so every row has the same key width.
private nonisolated struct KeyRow: Layout {
    private func keyWidth(in width: CGFloat) -> CGFloat {
        max(0, (width - 9 * KeyMetrics.gap) / 10)
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let width = proposal.width ?? 390
        let key = ProposedViewSize(width: keyWidth(in: width), height: proposal.height)
        let height = subviews.map { $0.sizeThatFits(key).height }.max() ?? 0
        return CGSize(width: width, height: height)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let width = keyWidth(in: bounds.width)
        let count = CGFloat(subviews.count)
        let used = count * width + max(0, count - 1) * KeyMetrics.gap
        var x = bounds.minX + (bounds.width - used) / 2
        for key in subviews {
            key.place(at: CGPoint(x: x, y: bounds.minY), anchor: .topLeading,
                      proposal: ProposedViewSize(width: width, height: bounds.height))
            x += width + KeyMetrics.gap
        }
    }
}

// MARK: Keys

private struct LetterKey: View {
    let letter: String
    let status: TileStatus?
    let action: () -> Void

    var body: some View {
        Button(letter, action: action)
            .buttonStyle(LetterKeyStyle(letter: letter, status: status))
            .accessibilityLabel(status.map { "\(letter), \($0.rawValue)" } ?? letter)
            .accessibilityAddTraits(.isKeyboardKey)
    }
}

/// A button style shows its pressed state the moment a finger lands, which is
/// what makes a key feel instant.
private struct LetterKeyStyle: ButtonStyle {
    let letter: String
    let status: TileStatus?

    func makeBody(configuration: Configuration) -> some View {
        let shape = RoundedRectangle(cornerRadius: Theme.keyRadius, style: .continuous)
        configuration.label
            .font(Theme.letter(18))
            .foregroundStyle(status == nil ? Theme.keyText : Theme.tileInk(status))
            .frame(maxWidth: .infinity)
            .keyHeight()
            .background(shape.fill(status.map(Theme.tile) ?? Theme.key))
            .animation(.easeInOut(duration: 0.35), value: status)
            .scaleEffect(configuration.isPressed ? 0.96 : 1)
            .offset(y: configuration.isPressed ? 1 : 0)
            .animation(.easeOut(duration: 0.1), value: configuration.isPressed)
            .overlay(alignment: .top) {
                if configuration.isPressed { bubble }
            }
            // The gaps between keys count as the nearest key.
            .contentShape(Rectangle().inset(by: -KeyMetrics.gap / 2))
    }

    /// The letter, shown above the finger that is covering it.
    private var bubble: some View {
        Text(letter)
            .font(Theme.letter(24))
            .foregroundStyle(Theme.fg)
            .frame(width: 46, height: 54)
            .background(RoundedRectangle(cornerRadius: 10, style: .continuous).fill(Theme.surface))
            .overlay(RoundedRectangle(cornerRadius: 10, style: .continuous).strokeBorder(Theme.border, lineWidth: 1))
            .shadow(color: .black.opacity(0.16), radius: 8, y: 3)
            .alignmentGuide(.top) { $0[.bottom] + 4 }
            .allowsHitTesting(false)
            .accessibilityHidden(true)
    }
}

/// A Playground key: a cap that goes down the moment a finger lands and
/// stays down long enough to be seen on the quickest tap.
private struct PlayKeyStyle: ButtonStyle {
    let look: KeyCapLook
    var dimmed = false
    /// Enter: a word on the cap, not a letter.
    var wide = false

    func makeBody(configuration: Configuration) -> some View {
        PlayKey(look: look, pressed: configuration.isPressed, dimmed: dimmed) {
            configuration.label
                .font(Theme.Play.text(wide ? 16 : 19, .semibold))
                .lineLimit(1)
                .minimumScaleFactor(0.7)
        }
        .frame(maxWidth: .infinity)
        .keyHeight()
        // The gaps between keys count as the nearest key.
        .contentShape(Rectangle().inset(by: -KeyMetrics.gap / 2))
    }
}

private struct PlayKey<Label: View>: View {
    let look: KeyCapLook
    let pressed: Bool
    let dimmed: Bool
    @ViewBuilder var label: Label

    /// Held down a moment after the finger has gone.
    @State private var held = false
    @State private var release: Task<Void, Never>?

    var body: some View {
        KeyCap(look: look, pressed: pressed || held, dimmed: dimmed) { label }
            .animation(.easeInOut(duration: 0.3), value: look)
            .onChange(of: pressed) { _, down in
                release?.cancel()
                if down {
                    held = true
                } else {
                    release = Task {
                        try? await Task.sleep(for: .milliseconds(95))
                        if !Task.isCancelled { held = false }
                    }
                }
            }
    }
}

/// Enter: the primary pill once the row is full, quiet until then.
private struct EnterKeyStyle: ButtonStyle {
    let ready: Bool

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(Theme.text(16, .semibold))
            .foregroundStyle(ready ? Theme.bg : Theme.secondary)
            .frame(maxWidth: .infinity)
            .keyHeight()
            .background(Capsule().fill(ready ? Theme.fg : Theme.surface2))
            .overlay(Capsule().strokeBorder(ready ? .clear : Theme.border, lineWidth: 1))
            .animation(Theme.quick, value: ready)
            .scaleEffect(configuration.isPressed ? 0.98 : 1)
            .opacity(configuration.isPressed ? 0.85 : 1)
            .animation(.easeOut(duration: 0.1), value: configuration.isPressed)
            .contentShape(Capsule())
    }
}

/// Delete acts on touch-down and, held, keeps deleting.
private struct DeleteKey: View {
    let game: GameModel
    @State private var pressed = false
    @State private var repeating: Task<Void, Never>?

    var body: some View {
        face
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onChanged { _ in if !pressed { begin() } }
                    .onEnded { _ in end() }
            )
            .onDisappear { end() }
            .accessibilityElement()
            .accessibilityLabel("Delete")
            .accessibilityAddTraits(.isButton)
            .accessibilityAction { game.backspace() }
    }

    @ViewBuilder private var face: some View {
        if Theme.isPlay {
            KeyCap(look: .plain, pressed: pressed, dimmed: !game.canType) {
                Image(systemName: "delete.left").font(.system(size: 20, weight: .semibold))
            }
            .frame(width: KeyMetrics.deleteWidth)
            .keyHeight()
            .contentShape(Rectangle())
        } else {
            Image(systemName: "delete.left")
                .font(.system(size: 20, weight: .semibold))
                .foregroundStyle(Theme.fg)
                .frame(width: KeyMetrics.deleteWidth)
                .keyHeight()
                .background(Capsule().fill(Theme.surface2))
                .overlay(Capsule().strokeBorder(Theme.border, lineWidth: 1))
                .scaleEffect(pressed ? 0.96 : 1)
                .opacity(pressed ? 0.85 : 1)
                .animation(.easeOut(duration: 0.1), value: pressed)
                .contentShape(Capsule())
        }
    }

    private func begin() {
        pressed = true
        game.backspace()
        repeating = Task {
            try? await Task.sleep(for: .seconds(0.4))
            while !Task.isCancelled, game.canType, !game.input.isEmpty {
                game.backspace()
                try? await Task.sleep(for: .seconds(0.09))
            }
        }
    }

    private func end() {
        pressed = false
        repeating?.cancel()
        repeating = nil
    }
}

#if DEBUG
#Preview("Keyboard") {
    VStack(spacing: 0) {
        Spacer()
        KeyboardView(game: .preview)
    }
    .brandBackground()
}

#Preview("Keyboard, dark") {
    VStack(spacing: 0) {
        Spacer()
        KeyboardView(game: .preview(.previewSolo))
    }
    .brandBackground()
    .preferredColorScheme(.dark)
}
#endif
