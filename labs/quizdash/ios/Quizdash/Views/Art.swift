import SwiftUI
import UIKit

// MARK: Tone

/// Shades of one topic color. Topic colors are pastels; these give the depth that
/// full-screen pages and posters need, dark enough for white text.
struct Tone: Equatable {
    let base: Color, rich: Color, deep: Color, night: Color

    init(_ hex: String) { self.init(UIColor(Color(hex: hex))) }

    init(_ color: UIColor) {
        var h: CGFloat = 0, s: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
        color.getHue(&h, saturation: &s, brightness: &b, alpha: &a)
        func shade(_ saturation: CGFloat, _ brightness: CGFloat) -> Color {
            Color(hue: h, saturation: min(1, s * saturation), brightness: brightness)
        }
        base = Color(uiColor: color)
        rich = shade(1.35, 0.82)
        deep = shade(1.4, 0.42)
        night = shade(1.3, 0.13)
    }

    static let accent = Tone("#7A3BE8")
}

// MARK: Cover format

extension Quiz {
    enum Format { case poster, tile }

    /// TV and movies use vertical covers; everything else is a square tile. Decided by category
    /// alone, so a row never mixes shapes.
    var format: Format {
        category == "TV shows" || category == "Movies" ? .poster : .tile
    }

    /// The horizontal center of interest in landscape art, so a vertical crop keeps its subject.
    var focus: CGFloat {
        switch (cover as NSString).lastPathComponent {
        case "breaking-bad.webp": 0.72
        case "game-of-thrones.webp": 0.66
        case "ted-lasso.webp": 0.68
        case "big-bang-theory.webp": 0.62
        case "seinfeld.webp": 0.50
        case "bojack-horseman.webp": 0.30
        case "shrinking.webp": 0.62
        case "star-wars.webp": 0.42
        case "new-girl.webp": 0.70
        case "bollywood.webp": 0.62
        case "tv-mix.webp": 0.37
        default: 0.5
        }
    }

    /// The real poster, when `scripts/fetch-posters.ts` has been run. Our own art otherwise.
    var poster: UIImage? { Bundled.image(named: "poster-\(id).jpg") }
    /// Four real covers in a grid, for a topic that spans many titles.
    var coverGrid: UIImage? { Bundled.image(named: "mix-\(id).jpg") }
    /// The poster without its lettering, for the full-screen page.
    var scene: UIImage? { Bundled.image(named: "scene-\(id).jpg") }

    /// A photo or painted scene rather than a cut-out icon. Photos framed by hand are 800-pixel squares. Judged from the picture itself: some
    /// topics marked landscape in the catalog only have an icon.
    var hasScene: Bool {
        guard let image = Bundled.image(named: (cover as NSString).lastPathComponent) else { return landscape }
        return image.size.width > image.size.height * 1.5 || (landscape && image.size.height >= 800)
    }
}

/// Landscape art filled into any frame around its focal point.
struct FocalArt: View {
    let quiz: Quiz

    var body: some View {
        GeometryReader { g in
            if let image = Bundled.image(named: (quiz.cover as NSString).lastPathComponent) {
                let scale = max(g.size.width / image.size.width, g.size.height / image.size.height)
                let w = image.size.width * scale, h = image.size.height * scale
                Image(uiImage: image).resizable()
                    .frame(width: w, height: h)
                    .offset(x: min(0, max(g.size.width - w, g.size.width / 2 - w * quiz.focus)), y: (g.size.height - h) / 2)
            } else {
                ArtImage(path: quiz.cover).frame(width: g.size.width, height: g.size.height)
            }
        }
        .clipped()
        .accessibilityHidden(true)
    }
}

/// Soft beams of light behind an icon.
struct Rays: Shape {
    nonisolated func path(in rect: CGRect) -> Path {
        var p = Path()
        let c = CGPoint(x: rect.midX, y: rect.midY), r = max(rect.width, rect.height)
        for i in 0..<12 {
            let a = Double(i) * .pi / 6
            p.move(to: c)
            p.addLine(to: CGPoint(x: c.x + r * cos(a - 0.12), y: c.y + r * sin(a - 0.12)))
            p.addLine(to: CGPoint(x: c.x + r * cos(a + 0.12), y: c.y + r * sin(a + 0.12)))
            p.closeSubpath()
        }
        return p
    }
}

/// A topic's cover in its own format: poster or tile. Set the width; the shape follows.
struct TopicCover: View {
    let quiz: Quiz
    let width: CGFloat

