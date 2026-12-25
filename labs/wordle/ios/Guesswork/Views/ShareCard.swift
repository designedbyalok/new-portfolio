import SwiftUI
import CoreTransferable
import UniformTypeIdentifiers

// The streak card: the same picture the web game draws on a canvas
// (public/share-card.js), drawn here with the same numbers so the two match.
// Spoiler-free: it shows how the day went, never the words.

enum ShareCardFormat: String, CaseIterable, Identifiable {
    /// 1080×1920, for stories and statuses.
    case story
    /// 1080×1350, for feeds and chats. Drops the Today panel.
    case post

    var id: String { rawValue }
    var title: String { rawValue.capitalized }
    var size: CGSize { CGSize(width: 1080, height: self == .story ? 1920 : 1350) }
}

/// What the card shows.
struct ShareCardData: Equatable {
    let streak: Int
    let best: Int
    let played: Int
    let themes: Int
    let week: [DailyDay]
    let result: DailyResult

    init(summary: DailySummary, result: DailyResult) {
        streak = summary.streak
        best = summary.best
        played = summary.played
        themes = summary.themes
        week = summary.week
        self.result = result
    }
}

/// The words that go with the card, and the link that lands on today's thread.
enum DailyShare {
    static var url: URL {
        var parts = URLComponents(url: Config.publicSite, resolvingAgainstBaseURL: false)!
        parts.path = "/"
        parts.queryItems = [URLQueryItem(name: "play", value: "daily")]
        return parts.url!
    }

    static func text(streak: Int, result: DailyResult) -> String {
        let squares = result.slots.map { $0 == "won" ? "🟩" : "⬛" }.joined()
        let lead = streak > 1 ? "\(streak)-day streak on Guesswork's Daily Thread 🔥" : "I cracked today's Daily Thread on Guesswork"
        return [lead,
                "\(squares)  Theme \(result.themeCorrect ? "✓" : "✗")",
                "Five words, one hidden theme. Can you name today's?",
                url.absoluteString].joined(separator: "\n")
    }
}

/// The rendered card as a PNG file for the share sheet.
nonisolated struct ShareCardImage: Transferable, Sendable {
    let png: Data
    let fileName: String

    static var transferRepresentation: some TransferRepresentation {
        DataRepresentation(exportedContentType: .png) { $0.png }
            .suggestedFileName { $0.fileName }
    }
}

// MARK: The card

/// The card is Paper's whichever look the app is in, so the brand's colours
/// and faces are fixed here and not read from the look-aware `Theme`.
private enum Brand {
    static let purple = Color(hex: 0x8C5AE2)
    static let pink = Color(hex: 0xFF1597)
    static let orange = Color(hex: 0xFF892A)

    private static func face(_ name: String, _ size: CGFloat) -> Font? {
        // Reading any `Theme` font registers the bundled files first.
        _ = Theme.body
        return UIFont(name: name, size: size) != nil ? .custom(name, size: size) : nil
    }

    static func text(_ size: CGFloat, _ weight: Font.Weight = .regular) -> Font {
        let name = switch weight {
        case .bold, .heavy, .black, .semibold: "IBMPlexSans-SemiBold"
        case .medium: "IBMPlexSans-Medium"
        default: "IBMPlexSans-Regular"
        }
        return face(name, size) ?? .system(size: size, weight: weight)
    }

    static func display(_ size: CGFloat) -> Font {
        face("AveriaSerifLibre-BoldItalic", size) ?? .system(size: size, weight: .bold, design: .serif).italic()
    }
}

/// The card, drawn in a 1080-wide space and scaled to whatever width it is given.
/// It keeps its own dark palette whatever the device theme.
struct DailyShareCard: View {
    let data: ShareCardData
    let format: ShareCardFormat

