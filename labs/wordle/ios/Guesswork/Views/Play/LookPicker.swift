import SwiftUI

/// The switch between the two looks: a card each, with a small picture of
/// what you get. The chosen one is ringed. Tapping the other folds the whole
/// app across to it at once (see `LookSwitch`).
struct LookPicker: View {
    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
        let chosen = Profile.shared.look
        // Side by side; one above the other when the type is very large.
        let layout = typeSize.isAccessibilitySize ? AnyLayout(VStackLayout(spacing: 10)) : AnyLayout(HStackLayout(alignment: .top, spacing: 10))
        layout {
            ForEach(Look.allCases) { look in
                Button {
                    guard look != chosen else { return }
                    FX.play(.tap)
                    LookSwitch.shared.change(to: look)
                } label: {
                    LookCard(look: look, selected: look == chosen)
                }
                .buttonStyle(LookCardPress())
                .accessibilityElement(children: .ignore)
                .accessibilityLabel("\(look.title). \(look.tagline)")
                .accessibilityAddTraits(look == chosen ? [.isButton, .isSelected] : .isButton)
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel("How the game looks")
    }
}

/// One look: its picture over its name and a line about it.
private struct LookCard: View {
    let look: Look
    let selected: Bool

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: 20, style: .continuous)
        VStack(alignment: .leading, spacing: 8) {
            Group {
                switch look {
                case .paper: PaperPicture()
                case .playground: PlaygroundPicture()
                }
            }
            .frame(height: 84)
            .frame(maxWidth: .infinity)
            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))

            VStack(alignment: .leading, spacing: 1) {
                Text(look.title)
                    .font(Theme.text(15, .semibold, relativeTo: .subheadline))
                    .foregroundStyle(Theme.fg)
                Text(look.tagline)
                    .font(Theme.text(13, relativeTo: .caption))
                    .foregroundStyle(Theme.secondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .padding(.horizontal, 4)
        }
        .multilineTextAlignment(.leading)
        .padding(.horizontal, 8)
        .padding(.top, 8)
        .padding(.bottom, 10)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(shape.fill(Theme.surface))
        .overlay(shape.strokeBorder(selected ? Theme.purple : Theme.border, lineWidth: selected ? 3 : 1))
        .contentShape(shape)
    }
}

private struct LookCardPress: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.975 : 1)
            .animation(.easeOut(duration: 0.12), value: configuration.isPressed)
    }
}

// MARK: Pictures

/// Paper in small: two rows of flat tiles on the page. Drawn in Paper's own
/// colours whichever look is on.
private struct PaperPicture: View {
    private static let rows: [[(String, UInt32)]] = [
        [("C", PaperInk.grey), ("A", PaperInk.yellow), ("L", PaperInk.grey), ("M", PaperInk.grey)],
        [("W", PaperInk.green), ("O", PaperInk.green), ("R", PaperInk.green), ("D", PaperInk.green)],
    ]

    var body: some View {
        ZStack {
            PaperInk.page
            VStack(spacing: 3) {
                ForEach(Array(Self.rows.enumerated()), id: \.offset) { _, row in
                    HStack(spacing: 3) {
                        ForEach(Array(row.enumerated()), id: \.offset) { _, tile in
                            Text(tile.0)
                                .font(PaperInk.letter(12))
                                .foregroundStyle(.white)
                                .frame(width: 22, height: 22)
                                .background(RoundedRectangle(cornerRadius: 2).fill(Color(hex: tile.1)))
                        }
                    }
                }
            }
        }
        .accessibilityHidden(true)
    }
}

/// Playground in small: a patch of sky and meadow, a row of blocks, and
/// Hunch standing on them, holding still.
private struct PlaygroundPicture: View {
    private static let blocks: [(String, BlockKind)] = [("P", .purple), ("L", .correct), ("A", .present), ("Y", .purple)]

    var body: some View {
        ZStack(alignment: .bottom) {
            LinearGradient(colors: [Theme.Play.skyTop, Theme.Play.skyBottom], startPoint: .top, endPoint: .bottom)
            Ellipse()
                .fill(LinearGradient(colors: [Color(hex: 0x8AE05F), Color(hex: 0x4FAE42)], startPoint: .top, endPoint: .bottom))
                .frame(height: 44)
                .scaleEffect(x: 1.5)
                .offset(y: 24)
            VStack(spacing: -1) {
                HunchView(mood: .joy, tint: Theme.Play.purple, hat: .bare, size: 22, still: true)
                HStack(spacing: 2) {
                    ForEach(Array(Self.blocks.enumerated()), id: \.offset) { _, block in
                        BlockFace(letter: block.0, kind: block.1, side: 20)
                    }
                }
            }
            .padding(.bottom, 9)
        }
        .accessibilityHidden(true)
    }
}

/// Paper's colours and letter face, fixed: for pictures of Paper drawn while
/// the app is in Playground (the look cards and the fold between looks).
enum PaperInk {
    static let grey: UInt32 = 0x787C7E
    static let green: UInt32 = 0x6AAA64
    static let yellow: UInt32 = 0xC9B458
    static let page = adaptiveColor(light: 0xF5F5F0, dark: 0x1B1917)
    static let ink = adaptiveColor(light: 0x181818, dark: 0xFCF2E1)
    static let typedBorder = adaptiveColor(light: 0x878A8C, dark: 0x565758)

    static func tile(_ status: TileStatus) -> Color {
        switch status {
        case .correct: adaptiveColor(light: 0x6AAA64, dark: 0x538D4E)
        case .present: adaptiveColor(light: 0xC9B458, dark: 0xB59F3B)
        case .absent: adaptiveColor(light: 0x787C7E, dark: 0x3A3A3C)
        }
    }

    static func letter(_ size: CGFloat) -> Font {
        UIFont(name: "IBMPlexSans-Bold", size: size) != nil ? .custom("IBMPlexSans-Bold", fixedSize: size) : .system(size: size, weight: .bold)
    }
}

// MARK: Previews

#Preview("Look picker") {
    VStack(spacing: Theme.l) {
        LookPicker()
        Text("Now showing \(Profile.shared.look.title)")
            .font(Theme.body)
            .foregroundStyle(Theme.fg)
    }
    .padding(Theme.m)
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(Theme.bg)
    .lookFold()
}

#Preview("Look picker, dark, large type") {
    LookPicker()
        .padding(Theme.m)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Theme.bg)
        .preferredColorScheme(.dark)
        .dynamicTypeSize(.accessibility2)
}
