import SwiftUI
import UIKit
import CoreText

// Two looks share one set of names. Paper is the web game's original tokens
// (public/paper/styles.css): warm paper and ink, classic tile colours, and the
// purple → pink → orange brand gradient used sparingly. Playground is the toy
// world (public/play.css, world.css): a lilac ground, white thick-edged
// pieces, a yellow main button, purple selection and Fredoka throughout; its
// day is the light scheme and its night the dark one.
//
// Every token below resolves by `Profile.shared.look`, the way `tile(_:)`
// already followed High contrast, so a screen that reads `Theme` inside its
// body is redrawn when the look changes.

nonisolated func adaptiveColor(light: UInt32, dark: UInt32, lightAlpha: CGFloat = 1, darkAlpha: CGFloat = 1) -> Color {
    Color(uiColor: UIColor { traits in
        traits.userInterfaceStyle == .dark ? UIColor(hex: dark).withAlphaComponent(darkAlpha)
                                           : UIColor(hex: light).withAlphaComponent(lightAlpha)
    })
}

extension UIColor {
    nonisolated convenience init(hex: UInt32) {
        self.init(red: CGFloat((hex >> 16) & 0xFF) / 255, green: CGFloat((hex >> 8) & 0xFF) / 255,
                  blue: CGFloat(hex & 0xFF) / 255, alpha: 1)
    }
}

extension Color {
    nonisolated init(hex: UInt32) { self.init(uiColor: UIColor(hex: hex)) }
}

enum Theme {
    // MARK: Look

    static var look: Look { Profile.shared.look }
    /// True in the Playground look.
    static var isPlay: Bool { Profile.shared.look == .playground }

    /// The colours that differ between the looks, built once each.
    private struct Palette {
        let bg, fg, secondary, tertiary, border, surface, surface2, danger: Color
        let purple, pink, orange: Color
        let tileEmptyBorder, tileTypedBorder, tileGhostBorder, key, keyText: Color
        let correct, present, absent, correctContrast, presentContrast: Color
        let players: [Color]
        let confetti: [Color]
    }

    private static let paper = Palette(
        bg: adaptiveColor(light: 0xF5F5F0, dark: 0x1B1917),
        fg: adaptiveColor(light: 0x181818, dark: 0xFCF2E1),
        secondary: adaptiveColor(light: 0x6A6A6A, dark: 0xA69D8D),
        tertiary: adaptiveColor(light: 0x9A9A9A, dark: 0x756C5E),
        border: adaptiveColor(light: 0xE0E0DC, dark: 0x322C26),
        surface: adaptiveColor(light: 0xFFFFFF, dark: 0x23201D),
        surface2: adaptiveColor(light: 0xEDEDE7, dark: 0x2A2622),
        danger: adaptiveColor(light: 0xC6392C, dark: 0xF0705F),
        purple: Color(hex: 0x8C5AE2), pink: Color(hex: 0xFF1597), orange: Color(hex: 0xFF892A),
        tileEmptyBorder: adaptiveColor(light: 0xD3D6DA, dark: 0x3A3A3C),
        tileTypedBorder: adaptiveColor(light: 0x878A8C, dark: 0x565758),
        tileGhostBorder: adaptiveColor(light: 0xF196BB, dark: 0x923F63),
        key: adaptiveColor(light: 0xD3D6DA, dark: 0x818384),
        keyText: adaptiveColor(light: 0x1A1A1B, dark: 0xFFFFFF),
        correct: adaptiveColor(light: 0x6AAA64, dark: 0x538D4E),
        present: adaptiveColor(light: 0xC9B458, dark: 0xB59F3B),
        absent: adaptiveColor(light: 0x787C7E, dark: 0x3A3A3C),
        correctContrast: Color(hex: 0xF5793A), presentContrast: Color(hex: 0x85C0F9),
        players: [0x8C5AE2, 0xF97A1F, 0x3D6EE8, 0xFF3D8B, 0x14A38B, 0x5B4BD6, 0xC9932A, 0xE2557B].map { Color(hex: $0) },
        confetti: [0x8C5AE2, 0xFF1597, 0xFF892A, 0x5A9655, 0xD3A43A].map { Color(hex: $0) })

