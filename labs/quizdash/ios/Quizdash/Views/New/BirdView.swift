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
    /// On a finish screen, whether it went well: the bird walks up to the glass, over the page, and back. Nil anywhere else.
    /// Give the view a higher `zIndex` than what it should step over.
    var finale: Bool?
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

    private var wish: BirdPerch.Wish { .init(look: look, act: act, whole: whole, walk: walk, active: active, finale: UIAccessibility.isReduceMotionEnabled ? nil : finale) }
}

/// A place on a screen where the bird can stand.
final class BirdPerch: UIView {
    struct Wish: Equatable {
        var look = 0
        var act = BirdAct()
        var whole = "tall"
        var walk = false
        var active = true
        var finale: Bool?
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
        picture?.frame = bounds
        BirdStage.shared.seat(on: self)
    }

    func keep(_ view: UIView?) {
        picture?.removeFromSuperview()
        picture = view
        if let view { addSubview(view); view.frame = bounds }
    }
}

private extension UIView {
    /// How far the page this is on has been scrolled.
    var scrolled: CGFloat {
        var next = superview
        while let view = next {
            if let scroll = view as? UIScrollView { return scroll.contentOffset.y + scroll.adjustedContentInset.top }
            next = view.superview
        }
        return 0
    }
    /// The views around this one that cut off what reaches past them.
    var clippers: [UIView] {
        var next = superview, found: [UIView] = []
        while let view = next, !(view is UIWindow) {
            if view.clipsToBounds { found.append(view) }
            next = view.superview
        }
        return found
    }
    /// Whether a sheet or another screen is open over the one this is on.
    var isCovered: Bool {
        var front = window?.rootViewController
        while let next = front?.presentedViewController, !next.isBeingDismissed { front = next }
        return front.map { !isDescendant(of: $0.view) } ?? false
    }
}