    private enum Ink {
        static let bg = Color(hex: 0x1B1917)
        static let cream = Color(hex: 0xFCF2E1)
        static let dim = cream.opacity(0.62)
        static let faint = cream.opacity(0.38)
        static let line = cream.opacity(0.12)
        static let panel = cream.opacity(0.05)
        static let correct = Color(hex: 0x5F9E5A)
        static let present = Color(hex: 0xC9A23C)
        static let absent = Color(hex: 0x4A4540)
        static let named = Color(hex: 0x8FD18A)
        static let brand = Gradient(stops: [.init(color: Brand.purple, location: 0), .init(color: Brand.pink, location: 0.55),
                                            .init(color: Brand.orange, location: 1)])
    }

    /// Where each piece sits, top to bottom, for the two formats.
    private struct Layout {
        let mark, tile, eyebrow, line, number, numberSize, label, week, weekTile, today, todayHeight, stats, cta, url: CGFloat

        static let story = Layout(mark: 150, tile: 74, eyebrow: 330, line: 410, number: 800, numberSize: 420, label: 900,
                                  week: 1010, weekTile: 104, today: 1250, todayHeight: 250, stats: 1600, cta: 1790, url: 1848)
        static let post = Layout(mark: 96, tile: 62, eyebrow: 222, line: 286, number: 600, numberSize: 330, label: 680,
                                 week: 760, weekTile: 92, today: 0, todayHeight: 0, stats: 1060, cta: 1220, url: 1272)
    }

    private enum Align { case left, center, right }

    private let width: CGFloat = 1080

    var body: some View {
        Canvas(opaque: true) { context, size in
            var context = context
            let scale = size.width / width
            context.scaleBy(x: scale, y: scale)
            draw(in: &context)
        }
        .aspectRatio(format.size.width / format.size.height, contentMode: .fit)
        // Sizes are in card pixels: text must not follow the reader's text size.
        .dynamicTypeSize(.large)
        .environment(\.colorScheme, .dark)
        .accessibilityElement()
        .accessibilityAddTraits(.isImage)
        .accessibilityLabel("Your Guesswork streak card")
        .accessibilityValue(summary)
    }

    private var summary: String {
        let solved = "\(data.result.solved) of 5 words, theme \(data.result.themeCorrect ? "named" : "missed")"
        return "Daily Thread \(data.result.number). \(data.streak) day streak. \(solved)."
    }

    private func draw(in context: inout GraphicsContext) {
        let layout = format == .story ? Layout.story : Layout.post
        let height = format.size.height
        let mid = width / 2

        // Warm dark ground with the brand glow.
        context.fill(Path(CGRect(x: 0, y: 0, width: width, height: height)), with: .color(Ink.bg))
        glow(&context, at: .zero, radius: height * 0.62, color: Brand.purple, alpha: 0.55, height: height)
        glow(&context, at: CGPoint(x: width, y: height), radius: height * 0.6, color: Brand.orange, alpha: 0.42, height: height)
        glow(&context, at: CGPoint(x: width * 0.85, y: height * 0.28), radius: height * 0.32, color: Brand.pink, alpha: 0.22, height: height)

        wordmark(&context, y: layout.mark, size: layout.tile)

        text(&context, "DAILY THREAD #\(data.result.number)", x: mid, y: layout.eyebrow,
             font: Brand.text(30, .semibold), color: Ink.dim, spacing: 8)
        text(&context, data.streak > 1 ? "I've cracked the daily thread" : "I cracked today's thread", x: mid, y: layout.line,
             font: Brand.text(40, .medium))

        // The streak, big, in the brand gradient with a pink glow behind it.
        let numberFont = Brand.display(layout.numberSize)
        let numberWidth = measure(context, String(data.streak), font: numberFont).width
        context.drawLayer { glowLayer in
            glowLayer.addFilter(.shadow(color: Brand.pink.opacity(0.35), radius: 40))
            glowLayer.drawLayer { layer in
                text(&layer, String(data.streak), x: mid, y: layout.number, font: numberFont, color: .white)
                layer.blendMode = .sourceIn
                layer.fill(Path(CGRect(x: 0, y: 0, width: width, height: height)),
                           with: .linearGradient(Ink.brand, startPoint: CGPoint(x: mid - numberWidth / 2, y: 0),
                                                 endPoint: CGPoint(x: mid + numberWidth / 2, y: 0)))
            }
        }
        text(&context, data.streak == 1 ? "day streak, day one" : "day streak", x: mid, y: layout.label, font: Brand.display(64))

        weekRow(&context, y: layout.week, size: layout.weekTile)
        if layout.todayHeight > 0 { todayPanel(&context, y: layout.today, height: layout.todayHeight) }
        stats(&context, y: layout.stats)

        text(&context, "Five words. One hidden theme. Your turn.", x: mid, y: layout.cta, font: Brand.text(36, .medium))
        context.drawLayer { layer in
            text(&layer, "guesswork.designedbyalok.com", x: mid, y: layout.url, font: Brand.text(32, .semibold), color: .white)
            layer.blendMode = .sourceIn
            layer.fill(Path(CGRect(x: 0, y: layout.url - 60, width: width, height: 100)),
                       with: .linearGradient(Ink.brand, startPoint: CGPoint(x: mid - 260, y: 0), endPoint: CGPoint(x: mid + 260, y: 0)))
        }
    }

