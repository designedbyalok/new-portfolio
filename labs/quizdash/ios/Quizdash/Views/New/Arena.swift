import SwiftUI

/// The colours of a game on screen: one flat topic colour, text in its ink, and white things you press.
/// The same rules as `.arena` in public/game.css. Set once at the root of a game; everything inside reads it.
nonisolated struct ArenaColors: Equatable, Sendable {
    let bg: Color
    let ink: Color
    /// The darker side of something you press.
    let edge: Color
}
extension ArenaColors {
    init(_ paint: Paint) { self.init(bg: paint.bg, ink: paint.ink, edge: paint.bg.mix(with: .black, by: 0.38)) }
}

private nonisolated struct ArenaKey: EnvironmentKey { static let defaultValue: ArenaColors? = nil }
extension EnvironmentValues {
    /// Nil outside a game.
    nonisolated var arena: ArenaColors? {
        get { self[ArenaKey.self] }
        set { self[ArenaKey.self] = newValue }
    }
}

/// The ink of the game around it, or white where there is none.
nonisolated struct ArenaInk: ShapeStyle {
    var alpha = 1.0
    func opacity(_ value: Double) -> ArenaInk { ArenaInk(alpha: alpha * value) }
    func resolve(in environment: EnvironmentValues) -> Color { (environment.arena?.ink ?? .white).opacity(alpha) }
}
extension ShapeStyle where Self == ArenaInk {
    nonisolated static var arena: ArenaInk { ArenaInk() }
}

extension View {
    /// Puts a game on its topic's colour.
    func arena(_ paint: Paint) -> some View {
        foregroundStyle(paint.ink)
            .tint(paint.ink)
            .environment(\.arena, ArenaColors(paint))
            .environment(\.colorScheme, paint.dark ? .dark : .light)
    }
    /// White, with dark text, whatever the colour behind it.
    func arenaCard(_ radius: CGFloat = 24) -> some View {
        foregroundStyle(Color(hex: "#15141a")).tint(Color(hex: "#15141a"))
            .background(.white, in: .card(radius))
            .environment(\.colorScheme, .light)
            .environment(\.arena, nil)
    }
}

/// A white button with a thick edge that it sinks onto when pressed.
struct ArenaPress: ButtonStyle {
    let edge: Color
    var radius: CGFloat = 20

    func makeBody(configuration: Configuration) -> some View {
        let down = configuration.isPressed
        configuration.label
            .font(.system(size: 18, weight: .heavy))
            .foregroundStyle(Color(hex: "#15141a"))
            .frame(maxWidth: .infinity, minHeight: 56)
            .background(.white, in: .card(radius))
            .offset(y: down ? 5 : 0)
            .background { RoundedRectangle.card(radius).fill(edge).offset(y: 5) }
            .padding(.bottom, 5)
            .compositingGroup()
            .animation(.snappy(duration: 0.1), value: down)
    }
}

/// The app's glass surfaces turn into flat washes of ink inside a game.
struct ArenaCardSurface: ViewModifier {
    @Environment(\.arena) private var arena
    let radius: CGFloat
    let tint: Color?
    func body(content: Content) -> some View {
        if arena != nil { content.background(.arena.opacity(0.15), in: .card(radius)) } else { content.realGlassCard(radius: radius, tint: tint) }
    }
}
struct ArenaCapsuleSurface: ViewModifier {
    @Environment(\.arena) private var arena
    let tint: Color?
    let interactive: Bool
    func body(content: Content) -> some View {
        if arena != nil { content.background(.arena.opacity(0.15), in: .capsule) } else { content.realGlassCapsule(tint: tint, interactive: interactive) }
    }
}
struct ArenaCircleSurface: ViewModifier {
    @Environment(\.arena) private var arena
    func body(content: Content) -> some View {
        if arena != nil { content.background(.arena.opacity(0.15), in: .circle) } else { content.realGlassCircle() }
    }
}

extension View {
    /// A verdict after a question: on white, so green and red read on any colour.
    @ViewBuilder func verdict(_ shown: Bool) -> some View {
        if shown {
            padding(.horizontal, 16).padding(.vertical, 8).background(.white, in: .capsule).environment(\.colorScheme, .light)
                .transition(.scale(scale: 0.7).combined(with: .opacity))
        } else { self }
    }
}
