import SwiftUI

/// The places the app opens to. The App Clip has no Learn.
enum AppTab: String, CaseIterable, Identifiable {
    case play
    #if !APPCLIP
    case learn
    #endif
    case topics, friends
    var id: String { rawValue }
    var title: LocalizedStringKey {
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

/// Play, Learn, Topics and Friends, with a floating dock to move between them.
/// Everything else is a page you step into, with a back arrow at its top left.
struct AppShell: View {
    @Environment(Router.self) private var router
    @Namespace private var zoom
    @State private var query = ""
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        @Bindable var router = router
        let tab = router.tab
        NavigationStack(path: $router.path) {
            ZStack {
                // Home stays in place behind the other tabs, so its bird never has to load again.
                PlayHome(active: tab == .play)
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
                    TopicsHome().background(Theme.background.ignoresSafeArea())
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
                        .transition(reduceMotion ? .opacity : .scale(scale: 0.5, anchor: .bottomTrailing).combined(with: .opacity))
                } else {
                    HStack(spacing: 10) {
                        Dock(tab: $router.tab)
                        if tab == .topics {
                            Button { FX.play(.open); search(true) } label: {
                                Image(systemName: "magnifyingglass").font(.system(size: 21, weight: .bold)).frame(width: 64, height: 64).contentShape(.circle)
                            }
                            .buttonStyle(PressScale()).glassCircle().accessibilityLabel("Search topics")
                            .transition(.scale(scale: 0.4).combined(with: .opacity))
                        }
                    }
                    .padding(.horizontal, tab == .topics ? 16 : 28).padding(.bottom, 6)
                    .transition(reduceMotion ? .opacity : .scale(scale: 0.85, anchor: .bottomLeading).combined(with: .opacity))
                }
            }
            .toolbar(.hidden, for: .navigationBar)
            .navigationDestination(for: Route.self) { RouteView(route: $0, zoom: zoom) }
        }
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
        HStack(spacing: 0) {
            ForEach(AppTab.allCases) { item in
                let on = item == tab
                Button {
                    guard !on else { return }
                    FX.play(.select)
                    withAnimation(.spring(duration: 0.35, bounce: 0.25)) { tab = item }
                } label: {
                    VStack(spacing: 2) {
                        Image(systemName: item.symbol).font(.system(size: 20, weight: .semibold))
                            .symbolVariant(on ? .fill : .none)
                        Text(item.title).font(.caption.weight(.bold))
                    }
                    .frame(maxWidth: .infinity, minHeight: 54)
                    .foregroundStyle(on ? chosen.ink : .primary)
                    .background { if on { Capsule().fill(chosen.fill).shadow(color: .black.opacity(0.14), radius: 5, y: 2).matchedGeometryEffect(id: "on", in: pill) } }
                    .contentShape(.capsule)
                }
                .buttonStyle(PressScale())
                .accessibilityAddTraits(on ? .isSelected : [])
            }
        }
        .padding(5)
        .frame(maxWidth: 340)
        .glassCapsule()
    }
}
