import CoreImage
import JavaScriptCore
import SwiftUI

/// The drawn bird that stands for a player, drawn from the web's own code so both always match.
/// bird-portrait.js turns an avatar number into an SVG of simple shapes, and this paints them once per look.
enum BirdPortrait {
    private static let cache = NSCache<NSString, UIImage>()
    private static let script: JSContext? = {
        guard let url = Bundle.main.url(forResource: "bird-portrait", withExtension: "js"), let code = try? String(contentsOf: url, encoding: .utf8),
              let context = JSContext() else { return nil }
        context.evaluateScript(code)
        return context
    }()
    private static func ask(_ name: String, _ avatar: Int) -> String? {
        script?.objectForKeyedSubscript(name)?.call(withArguments: [avatar])?.toString()
    }

    /// The round face used everywhere.
    static func image(_ avatar: Int) -> UIImage? { picture("portrait", avatar, width: 132) }
    /// The bird ready for a face-off, in the pieces the versus screen moves: `contender` in web/bird-art.js says what they are.
    /// Drawn one at a time, so nothing on screen stutters meanwhile.
    static func pieces(_ avatar: Int, red: Bool, karate: Bool) async -> [String: UIImage] {
        guard let text = script?.objectForKeyedSubscript("pieces")?.call(withArguments: [avatar, red, karate])?.toString(),
              let drawings = try? JSONDecoder().decode([String: String].self, from: Data(text.utf8)) else { return [:] }
        var all: [String: UIImage] = [:]
        for (name, svg) in drawings {
            guard !Task.isCancelled else { return [:] }
            all[name] = picture(svg, key: "\(name) \(avatar) \(red) \(karate)", width: 250, grain: true)
            await Task.yield()
        }
        return all
    }
    /// All of it at once, for an outline of someone who has not arrived.
    static func outline(_ avatar: Int, karate: Bool) -> UIImage? {
        let key = "outline \(avatar) \(karate)"
        if let hit = cache.object(forKey: key as NSString) { return hit }
        return script?.objectForKeyedSubscript("outline")?.call(withArguments: [avatar, karate])?.toString().flatMap { picture($0, key: key, width: 250) }
    }
    /// Facing you with a smile, for a player's own page.
    static func standing(_ avatar: Int) -> UIImage? { picture("standing", avatar, width: 240) }
    /// The title a player earned, or what their bird is known for.
    static func billing(_ avatar: Int) -> String { ask("billing", avatar) ?? "" }
    /// The colour of the band a player stands on in the versus screen.
    static func band(_ avatar: Int) -> Color {
        let parts = (ask("band", avatar) ?? "#ffc93d").split(separator: " ").map(String.init), colour = Color(hex: parts[0])
        return parts.count > 1 ? colour.mix(with: .white, by: 0.54) : colour
    }

    private static func picture(_ kind: String, _ avatar: Int, width: CGFloat) -> UIImage? {
        let key = "\(kind) \(avatar)"
        if let hit = cache.object(forKey: key as NSString) { return hit }
        return ask(kind, avatar).flatMap { picture($0, key: key, width: width, grain: true) }
    }

    private static func picture(_ svg: String, key: String, width: CGFloat, grain: Bool = false) -> UIImage? {
        if let hit = cache.object(forKey: key as NSString) { return hit }
        guard svg.hasPrefix("<svg") else { return nil }
        // viewBox="x y width height"
        let view = svg.components(separatedBy: "viewBox=\"").dropFirst().first?.prefix { $0 != "\"" }.split(separator: " ").compactMap { Double($0) } ?? []
        guard view.count == 4 else { return nil }
        let box = CGRect(x: view[0], y: view[1], width: view[2], height: view[3]), k = width / box.width
        var image = UIGraphicsImageRenderer(size: CGSize(width: width, height: box.height * k)).image { renderer in
            renderer.cgContext.scaleBy(x: k, y: k)
            renderer.cgContext.translateBy(x: -box.minX, y: -box.minY)
            let painter = Painter(context: renderer.cgContext)
            let parser = XMLParser(data: Data(svg.utf8))
            parser.delegate = painter
            parser.parse()
        }
        if grain { image = Crayon.drawn(image) }
        cache.setObject(image, forKey: key as NSString)
        return image
    }

