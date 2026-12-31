import SwiftUI

/// The places the app opens to. The App Clip has no Learn.
enum AppTab: String, CaseIterable, Identifiable {
    case play, topics
    #if !APPCLIP
    case learn
    #endif
    case friends
    var id: String { rawValue }
    var title: LocalizedStringResource {
        switch self {
        case .play: "Play"
        #if !APPCLIP
        case .learn: "Learn"
        #endif
        case .topics: "Topics"
        case .friends: "Friends"
        }
    }
    var symbol: String {
        switch self {
        case .play: "play"
        #if !APPCLIP
        case .learn: "graduationcap"
        #endif
        case .topics: "square.grid.2x2"
        case .friends: "person.2"
        }
    }
}

/// Play, Topics, Learn and Friends, with a floating dock to move between them.
/// Everything else is a page you step into, with a back arrow at its top left.
struct AppShell: View {
    @Environment(Router.self) private var router
    @Namespace private var zoom
    @State private var query = ""
    /// The height of the status bar.
    @State private var clock: CGFloat = 59
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        @Bindable var router = router
        let tab = router.tab
        NavigationStack(path: $router.path) {
            ZStack {
                // Home stays in place behind the other tabs, so its bird never has to load again.
                // It starts below the bar's own row.
                PlayHome(active: tab == .play)
                    .padding(.top, clock + TopBar.height)
                    .ignoresSafeArea(.container, edges: .top)
                    .opacity(tab == .play ? 1 : 0)
                    .allowsHitTesting(tab == .play)
                    .accessibilityHidden(tab != .play)
                    .ignoresSafeArea(.keyboard)
                switch tab {
                case .play: EmptyView()
                #if !APPCLIP
                case .learn: LearnHome()
                #endif
                case .topics:
                    // Topics stays behind search, so closing it puts you back where you were.
                    TopicsHome(covered: router.searching) { search(true) }.background(Theme.background.ignoresSafeArea())
                        .ignoresSafeArea(.keyboard).accessibilityHidden(router.searching)
                    if router.searching { SearchPage(query: query).transition(.opacity) }
                case .friends:
                    #if APPCLIP
                    EmptyView()
                    #else
                    FriendsHome().background(Theme.background.ignoresSafeArea())
                    #endif
                }
            }
            .safeAreaInset(edge: .bottom, spacing: 0) {
                if router.searching {
                    SearchDock(query: $query) { search(false) }
                        .transition(reduceMotion ? .opacity : .scale(scale: 0.85, anchor: .bottom).combined(with: .opacity))
                } else {
                    // The same size and place on every tab.
                    Dock(tab: $router.tab)
                        .padding(.horizontal, 28).padding(.bottom, 6)
                        .transition(reduceMotion ? .opacity : .scale(scale: 0.85, anchor: .bottom).combined(with: .opacity))
                }
            }
            .navigationBarTitleDisplayMode(.inline)
            .navigationDestination(for: Route.self) { RouteView(route: $0, zoom: zoom) }
        }
        .onGeometryChange(for: CGFloat.self) { $0.safeAreaInsets.top } action: { clock = $0 }
        // Starting the sound takes a moment, so it is done before the first tap needs it.
        .task { FX.prepare() }
    }

    private func search(_ on: Bool) {
        withAnimation(reduceMotion ? .easeInOut(duration: 0.2) : .spring(duration: 0.38, bounce: 0.2)) { router.searching = on }
        if !on { query = "" }
    }
}

/// The floating bar at the bottom of the main screens.
private struct Dock: View {
    @Binding var tab: AppTab
    @Namespace private var pill

    /// The selected tab is a solid drop inside the glass: white on Home, whose page is a strong colour, and the app's orange on the pale pages.
    private var chosen: (fill: Color, ink: Color) {
        tab == .play ? (.white, Color(hex: "#15141a")) : (Color(hex: "#ff8a1f"), Color(hex: "#15141a"))
    }

    var body: some View {
        if #available(iOS 26.0, *) {
            GlassTabs(tab: tab, fill: chosen.fill, ink: chosen.ink) { pick($0) }
                // VoiceOver gets a plain button for each tab.
                .accessibilityRepresentation {
                    HStack(spacing: 0) {
                        ForEach(AppTab.allCases) { item in
                            Button(item.title) { pick(item) }
                                .frame(maxWidth: .infinity, minHeight: 54)
                                .accessibilityAddTraits(item == tab ? .isSelected : [])
                        }
                    }
                }
                .padding(5)
                .frame(maxWidth: 340)
                .glassEffect(.regular.interactive(), in: .capsule)
        } else {
            painted.animation(.spring(duration: 0.35, bounce: 0.25), value: tab).padding(5).frame(maxWidth: 340).glassCapsule()
        }
    }

    private func pick(_ item: AppTab) {
        guard item != tab else { return }
        FX.play(.tab(AppTab.allCases.firstIndex(of: item) ?? 0))
        // The page changes at once, like any iPhone tab. Only the drop slides.
        tab = item
    }

    /// Before Liquid Glass: a drop that slides between the tabs.
    private var painted: some View {
        HStack(spacing: 0) {
            ForEach(AppTab.allCases) { item in
                let on = item == tab
                Button { pick(item) } label: {
                    TabFace(item: item, on: on)
                        .frame(maxWidth: .infinity, minHeight: 54)
                        .foregroundStyle(on ? chosen.ink : .primary)
                        .background { if on { Capsule().fill(chosen.fill).shadow(color: .black.opacity(0.14), radius: 5, y: 2).matchedGeometryEffect(id: "on", in: pill) } }
                        .contentShape(.capsule)
                }
                .buttonStyle(PressScale())
                .accessibilityAddTraits(on ? .isSelected : [])
            }
        }
    }
}

