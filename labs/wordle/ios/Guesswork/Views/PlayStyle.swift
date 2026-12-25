import SwiftUI

// The Playground look's building blocks: everything you can press is a flat
// face standing on a hard edge, and pressing it pushes the face down onto that
// edge. Colours and sizes are in `Theme.Play`.

// MARK: Thick-edge button

/// A flat face over a hard edge. Pressing moves the face down all but one
/// point of the edge; with Reduce Motion it dims instead.
///
/// The edge is part of the button's frame, so the button is `depth` taller
/// than `height` and nothing below it is overlapped.
struct ThickEdgeButtonStyle: ButtonStyle {
    var fill: Color = Theme.surface
    var edge: Color = Theme.Play.edgeColor
    var ink: Color = Theme.fg
    var radius: CGFloat = Theme.Play.buttonRadius
    var depth: CGFloat = Theme.Play.edge
    /// The least height of the face.
    var height: CGFloat = Theme.Play.buttonHeight
    /// A fixed width for the face (square corner buttons). Nil sizes to the label or the space.
    var width: CGFloat?
    /// Fill the width on offer. Ignored when `width` is set.
    var expands = true
    var font: Font?

    func makeBody(configuration: Configuration) -> some View {
        ThickEdgeFace(configuration: configuration, fill: fill, edge: edge, ink: ink, radius: radius, depth: depth,
                      height: height, width: width, expands: expands, font: font)
    }
}

extension ButtonStyle where Self == ThickEdgeButtonStyle {
    /// A white thick-edged button.
    static var thickEdge: ThickEdgeButtonStyle { .init() }
    static func thickEdge(fill: Color, edge: Color, ink: Color = Theme.fg) -> ThickEdgeButtonStyle {
        .init(fill: fill, edge: edge, ink: ink)
    }
}

/// The drawing behind `ThickEdgeButtonStyle` and the Playground forms of the
/// primary and outline styles.
struct ThickEdgeFace: View {
    let configuration: ButtonStyleConfiguration
    var fill: Color = Theme.surface
    var edge: Color = Theme.Play.edgeColor
    var ink: Color = Theme.fg
    var radius: CGFloat = Theme.Play.buttonRadius
    var depth: CGFloat = Theme.Play.edge
    var height: CGFloat = Theme.Play.buttonHeight
    var width: CGFloat?
    var expands = true
    var font: Font?
    @Environment(\.isEnabled) private var enabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: radius, style: .continuous)
        let pressed = configuration.isPressed
        configuration.label
            .font(font ?? Theme.Play.text(18, .semibold))
            .foregroundStyle(ink)
            .multilineTextAlignment(.center)
            .frame(maxWidth: width == nil && expands ? .infinity : nil, minHeight: height)
            .padding(.horizontal, width == nil ? Theme.m : 0)
            .frame(width: width)
            .background(shape.fill(fill))
            .opacity(reduceMotion && pressed ? 0.7 : 1)
            .offset(y: pressed && !reduceMotion ? max(depth - 1, 0) : 0)
            .background(shape.fill(edge).offset(y: depth))
            .padding(.bottom, depth)
            .opacity(enabled ? 1 : 0.45)
            .animation(Theme.Play.press, value: pressed)
            .contentShape(shape)
    }
}

// MARK: Thick card

/// A card's face on its edge. Selected, the face takes a purple wash and ring
/// and the edge turns purple.
struct ThickCard: ViewModifier {
    var fill: Color = Theme.surface
    /// A colour washed over the face at 18%, like a tinted glass card in Paper.
    var wash: Color?
    var edge: Color = Theme.Play.edgeColor
    var radius: CGFloat = Theme.radius
    var depth: CGFloat = Theme.Play.edge
    var selected = false

    func body(content: Content) -> some View {
        let shape = RoundedRectangle(cornerRadius: radius, style: .continuous)
        content
            .background {
                if selected {
                    shape.fill(LinearGradient(colors: [Theme.Play.selectedTop, Theme.Play.selectedBottom], startPoint: .top, endPoint: .bottom))
                    shape.strokeBorder(Theme.Play.purple, lineWidth: 3)
                } else {
                    shape.fill(fill)
                    if let wash { shape.fill(wash.opacity(0.18)) }
                }
            }
            .background(shape.fill(selected ? Theme.Play.purpleDark : edge).offset(y: depth))
            .padding(.bottom, depth)
    }
}

extension View {
    /// An opaque card on a thick edge. The edge is inside the view's frame,
    /// which grows by `depth` at the bottom.
    func thickCard(fill: Color = Theme.surface, edge: Color = Theme.Play.edgeColor, radius: CGFloat = Theme.radius,
                   depth: CGFloat = Theme.Play.edge, selected: Bool = false) -> some View {
        modifier(ThickCard(fill: fill, edge: edge, radius: radius, depth: depth, selected: selected))
    }