    private static let playground = Palette(
        bg: adaptiveColor(light: 0xF3ECFF, dark: 0x1D1338),
        fg: adaptiveColor(light: 0x2B1A4D, dark: 0xF8F3FF),
        secondary: adaptiveColor(light: 0x6B5B8C, dark: 0xB8A8DC),
        tertiary: adaptiveColor(light: 0x9A8CB8, dark: 0x8877B0),
        border: adaptiveColor(light: 0xE0D3F7, dark: 0x3D2C69),
        surface: adaptiveColor(light: 0xFFFFFF, dark: 0x35266A),
        surface2: adaptiveColor(light: 0xECE2FF, dark: 0x372763),
        // The web look has no danger colour of its own; these sit with its pink and read on lilac.
        danger: adaptiveColor(light: 0xD4324F, dark: 0xFF7F96),
        purple: Color(hex: 0x8B5CFF), pink: Color(hex: 0xFF5C8A), orange: Color(hex: 0xFF7A3D),
        tileEmptyBorder: adaptiveColor(light: 0xDCCFF5, dark: 0x423070),
        tileTypedBorder: adaptiveColor(light: 0xB79EF0, dark: 0x7A5FD0),
        tileGhostBorder: Color(hex: 0x8B5CFF).opacity(0.62),
        key: adaptiveColor(light: 0xFFFFFF, dark: 0x4A3880),
        keyText: adaptiveColor(light: 0x2B1A4D, dark: 0xF8F3FF),
        correct: Color(hex: 0x2FB86E),
        present: Color(hex: 0xFFB71F),
        absent: adaptiveColor(light: 0x9D92B8, dark: 0x5D4D8C),
        correctContrast: Color(hex: 0xF5793A), presentContrast: Color(hex: 0x85C0F9),
        players: [adaptiveColor(light: 0x8B5CFF, dark: 0xA585FF), adaptiveColor(light: 0xFF7A3D, dark: 0xFF8A52)]
            + [0x19B5A5, 0xFF5C8A, 0x3B8BFF, 0xF2A900, 0x7BB52C, 0xC04BD6].map { Color(hex: $0) },
        confetti: [0x8B5CFF, 0xFF5C8A, 0xFF7A3D, 0x2FB86E, 0xFFC933, 0x3B8BFF].map { Color(hex: $0) })

    private static var palette: Palette { isPlay ? playground : paper }

    // MARK: Spacing and shape

    static let xs: CGFloat = 4
    static let s: CGFloat = 8
    static let m: CGFloat = 16
    static let l: CGFloat = 24
    static let xl: CGFloat = 32
    /// Cards and sheets. (Playground's bottom cards use `Play.sheetRadius` for their top corners.)
    static let radius: CGFloat = 22
    /// Small inner pieces: rows, chips with corners.
    static var radiusSmall: CGFloat { isPlay ? 18 : 12 }
    /// For a tile of about 44 points. Prefer `tileRadius(for:)` when the side is known.
    static var tileRadius: CGFloat { isPlay ? 8 : 3 }
    /// Paper tiles are nearly square; a Playground block rounds with its size.
    static func tileRadius(for side: CGFloat) -> CGFloat { isPlay ? side * 0.18 : 3 }
    static var keyRadius: CGFloat { isPlay ? 9 : 6 }
    /// Minimum touch target.
    static let tap: CGFloat = 44

    // MARK: Colour

    static var bg: Color { palette.bg }
    /// Ink: text, and in Paper the fill of the primary button.
    static var fg: Color { palette.fg }
    static var secondary: Color { palette.secondary }
    static var tertiary: Color { palette.tertiary }
    static var border: Color { palette.border }
    static var surface: Color { palette.surface }
    static var surface2: Color { palette.surface2 }
    static var danger: Color { palette.danger }
    /// Switches, links and bar buttons: ink in Paper, purple in Playground.
    static var tint: Color { isPlay ? Play.purple : palette.fg }

    static var purple: Color { palette.purple }
    static var pink: Color { palette.pink }
    static var orange: Color { palette.orange }
    /// Selected borders, gradient text and small badges. Never large chrome.
    /// Playground has no brand gradient: selection there is plain purple.
    static var gradient: LinearGradient { isPlay ? playGradient : paperGradient }
    private static let paperGradient = LinearGradient(stops: [.init(color: paper.purple, location: 0), .init(color: paper.pink, location: 0.55),
                                                              .init(color: paper.orange, location: 1)],
                                                      startPoint: .topLeading, endPoint: .bottomTrailing)
    private static let playGradient = LinearGradient(colors: [Play.purple, Play.purple], startPoint: .topLeading, endPoint: .bottomTrailing)

    // Tiles
    static var tileEmptyBorder: Color { palette.tileEmptyBorder }
    static var tileTypedBorder: Color { palette.tileTypedBorder }
    static var tileGhostBorder: Color { palette.tileGhostBorder }
    static var key: Color { palette.key }
    static var keyText: Color { palette.keyText }

    /// A revealed tile or key. Follows the look and the High contrast setting.
    static func tile(_ status: TileStatus) -> Color {
        let highContrast = Profile.shared.highContrast
        let palette = palette
        switch status {
        case .correct: return highContrast ? palette.correctContrast : palette.correct
        case .present: return highContrast ? palette.presentContrast : palette.present
        case .absent: return palette.absent
        }
    }

