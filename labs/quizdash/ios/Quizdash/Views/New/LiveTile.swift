import SwiftUI
import WebKit

/// An illustration that comes alive when its page opens, then settles back into the still picture. It is the website's own moving
/// drawing (public/art/tiles/<name>.svg with crayon-motion.css), carried in the app by scripts/ios-art.ts.
/// A poster has no moving drawing, so it only lands with a small bounce.
struct LiveTile: View {
    let name: String
    /// How long it moves for.
    var seconds = 5.0
    @State private var landed = false
    @State private var playing = false
    @State private var id = UUID()
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let stage = LiveStage.shared, mine = stage.owner == id
        ZStack {
            TileArt(name: name, whole: true).opacity(playing && mine ? 0 : 1)
            if mine {
                GeometryReader { g in
                    let side = min(g.size.width, g.size.height)
                    LiveStageView().frame(width: side, height: side).position(x: g.size.width / 2, y: g.size.height / 2)
                        .opacity(playing ? 1 : 0)
                }
            }
        }
        .scaleEffect(landed || reduceMotion ? 1 : 0.82)
        .rotationEffect(.degrees(landed || reduceMotion ? 0 : -5))
        .allowsHitTesting(false)
        .onAppear { withAnimation(.spring(duration: 0.6, bounce: 0.45)) { landed = true } }
        .onDisappear { stage.leave(id); playing = false }
        .task {
            guard !reduceMotion, tileImage(name) != nil else { return }
            // Once the page has slid in, so the two movements don't fight.
            try? await Task.sleep(for: .seconds(0.4))
            guard !Task.isCancelled, await stage.show(name, for: id) else { return }
            playing = true
            try? await Task.sleep(for: .seconds(seconds))
            guard !Task.isCancelled else { return }
            withAnimation(.easeInOut(duration: 0.4)) { playing = false } completion: { stage.leave(id) }
        }
    }
}

/// The one web view that plays the moving drawings. Starting one takes seconds, so it is made ahead of time and shared.
@Observable
final class LiveStage: NSObject, WKNavigationDelegate {
    static let shared = LiveStage()
    /// Which picture on screen has it now.
    private(set) var owner: UUID?
    @ObservationIgnored let web = WKWebView()
    @ObservationIgnored private var loaded = false
    @ObservationIgnored private var waiting: [CheckedContinuation<Void, Never>] = []

    private override init() {
        super.init()
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.backgroundColor = .clear
        web.scrollView.isScrollEnabled = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.isUserInteractionEnabled = false
        web.accessibilityElementsHidden = true
        web.navigationDelegate = self
        load()
    }

    private func load() {
        loaded = false
        let motion = Bundle.main.url(forResource: "crayon-motion", withExtension: "css").flatMap { try? String(contentsOf: $0, encoding: .utf8) } ?? ""
        web.loadHTMLString("""
        <!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>\(motion)
        html,body{margin:0;height:100%;background:transparent;overflow:hidden}.live,.live>svg{display:block;width:100%;height:100%}</style><div class="live"></div>
        """, baseURL: nil)
    }

    /// Puts a drawing on. False when it has none, or when another picture took over meanwhile.
    func show(_ name: String, for id: UUID) async -> Bool {
        guard let file = Bundle.main.url(forResource: "live-\(name)", withExtension: "svg"), let svg = try? String(contentsOf: file, encoding: .utf8) else { return false }
        owner = id
        if !loaded { await withCheckedContinuation { waiting.append($0) } }
        guard owner == id else { return false }
        // Two frames later the drawing is really on screen.
        _ = try? await web.callAsyncJavaScript("document.querySelector('.live').innerHTML=svg;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))", arguments: ["svg": svg], contentWorld: .page)
        return owner == id && !Task.isCancelled
    }

    func leave(_ id: UUID) {
        guard owner == id else { return }
        owner = nil
        web.evaluateJavaScript("document.querySelector('.live').innerHTML=''")
    }

    func webView(_ web: WKWebView, didFinish navigation: WKNavigation!) {
        loaded = true
        waiting.forEach { $0.resume() }
        waiting = []
    }
    /// iOS can end a web view it thinks is idle.
    func webViewWebContentProcessDidTerminate(_ web: WKWebView) { load() }
}

private struct LiveStageView: UIViewRepresentable {
    func makeUIView(context: Context) -> UIView { UIView() }
    func updateUIView(_ box: UIView, context: Context) {
        let web = LiveStage.shared.web
        guard web.superview !== box else { return }
        web.frame = box.bounds
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        box.addSubview(web)
    }
}
