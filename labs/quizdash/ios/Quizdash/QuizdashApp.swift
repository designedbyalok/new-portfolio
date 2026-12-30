import SwiftUI

/// One entry point for the app and the App Clip. The clip target compiles the same
/// sources with the APPCLIP flag and shows a focused join screen instead of the lobby.
@main
struct QuizdashApp: App {
    @AppStorage(Appearance.key) private var appearance = Appearance.system
    @State private var profile: ProfileStore
    @State private var catalog = CatalogStore()
    @State private var game: GameModel
    @State private var router = Router()
    @State private var challenges = ChallengeList()
    @State private var account: AccountStore
    @State private var friends: FriendStore

    init() {
        // Topic art and question pictures are cached on disk across launches (server sends max-age).
        URLCache.shared = URLCache(memoryCapacity: 32 << 20, diskCapacity: 256 << 20)
        let profile = ProfileStore()
        _profile = State(initialValue: profile)
        _game = State(initialValue: GameModel(profile: profile))
        _friends = State(initialValue: FriendStore(profile: profile))
        _account = State(initialValue: AccountStore(profile: profile))
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(profile)
                .environment(catalog)
                .environment(game)
                .environment(router)
                .environment(challenges)
                .environment(account)
                .environment(friends)
                .tint(Theme.ink)
                .preferredColorScheme(appearance.scheme)
                // Rebuild with a new accent only after leaving Customize, so you stay where you are.
                .id(router.themeVersion)
                .task { await catalog.refresh() }
                .task { await account.refresh() }
                // Custom scheme links, and Universal Links delivered as URLs.
                .onOpenURL { router.open($0, catalog: catalog, game: game) }
                // Universal Links and App Clip invocations from Safari, Messages and QR codes.
                .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { activity in
                    if let url = activity.webpageURL { router.open(url, catalog: catalog, game: game) }
                }
                .task { simulatedClipInvocation() }
        }
    }

    /// Xcode's App Clip scheme can set _XCAppClipURL to test an invocation without a real link.
    private func simulatedClipInvocation() {
        #if APPCLIP && DEBUG
        if let value = ProcessInfo.processInfo.environment["_XCAppClipURL"], let url = URL(string: value) {
            router.open(url, catalog: catalog, game: game)
        }
        #endif
    }
}

private struct RootView: View {
    @Environment(GameModel.self) private var game
    @AppStorage(OnboardingView.key) private var onboarded = false
    @Environment(Router.self) private var router
    @Environment(ChallengeList.self) private var challenges
    @Environment(FriendStore.self) private var friends
    @Environment(AccountStore.self) private var account
    @Environment(ProfileStore.self) private var profile
    @State private var homeReady = false

    var body: some View {
        @Bindable var game = game
        @Bindable var router = router
        Group {
            #if APPCLIP
            ClipHomeView()
            #else
            // One home screen with the profile drawer behind it.
            // The splash draws first; Home is built behind it while the picture holds still.
            ZStack {
                if homeReady { AppShell() } else {
                    // The bird is made here, out of sight, so it is already there when the splash lifts.
                    BirdView(look: profile.avatar, act: BirdAct(mood: "happy", move: nil)).frame(width: 200, height: 220)
                    Color("LaunchBackground").ignoresSafeArea()
                }
            }
            .overlay { if router.splash { SplashView(settled: { homeReady = true }) { router.splash = false } } }
            .alert("Match ended", isPresented: Binding(get: { game.notice != nil }, set: { if !$0 { game.notice = nil } })) {
                Button("OK", role: .cancel) {}
            } message: {
                Text(game.notice ?? "")
            }
            .task { await challenges.refresh() }
            .task { await friends.refresh() }
            .onChange(of: account.account?.id) { Task { await friends.reset(); await challenges.refresh() } }
            .sheet(item: $router.friendLink) { FriendLinkSheet(link: $0) }
            // Changing the theme rebuilds this view after the splash is long gone.
            .onAppear { if !router.splash { homeReady = true } }
            .fullScreenCover(isPresented: Binding(get: { !onboarded && !router.splash && !game.isPresented && router.path.isEmpty && router.challenge == nil }, set: { _ in })) { OnboardingView() }
            #endif
        }
        .fullScreenCover(isPresented: $game.isPresented) { MatchView() }
        .fullScreenCover(item: $router.challenge, onDismiss: { Task { await challenges.refresh() } }) {
            ChallengeView(launch: $0)
        }
    }
}