    /// The letter colour on a tile: nil is a typed tile that has no colour yet.
    /// Paper's letters are white on every colour; Playground's yellow block takes dark ink.
    static func tileInk(_ status: TileStatus?) -> Color {
        guard isPlay else { return status == nil ? paper.fg : .white }
        switch status {
        case nil: return Play.ink
        case .present: return Play.presentInk
        case .correct, .absent: return .white
        }
    }

    /// Seat colours, players 1 to 8.
    static var playerColors: [Color] { palette.players }
    static func player(_ index: Int) -> Color { palette.players[((index % 8) + 8) % 8] }

    static var confetti: [Color] { palette.confetti }

    // MARK: Playground only

    /// Tokens only the Playground look uses (play.css and world.css).
    enum Play {
        // The sun: the main button, the hint, XP.
        static let yellow = Color(hex: 0xFFC933)
        static let yellowDark = Color(hex: 0xDC9B00)
        static let yellowInk = Color(hex: 0x40260A)
        /// The top of the XP bar's fill, and the Enter cap when a row is ready.
        static let yellowLight = Color(hex: 0xFFE07A)
        static let enterCap = Color(hex: 0xF0B51B)

        // Grape: Hunch and anything selected.
        static let purple = Color(hex: 0x8B5CFF)
        static let purpleDark = Color(hex: 0x6A3FD9)
        /// Bold words in Hunch's speech bubble.
        static let purpleBold = Color(hex: 0x7A45F0)
        /// A selected card's face, top to bottom.
        static let selectedTop = adaptiveColor(light: 0xF1EBFF, dark: 0x3F2C7C)
        static let selectedBottom = adaptiveColor(light: 0xE3D8FF, dark: 0x4A338E)

        /// The ground of cards and sheets: lilac by day, deep violet at night.
        static let lilac = adaptiveColor(light: 0xF3ECFF, dark: 0x1D1338)
        /// Dark ink that stays dark in both schemes, for white pieces (blocks, the bubble).
        static let ink = Color(hex: 0x2B1A4D)
        static let presentInk = Color(hex: 0x4A2C00)
        /// The speech bubble is white by day and by night.
        static let bubble = Color.white

        /// How far a thick edge shows under its face.
        static let edge: CGFloat = 5
        /// How far the face travels when pressed.
        static let travel: CGFloat = 4
        /// The edge colour for pieces inside a card or sheet.
        static let edgeColor = adaptiveColor(light: 0xD6C8F3, dark: 0x150B30)
        /// The edge colour for pieces standing on the scene itself.
        static let skyEdge = adaptiveColor(light: 0xBFD3EE, dark: 0x150B30)
        /// A see-through edge for white pieces floating on the scene (the web's `--lift`).
        static let lift = adaptiveColor(light: 0x19145A, dark: 0x080319, lightAlpha: 0.20, darkAlpha: 0.50)
        /// The line along the top of a bottom card.
        static let sheetLip = Color(hex: 0x19145A).opacity(0.12)
        /// White text on the sky sits on this, 2 to 3 points down.
        static let inkShadow = Color(hex: 0x19145A).opacity(0.35)

        // Blocks
        static let typed = adaptiveColor(light: 0xFFFFFF, dark: 0xF4EEFF)
        static let typedEdge = adaptiveColor(light: 0xD6C8F3, dark: 0xB7A5E0)
        /// An empty slot in the row being typed.
        static let glass = adaptiveColor(light: 0xFFFFFF, dark: 0xCBB8FF, lightAlpha: 0.55, darkAlpha: 0.30)
        static let gold = Color(hex: 0xFFC21A)
        static let goldDark = Color(hex: 0xD99A00)
        static let goldInk = Color(hex: 0x5A3500)
        /// Shade along the bottom of a block and the highlight along its top.
        static let blockShade = Color(hex: 0x190A46).opacity(0.13)
        static let blockShine = Color.white.opacity(0.28)
        /// The flat board behind tiles, where one is drawn.
        static let board = adaptiveColor(light: 0xE6D9FF, dark: 0x271A4A)

        /// The darker side of a coloured tile or key. Follows High contrast.
        static func tileEdge(_ status: TileStatus) -> Color {
            let highContrast = Profile.shared.highContrast
            switch status {
            case .correct: return Color(hex: highContrast ? 0xBD5015 : 0x1F8D51)
            case .present: return Color(hex: highContrast ? 0x4F93CC : 0xD08C00)
            case .absent: return absentEdge
            }
        }
        private static let absentEdge = adaptiveColor(light: 0x7A6F95, dark: 0x3D3062)

