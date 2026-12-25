import SwiftUI

// Small pieces the Playground game screen floats over the meadow. Nothing is
// written straight on the sky: every label sits on one of these.

extension View {
    /// A white card floating on the scene: a face on the translucent "lift" edge.
    /// The edge is inside the frame, which grows by `depth` at the bottom.
    func skyCard(radius: CGFloat = 18, depth: CGFloat = 4, selected: Bool = false) -> some View {
        thickCard(fill: Theme.surface, edge: Theme.Play.lift, radius: radius, depth: depth, selected: selected)
    }

    /// A white capsule floating on the scene, on a 3-point edge inside its frame.
    func skyChip() -> some View {
        background(Capsule().fill(Theme.surface))
            .background(Capsule().fill(Theme.Play.lift).offset(y: 3))
            .padding(.bottom, 3)
    }

    /// The face of a small square chrome button, for labels that are not a
    /// `Button` (a `Menu`): white, rounded, on the lift edge. 44 by 48 points.
    func skySquare() -> some View {
        let shape = RoundedRectangle(cornerRadius: Theme.Play.chromeRadius, style: .continuous)
        return foregroundStyle(Theme.fg)
            .frame(width: Theme.tap, height: Theme.tap)
            .background(shape.fill(Theme.surface))
            .background(shape.fill(Theme.Play.lift).offset(y: 4))
            .padding(.bottom, 4)
            .contentShape(Rectangle())
    }

    /// The player to move bobs gently (the web's `yourGo`). Still under Reduce Motion.
    func yourGo(_ active: Bool) -> some View {
        modifier(YourGo(active: active))
    }
}

extension ButtonStyle where Self == ThickEdgeButtonStyle {
    /// A small square button in the game's chrome rows: white on the lift edge.
    static var skySmall: ThickEdgeButtonStyle {
        .init(fill: Theme.surface, edge: Theme.Play.lift, radius: 13, depth: 3, height: 38, width: 38)
    }
}

private struct YourGo: ViewModifier {
    let active: Bool
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var up = false

    func body(content: Content) -> some View {
        let lifted = active && up && !reduceMotion
        content
            .scaleEffect(lifted ? 1.06 : 1)
            .offset(y: lifted ? -2 : 0)
            .animation(active && !reduceMotion ? .easeInOut(duration: 0.55).repeatForever(autoreverses: true) : .easeOut(duration: 0.2), value: lifted)
            .onChange(of: active, initial: true) { _, active in up = active }
    }
}
