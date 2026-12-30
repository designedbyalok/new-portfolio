import SwiftUI
import WebKit

/// What the bird is feeling and doing. A new `turn` plays it again.
struct BirdAct: Equatable {
    var turn = 0
    var mood = "happy"
    var move: String? = "wave"
}

/// The live 3D bird. It is the same bird the website draws, shown from the server's bird page,
/// so the app and the web always match. Nothing shows until it has loaded.
struct BirdView: UIViewRepresentable {
    /// The look to wear, as an avatar number.
    let look: Int
    var act = BirdAct()
    /// How much of the bird to frame: "tall" leaves room to jump, "yes" fits it head to shoes.
    var whole = "tall"
    /// Strolls on the spot.
    var walk = false
    var tapped: () -> Void = {}

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.userContentController.add(context.coordinator, name: "bird")
        let web = WKWebView(frame: .zero, configuration: config)
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.backgroundColor = .clear
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        #if DEBUG
        web.isInspectable = true
        #endif
        web.navigationDelegate = context.coordinator
        web.isAccessibilityElement = false
        web.accessibilityElementsHidden = true
        var parts = URLComponents(url: Config.asset("bird.html"), resolvingAgainstBaseURL: false)!
        parts.queryItems = [URLQueryItem(name: "n", value: String(look)), URLQueryItem(name: "whole", value: whole)]
        web.load(URLRequest(url: parts.url!))
        context.coordinator.look = look
        context.coordinator.whole = whole
        return web
    }

    func updateUIView(_ web: WKWebView, context: Context) {
        let c = context.coordinator
        c.tapped = tapped
        c.web = web
        if c.look != look {
            c.look = look
            c.run("birdDress(\(look))")
        }
        if c.walk != walk {
            c.walk = walk
            c.run("birdWalk(\(walk))")
        }
        if c.whole != whole {
            c.whole = whole
            c.run("birdFrame('\(whole)')")
        }
        if c.act != act {
            c.act = act
            let move = act.move.map { "'\($0)'" } ?? "undefined"
            c.run("birdFeel('\(act.mood)',\(move))")
        }
    }

    static func dismantleUIView(_ web: WKWebView, coordinator: Coordinator) {
        web.configuration.userContentController.removeScriptMessageHandler(forName: "bird")
    }

    final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { print("Bird: could not load,", error.localizedDescription) }
        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { print("Bird: failed,", error.localizedDescription) }
        weak var web: WKWebView?
        var look = 0
        var whole = "tall"
        var walk = false
        var act: BirdAct?
        var tapped: () -> Void = {}
        private var ready = false
        private var waiting: [String] = []

        /// Runs a call on the bird page, once the bird is there.
        func run(_ script: String) {
            guard ready else { waiting.append(script); return }
            web?.evaluateJavaScript("window.\(script)")
        }

        func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
            guard let word = message.body as? String else { return }
            if word == "ready" {
                ready = true
                for script in waiting { web?.evaluateJavaScript("window.\(script)") }
                waiting = []
            } else if word == "tap" {
                tapped()
            } else {
                // The bird could not start. The screen works without it.
                print("Bird:", word)
            }
        }
    }
}