        // Keyboard
        static let cap = adaptiveColor(light: 0xFFFFFF, dark: 0x4A3880)
        static let capTop = adaptiveColor(light: 0xFBF8FF, dark: 0x57449A)
        static let capDark = adaptiveColor(light: 0xCDBDEC, dark: 0x2C1F55)
        static let keyCase = adaptiveColor(light: 0xC9B4F5, dark: 0x33245E)
        static let keyCaseDark = adaptiveColor(light: 0xA98BE6, dark: 0x170E30)
        /// A sunk (absent) key: its cap, its top and its legend.
        static let keyAbsentCap = adaptiveColor(light: 0xC1AAF1, dark: 0x2C1F53)
        static let keyAbsentTop = adaptiveColor(light: 0xC3ADF2, dark: 0x2E2056)
        static let keyAbsentInk = adaptiveColor(light: 0x826FA9, dark: 0x8C81A6)
        static let switchStem = Color(hex: 0xFF5C8A)
        static let switchEdge = Color(hex: 0xC23A64)
        static let switchCross = Color(hex: 0x7C1C3D)
        /// A latched toggle's light, and its label at night.
        static let led = Color(hex: 0x35E08A)

        // The sky
        /// The top of the sky, for anything that must match the status bar.
        static let skyTop = adaptiveColor(light: 0x4DB5FF, dark: 0x1A1152)
        static let skyBottom = adaptiveColor(light: 0xD9F4FF, dark: 0x7A4FC4)

        /// Hunch's colour in a solo round: cold blue to hot red, 0 to 1.
        static func heat(_ amount: Double) -> Color {
            let stops: [(Double, Double, Double)] = [(0x4C, 0x9D, 0xFF), (0x8B, 0x5C, 0xFF), (0xFF, 0x9F, 0x2E), (0xFF, 0x5A, 0x4D)]
            let position = min(max(amount, 0), 1) * Double(stops.count - 1)
            let index = min(Int(position), stops.count - 2)
            let t = position - Double(index)
            let a = stops[index], b = stops[index + 1]
            return Color(red: (a.0 + (b.0 - a.0) * t) / 255, green: (a.1 + (b.1 - a.1) * t) / 255, blue: (a.2 + (b.2 - a.2) * t) / 255)
        }

        // Shape
        static let buttonRadius: CGFloat = 18
        /// The square buttons in the corners of a screen.
        static let chromeRadius: CGFloat = 16
        /// Top corners of a bottom card.
        static let sheetRadius: CGFloat = 32
        static let bubbleRadius: CGFloat = 20
        static let toastRadius: CGFloat = 16
        static let keyCaseRadius: CGFloat = 26
        /// Face heights: a standard large button, the cover's main button, a sheet's action row.
        static let buttonHeight: CGFloat = 60
        static let heroButtonHeight: CGFloat = 70
        static let sheetButtonHeight: CGFloat = 56

        /// Playground's colour for a tile, whichever look is on. Follows High contrast.
        static func tile(_ status: TileStatus) -> Color {
            let highContrast = Profile.shared.highContrast
            switch status {
            case .correct: return highContrast ? playground.correctContrast : playground.correct
            case .present: return highContrast ? playground.presentContrast : playground.present
            case .absent: return playground.absent
            }
        }

        /// Fredoka whichever look is on, for pieces that are always drawn the Playground way.
        static func text(_ size: CGFloat, _ weight: Font.Weight = .regular, relativeTo style: Font.TextStyle = .body) -> Font {
            fredoka(size, weight, relativeTo: style)
        }
        /// A block's letter: Fredoka 700 at a fixed size.
        static func letter(_ size: CGFloat) -> Font { fredoka(size, .bold, relativeTo: nil) }

        /// Any button: down in 80 ms.
        static let press = Animation.easeOut(duration: 0.08)
        /// The overshooting pop used by bubbles, stars and tags (cubic-bezier(.3, 1.9, .5, 1)).
        static let pop = Animation.timingCurve(0.3, 1.9, 0.5, 1, duration: 0.34)
        /// A bottom card rising, and leaving.
        static let sheetIn = Animation.timingCurve(0.25, 1.18, 0.4, 1, duration: 0.46)
        static let sheetOut = Animation.timingCurve(0.5, 0, 0.9, 0.5, duration: 0.26)
    }

    // MARK: Type

    // Paper uses the web game's IBM Plex Sans, Averia Serif Libre (bold italic)
    // and JetBrains Mono; Playground uses Fredoka for everything, at 500 for
    // reading, 600 for buttons and titles and 700 for letters. When a file is
    // missing from the bundle the system's nearest design stands in.