    /// The ground of a Playground bottom card: lilac with round top corners
    /// and a soft lip, running under the home indicator. No scrim, no handle.
    func playSheetBackground(radius: CGFloat = Theme.Play.sheetRadius) -> some View {
        let shape = UnevenRoundedRectangle(topLeadingRadius: radius, topTrailingRadius: radius, style: .continuous)
        return background {
            ZStack {
                shape.fill(Theme.Play.sheetLip).offset(y: -6)
                shape.fill(Theme.Play.lilac)
            }
            .ignoresSafeArea(edges: .bottom)
        }
    }
}

// MARK: Block

/// What a letter block is made of.
enum BlockKind: Equatable {
    /// An empty slot in the row being typed.
    case glass
    /// A typed letter with no colour yet.
    case typed
    case correct, present, absent
    /// The logo, the words above sheets, and the answer when a round is lost.
    case purple
    /// The level number.
    case gold
    /// Any colour, with white ink: a player's block.
    case tint(Color)

    init(_ status: TileStatus?) {
        switch status {
        case .correct: self = .correct
        case .present: self = .present
        case .absent: self = .absent
        case nil: self = .typed
        }
    }

    var fill: Color {
        switch self {
        case .glass: Theme.Play.glass
        case .typed: Theme.Play.typed
        case .correct: Theme.Play.tile(.correct)
        case .present: Theme.Play.tile(.present)
        case .absent: Theme.Play.tile(.absent)
        case .purple: Theme.Play.purple
        case .gold: Theme.Play.gold
        case .tint(let color): color
        }
    }

    /// The darker side under the face. Glass has none.
    var edge: Color {
        switch self {
        case .glass: .clear
        case .typed: Theme.Play.typedEdge
        case .correct: Theme.Play.tileEdge(.correct)
        case .present: Theme.Play.tileEdge(.present)
        case .absent: Theme.Play.tileEdge(.absent)
        case .purple: Theme.Play.purpleDark
        case .gold: Theme.Play.goldDark
        case .tint(let color): color
        }
    }

    var ink: Color {
        switch self {
        case .glass: Theme.Play.purple.opacity(0.62)
        case .typed: Theme.Play.ink
        case .present: Theme.Play.presentInk
        case .gold: Theme.Play.goldInk
        case .correct, .absent, .purple, .tint: .white
        }
    }
}

/// The flat block: a rounded face with a pale top and a shaded foot, standing
/// on its darker side. It fills a `side` by `side` square, edge included, so it
/// drops in wherever a flat tile was.
struct BlockFace: View {
    let letter: String
    let kind: BlockKind
    let side: CGFloat

    init(letter: String, kind: BlockKind, side: CGFloat) {
        self.letter = letter
        self.kind = kind
        self.side = side
    }

    init(letter: String, status: TileStatus?, side: CGFloat) {
        self.init(letter: letter, kind: BlockKind(status), side: side)
    }

    /// How much of the side shows under a block of this size.
    static func depth(for side: CGFloat) -> CGFloat { max(2, (side * 0.07).rounded()) }

    var body: some View {
        let depth = kind == .glass ? 0 : Self.depth(for: side)
        let height = side - depth
        let radius = side * 0.18
        let shape = RoundedRectangle(cornerRadius: radius, style: .continuous)
        ZStack {
            if kind == .glass {
                shape.fill(kind.fill)
                shape.strokeBorder(.white.opacity(0.5), lineWidth: 1)
            } else {
                shape.fill(kind.edge).offset(y: depth)
                // A player's block has no darker colour of its own: shade the same one.
                if case .tint = kind { shape.fill(.black.opacity(0.24)).offset(y: depth) }
                shape.fill(kind.fill)
                BlockRim(radius: radius, shift: height * 0.09).fill(Theme.Play.blockShade)
                BlockRim(radius: radius, shift: -height * 0.05).fill(Theme.Play.blockShine)
            }
            Text(letter.uppercased())
                .font(Theme.Play.letter(height * 0.62))
                .foregroundStyle(kind.ink)
                .lineLimit(1)
                .minimumScaleFactor(0.5)
                .padding(.horizontal, height * 0.08)
        }
        .frame(width: side, height: height)
        .frame(width: side, height: side, alignment: .top)
    }
}

/// The sliver of a rounded square left when the same square, moved up by
/// `shift`, is cut out of it: the shaded foot (positive) or the lit top (negative).
private struct BlockRim: Shape {
    let radius: CGFloat
    let shift: CGFloat

    nonisolated func path(in rect: CGRect) -> Path {
        let shape = RoundedRectangle(cornerRadius: radius, style: .continuous)
        return shape.path(in: rect).subtracting(shape.path(in: rect.offsetBy(dx: 0, dy: -shift)))
    }
}