private struct TabFace: View {
    let item: AppTab
    let on: Bool

    var body: some View {
        VStack(spacing: 2) {
            Image(systemName: item.symbol).font(.system(size: 20, weight: .semibold))
                .symbolVariant(on ? .fill : .none)
                // The symbols are not all as tall; the words still share a line.
                .frame(height: 24)
            Text(item.title).font(.caption.weight(.bold)).lineLimit(1)
        }
    }
}

/// The tabs as a system segmented control, whose drop is real Liquid Glass: it lifts under your finger,
/// bends what is beneath it, and can be dragged from tab to tab.
@available(iOS 26.0, *)
private struct GlassTabs: UIViewRepresentable {
    let tab: AppTab
    let fill: Color
    let ink: Color
    let pick: (AppTab) -> Void

    /// What the pictures of the tabs depend on.
    struct Look: Equatable {
        var tab: AppTab, dark: Bool, type: DynamicTypeSize, scale: CGFloat
    }

    final class Coordinator: NSObject {
        var pick: (AppTab) -> Void = { _ in }
        var look: Look?
        @objc func changed(_ control: UISegmentedControl) {
            guard AppTab.allCases.indices.contains(control.selectedSegmentIndex) else { return }
            pick(AppTab.allCases[control.selectedSegmentIndex])
        }
    }

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> TabStrip {
        let strip = TabStrip(items: AppTab.allCases.map(\.rawValue))
        strip.addTarget(context.coordinator, action: #selector(Coordinator.changed), for: .valueChanged)
        strip.addGestureRecognizer(TabTouch())
        return strip
    }

    func updateUIView(_ strip: TabStrip, context: Context) {
        context.coordinator.pick = pick
        let at = AppTab.allCases.firstIndex(of: tab) ?? 0
        let look = Look(tab: tab, dark: context.environment.colorScheme == .dark, type: context.environment.dynamicTypeSize, scale: context.environment.displayScale)
        if context.coordinator.look != look {
            context.coordinator.look = look
            strip.selectedSegmentTintColor = UIColor(fill)
            for (i, item) in AppTab.allCases.enumerated() {
                let face = TabFace(item: item, on: i == at)
                    .foregroundStyle(i == at ? ink : look.dark ? .white : .black)
                    .environment(\.dynamicTypeSize, look.type)
                let renderer = ImageRenderer(content: face)
                renderer.scale = look.scale
                let image = renderer.uiImage?.withRenderingMode(.alwaysOriginal)
                image?.accessibilityLabel = String(localized: item.title)
                strip.setImage(image, forSegmentAt: i)
            }
        }
        if strip.selectedSegmentIndex != at { strip.selectedSegmentIndex = at }
    }

    func sizeThatFits(_ proposal: ProposedViewSize, uiView: TabStrip, context: Context) -> CGSize? {
        CGSize(width: proposal.width ?? 330, height: 54)
    }
}

/// A segmented control with nothing behind it, so only the dock's own glass shows.
private final class TabStrip: UISegmentedControl {
    override func layoutSubviews() {
        super.layoutSubviews()
        backgroundColor = .clear
        // The grey behind each segment is an image view of the control's own; the drop is the last of its views.
        for view in subviews.dropLast() where view is UIImageView { view.alpha = 0 }
    }
}

/// Watches the finger without taking the touch, to tick as the drop crosses into another tab.
private final class TabTouch: UIGestureRecognizer, UIGestureRecognizerDelegate {
    private var at: Int?

    init() {
        super.init(target: nil, action: nil)
        cancelsTouchesInView = false
        delaysTouchesEnded = false
        delegate = self
    }

    private func index(_ touches: Set<UITouch>) -> Int? {
        guard let strip = view as? UISegmentedControl, let x = touches.first?.location(in: strip).x, strip.bounds.width > 0 else { return nil }
        let i = Int(x / strip.bounds.width * CGFloat(strip.numberOfSegments))
        return min(max(strip.effectiveUserInterfaceLayoutDirection == .rightToLeft ? strip.numberOfSegments - 1 - i : i, 0), strip.numberOfSegments - 1)
    }

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent) { at = index(touches) }
    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent) {
        guard let now = index(touches), let before = at, now != before else { return }
        at = now
        FX.feel(.place)
    }
    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent) { at = nil; state = .failed }
    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent) { at = nil; state = .failed }

    func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool { true }
}