    /// The crayon grain of the pictures, for a drawing made in the app: wobbly edges, with specks of paper showing through. scripts/scenes.ts makes the noise.
    private enum Crayon {
        // No colour matching: the noise holds plain numbers, with the middle meaning "stay where you are".
        private static let context = CIContext(options: [.workingColorSpace: NSNull(), .outputColorSpace: NSNull()])
        private static func noise(_ name: String, _ k: CGFloat) -> CIImage? {
            guard let picture = Bundled.image(named: name)?.cgImage else { return nil }
            return CIImage(cgImage: picture, options: [.colorSpace: NSNull()]).transformed(by: CGAffineTransform(scaleX: k, y: k))
                .applyingFilter("CIAffineTile", parameters: ["inputTransform": CGAffineTransform.identity])
        }
        static func drawn(_ image: UIImage) -> UIImage {
            let k = image.scale / 2.4
            guard let flat = image.cgImage, let bend = noise("bout-bend.webp", k), let holes = noise("bout-holes.webp", k) else { return image }
            let whole = CIImage(cgImage: flat, options: [.colorSpace: NSNull()])
            let bent = whole.clampedToExtent().applyingFilter("CIDisplacementDistortion", parameters: ["inputDisplacementImage": bend, kCIInputScaleKey: 13 * image.scale])
                .applyingFilter("CISourceOutCompositing", parameters: [kCIInputBackgroundImageKey: holes])
            guard let made = context.createCGImage(bent, from: whole.extent, format: .RGBA8, colorSpace: flat.colorSpace) else { return image }
            return UIImage(cgImage: made, scale: image.scale, orientation: .up)
        }
    }

    private final class Painter: NSObject, XMLParserDelegate {
        private let context: CGContext
        /// Strokes set on a group, for the shapes inside it.
        private var groups: [[String: String]] = [[:]]
        init(context: CGContext) { self.context = context }

        func parser(_ parser: XMLParser, didStartElement tag: String, namespaceURI: String?, qualifiedName: String?, attributes own: [String: String]) {
            guard tag != "svg" else { return }
            context.saveGState()
            let a = own.merging((groups.last ?? [:]).filter { $0.key.hasPrefix("stroke") }) { mine, _ in mine }
            groups.append(a)
            if let transform = a["transform"] { apply(transform) }
            func n(_ key: String) -> CGFloat { a[key].flatMap { Double($0) } ?? 0 }
            let path: CGPath? = switch tag {
            case "path": a["d"].map { Path(svg: $0).cgPath }
            case "circle": CGPath(ellipseIn: CGRect(x: n("cx") - n("r"), y: n("cy") - n("r"), width: 2 * n("r"), height: 2 * n("r")), transform: nil)
            case "ellipse": CGPath(ellipseIn: CGRect(x: n("cx") - n("rx"), y: n("cy") - n("ry"), width: 2 * n("rx"), height: 2 * n("ry")), transform: nil)
            case "rect":
                CGPath(roundedRect: CGRect(x: n("x"), y: n("y"), width: n("width"), height: n("height")),
                       cornerWidth: min(n("rx"), n("width") / 2), cornerHeight: min(n("rx"), n("height") / 2), transform: nil)
            default: nil
            }
            guard let path else { return }
            if let fill = Self.colour(a["fill"] ?? "#000") {
                context.setFillColor(fill); context.addPath(path); context.fillPath()
            }
            if let stroke = a["stroke"].flatMap(Self.colour) {
                context.setStrokeColor(stroke)
                context.setLineWidth(a["stroke-width"] == nil ? 1 : n("stroke-width"))
                context.setLineCap(a["stroke-linecap"] == "round" ? .round : .butt)
                context.setLineJoin(a["stroke-linejoin"] == "round" ? .round : .miter)
                context.addPath(path); context.strokePath()
            }
        }

        func parser(_ parser: XMLParser, didEndElement tag: String, namespaceURI: String?, qualifiedName: String?) {
            if tag != "svg" { context.restoreGState(); groups.removeLast() }
        }

        /// translate, scale and rotate, in the order they are written.
        private func apply(_ text: String) {
            for part in text.split(separator: ")") {
                let pieces = part.split(separator: "(")
                guard pieces.count == 2 else { continue }
                let v = pieces[1].split { $0 == " " || $0 == "," }.compactMap { Double($0).map { CGFloat($0) } }
                guard let first = v.first else { continue }
                switch pieces[0].trimmingCharacters(in: .whitespaces) {
                case "translate": context.translateBy(x: first, y: v.count > 1 ? v[1] : 0)
                case "scale": context.scaleBy(x: first, y: v.count > 1 ? v[1] : first)
                case "rotate":
                    if v.count == 3 { context.translateBy(x: v[1], y: v[2]) }
                    context.rotate(by: first * .pi / 180)
                    if v.count == 3 { context.translateBy(x: -v[1], y: -v[2]) }
                default: break
                }
            }
        }

        /// #rgb, #rrggbb or either with alpha.
        private static func colour(_ text: String) -> CGColor? {
            guard text.hasPrefix("#") else { return nil }
            var h = String(text.dropFirst())
            if h.count <= 4 { h = h.map { "\($0)\($0)" }.joined() }
            if h.count == 6 { h += "ff" }
            guard h.count == 8, let v = UInt32(h, radix: 16) else { return nil }
            return CGColor(srgbRed: CGFloat(v >> 24 & 255) / 255, green: CGFloat(v >> 16 & 255) / 255, blue: CGFloat(v >> 8 & 255) / 255, alpha: CGFloat(v & 255) / 255)
        }
    }
}
