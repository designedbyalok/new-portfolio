import SwiftUI

// MARK: Moving gradient

/// A slowly breathing mesh gradient in the theme's colors, behind every screen.
/// Points drift on sine waves; with Reduce Motion it holds still.
struct MeshBackground: View {
    var colors: [Color] = AccentTheme.current.palette
    /// How strongly the colors show over the page tone.
    var strength: Double = 1
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        ZStack {
            Theme.background
            TimelineView(.animation(minimumInterval: 1 / 15, paused: reduceMotion)) { context in
                let t = reduceMotion ? 0 : context.date.timeIntervalSinceReferenceDate
                MeshGradient(width: 3, height: 3, points: points(t), colors: meshColors, smoothsColors: true)
            }
            .opacity((scheme == .dark ? 0.33 : 0.26) * strength)
            .mask(LinearGradient(colors: [.white, .white.opacity(0.24), .white.opacity(0.66)], startPoint: .top, endPoint: .bottom))
        }
        .ignoresSafeArea()
        .accessibilityHidden(true)
    }

    private var meshColors: [Color] {
        let c = colors.isEmpty ? [Theme.accent] : colors
        let base = Theme.background
        return [c[0], base, c[1 % c.count],
                base, c[2 % c.count], base,
                c[3 % c.count], base, c[4 % c.count]]
    }

    private func points(_ t: Double) -> [SIMD2<Float>] {
        func wobble(_ x: Double, _ y: Double, _ s: Double) -> SIMD2<Float> {
            SIMD2(Float(x + 0.08 * sin(t * 0.35 + s)), Float(y + 0.08 * cos(t * 0.3 + s * 1.3)))
        }
        return [SIMD2(0, 0), SIMD2(0.5, 0), SIMD2(1, 0),
                wobble(0, 0.5, 1).clampedX0, wobble(0.5, 0.5, 2), wobble(1, 0.5, 3).clampedX1,
                SIMD2(0, 1), SIMD2(0.5, 1), SIMD2(1, 1)]
    }
}

private extension SIMD2 where Scalar == Float {
    var clampedX0: SIMD2<Float> { SIMD2(0, y) }
    var clampedX1: SIMD2<Float> { SIMD2(1, y) }
}

// MARK: Glass

extension View {
    /// Liquid Glass on iOS 26 and later, a frosted material before that.
    func glassCard(radius: CGFloat = Theme.radius, tint: Color? = nil) -> some View {
        modifier(ArenaCardSurface(radius: radius, tint: tint))
    }
    func glassCapsule(tint: Color? = nil, interactive: Bool = false) -> some View {
        modifier(ArenaCapsuleSurface(tint: tint, interactive: interactive))
    }

    @ViewBuilder func realGlassCard(radius: CGFloat, tint: Color?) -> some View {
        let shape = RoundedRectangle(cornerRadius: radius, style: .continuous)
        if #available(iOS 26.0, *) {
            glassEffect(tint.map { Glass.regular.tint($0.opacity(0.22)) } ?? .regular, in: shape)
        } else {
            background(.ultraThinMaterial, in: shape)
                .overlay(shape.strokeBorder(Theme.border, lineWidth: 0.75))
        }
    }

    @ViewBuilder func realGlassCapsule(tint: Color?, interactive: Bool) -> some View {
        if #available(iOS 26.0, *) {
            let glass = tint.map { Glass.regular.tint($0.opacity(0.3)) } ?? .regular
            glassEffect(interactive ? glass.interactive() : glass, in: .capsule)
        } else {
            background(.ultraThinMaterial, in: .capsule)
                .overlay(Capsule().strokeBorder(Theme.border, lineWidth: 0.75))
        }
    }
}

// MARK: Glow

/// A capsule with a tinted fill, a gradient edge and a soft glow of its color.
/// Unselected, it drops the color for a neutral fill so the selected one stands out.
struct GlowPill<Content: View>: View {
    let color: Color
    var selected = true
    @ViewBuilder var content: Content