    private static let hasPlex = fontExists("IBMPlexSans-Regular")
    private static let hasAveria = fontExists("AveriaSerifLibre-BoldItalic")
    private static let hasMono = fontExists("JetBrainsMono-Medium")
    /// Fredoka is one variable file; its weights are reached by name.
    private static let hasFredoka = fontExists("Fredoka-SemiBold")

    private static func fontExists(_ name: String) -> Bool {
        registerFonts
        return UIFont(name: name, size: 12) != nil
    }

    /// Registers any .ttf or .otf in the bundle, once.
    private static let registerFonts: Void = {
        for ext in ["ttf", "otf"] {
            for url in Bundle.main.urls(forResourcesWithExtension: ext, subdirectory: nil) ?? [] {
                CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
            }
        }
    }()

    private static func fredokaName(_ weight: Font.Weight) -> String {
        switch weight {
        case .bold, .heavy, .black: "Fredoka-Bold"
        case .semibold: "Fredoka-SemiBold"
        case .ultraLight, .thin, .light: "Fredoka-Regular"
        // The web sets body text at 500, so regular reads as medium here.
        default: "Fredoka-Medium"
        }
    }

    /// Playground type. A nil style gives a fixed size.
    private static func fredoka(_ size: CGFloat, _ weight: Font.Weight, relativeTo style: Font.TextStyle?) -> Font {
        guard hasFredoka else { return .system(size: size, weight: weight == .regular ? .medium : weight, design: .rounded) }
        let name = fredokaName(weight)
        return style.map { .custom(name, size: size, relativeTo: $0) } ?? .custom(name, fixedSize: size)
    }

    /// Headings, sheet titles and big numbers: bold italic serif in Paper, rounded semibold in Playground.
    static func display(_ size: CGFloat, relativeTo style: Font.TextStyle = .title) -> Font {
        if isPlay { return fredoka(size, .semibold, relativeTo: style) }
        return hasAveria ? .custom("AveriaSerifLibre-BoldItalic", size: size, relativeTo: style)
                         : .system(size: size, weight: .bold, design: .serif).italic()
    }

    /// Body and interface text.
    static func text(_ size: CGFloat, _ weight: Font.Weight = .regular, relativeTo style: Font.TextStyle = .body) -> Font {
        if isPlay { return fredoka(size, weight, relativeTo: style) }
        guard hasPlex else { return .system(size: size, weight: weight) }
        let name = switch weight {
        case .bold, .heavy, .black: UIFont(name: "IBMPlexSans-Bold", size: 12) != nil ? "IBMPlexSans-Bold" : "IBMPlexSans-SemiBold"
        case .semibold: "IBMPlexSans-SemiBold"
        case .medium: "IBMPlexSans-Medium"
        default: "IBMPlexSans-Regular"
        }
        return .custom(name, size: size, relativeTo: style)
    }

    /// Tile and key letters: a fixed size that follows the tile, not Dynamic Type.
    static func letter(_ size: CGFloat) -> Font {
        if isPlay { return fredoka(size, .bold, relativeTo: nil) }
        guard hasPlex else { return .system(size: size, weight: .bold) }
        let name = UIFont(name: "IBMPlexSans-Bold", size: 12) != nil ? "IBMPlexSans-Bold" : "IBMPlexSans-SemiBold"
        return .custom(name, fixedSize: size)
    }

    /// Room codes and the turn clock. Playground has no mono face: Fredoka with even digits.
    static func mono(_ size: CGFloat, relativeTo style: Font.TextStyle = .body) -> Font {
        if isPlay { return fredoka(size, .semibold, relativeTo: style).monospacedDigit() }
        return hasMono ? .custom("JetBrainsMono-Medium", size: size, relativeTo: style)
                       : .system(size: size, weight: .medium, design: .monospaced)
    }

    static var title: Font { display(34, relativeTo: .largeTitle) }
    static var heading: Font { display(24, relativeTo: .title2) }
    static var body: Font { text(16) }
    static var bodyStrong: Font { text(16, .semibold) }
    static var caption: Font { text(13, relativeTo: .caption) }
    static var captionStrong: Font { text(13, .semibold, relativeTo: .caption) }
    /// Small labels over groups: upper case in Paper, plain in Playground.
    static var eyebrow: Font { isPlay ? text(13, .medium, relativeTo: .caption) : text(11, .semibold, relativeTo: .caption2) }