    // MARK: Pieces

    private func glow(_ context: inout GraphicsContext, at center: CGPoint, radius: CGFloat, color: Color, alpha: Double, height: CGFloat) {
        context.fill(Path(CGRect(x: 0, y: 0, width: width, height: height)),
                     with: .radialGradient(Gradient(colors: [color.opacity(alpha), color.opacity(0)]),
                                           center: center, startRadius: 0, endRadius: radius))
    }

    private func measure(_ context: GraphicsContext, _ string: String, font: Font) -> CGSize {
        context.resolve(Text(string).font(font)).measure(in: CGSize(width: 4000, height: 4000))
    }

    /// Draws one line with its baseline at `y`, as a canvas does.
    private func text(_ context: inout GraphicsContext, _ string: String, x: CGFloat, y: CGFloat, font: Font,
                      color: Color = Ink.cream, align: Align = .center, spacing: CGFloat = 0) {
        let resolved = context.resolve(Text(string).font(font).tracking(spacing).foregroundStyle(color))
        let box = CGSize(width: 4000, height: 4000)
        let size = resolved.measure(in: box)
        let left = switch align {
        case .left: x
        case .center: x - size.width / 2
        case .right: x - size.width
        }
        context.draw(resolved, at: CGPoint(x: left, y: y - resolved.firstBaseline(in: box)), anchor: .topLeading)
    }

    private func rounded(_ x: CGFloat, _ y: CGFloat, _ width: CGFloat, _ height: CGFloat, _ radius: CGFloat) -> Path {
        Path(roundedRect: CGRect(x: x, y: y, width: width, height: height), cornerRadius: radius)
    }

    private func wordmark(_ context: inout GraphicsContext, y: CGFloat, size: CGFloat) {
        let letters = Array("GUESSWORK")
        let kinds: [Color] = [Ink.correct, Ink.absent, Ink.present, Ink.correct, Ink.correct, Ink.absent, Ink.correct, Ink.present, Ink.correct]
        let gap = (size * 0.13).rounded()
        var x = (width - CGFloat(letters.count) * size - CGFloat(letters.count - 1) * gap) / 2
        for (letter, kind) in zip(letters, kinds) {
            context.fill(rounded(x, y, size, size, size * 0.16), with: .color(kind))
            text(&context, String(letter), x: x + size / 2, y: y + size * 0.69,
                 font: Brand.text((size * 0.52).rounded(), .semibold), color: .white)
            x += size + gap
        }
    }

