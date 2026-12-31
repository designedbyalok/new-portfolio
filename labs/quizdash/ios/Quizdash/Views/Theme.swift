import SwiftUI
import UIKit

/// Design tokens. Text styles and semantic labels come from the system (Dynamic Type,
/// Light and Dark Mode, Increase Contrast); color comes from the chosen theme.
enum Theme {
    /// The accent chosen in Customize.
    static var accent: Color { AccentTheme.current.color }
    /// Higher contrast for links and small labels on the page.
    static var ink: Color {
        AccentTheme.current == .sunshine
            ? adaptiveColor(light: UIColor(red: 0.55, green: 0.21, blue: 0.0, alpha: 1), dark: .systemYellow)
            : accent
    }
    /// Text on the accent, above 4.5:1 for every theme in both appearances.
    static var onAccent: Color { AccentTheme.current.onAccent }
    /// The page tone behind everything: warm cream or deep warm black for Sunshine.
    static var background: Color { AccentTheme.current.canvas }
    /// Translucent surfaces so the moving gradient shows through.
    static let panel = adaptiveColor(light: UIColor(white: 1, alpha: 0.72), dark: UIColor(white: 1, alpha: 0.07))
    static let raised = adaptiveColor(light: UIColor(white: 1, alpha: 0.9), dark: UIColor(white: 1, alpha: 0.12))
    /// Fill for controls on game screens.
    static let fill = adaptiveColor(light: UIColor(white: 1, alpha: 0.7), dark: UIColor(white: 1, alpha: 0.08))
    /// A quiet thick button: its top, and the edge it sinks onto.
    static let fillSolid = adaptiveColor(light: .white, dark: UIColor(white: 0.2, alpha: 1))
    static let fillEdge = adaptiveColor(light: UIColor(red: 0.85, green: 0.81, blue: 0.76, alpha: 1), dark: UIColor(white: 0.33, alpha: 1))
    static let border = adaptiveColor(light: UIColor(white: 0, alpha: 0.08), dark: UIColor(white: 1, alpha: 0.12))
    static let win = adaptiveColor(light: UIColor(red: 0, green: 0.42, blue: 0.26, alpha: 1), dark: .systemMint)
    static let loss = adaptiveColor(light: UIColor(red: 0.74, green: 0.13, blue: 0.21, alpha: 1), dark: .systemRed)

    /// Solid verdict fills that carry white text.
    static let winFill = Color(hex: "#0B7F4C"), lossFill = Color(hex: "#C4283C")

    // 8-point spacing scale.
    static let xs: CGFloat = 4, s: CGFloat = 8, m: CGFloat = 16, l: CGFloat = 24, xl: CGFloat = 32
    /// Side margin of every screen.
    static let gutter: CGFloat = 20
    /// Card corner radius, continuous like system cards.
    static let radius: CGFloat = 22
}

/// Color themes for Customize. Sunshine, warm and playful like Headspace, is the default.
enum AccentTheme: String, CaseIterable, Identifiable {
    case sunshine, violet, ocean, mint, berry, midnight
    static let key = "accentTheme"
    static var current: AccentTheme { AccentTheme(rawValue: UserDefaults.standard.string(forKey: key) ?? "") ?? .sunshine }
    var id: String { rawValue }
    var title: String { rawValue.capitalized }

    private func rgb(_ c: (Double, Double, Double)) -> UIColor { UIColor(red: c.0, green: c.1, blue: c.2, alpha: 1) }

    /// (Dark Mode, Light Mode) accent.
    private var tones: ((Double, Double, Double), (Double, Double, Double)) {
        switch self {
        case .sunshine: ((1.00, 0.72, 0.16), (1.00, 0.62, 0.05))
        case .violet: ((0.70, 0.60, 1.00), (0.42, 0.30, 0.86))
        case .ocean: ((0.45, 0.76, 1.00), (0.10, 0.42, 0.85))
        case .mint: ((0.40, 0.90, 0.70), (0.02, 0.43, 0.32))
        case .berry: ((1.00, 0.55, 0.75), (0.80, 0.15, 0.45))
        case .midnight: ((0.82, 0.84, 0.92), (0.16, 0.17, 0.24))
        }
    }

