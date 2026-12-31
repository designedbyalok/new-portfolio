#if !APPCLIP
import SwiftUI
import WebKit

/// The screens of a lesson's trick. They are the website's own (web/tricks), carried inside the app as learn-trick.html.
/// The app draws the questions between them, so this stays in place, hidden, while one is on.
struct TrickView: UIViewRepresentable {
    let learn: LearnStore
    let paint: Paint
    /// False while the opening is on: the page loads, and waits.
    let begun: Bool
    /// Whether its screens are showing now.
    let on: Bool

    func makeCoordinator() -> TrickPlayer { TrickPlayer(learn: learn, paint: paint) }
    func makeUIView(context: Context) -> WKWebView { context.coordinator.web }
    func updateUIView(_ web: WKWebView, context: Context) {
        // What a page draws is read out by the page itself, so hiding it from VoiceOver has to be asked of the web view.
        web.accessibilityElementsHidden = !on
        if begun { context.coordinator.begin() }
    }
    static func dismantleUIView(_ web: WKWebView, coordinator: TrickPlayer) { coordinator.stop() }
}

final class TrickPlayer: NSObject, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
    let web: WKWebView
    private let learn: LearnStore
    private let colours: String
    private var loaded = false, begun = false
    /// The page keeps a half-played trick itself, so it can start again where it was.
    private static let page = URL(string: "\(TrickFiles.scheme)://app/learn-trick.html")!
    private static let table = Bundle.main.url(forResource: "learn-colours", withExtension: "json")
        .flatMap { try? Data(contentsOf: $0) }.flatMap { try? JSONDecoder().decode([String: String].self, from: $0) } ?? [:]

    init(learn: LearnStore, paint: Paint) {
        self.learn = learn
        colours = Self.table[paint.name] ?? ""
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(TrickFiles(), forURLScheme: TrickFiles.scheme)
        web = WKWebView(frame: .zero, configuration: config)
        super.init()
        // The page's messages are held weakly, or the view would keep itself alive.
        config.userContentController.add(Ear(self), name: "trick")
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.backgroundColor = .clear
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.showsVerticalScrollIndicator = false
        web.scrollView.alwaysBounceVertical = false
        web.allowsLinkPreview = false
        #if DEBUG
        web.isInspectable = true
        #endif
        learn.trick = { [weak self] word in self?.web.evaluateJavaScript("void trick.\(word)()") }
        web.load(URLRequest(url: Self.page))
    }

    func stop() {
        web.stopLoading()
        web.configuration.userContentController.removeScriptMessageHandler(forName: "trick")
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        if let text = message.body as? String { learn.heard(text) }
    }

    func begin() {
        guard !begun else { return }
        begun = true
        play()
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { loaded = true; play() }

    private func play() {
        guard loaded, begun else { return }
        let step = learn.step
        guard !step.isEmpty else { return }
        web.callAsyncJavaScript("trick.play(JSON.parse(step), colours)", arguments: ["step": step, "colours": colours], in: nil, in: .page)
    }
    /// The system can end a page's process to free memory.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { loaded = false; web.load(URLRequest(url: Self.page)) }

    /// Sources open outside the game.
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url, url.scheme == "https" { UIApplication.shared.open(url) }
        return nil
    }

    private final class Ear: NSObject, WKScriptMessageHandler {
        weak var player: TrickPlayer?
        init(_ player: TrickPlayer) { self.player = player }
        func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
            player?.userContentController(controller, didReceive: message)
        }
    }
}

/// Serves the page from inside the app, and its pictures from the ones kept with the unit.
private final class TrickFiles: NSObject, WKURLSchemeHandler {
    static let scheme = "quizdash-trick"
    private var open: Set<ObjectIdentifier> = []

    func webView(_ webView: WKWebView, start task: any WKURLSchemeTask) {
        guard let url = task.request.url else { return task.didFailWithError(URLError(.badURL)) }
        let path = String(url.path().dropFirst()), id = ObjectIdentifier(task)
        open.insert(id)
        Task {
            let data = path.hasPrefix("art/") ? await LearnFiles.shared.data(for: path)
                : Bundle.main.url(forResource: url.lastPathComponent, withExtension: nil).flatMap { try? Data(contentsOf: $0) }
            // A page that has gone must not be answered.
            guard open.remove(id) != nil else { return }
            guard let data else { return task.didFailWithError(URLError(.fileDoesNotExist)) }
            let type = path.hasSuffix(".html") ? "text/html; charset=utf-8" : path.hasSuffix(".svg") ? "image/svg+xml" : "image/webp"
            task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": type, "Content-Length": String(data.count)])!)
            task.didReceive(data)
            task.didFinish()
        }
    }
    func webView(_ webView: WKWebView, stop task: any WKURLSchemeTask) { open.remove(ObjectIdentifier(task)) }
}
#endif
