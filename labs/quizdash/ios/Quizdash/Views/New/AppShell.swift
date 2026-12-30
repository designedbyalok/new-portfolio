import SwiftUI

/// The three places the app opens to.
enum AppTab: String, CaseIterable, Identifiable {
    case play, topics, friends
    var id: String { rawValue }
    var title: LocalizedStringKey {
        switch self {
        case .play: "Play"
        case .topics: "Topics"
        case .friends: "Friends"
        }
    }
    var symbol: String {
        switch self {
        case .play: "play"
        case .topics: "magnifyingglass"
        case .friends: "person.2"
        }
    }
}

/// Play, Topics and Friends, with a floating dock to move between them.
/// Everything else is a page you step into, with a back arrow at its top left.
struct AppShell: View {
    @Environment(Router.self) private var router
    @Namespace private var zoom
    @State private var tab = AppTab.play

    var body: some View {
        @Bindable var router = router
        NavigationStack(path: $router.path) {
            ZStack {
                // Home stays in place behind the other tabs, so its bird never has to load again.
                PlayHome(active: tab == .play)
                    .opacity(tab == .play ? 1 : 0)
                    .allowsHitTesting(tab == .play)
                    .accessibilityHidden(tab != .play)
                switch tab {
                case .play: EmptyView()
                case .topics: TopicsHome().background(Theme.background.ignoresSafeArea())
                case .friends:
                    #if APPCLIP
                    EmptyView()
                    #else
                    FriendsHome().background(Theme.background.ignoresSafeArea())
                    #endif
                }
            }
            .safeAreaInset(edge: .bottom, spacing: 0) { Dock(tab: $tab) }
            .toolbar(.hidden, for: .navigationBar)
            .navigationDestination(for: Route.self) { RouteView(route: $0, zoom: zoom) }
        }
    }
}

/// The floating bar at the bottom of the three main screens.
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
        .padding(.horizontal, 28)
        .padding(.bottom, 6)
    }
}