    /// Navigation bar titles are UIKit's, so they need a `UIFont`. Nil leaves the system's.
    static func navigationFont(large: Bool) -> UIFont? {
        registerFonts
        let size: CGFloat = large ? 34 : 17
        let metrics = UIFontMetrics(forTextStyle: large ? .largeTitle : .headline)
        if isPlay {
            let system = UIFont.systemFont(ofSize: size, weight: .semibold)
            let rounded = system.fontDescriptor.withDesign(.rounded).map { UIFont(descriptor: $0, size: size) } ?? system
            return metrics.scaledFont(for: UIFont(name: "Fredoka-SemiBold", size: size) ?? rounded)
        }
        return UIFont(name: large ? "AveriaSerifLibre-BoldItalic" : "IBMPlexSans-SemiBold", size: size).map { metrics.scaledFont(for: $0) }
    }

    // MARK: Motion

    static let easeOut = Animation.timingCurve(0.16, 1, 0.3, 1, duration: 0.42)
    static let spring = Animation.spring(response: 0.38, dampingFraction: 0.62)
    static let quick = Animation.easeOut(duration: 0.18)
}

// MARK: Background

/// Paper with the brand's faint glow: purple top left, pink top right, orange
/// bottom right. In Playground, the meadow.
struct BrandBackground: View {
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        if Theme.isPlay {
            WorldScene()
                .ignoresSafeArea()
        } else {
            let strength = scheme == .dark ? 0.16 : 0.10
            ZStack {
                Theme.bg
                RadialGradient(colors: [Theme.purple.opacity(strength), .clear], center: .topLeading, startRadius: 0, endRadius: 380)
                RadialGradient(colors: [Theme.pink.opacity(strength * 0.6), .clear], center: .topTrailing, startRadius: 0, endRadius: 300)
                RadialGradient(colors: [Theme.orange.opacity(strength), .clear], center: .bottomTrailing, startRadius: 0, endRadius: 420)
            }
            .ignoresSafeArea()
        }
    }
}

extension View {
    func brandBackground() -> some View { background(BrandBackground()) }

    /// Text or a shape filled with the brand gradient.
    func brandGradient() -> some View { foregroundStyle(Theme.gradient) }

    /// A card: Liquid Glass on iOS 26, a bordered surface before that. In
    /// Playground, an opaque face on a thick edge (5 points taller for it).
    @ViewBuilder
    func card(radius: CGFloat = Theme.radius, tint: Color? = nil, interactive: Bool = false) -> some View {
        let shape = RoundedRectangle(cornerRadius: radius, style: .continuous)
        if Theme.isPlay {
            modifier(ThickCard(fill: Theme.surface, wash: tint, radius: radius))
        } else if #available(iOS 26.0, *) {
            glassEffect(interactive ? .regular.tint(tint).interactive() : .regular.tint(tint), in: shape)
        } else {
            background(shape.fill(tint.map { AnyShapeStyle($0.opacity(0.18)) } ?? AnyShapeStyle(Theme.surface)))
                .overlay(shape.strokeBorder(Theme.border, lineWidth: 1))
        }
    }

    /// A solid surface card for places glass would fight the content (the board, lists).
    @ViewBuilder
    func surfaceCard(radius: CGFloat = Theme.radius, selected: Bool = false) -> some View {
        let shape = RoundedRectangle(cornerRadius: radius, style: .continuous)
        if Theme.isPlay {
            modifier(ThickCard(fill: Theme.surface, radius: radius, selected: selected))
        } else {
            background(shape.fill(Theme.surface))
                .overlay(shape.strokeBorder(selected ? AnyShapeStyle(Theme.gradient) : AnyShapeStyle(Theme.border), lineWidth: selected ? 2 : 1))
        }
    }

    /// A capsule chip.
    @ViewBuilder
    func chip(tint: Color? = nil, interactive: Bool = false) -> some View {
        if Theme.isPlay {
            // A small piece on a 3-point edge, drawn below its frame like a shadow.
            background(Capsule().fill(tint.map { AnyShapeStyle($0.opacity(0.18)) } ?? AnyShapeStyle(.clear)))
                .background(Capsule().fill(Theme.surface))
                .background(Capsule().fill(Theme.Play.edgeColor).offset(y: 3))
        } else if #available(iOS 26.0, *) {
            glassEffect(interactive ? .regular.tint(tint).interactive() : .regular.tint(tint), in: Capsule())
        } else {
            background(Capsule().fill(tint.map { AnyShapeStyle($0.opacity(0.18)) } ?? AnyShapeStyle(Theme.surface2)))
        }
    }

    /// A label over a group: small upper case in Paper, plain in Playground.
    func eyebrow() -> some View {
        font(Theme.eyebrow).tracking(Theme.isPlay ? 0 : 1.1).textCase(Theme.isPlay ? nil : .uppercase).foregroundStyle(Theme.secondary)
    }
}

// MARK: Buttons

