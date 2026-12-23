import SwiftUI

enum Appearance: String, CaseIterable {
    static let key = "quizdashAppearance"
    case system, light, dark
    var scheme: ColorScheme? {
        switch self { case .system: nil; case .light: .light; case .dark: .dark }
    }
    var symbol: String {
        switch self { case .system: "circle.lefthalf.filled"; case .light: "sun.max.fill"; case .dark: "moon.fill" }
    }
}

/// Refracted light across the top of the welcome screen and the side of the match card.
struct Sunrise: View {
    var card = false
    var theme = AccentTheme.current
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var still
    @Environment(\.scenePhase) private var phase

    var body: some View {
        let p = theme.palette
        let base = theme.canvas
        let dark = scheme == .dark
        let colors = card
            ? [p[3], p[0], p[1], p[0], p[1], p[2], p[1], p[2], p[3]]
            : [p[0], p[1], p[2], p[1], dark ? p[2] : p[3], p[1], base, base, base]
        ZStack {
            base
            TimelineView(.animation(minimumInterval: 1 / 24, paused: still || phase != .active)) { context in
                let t = still ? 0 : context.date.timeIntervalSinceReferenceDate
                let u = Float(0.48 + 0.2 * sin(t * 0.45))
                let v = Float(0.4 + 0.12 * cos(t * 0.61))
                MeshGradient(width: 3, height: 3, points: [
                    .init(0, 0), .init(u, 0), .init(1, 0),
                    .init(0, v), .init(u, v), .init(1, 0.65 - v / 2),
                    .init(0, 1), .init(0.5, 1), .init(1, 1)
                ], colors: colors)
            }
            HStack(spacing: 0) {
                ForEach(0..<10, id: \.self) { _ in
                    LinearGradient(colors: [.white.opacity(0.17), .clear, .black.opacity(0.055)],
                                   startPoint: .leading, endPoint: .trailing)
                }
            }
            if card {
                LinearGradient(stops: [.init(color: base.opacity(dark ? 0.96 : 0.88), location: 0),
                                       .init(color: base.opacity(dark ? 0.84 : 0.74), location: 0.39),
                                       .init(color: .clear, location: 0.83)], startPoint: .leading, endPoint: .trailing)
                LinearGradient(colors: [.clear, base.opacity(0.74)], startPoint: .center, endPoint: .bottom)
            } else {
                LinearGradient(stops: [.init(color: base.opacity(dark ? 0.02 : 0.18), location: 0.14),
                                       .init(color: base.opacity(0.96), location: 0.53),
                                       .init(color: base, location: 0.68)], startPoint: .top, endPoint: .bottom)
            }
        }
        .accessibilityHidden(true)
        .allowsHitTesting(false)
    }
}

struct Sunny: View {
    @Environment(\.accessibilityReduceMotion) private var still
    var body: some View {
        GeometryReader { g in
            let s = min(g.size.width, g.size.height)
            ZStack {
                Circle().fill(RadialGradient(colors: [.white.opacity(0.43), .clear], center: .center,
                                             startRadius: 0, endRadius: s * 0.48)).scaleEffect(1.5)
                ArtImage(path: "art/sunny.webp", fit: true)
                    .frame(width: s * 0.83)
                    .shadow(color: Color(hex: "#A33B09").opacity(0.28), radius: s * 0.07, y: s * 0.06)
                    .phaseAnimator(still ? [0.0] : [0.0, 1.0]) { face, t in
                        face.rotationEffect(.degrees(-6 + 7 * t)).offset(y: s * (0.02 - 0.05 * t))
                    } animation: { _ in .easeInOut(duration: 2.4) }
                sparkle(s * 0.15, x: -s * 0.39, y: -s * 0.29, angle: -13)
                sparkle(s * 0.12, x: s * 0.43, y: s * 0.17, angle: 11)
                sparkle(s * 0.062, x: -s * 0.48, y: s * 0.14, angle: 7)
            }
            .frame(width: s, height: s)
            .position(x: g.size.width / 2, y: g.size.height / 2)
        }
        .accessibilityHidden(true)
        .allowsHitTesting(false)
    }

    private func sparkle(_ size: CGFloat, x: CGFloat, y: CGFloat, angle: Double) -> some View {
        Image(systemName: "sparkle")
            .font(.system(size: size))
            .foregroundStyle(LinearGradient(colors: [.white, Color(hex: "#FFF4AC"), Color(hex: "#FFBA29")],
                                             startPoint: .topLeading, endPoint: .bottomTrailing))
            .shadow(color: .orange.opacity(0.38), radius: 5, y: 3)
            .phaseAnimator(still ? [1.0] : [0.78, 1.06]) { star, t in
                star.rotationEffect(.degrees(angle * t)).scaleEffect(t)
            } animation: { _ in .easeInOut(duration: 1.4 + size / 65) }
            .offset(x: x, y: y)
    }
}
