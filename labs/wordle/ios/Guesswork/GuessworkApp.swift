import SwiftUI

@main
struct GuessworkApp: App {
    @State private var router = Router()
    @State private var profile = Profile.shared
    @State private var stats = StatsStore.shared
    @State private var account = AccountStore.shared
    @State private var hunch = HunchStore.shared
    /// One Hunch for the whole app, so he keeps his mood from screen to screen.
    @State private var brain = HunchBrain()
    @Environment(\.scenePhase) private var phase

    init() {
        // Navigation titles in the game's own type, so every tab matches Home.
        // No bars exist yet, so only the defaults for new ones are set here.
        NavigationFonts.apply(toLiveBars: false)
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(router)
                .environment(profile)
                .environment(stats)
                .environment(account)
                .environment(hunch)
                .environment(brain)
                .preferredColorScheme(profile.appearance.scheme)
                .tint(Theme.tint)
                .lookFold()
                .onChange(of: profile.look) { NavigationFonts.apply() }
                .onOpenURL { url in
                    if account.handle(url) { return }
                    router.open(url)
                }
                .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { activity in
                    if let url = activity.webpageURL { router.open(url) }
                }
                .onChange(of: phase) { _, phase in
                    router.game?.setAway(phase != .active)
                    if phase == .active {
                        Ambience.shared.resume()
                        Task { await account.refresh() }
                    } else {
                        Ambience.shared.pause()
                    }
                }
                .task {
                    Ambience.shared.start()
                    await account.refresh()
                }
        }
    }
}

/// Navigation bar titles are drawn by UIKit, so they are told about the look
/// by hand: Averia and Plex in Paper, Fredoka in Playground.
enum NavigationFonts {
    static func apply(toLiveBars: Bool = true) {
        let large = attributes(large: true)
        let inline = attributes(large: false)
        let bars = UINavigationBar.appearance()
        bars.largeTitleTextAttributes = large
        bars.titleTextAttributes = inline
        guard toLiveBars else { return }
        // The appearance proxy only reaches bars made later; restyle the ones on screen too.
        for case let scene as UIWindowScene in UIApplication.shared.connectedScenes {
            for window in scene.windows {
                restyle(window, large: large, inline: inline)
            }
        }
    }

    private static func attributes(large: Bool) -> [NSAttributedString.Key: Any]? {
        guard let font = Theme.navigationFont(large: large) else { return nil }
        // Paper keeps the system's title colour; Playground's ink is violet.
        return Theme.isPlay ? [.font: font, .foregroundColor: UIColor(Theme.fg)] : [.font: font]
    }

    private static func restyle(_ view: UIView, large: [NSAttributedString.Key: Any]?, inline: [NSAttributedString.Key: Any]?) {
        if let bar = view as? UINavigationBar {
            bar.largeTitleTextAttributes = large
            bar.titleTextAttributes = inline
            return
        }
        for child in view.subviews {
            restyle(child, large: large, inline: inline)
        }
    }
}

/// Three tabs, with the game shown full screen over them.
struct RootView: View {
    @Environment(Router.self) private var router
    @Environment(Profile.self) private var profile
    @State private var splash = true

    var body: some View {
        @Bindable var router = router
        TabView(selection: $router.tab) {
            Tab("Play", systemImage: "square.grid.3x3.fill", value: Router.Tab.play) { HomeView() }
            Tab("Stats", systemImage: "chart.bar.fill", value: Router.Tab.stats) { StatsView() }
            Tab("Profile", systemImage: "person.fill", value: Router.Tab.profile) { ProfileView() }
        }
        .toast($router.notice)
        .fullScreenCover(item: $router.game) { game in
            GameView(game: game)
                .preferredColorScheme(profile.appearance.scheme)
        }
        // The welcome waits for the splash, so the two never fight for the screen.
        .sheet(isPresented: .init(get: { !splash && !profile.seenWelcome }, set: { if !$0 { profile.seenWelcome = true } })) {
            WelcomeView()
        }
        .overlay {
            if splash {
                SplashView { withAnimation(.easeOut(duration: 0.35)) { splash = false } }
                    .transition(.opacity)
                    .zIndex(1)
            }
        }
    }
}