    var color: Color { adaptiveColor(light: rgb(tones.1), dark: rgb(tones.0)) }

    /// Use dark text on bright accents and light text on deeper tones.
    var onAccent: Color {
        switch self {
        case .sunshine: adaptiveColor(light: UIColor(red: 0.17, green: 0.09, blue: 0.0, alpha: 1), dark: UIColor(red: 0.17, green: 0.09, blue: 0.0, alpha: 1))
        default: adaptiveColor(light: .white, dark: UIColor(white: 0.08, alpha: 1))
        }
    }

    var canvas: Color {
        switch self {
        case .sunshine: adaptiveColor(light: UIColor(red: 1.0, green: 0.979, blue: 0.946, alpha: 1), dark: UIColor(red: 0.056, green: 0.052, blue: 0.05, alpha: 1))
        case .midnight: adaptiveColor(light: UIColor(red: 0.95, green: 0.95, blue: 0.97, alpha: 1), dark: UIColor(red: 0.03, green: 0.03, blue: 0.05, alpha: 1))
        default: Color(uiColor: .systemGroupedBackground)
        }
    }

    /// Colors for the moving gradient backgrounds.
    var palette: [Color] {
        switch self {
        case .sunshine: [Color(hex: "#FFDC43"), Color(hex: "#FF9627"), Color(hex: "#FF5A3C"), Color(hex: "#FFD077"), Color(hex: "#7ED0FF")]
        case .violet: [Color(hex: "#8A5CFF"), Color(hex: "#3B1FA8"), Color(hex: "#FF6FD8"), Color(hex: "#5AC8FA"), Color(hex: "#B39AFF")]
        case .ocean: [Color(hex: "#2E8BFF"), Color(hex: "#00C2C7"), Color(hex: "#6E5BFF"), Color(hex: "#7FE3FF"), Color(hex: "#1B3C8C")]
        case .mint: [Color(hex: "#3DDC97"), Color(hex: "#00B4A6"), Color(hex: "#B7F36B"), Color(hex: "#5AC8FA"), Color(hex: "#0C6B58")]
        case .berry: [Color(hex: "#FF5E99"), Color(hex: "#B620E0"), Color(hex: "#FF9A62"), Color(hex: "#FFD1E8"), Color(hex: "#6A11CB")]
        case .midnight: [Color(hex: "#4B5BFF"), Color(hex: "#151A33"), Color(hex: "#9B5CFF"), Color(hex: "#2BD2FF"), Color(hex: "#0A0C14")]
        }
    }
}

/// A color with Light and Dark Mode values. Must be nonisolated: SwiftUI resolves dynamic
/// colors on its background render thread during animations (on ProMotion iPhones), and a
/// main-actor closure there stops the app with an isolation check.
nonisolated func adaptiveColor(light: UIColor, dark: UIColor) -> Color {
    Color(uiColor: UIColor { traits in traits.userInterfaceStyle == .dark ? dark : light })
}

extension Shape where Self == RoundedRectangle {
    static var card: RoundedRectangle { RoundedRectangle(cornerRadius: Theme.radius, style: .continuous) }
    static func card(_ radius: CGFloat) -> RoundedRectangle { RoundedRectangle(cornerRadius: radius, style: .continuous) }
}

extension Color {
    init(hex: String) {
        let value = UInt64(hex.trimmingCharacters(in: CharacterSet(charactersIn: "#")), radix: 16) ?? 0
        self.init(red: Double((value >> 16) & 0xff) / 255,
                  green: Double((value >> 8) & 0xff) / 255,
                  blue: Double(value & 0xff) / 255)
    }
}

extension Animation {
    /// The app's standard motion. With Reduce Motion it becomes a short fade.
    static func app(_ reduceMotion: Bool) -> Animation { reduceMotion ? .easeInOut(duration: 0.2) : .smooth(duration: 0.4) }
}

extension AnyTransition {
    /// New questions slide in from the trailing edge; with Reduce Motion they fade.
    static func question(_ reduceMotion: Bool) -> AnyTransition {
        reduceMotion ? .opacity : .asymmetric(insertion: .push(from: .trailing), removal: .opacity)
    }
}