/// Keeps the one live bird and moves it to whichever screen wants it last.
/// Making a bird takes a second or two and drawing two at once is too much for a phone, so it is made once, behind the splash.
final class BirdStage: NSObject, WKScriptMessageHandler, UIGestureRecognizerDelegate {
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
    private(set) var ready = false
    private struct Weak { weak var perch: BirdPerch? }
    /// Everywhere the bird could stand now, oldest first.
    private var perches: [Weak] = []
    private weak var current: BirdPerch?
    /// Whether the bird's picture covers the window, and whether the bird has stepped out over the page.
    private var wide = false
    private var out = false
    private var walking: Task<Void, Never>?
    /// What would cut the bird off at the edges of the page's scroll area. They cut again once it is back.
    private var unclipped: [UIView] = []
    private lazy var anywhere: UITapGestureRecognizer = {
        let tap = UITapGestureRecognizer(target: self, action: #selector(tappedAnywhere))
        tap.cancelsTouchesInView = false
        tap.delegate = self
        return tap
    }()

    func stand(on perch: BirdPerch) {
        perches.removeAll { $0.perch == nil || $0.perch === perch }
        perches.append(Weak(perch: perch))
        guard current !== perch else { return take() }
        if let current, ready, web.superview === current, let picture = web.snapshotView(afterScreenUpdates: false) { current.keep(picture) }
        endFinale()
        current = perch
        let was = wide
        wide = perch.wish.finale != nil
        // The picture changes size here, so the bird stays hidden until it is drawn in its new place.
        if was || wide { conceal() }
        perch.addSubview(web)
        seat(on: perch)
        perch.keep(nil)
        guard asked else { return load(perch.wish) }
        guard wide else { return take() }
        // The page is laid out by then, so the place is where it will stay.
        DispatchQueue.main.async { [weak self, weak perch] in
            guard let self, let perch, self.current === perch else { return }
            self.seat(on: perch, exactly: true)
            self.take()
        }
    }

    func left(_ perch: BirdPerch) {
        perches.removeAll { $0.perch == nil || $0.perch === perch }
        guard current === perch else { return }
        endFinale()
        if let next = perches.last?.perch { stand(on: next) } else { rest() }
    }

    func changed(_ perch: BirdPerch, from old: BirdPerch.Wish) {
        let new = perch.wish
        if new.active != old.active { return new.active ? stand(on: perch) : left(perch) }
        guard current === perch, ready else { return }
        if new.look != old.look { run("birdDress(\(new.look))") }
        if new.whole != old.whole { run("birdFrame('\(new.whole)')") }
        if new.walk != old.walk { run("birdWalk(\(new.walk))") }
        if new.finale != old.finale, (new.finale != nil) == wide { return beginFinale() }
        if new.act != old.act { run("birdFeel('\(new.act.mood)',\(Self.word(wide ? nil : new.act.move)))") }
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

    /// Fills the place with the bird's picture. On a finish screen the picture covers the window from the start, so nothing changes size as the bird steps out.
    func seat(on perch: BirdPerch, exactly: Bool = false) {
        guard current === perch, web.superview === perch else { return }
        let frame = wide && perch.window != nil ? perch.convert(perch.window!.bounds, from: nil) : perch.bounds
        guard web.frame != frame else { return }
        // Scrolling moves the place and its picture together.
        if !exactly, wide, web.frame.size == frame.size, ready { return }
        web.frame = frame
        if wide, ready { run("birdBox(\(box))") }
    }
    /// Where the bird stands inside its picture.
    private var box: String {
        guard wide, let current else { return "null" }
        let place = current.convert(current.bounds, to: web)
        return "{x:\(place.minX),y:\(place.minY),w:\(place.width),h:\(place.height)}"
    }
    private func conceal() {
        // Not quite clear: WebKit stops drawing a page nobody can see, and it could never say it was ready.
        web.alpha = 0.02
        // In case the page never answers.
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { [web] in if self.ready { web.alpha = 1 } }
    }

    /// Lets you see the result first, then has the bird walk up to the glass. It waits while an award or another sheet is open, and leaves you alone once you scroll.
    private func beginFinale() {
        walking?.cancel()
        guard let perch = current, perch.wish.finale != nil else { return }
        walking = Task { @MainActor [weak self, weak perch] in
            try? await Task.sleep(for: .seconds(1.1))
            var stepped = false
            while !Task.isCancelled, let self, let perch, self.current === perch, let window = perch.window {
                let covered = perch.isCovered
                if self.out {
                    if covered { stepped = false; self.run("birdBack()") }
                } else if stepped { return } else if !covered {
                    let act = perch.wish.act
                    guard perch.scrolled < 40, UIApplication.shared.applicationState == .active else {
                        return self.run("birdFeel('\(act.mood)',\(Self.word(act.move)))")
                    }
                    stepped = true
                    self.seat(on: perch, exactly: true)
                    self.out = true
                    self.unclipped = perch.clippers
                    self.unclipped.forEach { $0.clipsToBounds = false }
                    window.addGestureRecognizer(self.anywhere)
                    self.run("birdStepUp(\(perch.wish.finale == true),\(Self.word(act.move)))")
                }
                try? await Task.sleep(for: .seconds(0.3))
            }
        }
    }
    private func endFinale() {
        walking?.cancel()
        walking = nil
        cameBack()
    }
    private func cameBack() {
        out = false
        unclipped.forEach { $0.clipsToBounds = true }
        unclipped = []
        anywhere.view?.removeGestureRecognizer(anywhere)
    }
    @objc private func tappedAnywhere() { if out { run("birdBack()") } }
    func gestureRecognizer(_ recognizer: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool { true }

    /// Has the bird be what the current screen asked for.
    private func take() {
        guard ready, let wish = current?.wish else { return }
        run("birdTake({n:\(wish.look),whole:'\(wish.whole)',walk:\(wish.walk),mood:'\(wish.act.mood)',move:\(Self.word(wide ? nil : wish.act.move)),box:\(box)})")
        if wide { beginFinale() }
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
        case "placed": UIView.animate(withDuration: 0.2) { self.web.alpha = 1 }
        case "home": cameBack()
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
