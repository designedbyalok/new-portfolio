import SwiftUI

// The Playground keyboard's parts: a mechanical keycap (a top face on a
// darker skirt, standing on a hard edge it is pressed down onto) and the
// lilac case the keys sit in.

/// The colours of one keycap.
struct KeyCapLook: Equatable {
    var skirt: Color
    var top: Color
    var edge: Color
    var ink: Color
    /// A letter that is not in the word: the cap sits low, on a thin edge.
    var sunk = false

    /// A white cap.
    static var plain: KeyCapLook {
        KeyCapLook(skirt: Theme.Play.cap, top: Theme.Play.capTop, edge: Theme.Play.capDark, ink: Theme.keyText)
    }

    /// The yellow Enter cap, once the row is full.
    static var enter: KeyCapLook {
        KeyCapLook(skirt: Theme.Play.enterCap, top: Theme.Play.yellow, edge: Theme.Play.yellowDark, ink: Theme.Play.yellowInk)
    }

    /// A letter key, in the colour the board has found for it.
    static func letter(_ status: TileStatus?) -> KeyCapLook {
        switch status {
        case nil:
            return plain
        case .absent:
            return KeyCapLook(skirt: Theme.Play.keyAbsentCap, top: Theme.Play.keyAbsentTop, edge: Theme.Play.keyCaseDark,
                              ink: Theme.Play.keyAbsentInk, sunk: true)
        case .correct, .present:
            let status = status ?? .correct
            let fill = Theme.Play.tile(status)
            return KeyCapLook(skirt: fill.mix(with: .black, by: status == .correct ? 0.12 : 0.1), top: fill,
                              edge: Theme.Play.tileEdge(status), ink: Theme.tileInk(status))
        }
    }
}

/// One keycap. It fills the frame it is given; the bottom `Theme.Play.edge`
/// points of that frame are the edge the cap travels down when pressed.
struct KeyCap<Label: View>: View {
    let look: KeyCapLook
    let pressed: Bool
    /// The keyboard cannot be used right now: the legend fades, the cap stays.
    var dimmed = false
    @ViewBuilder var label: Label

    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let depth = Theme.Play.edge
        // A sunk cap rests lower, with less of its edge showing.
        let rest: CGFloat = look.sunk ? 3 : 0
        let travel = pressed && !reduceMotion ? min(Theme.Play.travel, depth - rest - 1) : 0
        let shape = RoundedRectangle(cornerRadius: Theme.keyRadius, style: .continuous)
        let side = look.skirt.mix(with: look.edge, by: 0.55)
        ZStack {
            shape.fill(look.edge).padding(.top, rest)
            ZStack {
                shape.fill(LinearGradient(stops: [.init(color: side, location: 0), .init(color: look.skirt, location: 0.14),
                                                  .init(color: look.skirt, location: 0.86), .init(color: side, location: 1)],
                                          startPoint: .leading, endPoint: .trailing))
                KeyCapTop(color: look.top)
                    .padding(EdgeInsets(top: 2, leading: 3, bottom: 6, trailing: 3))
                label
                    .foregroundStyle(look.ink)
                    .opacity(dimmed ? 0.45 : 1)
                    .padding(.bottom, 4)
            }
            .padding(.bottom, depth)
            .offset(y: rest + travel)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .opacity(pressed && reduceMotion ? 0.7 : 1)
        // Down at once, back up a touch slower.
        .animation(pressed ? .linear(duration: 0.03) : .easeOut(duration: 0.07), value: pressed)
    }
}

/// The face you touch: a little lighter toward the bottom, with a lit top line.
private struct KeyCapTop: View {
    let color: Color

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: 7, style: .continuous)
        shape
            .fill(LinearGradient(stops: [.init(color: color, location: 0.45), .init(color: color.mix(with: .white, by: 0.22), location: 1)],
                                 startPoint: .top, endPoint: .bottom))
            .overlay {
                shape.strokeBorder(.white.opacity(0.55), lineWidth: 1)
                    .mask(alignment: .top) { Rectangle().frame(height: 4) }
            }
    }
}

/// The lilac case the keys sit in: round top corners, a lit top line and a
/// soft lip above. Extend it under the home indicator at the call site.
struct KeyCase: View {
    var body: some View {
        let radius = Theme.Play.keyCaseRadius
        let shape = UnevenRoundedRectangle(topLeadingRadius: radius, topTrailingRadius: radius, style: .continuous)
        ZStack {
            shape.fill(Theme.Play.sheetLip).offset(y: -7)
            ZStack {
                shape.fill(Theme.Play.keyCase.mix(with: .white, by: 0.35))
                shape.fill(LinearGradient(colors: [Theme.Play.keyCase, Theme.Play.keyCase.mix(with: Theme.Play.keyCaseDark, by: 0.2)],
                                          startPoint: .top, endPoint: .bottom))
                    .offset(y: 3)
            }
            .clipShape(shape)
        }
        .accessibilityHidden(true)
    }
}

#if DEBUG
#Preview("Keycaps") {
    HStack(spacing: 4) {
        KeyCap(look: .plain, pressed: false) { Text("Q") }
        KeyCap(look: .plain, pressed: true) { Text("W") }
        KeyCap(look: .letter(.correct), pressed: false) { Text("E") }
        KeyCap(look: .letter(.present), pressed: false) { Text("R") }
        KeyCap(look: .letter(.absent), pressed: false) { Text("T") }
        KeyCap(look: .enter, pressed: false) { Text("Enter").font(Theme.Play.text(15, .semibold)) }
            .frame(width: 96)
    }
    .font(Theme.Play.text(18, .semibold))
    .frame(height: 52)
    .padding(12)
    .background { KeyCase() }
    .padding(.top, 60)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom)
    .brandBackground()
}
#endif