/// Topic art: the bundled cover when there is one, otherwise the shared image pipeline.
struct ArtImage: View {
    let path: String
    var fit = false
    private var mode: ContentMode { fit ? .fit : .fill }

    var body: some View {
        if let image = Bundled.image(named: (path as NSString).lastPathComponent) {
            Image(uiImage: image).resizable().aspectRatio(contentMode: mode)
        } else {
            RemoteArt(path: path, mode: mode)
        }
    }
}

private struct RemoteArt: View {
    let path: String
    let mode: ContentMode
    @State private var image: UIImage?

    var body: some View {
        Group {
            if let image = image ?? ImagePipeline.shared.cached(path) {
                Image(uiImage: image).resizable().aspectRatio(contentMode: mode)
            } else {
                Theme.raised
            }
        }
        .task(id: path) {
            if ImagePipeline.shared.cached(path) == nil { image = await ImagePipeline.shared.image(path) }
        }
    }
}

/// A topic cover in a fixed aspect ratio, filled and clipped, tinted with the topic color while loading.
struct CoverImage: View {
    let path: String
    let color: String
    var ratio: CGFloat = 4 / 3
    var radius: CGFloat = Theme.radius

    var body: some View {
        Color(hex: color).opacity(0.25)
            .aspectRatio(ratio, contentMode: .fit)
            .overlay { ArtImage(path: path) }
            .clipShape(.card(radius))
            .accessibilityHidden(true)
    }
}

/// A question picture sized to its own shape, so flags and photos fill the frame
/// edge to edge with no bars. A fixed placeholder holds the space while it loads.
struct QuestionImage: View {
    let path: String
    let alt: String?
    var maxWidth: CGFloat = 320
    var maxHeight: CGFloat = 190
    /// This drawing has a film, as every yoga pose does.
    var film = false
    /// The film plays when this turns true, which is after the answer.
    var play = false
    @State private var image: UIImage?
    @State private var frame: UIImage?
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        Group {
            if let image = image ?? ImagePipeline.shared.cached(path) {
                // A pose has no background of its own, so it needs no frame.
                let fit = fitted(image.size), pose = LearnFiles.isPose(path)
                Image(uiImage: image)
                    .resizable()
                    .frame(width: fit.width, height: fit.height)
                    .overlay { if let frame { Image(uiImage: frame).resizable() } }
                    .clipShape(.card(12))
                    .overlay(RoundedRectangle(cornerRadius: 12, style: .continuous).strokeBorder(Theme.border, lineWidth: pose ? 0 : 0.5))
            } else {
                Theme.raised
                    .frame(width: maxWidth * 0.85, height: maxHeight)
                    .clipShape(.card(12))
            }
        }
        .accessibilityElement()
        .accessibilityLabel(alt ?? "")
        .accessibilityAddTraits(.isImage)
        .task(id: path) {
            if ImagePipeline.shared.cached(path) == nil { image = await ImagePipeline.shared.image(path) }
        }
        .task(id: play) { if play && !reduceMotion { await form() } else { frame = nil } }
    }

    /// The film is one tall picture, a frame under another. The same as web/pose.jsx.
    /// A pose unwinds quickly, then forms step by step. A drawing goes round twice.
    private func form() async {
        guard let film = LearnFiles.film(path, drawing: film), let strip = await ImagePipeline.shared.image(film)?.cgImage else { return }
        let pose = LearnFiles.isPose(path), height = pose ? strip.width * 3 / 4 : strip.width * 2 / 3, count = height > 0 ? strip.height / height : 0
        guard count > 1 else { return }
        let once = (0..<count).map { ($0, 120) }
        let first = pose ? stride(from: 0, to: count, by: 3).reversed().map { ($0, 70) } : once
        for (i, wait) in first + once {
            guard !Task.isCancelled, let part = strip.cropping(to: CGRect(x: 0, y: i * height, width: strip.width, height: height)) else { break }
            frame = UIImage(cgImage: part)
            try? await Task.sleep(for: .milliseconds(wait))
        }
        frame = nil
    }

    private func fitted(_ size: CGSize) -> CGSize {
        guard size.width > 0, size.height > 0 else { return CGSize(width: maxWidth, height: maxHeight) }
        let scale = min(maxWidth / size.width, maxHeight / size.height)
        return CGSize(width: size.width * scale, height: size.height * scale)
    }
}