// Each style hands its work to a small view, so the look is read inside a view
// body and the button is redrawn when it changes.

/// The main action: an ink pill in Paper, the yellow "press me" button in
/// Playground. `large` is the 56-point version for the bottom of a screen.
struct PrimaryButtonStyle: ButtonStyle {
    var large = false

    func makeBody(configuration: Configuration) -> some View { Face(configuration: configuration, large: large) }

    private struct Face: View {
        let configuration: Configuration
        let large: Bool
        @Environment(\.isEnabled) private var enabled

        var body: some View {
            if Theme.isPlay {
                ThickEdgeFace(configuration: configuration, fill: Theme.Play.yellow, edge: Theme.Play.yellowDark, ink: Theme.Play.yellowInk,
                              height: large ? Theme.Play.buttonHeight : 48, font: Theme.text(large ? 19 : 17, .semibold))
            } else {
                configuration.label
                    .font(Theme.text(large ? 17 : 16, .semibold))
                    .foregroundStyle(Theme.bg)
                    .frame(maxWidth: .infinity, minHeight: large ? 56 : Theme.tap)
                    .padding(.horizontal, Theme.m)
                    .background(Capsule().fill(Theme.fg))
                    .opacity(enabled ? (configuration.isPressed ? 0.85 : 1) : 0.4)
                    .scaleEffect(configuration.isPressed ? 0.98 : 1)
                    .animation(Theme.quick, value: configuration.isPressed)
                    .contentShape(Capsule())
            }
        }
    }
}

/// A second action: an outlined pill in Paper, a white thick-edged button in Playground.
struct OutlineButtonStyle: ButtonStyle {
    var large = false
    var fill = true

    func makeBody(configuration: Configuration) -> some View { Face(configuration: configuration, large: large, fill: fill) }

    private struct Face: View {
        let configuration: Configuration
        let large: Bool
        let fill: Bool
        @Environment(\.isEnabled) private var enabled

        var body: some View {
            if Theme.isPlay {
                ThickEdgeFace(configuration: configuration, fill: Theme.surface, edge: Theme.Play.edgeColor, ink: Theme.fg,
                              height: large ? Theme.Play.buttonHeight : 48, expands: fill, font: Theme.text(large ? 19 : 17, .semibold))
            } else {
                configuration.label
                    .font(Theme.text(large ? 17 : 16, .semibold))
                    .foregroundStyle(Theme.fg)
                    .frame(maxWidth: fill ? .infinity : nil, minHeight: large ? 56 : Theme.tap)
                    .padding(.horizontal, Theme.m)
                    .background(Capsule().fill(Theme.surface.opacity(configuration.isPressed ? 1 : 0.6)))
                    .overlay(Capsule().strokeBorder(Theme.border, lineWidth: 1))
                    .opacity(enabled ? 1 : 0.4)
                    .contentShape(Capsule())
            }
        }
    }
}

/// The quietest action: text only, in both looks.
struct GhostButtonStyle: ButtonStyle {
    var color = Theme.secondary

    func makeBody(configuration: Configuration) -> some View { Face(configuration: configuration, color: color) }

    private struct Face: View {
        let configuration: Configuration
        let color: Color

        var body: some View {
            configuration.label
                .font(Theme.text(15, .semibold))
                .foregroundStyle(color)
                .frame(minHeight: Theme.tap)
                .padding(.horizontal, Theme.s)
                .opacity(configuration.isPressed ? 0.6 : 1)
                .contentShape(Rectangle())
        }
    }
}

extension ButtonStyle where Self == PrimaryButtonStyle {
    static var primary: PrimaryButtonStyle { .init() }
    static var primaryLarge: PrimaryButtonStyle { .init(large: true) }
}

extension ButtonStyle where Self == OutlineButtonStyle {
    static var outline: OutlineButtonStyle { .init() }
    static var outlineLarge: OutlineButtonStyle { .init(large: true) }
    /// An outlined pill that hugs its label.
    static var outlineCompact: OutlineButtonStyle { .init(fill: false) }
}

extension ButtonStyle where Self == GhostButtonStyle {
    static var ghost: GhostButtonStyle { .init() }
}

// MARK: Small shared pieces

/// A button for the corners of a screen (close, settings): a glass circle in
/// Paper, a white rounded square on an edge in Playground.
struct CircleButton: View {
    let systemImage: String
    let label: String
    let action: () -> Void