    var body: some View {
        content
            .font(.subheadline.weight(.semibold))
            .padding(.horizontal, 14)
            .frame(minHeight: 36)
            .background {
                if selected {
                    Capsule().fill(LinearGradient(colors: [color.opacity(0.15), color.opacity(0.5)], startPoint: .top, endPoint: .bottom))
                } else {
                    Capsule().fill(Color.primary.opacity(0.06))
                }
            }
            .overlay {
                if selected {
                    Capsule().strokeBorder(LinearGradient(colors: [color, color.opacity(0.4)], startPoint: .top, endPoint: .bottom), lineWidth: 1.5)
                } else {
                    Capsule().strokeBorder(Color.primary.opacity(0.1), lineWidth: 1)
                }
            }
            .shadow(color: color.opacity(selected ? 0.23 : 0), radius: 6)
    }
}

/// The main call to action: a glowing gradient capsule in the theme's colors.
struct GlowButtonStyle: PrimitiveButtonStyle {
    @Environment(\.arena) private var arena

    @ViewBuilder func makeBody(configuration: Configuration) -> some View {
        if let arena { Button(configuration).buttonStyle(ArenaPress(edge: arena.edge)) } else { Button(configuration).buttonStyle(Glow()) }
    }
}

private struct Glow: ButtonStyle {
    private var colors: [Color] {
        AccentTheme.current == .sunshine
            ? [Color(hex: "#FFDE53"), Color(hex: "#FFAF22"), Color(hex: "#FF8922")]
            : [Theme.accent, Theme.accent.opacity(0.92)]
    }

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .fontDesign(.rounded)
            .foregroundStyle(Theme.onAccent)
            .frame(maxWidth: .infinity, minHeight: 54)
            .background(LinearGradient(colors: colors, startPoint: .topLeading, endPoint: .bottomTrailing), in: .capsule)
            .overlay(Capsule().strokeBorder(LinearGradient(colors: [.white.opacity(0.72), .clear, .black.opacity(0.1)], startPoint: .top, endPoint: .bottom), lineWidth: 1.5))
            .shadow(color: colors.last!.opacity(0.25), radius: configuration.isPressed ? 6 : 16, y: configuration.isPressed ? 2 : 8)
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .animation(.snappy(duration: 0.2), value: configuration.isPressed)
    }
}

// MARK: Medal

/// A glossy level medal, after Apple Music's milestones: a shimmering rim in the topic's
/// colors, a dark face, progress ticks and the level number glowing in the middle.
struct Medal: View {
    let level: Int
    let colors: [Color]
    /// Progress toward the next level, 0 to 1.
    var progress: Double = 0
    var size: CGFloat = 96
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var spin = 0.0

    var body: some View {
        let rim = colors.isEmpty ? [Theme.accent] : colors
        ZStack {
            Circle()
                .fill(AngularGradient(colors: rim + [rim[0]], center: .center, angle: .degrees(spin)))
                .shadow(color: rim[0].opacity(0.55), radius: size * 0.12)
            Circle()
                .inset(by: size * 0.075)
                .fill(RadialGradient(colors: [Color(white: 0.2), Color(white: 0.03)], center: UnitPoint(x: 0.35, y: 0.3),
                                     startRadius: 0, endRadius: size * 0.6))
            ForEach(0..<24, id: \.self) { i in
                Capsule()
                    .fill(Double(i) / 24 < progress ? rim[i % rim.count] : Color.white.opacity(0.14))
                    .frame(width: size * 0.022, height: size * 0.07)
                    .offset(y: -size * 0.33)
                    .rotationEffect(.degrees(Double(i) * 15))
            }
            Text("\(level)")
                .font(.system(size: size * 0.32, weight: .heavy, design: .rounded))
                .monospacedDigit()
                .foregroundStyle(LinearGradient(colors: [.white, rim[0]], startPoint: .top, endPoint: .bottom))
                .shadow(color: rim[0].opacity(0.9), radius: size * 0.06)
            Ellipse()
                .fill(LinearGradient(colors: [.white.opacity(0.35), .clear], startPoint: .top, endPoint: .bottom))
                .frame(width: size * 0.6, height: size * 0.28)
                .offset(x: -size * 0.08, y: -size * 0.28)
                .blendMode(.screen)
        }
        .frame(width: size, height: size)
        .onAppear {
            guard !reduceMotion else { return }
            withAnimation(.linear(duration: 14).repeatForever(autoreverses: false)) { spin = 360 }
        }
        .accessibilityElement()
        .accessibilityLabel("Level \(level)")
    }
}
