import SwiftUI
import WebKit

/// What the bird is feeling and doing. A new `turn` plays it again.
struct BirdAct: Equatable {
    var turn = 0
    var mood = "happy"
    var move: String? = "wave"
}

/// The live 3D bird: the same one the website draws, carried inside the app. There is only ever one, which steps from
/// screen to screen (see BirdStage). The screen it leaves keeps its picture, and gets it back afterwards.
struct BirdView: UIViewRepresentable {
    /// The look to wear, as an avatar number.
    let look: Int
    var act = BirdAct()
    /// How much of the bird to frame: "tall" leaves room to jump, "yes" fits it head to shoes, "head" and "face" come closer.
    var whole = "tall"
    /// Strolls on the spot.
    var walk = false
    /// False while this screen is covered but still in place, such as Home behind another tab.
    var active = true
    var tapped: () -> Void = {}

    func makeUIView(context: Context) -> BirdPerch {
        let perch = BirdPerch()
        perch.wish = wish
        perch.tapped = tapped
        return perch
    }

    func updateUIView(_ perch: BirdPerch, context: Context) {
        perch.tapped = tapped
        if perch.wish != wish { perch.wish = wish }
    }

    private var wish: BirdPerch.Wish { .init(look: look, act: act, whole: whole, walk: walk, active: active) }
}

/// A place on a screen where the bird can stand.
final class BirdPerch: UIView {
    struct Wish: Equatable {
        var look = 0
        var act = BirdAct()
        var whole = "tall"
        var walk = false
        var active = true
    }
    var wish = Wish() {
        didSet { if window != nil { BirdStage.shared.changed(self, from: oldValue) } }
    }
    var tapped: () -> Void = {}
    /// What the bird looked like here when it left.
    private var picture: UIView?

    override init(frame: CGRect) {
        super.init(frame: frame)
        isAccessibilityElement = false
        accessibilityElementsHidden = true
    }
    required init?(coder: NSCoder) { fatalError("Not used") }

    override func didMoveToWindow() {
        super.didMoveToWindow()
        if window == nil { BirdStage.shared.left(self) } else if wish.active { BirdStage.shared.stand(on: self) }
    }
    override func layoutSubviews() {
        super.layoutSubviews()
        for view in subviews { view.frame = bounds }
    }

    func keep(_ view: UIView?) {
        picture?.removeFromSuperview()
        picture = view
        if let view { addSubview(view); view.frame = bounds }
    }
}

/// Keeps the one live bird and moves it to whichever screen wants it last.
/// Making a bird takes a second or two and drawing two at once is too much for a phone, so it is made once, behind the splash.
final class BirdStage: NSObject, WKScriptMessageHandler {
    static let shared = BirdStage()

    private lazy var web: WKWebView = {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(BirdFiles(), forURLScheme: BirdFiles.scheme)
        config.userContentController.add(self, name: "bird")
        let web = WKWebView(frame: .zero, configuration: config)
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.backgroundColor = .clear
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.accessibilityElementsHidden = true
        #if DEBUG
        web.isInspectable = true
        #endif
        return web
    }()
    private var asked = false
    private var ready = false
    private struct Weak { weak var perch: BirdPerch? }
    /// Everywhere the bird could stand now, oldest first.
    private var perches: [Weak] = []
    private weak var current: BirdPerch?

    func stand(on perch: BirdPerch) {
        perches.removeAll { $0.perch == nil || $0.perch === perch }
        perches.append(Weak(perch: perch))
        guard current !== perch else { return take() }
        if let current, ready, web.superview === current, let picture = web.snapshotView(afterScreenUpdates: false) { current.keep(picture) }
        current = perch
        perch.addSubview(web)
        web.frame = perch.bounds
        perch.keep(nil)
        if asked { take() } else { load(perch.wish) }
    }

    func left(_ perch: BirdPerch) {
        perches.removeAll { $0.perch == nil || $0.perch === perch }
        guard current === perch else { return }
        if let next = perches.last?.perch { stand(on: next) } else { rest() }
    }

    func changed(_ perch: BirdPerch, from old: BirdPerch.Wish) {
        let new = perch.wish
        if new.active != old.active { return new.active ? stand(on: perch) : left(perch) }
        guard current === perch, ready else { return }
        if new.look != old.look { run("birdDress(\(new.look))") }
        if new.whole != old.whole { run("birdFrame('\(new.whole)')") }
        if new.walk != old.walk { run("birdWalk(\(new.walk))") }
        if new.act != old.act { run("birdFeel('\(new.act.mood)',\(Self.word(new.act.move)))") }
    }

    private func load(_ wish: BirdPerch.Wish) {
        asked = true
        var parts = URLComponents(string: "\(BirdFiles.scheme)://bird/bird.html")!
        parts.queryItems = [URLQueryItem(name: "n", value: String(wish.look)), URLQueryItem(name: "whole", value: wish.whole)]
        #if DEBUG
        parts.queryItems?.append(URLQueryItem(name: "time", value: "1"))
        #endif
        web.load(URLRequest(url: parts.url!))
    }

    /// Has the bird be what the current screen asked for.
    private func take() {
        guard ready, let wish = current?.wish else { return }
        run("birdTake({n:\(wish.look),whole:'\(wish.whole)',walk:\(wish.walk),mood:'\(wish.act.mood)',move:\(Self.word(wish.act.move))})")
    }
    private func rest() { if ready { run("birdRest()") } }
    private static func word(_ move: String?) -> String { move.map { "'\($0)'" } ?? "undefined" }
    private func run(_ script: String) { web.evaluateJavaScript("void window.\(script)") }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let word = message.body as? String else { return }
        switch word {
        case "ready":
            ready = true
            if current?.window == nil { rest() } else { take() }
        case "tap": current?.tapped()
        // The bird could not start, or how fast it is while testing. The screen works without it.
        default: print("Bird:", word)
        }
    }
}

/// Serves the bird's page from inside the app. Besides being instant, this lets it run at full speed: WebKit turns off
/// its fast JavaScript for pages that come over plain http, such as from a Mac while testing.
private final class BirdFiles: NSObject, WKURLSchemeHandler {
    static let scheme = "quizdash-bird"

    func webView(_ webView: WKWebView, start task: any WKURLSchemeTask) {
        guard let url = task.request.url, let file = Bundle.main.url(forResource: url.lastPathComponent, withExtension: nil),
              let data = try? Data(contentsOf: file, options: .mappedIfSafe) else { return task.didFailWithError(URLError(.fileDoesNotExist)) }
        let type = switch file.pathExtension {
        case "html": "text/html; charset=utf-8"
        case "js": "text/javascript; charset=utf-8"
        case "glb": "model/gltf-binary"
        default: "application/octet-stream"
        }
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": type, "Content-Length": String(data.count)])!)
        task.didReceive(data)
        task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: any WKURLSchemeTask) {}
}