    private func weekRow(_ context: inout GraphicsContext, y: CGFloat, size: CGFloat) {
        let gap = (size * 0.18).rounded()
        var x = (width - CGFloat(data.week.count) * size - CGFloat(data.week.count - 1) * gap) / 2
        for day in data.week {
            text(&context, day.label, x: x + size / 2, y: y, font: Brand.text((size * 0.27).rounded(), .medium),
                 color: day.isToday ? Ink.cream : Ink.faint)
            let top = y + size * 0.28
            switch day.state {
            case .named, .played:
                context.fill(rounded(x, top, size, size, size * 0.18), with: .color(day.state == .named ? Ink.correct : Ink.present))
                let mark = size * 0.5
                let center = CGPoint(x: x + size / 2, y: top + size / 2)
                var check = Path()
                check.move(to: CGPoint(x: center.x - mark * 0.28, y: center.y + mark * 0.02))
                check.addLine(to: CGPoint(x: center.x - mark * 0.06, y: center.y + mark * 0.24))
                check.addLine(to: CGPoint(x: center.x + mark * 0.3, y: center.y - mark * 0.22))
                context.stroke(check, with: .color(.white), style: StrokeStyle(lineWidth: mark * 0.14, lineCap: .round, lineJoin: .round))
            case .missed, .before:
                let stroke = day.isToday ? Ink.cream : Ink.cream.opacity(day.state == .missed ? 0.22 : 0.1)
                context.stroke(rounded(x + 1.5, top + 1.5, size - 3, size - 3, size * 0.18), with: .color(stroke),
                               lineWidth: day.isToday ? 4 : 3)
            }
            x += size + gap
        }
    }

    private func todayPanel(_ context: inout GraphicsContext, y: CGFloat, height: CGFloat) {
        let panelWidth: CGFloat = 860
        let left = (width - panelWidth) / 2
        context.fill(rounded(left, y, panelWidth, height, 36), with: .color(Ink.panel))
        context.stroke(rounded(left + 1, y + 1, panelWidth - 2, height - 2, 36), with: .color(Ink.line), lineWidth: 2)

        text(&context, "TODAY · #\(data.result.number)", x: left + 56, y: y + 74,
             font: Brand.text(26, .semibold), color: Ink.dim, align: .left, spacing: 5)
        // Five rising bars: 4 to 8 letters, green when solved.
        let base = y + height - 56
        for (index, slot) in data.result.slots.enumerated() {
            let barHeight = 52 + CGFloat(index) * 22
            context.fill(rounded(left + 56 + CGFloat(index) * 62, base - barHeight, 46, barHeight, 10),
                         with: .color(slot == "won" ? Ink.correct : Ink.absent))
        }
        let right = left + panelWidth - 56
        text(&context, "\(data.result.solved)/5 words", x: right, y: y + 120, font: Brand.display(64), align: .right)
        text(&context, data.result.themeCorrect ? "Theme named ✓" : "Theme missed", x: right, y: y + 182,
             font: Brand.text(34, .medium), color: data.result.themeCorrect ? Ink.named : Ink.dim, align: .right)
    }

    private func stats(_ context: inout GraphicsContext, y: CGFloat) {
        let columns = [(String(data.best), "best streak"),
                       (String(data.played), data.played == 1 ? "day played" : "days played"),
                       (String(data.themes), data.themes == 1 ? "theme named" : "themes named")]
        let columnWidth: CGFloat = 300
        let start = (width - columnWidth * 3) / 2
        for (index, column) in columns.enumerated() {
            let center = start + columnWidth * CGFloat(index) + columnWidth / 2
            text(&context, column.0, x: center, y: y, font: Brand.display(78))
            text(&context, column.1, x: center, y: y + 50, font: Brand.text(28, .medium), color: Ink.dim)
            if index > 0 {
                context.fill(Path(CGRect(x: start + columnWidth * CGFloat(index), y: y - 70, width: 2, height: 120)), with: .color(Ink.line))
            }
        }
    }

    /// The card as a picture, exactly 1080 pixels wide.
    func image() -> UIImage? {
        let renderer = ImageRenderer(content: frame(width: format.size.width, height: format.size.height))
        renderer.scale = 1
        renderer.isOpaque = true
        return renderer.uiImage
    }
}

// MARK: The sheet

/// Share a finished Daily Thread: pick a shape, then send the picture and a line of text.
struct DailyShareSheet: View {
    let result: DailyResult