    var body: some View {
        if Theme.isPlay {
            Button(action: action) {
                Image(systemName: systemImage)
                    .font(.system(size: 17, weight: .bold))
            }
            .buttonStyle(ThickEdgeButtonStyle(fill: Theme.surface, edge: Theme.Play.lift, radius: Theme.Play.chromeRadius, depth: 4,
                                              height: Theme.tap, width: Theme.tap))
            .accessibilityLabel(label)
        } else {
            Button(action: action) {
                Image(systemName: systemImage)
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(Theme.fg)
                    .frame(width: Theme.tap, height: Theme.tap)
                    .chip(interactive: true)
            }
            .buttonStyle(.plain)
            .accessibilityLabel(label)
        }
    }
}

/// A player's coloured initial: a disc in Paper, a little block in Playground.
struct PlayerBadge: View {
    let name: String
    let index: Int
    var size: CGFloat = 28

    var body: some View {
        let initial = name.trimmingCharacters(in: .whitespaces).prefix(1).uppercased()
        if Theme.isPlay {
            BlockFace(letter: initial, kind: .tint(Theme.player(index)), side: size)
                .accessibilityHidden(true)
        } else {
            Text(initial)
                .font(Theme.letter(size * 0.46))
                .foregroundStyle(.white)
                .frame(width: size, height: size)
                .background(Circle().fill(Theme.player(index)))
                .accessibilityHidden(true)
        }
    }
}

/// A small letter tile, for the wordmark, room codes, answers and examples.
struct MiniTile: View {
    let letter: String
    var status: TileStatus?
    var size: CGFloat = 34

    var body: some View {
        if Theme.isPlay {
            BlockFace(letter: letter, status: status, side: size)
        } else {
            Text(letter.uppercased())
                .font(Theme.letter(size * 0.5))
                .foregroundStyle(status == nil ? Theme.fg : .white)
                .frame(width: size, height: size)
                .background(RoundedRectangle(cornerRadius: Theme.tileRadius).fill(status.map(Theme.tile) ?? .clear))
                .overlay(RoundedRectangle(cornerRadius: Theme.tileRadius).strokeBorder(status == nil ? Theme.tileTypedBorder : .clear, lineWidth: 2))
        }
    }
}

/// A word spelled in small tiles, read out as the word.
struct TileWord: View {
    let word: String
    var status: TileStatus? = .correct
    var size: CGFloat = 34

    var body: some View {
        HStack(spacing: max(3, size * 0.12)) {
            ForEach(Array(word.enumerated()), id: \.offset) { _, letter in
                MiniTile(letter: String(letter), status: status, size: size)
            }
        }
        .accessibilityElement()
        .accessibilityLabel(word)
    }
}

/// A toast: an ink slab that shows for a moment. Bind it to a `Toast?`.
struct ToastHost: ViewModifier {
    @Binding var toast: Toast?
    var alignment: Alignment = .top

    func body(content: Content) -> some View {
        content.overlay(alignment: alignment) {
            if let toast {
                slab(toast.text)
                    .padding(Theme.m)
                    .transition(.opacity.combined(with: .scale(scale: 0.96)))
                    .id(toast.id)
                    .task(id: toast.id) {
                        UIAccessibility.post(notification: .announcement, argument: toast.text)
                        try? await Task.sleep(for: .seconds(2.2))
                        if self.toast?.id == toast.id { self.toast = nil }
                    }
                    .allowsHitTesting(false)
            }
        }
        .animation(Theme.quick, value: toast)
    }

    @ViewBuilder
    private func slab(_ text: String) -> some View {
        if Theme.isPlay {
            let shape = RoundedRectangle(cornerRadius: Theme.Play.toastRadius, style: .continuous)
            Text(text)
                .font(Theme.text(16, .medium))
                .foregroundStyle(Theme.bg)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 18)
                .padding(.vertical, 12)
                .background(shape.fill(Theme.fg))
                .background(shape.fill(Theme.Play.lift).offset(y: Theme.Play.edge))
        } else {
            Text(text)
                .font(Theme.text(14, .semibold))
                .foregroundStyle(Theme.bg)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 14)
                .padding(.vertical, 10)
                .background(RoundedRectangle(cornerRadius: 6).fill(Theme.fg))
                .shadow(color: .black.opacity(0.18), radius: 12, y: 4)
        }
    }
}

extension View {
    func toast(_ toast: Binding<Toast?>, alignment: Alignment = .top) -> some View {
        modifier(ToastHost(toast: toast, alignment: alignment))
    }
}

extension View {
    /// Fades the last few points of scrolling content into the ground, so
    /// content that runs on under a pinned button reads as "there is more"
    /// and not as cut off.
    func scrollFade(_ ground: Color = Theme.bg, height: CGFloat = 22) -> some View {
        overlay(alignment: .bottom) {
            LinearGradient(colors: [ground.opacity(0), ground], startPoint: .top, endPoint: .bottom)
                .frame(height: height)
                .allowsHitTesting(false)
        }
    }
}