    private var height: CGFloat { quiz.format == .tile ? width : width * 1.5 }
    private var shape: AnyShape {
        switch quiz.format {
        case .poster: AnyShape(RoundedRectangle(cornerRadius: width * 0.12, style: .continuous))
        case .tile: AnyShape(RoundedRectangle(cornerRadius: width * 0.24, style: .continuous))
        }
    }

    var body: some View {
        let tone = Tone(quiz.color)
        ZStack {
            if let poster = quiz.poster ?? quiz.coverGrid { Image(uiImage: poster).resizable().scaledToFill().frame(width: width, height: height) }
            else if quiz.hasScene { FocalArt(quiz: quiz) } else { Illustration(quiz: quiz, tone: tone, width: width) }
            if quiz.format != .tile && quiz.poster == nil { PosterTitle(title: quiz.title, width: width, tone: tone) }
        }
        .frame(width: width, height: height)
        .clipShape(shape)
        .overlay {
            shape.stroke(LinearGradient(colors: [.white.opacity(0.55), .white.opacity(0.08)], startPoint: .top, endPoint: .bottom), lineWidth: 1)
        }
        .shadow(color: tone.deep.opacity(0.28), radius: width * 0.07, y: width * 0.05)
        .accessibilityHidden(true)
    }
}

private struct Illustration: View {
    let quiz: Quiz
    let tone: Tone
    let width: CGFloat

    var body: some View {
        let tall = quiz.format != .tile
        ZStack {
            LinearGradient(colors: tall ? [tone.rich, tone.deep] : [tone.base, tone.rich], startPoint: .top, endPoint: .bottom)
            if tall { Rays().fill(.white.opacity(0.08)).offset(y: -width * 0.2) }
            Circle().fill(RadialGradient(colors: [.white.opacity(0.5), .clear], center: .center, startRadius: 0, endRadius: width * 0.5))
                .frame(width: width, height: width).offset(y: tall ? -width * 0.2 : 0)
            ArtImage(path: quiz.cover, fit: true)
                .frame(width: width * (tall ? 0.72 : 0.68), height: width * (tall ? 0.72 : 0.68))
                .shadow(color: tone.night.opacity(0.4), radius: width * 0.06, y: width * 0.05)
                .offset(y: tall ? -width * 0.2 : 0)
        }
    }
}

private struct PosterTitle: View {
    let title: String
    let width: CGFloat
    let tone: Tone

    var body: some View {
        VStack {
            Spacer(minLength: 0)
            Text(title.uppercased())
                .font(.system(size: width * 0.15, weight: .black)).fontWidth(.condensed)
                .foregroundStyle(.white)
                .multilineTextAlignment(.center)
                .lineLimit(3).minimumScaleFactor(0.6)
                .shadow(color: .black.opacity(0.5), radius: 3, y: 1)
                .padding(.horizontal, width * 0.07).padding(.bottom, width * 0.1).padding(.top, width * 0.5)
                .frame(maxWidth: .infinity)
                .background {
                    LinearGradient(stops: [.init(color: .clear, location: 0), .init(color: tone.night.opacity(0.85), location: 0.65),
                                           .init(color: tone.night, location: 1)], startPoint: .top, endPoint: .bottom)
                }
        }
    }
}

// MARK: Backdrops

/// The full-screen world of a topic: its scene fading into its color, or its color lit from above.
struct TopicBackdrop: View {
    let quiz: Quiz?
    /// Strong for topic pages; quiet behind questions, so the prompt leads.
    var vivid = true