    @Environment(StatsStore.self) private var stats
    @Environment(\.dismiss) private var dismiss
    @State private var format = ShareCardFormat.story
    @State private var rendered: Rendered?
    @State private var toast: Toast?

    private struct Rendered {
        let file: ShareCardImage
        let preview: Image
    }

    private var data: ShareCardData { ShareCardData(summary: stats.dailySummary, result: result) }
    private var title: String { data.streak > 1 ? "\(data.streak)-day streak" : "Share your thread" }
    private var message: String { DailyShare.text(streak: data.streak, result: result) }

    var body: some View {
        VStack(spacing: Theme.m) {
            HStack {
                Text(title)
                    .font(Theme.heading)
                    .foregroundStyle(Theme.fg)
                    .accessibilityAddTraits(.isHeader)
                Spacer()
                CircleButton(systemImage: "xmark", label: "Close") { dismiss() }
            }

            DailyShareCard(data: data, format: format)
                .clipShape(RoundedRectangle(cornerRadius: Theme.radius, style: .continuous))
                // Playground has no soft shadows: the dark card stands on the lilac as it is.
                .shadow(color: .black.opacity(Theme.isPlay ? 0 : 0.25), radius: 18, y: 8)
                .frame(maxHeight: .infinity)
                .animation(Theme.easeOut, value: format)

            Picker("Card format", selection: $format) {
                ForEach(ShareCardFormat.allCases) { Text($0.title).tag($0) }
            }
            .pickerStyle(.segmented)
            .frame(maxWidth: 220)

            VStack(spacing: Theme.s) {
                if let rendered {
                    ShareLink(item: rendered.file, subject: Text("Guesswork"), message: Text(message),
                              preview: SharePreview(title, image: rendered.preview)) {
                        Label("Share", systemImage: "square.and.arrow.up")
                    }
                    .buttonStyle(.primaryLarge)
                } else {
                    // As tall as the button it stands in for.
                    ProgressView().frame(minHeight: Theme.isPlay ? Theme.Play.buttonHeight + Theme.Play.edge : 56)
                }
                Button("Copy the message") {
                    UIPasteboard.general.string = message
                    FX.play(.tap)
                    toast = Toast(text: "Copied")
                }
                .buttonStyle(.ghost)
                Text("Anyone who taps your link lands on today's thread.")
                    .font(Theme.caption)
                    .foregroundStyle(Theme.secondary)
                    .multilineTextAlignment(.center)
            }
        }
        .padding(Theme.m)
        .sheetGround()
        .toast($toast)
        // Rendering is quick, but it is still kept out of the first frame.
        .task(id: format) {
            rendered = nil
            guard let image = DailyShareCard(data: data, format: format).image(), let png = image.pngData() else { return }
            rendered = Rendered(file: ShareCardImage(png: png, fileName: "guesswork-streak-\(format.rawValue).png"),
                                preview: Image(uiImage: image))
        }
        .presentationDetents([.large])
        .presentationDragIndicator(.visible)
    }
}

#Preview("Share sheet") {
    Color.clear.sheet(isPresented: .constant(true)) {
        DailyShareSheet(result: DailyResult(number: 12, slots: ["won", "won", "revealed", "won", "won"],
                                            guesses: [3, 4, 0, 5, 6], themeCorrect: true, theme: "Nature"))
            .environment(StatsStore.shared)
    }
}

#Preview("Post card") {
    let week = ["S", "M", "T", "W", "T", "F", "S"].enumerated().map { index, label in
        DailyDay(date: "2026-12-\(19 + index)", label: label, isToday: index == 6,
                 state: index == 2 ? .missed : index.isMultiple(of: 2) ? .named : .played)
    }
    let result = DailyResult(number: 12, slots: ["won", "won", "revealed", "won", "won"], guesses: [3, 4, 0, 5, 6],
                             themeCorrect: false, theme: "Nature")
    return DailyShareCard(data: ShareCardData(summary: DailySummary(streak: 4, best: 6, played: 9, themes: 5, week: week), result: result),
                          format: .post)
        .padding()
}