/// A player's bird: Dash or Zip in twelve colours, and whatever it wears. Drawn in crayon, as on the web (see BirdPortrait).
struct AvatarView: View {
    static let count = 12
    /// The mascot's fur color, for its side of the versus screen and its score bar.
    static func color(_ index: Int) -> Color {
        Color(hex: BirdLook.palette(Look.kind(of: index))[max(0, index) % count].fur)
    }
    let index: Int
    var size: CGFloat = 44

    var body: some View {
        Group {
            if let image = BirdPortrait.image(index) { Image(uiImage: image).resizable().background(.white) } else { AvatarView.color(index) }
        }
        .frame(width: size, height: size)
        .clipShape(.circle)
        .accessibilityHidden(true)
    }
}

/// The title a player chose, under their name.
struct TitleText: View {
    let avatar: Int
    var body: some View {
        if let title = Look.title(avatar) { Text(title).lineLimit(1).minimumScaleFactor(0.8) }
    }
}

enum Bundled {
    private static var cache: [String: UIImage] = [:]
    private static var missing: Set<String> = []

    static func image(named file: String) -> UIImage? {
        if let hit = cache[file] { return hit }
        if missing.contains(file) { return nil }
        let name = (file as NSString).deletingPathExtension, ext = (file as NSString).pathExtension
        guard let url = Bundle.main.url(forResource: name, withExtension: ext),
              let image = UIImage(contentsOfFile: url.path) else {
            missing.insert(file)
            return nil
        }
        cache[file] = image
        return image
    }

    /// Unpacks pictures away from the main thread, so the first time they are drawn nothing waits.
    static func prepare(_ files: [String]) async {
        await withTaskGroup(of: (String, UIImage?).self) { group in
            for file in files {
                guard let image = image(named: file) else { continue }
                group.addTask { (file, await image.byPreparingForDisplay()) }
            }
            for await (file, image) in group { if let image { cache[file] = image } }
        }
    }
}

// MARK: Buttons

/// Full-width primary action: a glowing gradient capsule in the theme's colors.
struct PrimaryButton: View {
    let title: LocalizedStringKey
    var systemImage: String?
    let action: () -> Void

    var body: some View {
        Button { FX.play(.tap); action() } label: { label }
            .buttonStyle(GlowButtonStyle())
    }

    @ViewBuilder private var label: some View {
        if let systemImage { Label(title, systemImage: systemImage) } else { Text(title) }
    }
}

extension View {
    /// The app's primary button look, also used for share links.
    func prominentCapsule() -> some View {
        buttonStyle(GlowButtonStyle())
    }
}

/// Full-width secondary action: a glass capsule.
struct SecondaryButton: View {
    let title: LocalizedStringKey
    var systemImage: String?
    let action: () -> Void

    var body: some View {
        Button { FX.play(.tap); action() } label: {
            label
                .font(.headline)
                .fontDesign(.rounded)
                .foregroundStyle(.primary)
                .frame(maxWidth: .infinity, minHeight: 52)
                .contentShape(.capsule)
        }
        .buttonStyle(PressScale())
        .glassCapsule(interactive: true)
    }

    @ViewBuilder private var label: some View {
        if let systemImage { Label(title, systemImage: systemImage) } else { Text(title) }
    }
}

/// Round close button for full-screen game views, with a 44-point touch target.
struct CloseButton: View {
    let label: LocalizedStringKey
    let action: () -> Void

    var body: some View {
        Button { FX.play(.back); action() } label: {
            Image(systemName: "xmark")
                .font(.title3.weight(.medium))
                .dynamicTypeSize(...DynamicTypeSize.xxxLarge)
                .foregroundStyle(.primary)
                .frame(width: 44, height: 44)
                .contentShape(.circle)
        }
        .buttonStyle(.plain)
        .glassCircle()
        .accessibilityLabel(label)
    }
}

extension View {
    /// Progressive blur under the top bar as content scrolls beneath it (iOS 26 and later).
    @ViewBuilder func softTopEdge() -> some View {
        if #available(iOS 26.0, *) {
            scrollEdgeEffectStyle(.soft, for: [.top, .bottom])
        } else {
            self
        }
    }
}