    var body: some View {
        let tone = quiz.map { Tone($0.color) } ?? .accent
        ZStack(alignment: .top) {
            LinearGradient(colors: vivid ? [tone.rich, tone.deep, tone.night] : [tone.deep, tone.night, tone.night], startPoint: .top, endPoint: .bottom)
            if let quiz, quiz.hasScene {
                GeometryReader { g in
                    Group {
                        if let scene = quiz.scene {
                            Color.clear.overlay(alignment: .top) { Image(uiImage: scene).resizable().scaledToFill() }.clipped()
                        } else {
                            FocalArt(quiz: quiz)
                        }
                    }
                        .frame(width: g.size.width, height: g.size.height * (vivid ? (quiz.scene == nil ? 0.56 : 0.64) : 0.66))
                        .blur(radius: vivid ? 0 : 26, opaque: true)
                        .opacity(vivid ? 1 : 0.38)
                        // Keeps the title readable over bright art.
                        .overlay { if vivid { LinearGradient(stops: [.init(color: .clear, location: 0.4), .init(color: tone.deep.opacity(0.8), location: 0.78)], startPoint: .top, endPoint: .bottom) } }
                        .mask(LinearGradient(stops: [.init(color: .white, location: 0.45), .init(color: .clear, location: 1)], startPoint: .top, endPoint: .bottom))
                    if vivid { LinearGradient(colors: [.black.opacity(0.4), .clear], startPoint: .top, endPoint: .bottom).frame(height: 130) }
                }
            } else {
                GeometryReader { g in
                    if vivid { Rays().fill(.white.opacity(0.05)).frame(height: g.size.height * 0.6) }
                    RadialGradient(colors: [tone.base.opacity(vivid ? 0.65 : 0.28), .clear], center: UnitPoint(x: 0.5, y: 0.26), startRadius: 0, endRadius: g.size.width * 0.85)
                }
            }
        }
        .ignoresSafeArea()
        .accessibilityHidden(true)
    }
}

/// An icon that hangs in the air. Still with Reduce Motion.
struct FloatingIcon: View {
    let path: String
    let size: CGFloat
    @Environment(\.accessibilityReduceMotion) private var still

    var body: some View {
        ArtImage(path: path, fit: true)
            .frame(width: size, height: size)
            .shadow(color: .black.opacity(0.35), radius: size * 0.09, y: size * 0.09)
            .phaseAnimator(still ? [0.0] : [0.0, 1.0]) { icon, t in
                icon.rotationEffect(.degrees(-3 + 6 * t)).offset(y: size * (0.03 - 0.06 * t))
            } animation: { _ in .easeInOut(duration: 2.6) }
            .accessibilityHidden(true)
    }
}

// MARK: Rings and glass

/// A mascot inside a ring that fills toward the next level.
struct LevelRing: View {
    let avatar: Int
    let progress: Double
    var size: CGFloat = 36

    var body: some View {
        let line = max(2.5, size * 0.055)
        AvatarView(index: avatar, size: size - line * 3)
            .frame(width: size, height: size)
            .background { Circle().inset(by: line / 2).stroke(Color.primary.opacity(0.14), lineWidth: line) }
            .overlay {
                Circle().inset(by: line / 2).trim(from: 0, to: max(0.03, progress))
                    .stroke(Theme.accent, style: StrokeStyle(lineWidth: line, lineCap: .round)).rotationEffect(.degrees(-90))
            }
    }
}

extension View {
    /// An interactive glass circle for icon buttons.
    func glassCircle() -> some View {
        modifier(ArenaCircleSurface())
    }
    @ViewBuilder func realGlassCircle() -> some View {
        if #available(iOS 26.0, *) { glassEffect(.regular.interactive(), in: .circle) }
        else { background(.ultraThinMaterial, in: .circle).overlay(Circle().strokeBorder(Theme.border, lineWidth: 0.75)) }
    }

    /// Content fades under a bar that floats at the bottom.
    func floatingBar<Bar: View>(@ViewBuilder _ bar: () -> Bar) -> some View {
        modifier(FloatingBar(bar: bar()))
    }
}

/// Actions pinned over the end of a scroll. In a game the page's own colour fades in behind them; elsewhere the system blurs.
private struct FloatingBar<Bar: View>: ViewModifier {
    @Environment(\.arena) private var arena
    let bar: Bar

    func body(content: Content) -> some View {
        if let arena {
            content.safeAreaInset(edge: .bottom, spacing: 0) {
                bar.padding(.top, 26).background(alignment: .top) {
                    LinearGradient(stops: [.init(color: arena.bg.opacity(0), location: 0), .init(color: arena.bg, location: 0.24)], startPoint: .top, endPoint: .bottom)
                        .padding(.horizontal, -60).ignoresSafeArea()
                }
            }
        } else if #available(iOS 26.0, *) { content.safeAreaBar(edge: .bottom) { bar } }
        else { content.safeAreaInset(edge: .bottom) { bar } }
    }
}

/// Lets neighboring glass shapes blend into each other.
struct GlassGroup<Content: View>: View {
    var spacing: CGFloat = 12
    @ViewBuilder var content: Content
    var body: some View {
        if #available(iOS 26.0, *) { GlassEffectContainer(spacing: spacing) { content } } else { content }
    }
}
