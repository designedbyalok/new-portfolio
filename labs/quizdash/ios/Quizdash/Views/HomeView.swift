import SwiftUI

/// Art first: a quick match, the categories, then a shelf of covers for each one.
struct HomeView: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    @Namespace private var zoom
    @State private var join = false

    var body: some View {
        @Bindable var router = router
        NavigationStack(path: $router.path) {
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 22) {
                    if catalog.needsUpdate { UpdateBanner() }
                    QuickMatchCard()
                    TodayCards()
                    let groups = TopicGroup.all(catalog.quizzes)
                    CategoryStrip(groups: groups)
                    ForEach(TopicGroup.personal(catalog: catalog, profile: profile)) { Shelf(group: $0, zoom: zoom) }
                    ForEach(groups) { Shelf(group: $0, zoom: zoom) }
                }
                .padding(.horizontal, Theme.gutter)
                .padding(.vertical, Theme.s)
                .frame(maxWidth: 966).frame(maxWidth: .infinity)
            }
            .scrollIndicators(.hidden)
            .background { MeshBackground(strength: 0.65) }
            .softTopEdge()
            .floatingBar { HomeBar(zoom: zoom) }
            .navigationTitle("Quizdash")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) { DrawerButton() }
                ToolbarItem(placement: .principal) { Wordmark() }
                ToolbarItem(placement: .topBarTrailing) { ChallengesButton() }
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Join with a code", systemImage: "ticket") { FX.play(.tap); join = true }
                }
            }
            .navigationDestination(for: Route.self) { RouteView(route: $0, zoom: zoom) }
            .sheet(isPresented: $join) { JoinSheet() }
        }
    }
}

/// Where each route goes. Covers and buttons zoom open into their screens.
private struct RouteView: View {
    let route: Route
    let zoom: Namespace.ID

    var body: some View {
        switch route {
        case .topic(let quiz, let size, let source):
            TopicView(quiz: quiz, initialSize: size)
                .navigationTransition(.zoom(sourceID: source + quiz.id, in: zoom))
        case .group(let group): GroupView(group: group, zoom: zoom)
        case .search: SearchView(zoom: zoom)
        case .challenges: ChallengesView()
        case .friends:
            #if !APPCLIP
            FriendsView()
            #endif
        case .rankings(let topic): RankingsView(topic: topic)
        case .awards: AwardsView()
        case .history: HistoryView()
        case .customize: CustomizeView()
        case .account: AccountView()
        }
    }
}

extension TopicGroup {
    /// Jump back in and Saved, when there is something in them.
    static func personal(catalog: CatalogStore, profile: ProfileStore) -> [TopicGroup] {
        var rows: [TopicGroup] = []
        var seen = Set<String>()
        let recent = profile.history.map(\.topic).filter { seen.insert($0).inserted }.compactMap(catalog.quiz)
        if !recent.isEmpty {
            rows.append(TopicGroup(id: "recent", title: "Jump back in", subtitle: "", quizzes: Array(recent.prefix(10)), wide: []))
        }
        let saved = catalog.quizzes.filter { profile.saved.contains($0.id) }
        if !saved.isEmpty { rows.append(TopicGroup(id: "saved", title: "Saved", subtitle: "", quizzes: saved, wide: [])) }
        return rows
    }
}

// MARK: Bars

private struct DrawerButton: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    @Environment(FriendStore.self) private var friends

    var body: some View {
        Button { FX.play(.drawer); router.drawer = true } label: {
            LevelRing(avatar: profile.avatar, progress: Double(profile.overall.progress) / 100, size: 38)
                .overlay(alignment: .bottomTrailing) {
                    let days = Daily.running(profile.daily)
                    if days > 0 {
                        Label("\(days)", systemImage: "flame.fill").labelStyle(TightLabel())
                            .font(.system(size: 10, weight: .heavy, design: .rounded)).foregroundStyle(.white)
                            .padding(.horizontal, 5).padding(.vertical, 2)
                            .background(Color(hex: "#C2410C"), in: .capsule)
                            .fixedSize().offset(x: 8, y: 3)
                    }
                }
        }
        .overlay(alignment: .topTrailing) { if friends.requests > 0 { Circle().fill(.red).frame(width: 11, height: 11).allowsHitTesting(false) } }
        .buttonStyle(.plain)
        .accessibilityValue(friends.requests > 0 ? "\(friends.requests) friend requests" : "")
        .accessibilityLabel("Profile, \(profile.displayName), level \(profile.overall.number)\(Daily.running(profile.daily) > 0 ? ", \(Daily.running(profile.daily))-day streak" : "")")
    }
}

private struct TightLabel: LabelStyle {
    func makeBody(configuration: Configuration) -> some View { HStack(spacing: 1) { configuration.icon; configuration.title } }
}

struct Wordmark: View {
    var body: some View {
        Text("Quizdash").font(.system(.title3, design: .rounded, weight: .black)).italic()
            .accessibilityAddTraits(.isHeader)
    }
}

private struct ChallengesButton: View {
    @Environment(ChallengeList.self) private var challenges
    @Environment(Router.self) private var router

    var body: some View {
        let turns = challenges.items.count(where: \.yourTurn)
        Button { FX.play(.tap); router.go(.challenges) } label: {
            Label("Challenges", systemImage: turns > 0 ? "paperplane.fill" : "paperplane")
                .overlay(alignment: .topTrailing) {
                    if turns > 0 { Circle().fill(.red).frame(width: 9, height: 9).offset(x: 3, y: -2) }
                }
        }
        .accessibilityValue(turns > 0 ? "\(turns) waiting for you" : "")
    }
}

/// Search and a match on anything, always within thumb reach.
private struct HomeBar: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    @Environment(Router.self) private var router
    let zoom: Namespace.ID

    var body: some View {
        GlassGroup {
            HStack(spacing: 10) {
                Button { FX.play(.tap); router.go(.search) } label: {
                    Label("Search \(catalog.quizzes.count) topics", systemImage: "magnifyingglass")
                        .font(.body.weight(.medium)).lineLimit(1).minimumScaleFactor(0.8)
                        .foregroundStyle(.secondary)
                        .padding(.horizontal, 18)
                        .frame(maxWidth: .infinity, minHeight: 54, alignment: .leading)
                        .contentShape(.capsule)
                }
                .buttonStyle(.plain)
                .glassCapsule(interactive: true)
                Button { game.start(.random, topic: "mixed", size: 7) } label: {
                    Image(systemName: "bolt.fill").font(.title3.weight(.bold)).foregroundStyle(Theme.onAccent)
                        .frame(width: 54, height: 54).background(Theme.accent.gradient, in: .circle).contentShape(.circle)
                }
                .buttonStyle(PressScale())
                .accessibilityLabel("Quick match")
            }
        }
        .padding(.horizontal, Theme.gutter)
        .padding(.bottom, Theme.xs)
        .frame(maxWidth: 560)
        // Like system bars, it stops growing before it covers the content.
        .dynamicTypeSize(...DynamicTypeSize.xxxLarge)
    }
}

private struct UpdateBanner: View {
    var body: some View {
        Label("A new version is available. Update to keep playing live matches.", systemImage: "arrow.down.circle.fill")
            .font(.subheadline)
            .padding(Theme.m)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Theme.accent.opacity(0.12), in: .card(16))
    }
}

// MARK: Quick match

/// The rivals, and one big Play button. Always dark, like a match.
private struct QuickMatchCard: View {
    @Environment(GameModel.self) private var game
    @AppStorage("quickDifficulty") private var difficulty = Difficulty.climb

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            AdaptiveStack(vertical: .bottom, horizontal: .leading) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Quick match").font(.system(.title, design: .rounded, weight: .black))
                    Text("7 questions on anything").font(.subheadline.weight(.medium)).foregroundStyle(.white.opacity(0.85))
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                Menu {
                    Picker("Difficulty", selection: $difficulty) {
                        ForEach(Difficulty.allCases) { Label($0.title, systemImage: $0.symbol).tag($0) }
                    }
                } label: {
                    Label(difficulty.title, systemImage: difficulty.symbol)
                        .font(.subheadline.weight(.bold)).foregroundStyle(.white).fixedSize()
                        .padding(.horizontal, 14).frame(minHeight: 44)
                }
                .glassCapsule(interactive: true)
                .accessibilityLabel("Difficulty, \(difficulty.title)")
            }
            HStack(spacing: 10) {
                PrimaryButton(title: "Play", systemImage: "play.fill") { game.start(.random, topic: "mixed", size: 7, difficulty: difficulty.rawValue) }
                Button { FX.play(.tap); game.start(.private, topic: "mixed", size: 7, difficulty: difficulty.rawValue) } label: {
                    Image(systemName: "person.badge.plus").font(.title3.weight(.semibold)).foregroundStyle(.white)
                        .frame(width: 54, height: 54).contentShape(.circle)
                }
                .buttonStyle(PressScale()).glassCircle()
                .accessibilityLabel("Invite a friend to a quick match")
            }
        }
        .foregroundStyle(.white)
        .padding(18)
        .padding(.top, 140)
        .background {
            ZStack(alignment: .top) {
                LinearGradient(colors: [Color(hex: "#2A0B6B"), Color(hex: "#160538")], startPoint: .top, endPoint: .bottom)
                // The art is 3:1 with the rivals on its right two thirds.
                Color.clear.frame(height: 196)
                    .overlay(alignment: .trailing) { ArtImage(path: "art/duel.webp").frame(width: 588, height: 196).offset(x: 34) }
                    .clipped()
                    .mask(LinearGradient(stops: [.init(color: .white, location: 0.68), .init(color: .clear, location: 1)], startPoint: .top, endPoint: .bottom))
            }
        }
        .clipShape(.card(32))
        .overlay(RoundedRectangle.card(32).strokeBorder(.white.opacity(0.18)))
        .shadow(color: Color(hex: "#2A0B6B").opacity(0.3), radius: 18, y: 10)
        .environment(\.colorScheme, .dark)
    }
}

enum Difficulty: String, CaseIterable, Identifiable {
    case climb, easy, medium, hard
    var id: String { rawValue }
    var title: String { rawValue.capitalized }
    var symbol: String {
        switch self {
        case .climb: "chart.line.uptrend.xyaxis"
        case .easy: "leaf.fill"
        case .medium: "flame.fill"
        case .hard: "bolt.fill"
        }
    }
    var note: String {
        switch self {
        case .climb: "Starts easier, gets harder"
        case .easy: "Well-known facts"
        case .medium: "A fair test"
        case .hard: "Years, counts and fine detail"
        }
    }
}

// MARK: Categories and shelves

private struct CategoryStrip: View {
    let groups: [TopicGroup]

    var body: some View {
        ScrollView(.horizontal) {
            HStack(alignment: .top, spacing: 14) {
                ForEach(groups) { group in
                    NavigationLink(value: Route.group(group)) {
                        VStack(spacing: 7) {
                            ArtImage(path: group.icon, fit: true).frame(width: 46, height: 46)
                                .frame(width: 68, height: 68)
                                .background(Color(hex: group.color).opacity(0.28).gradient, in: .circle)
                                .overlay(Circle().strokeBorder(Theme.border))
                            Text(group.title).font(.footnote.weight(.semibold)).foregroundStyle(.primary).lineLimit(1)
                        }
                        .frame(minWidth: 68)
                    }
                    .buttonStyle(PressScale())
                    .accessibilityLabel("\(group.title), \(group.quizzes.count) topics")
                }
            }
            .padding(.horizontal, Theme.gutter)
        }
        .scrollIndicators(.hidden)
        .padding(.horizontal, -Theme.gutter)
    }
}

/// A row of covers that scrolls sideways.
private struct Shelf: View {
    let group: TopicGroup
    let zoom: Namespace.ID

    @Environment(ProfileStore.self) private var profile

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            NavigationLink(value: Route.group(group)) {
                HStack(spacing: 5) {
                    Text(group.title).font(.system(.title2, design: .rounded, weight: .heavy)).foregroundStyle(.primary)
                    Image(systemName: "chevron.right").font(.subheadline.weight(.heavy)).foregroundStyle(.secondary)
                }
                .frame(minHeight: 44).contentShape(.rect)
            }
            .buttonStyle(.plain)
            .accessibilityLabel("\(group.title), see all")
            ScrollView(.horizontal) {
                LazyHStack(alignment: .bottom, spacing: 14) {
                    ForEach(group.quizzes) { quiz in
                        if group.id == "recent" {
                            ContinueCard(quiz: quiz, xp: profile.stats[quiz.id]?.xp ?? 0, zoom: zoom)
                        } else {
                            TopicLink(quiz: quiz, source: group.id, width: quiz.format == .tile ? 112 : 124, zoom: zoom)
                        }
                    }
                }
                .padding(.horizontal, Theme.gutter)
                .padding(.vertical, 10)
                .scrollTargetLayout()
            }
            .scrollTargetBehavior(.viewAligned)
            .scrollIndicators(.hidden)
            .scrollClipDisabled()
            .padding(.horizontal, -Theme.gutter)
            .padding(.vertical, -10)
        }
    }
}

/// A topic you played, with the progress you left it at.
private struct ContinueCard: View {
    @Environment(Router.self) private var router
    let quiz: Quiz
    let xp: Int
    let zoom: Namespace.ID

    var body: some View {
        let level = Level(xp: xp)
        Button {
            FX.play(.open)
            router.go(.topic(quiz, size: 7, source: "recent"))
        } label: {
            HStack(spacing: 14) {
                TopicCover(quiz: quiz, width: quiz.format == .tile ? 78 : 56).frame(height: 84)
                    .matchedTransitionSource(id: "recent" + quiz.id, in: zoom)
                VStack(alignment: .leading, spacing: 6) {
                    Text(quiz.title).font(.headline).fontDesign(.rounded).lineLimit(2).multilineTextAlignment(.leading)
                    ProgressView(value: Double(level.progress), total: 100).tint(Tone(quiz.color).rich)
                    Text("Level \(level.number) · \(100 - level.progress) XP to go").font(.caption.weight(.medium)).foregroundStyle(.primary.opacity(0.7))
                }
                .foregroundStyle(.primary)
            }
            .padding(12)
            .frame(width: 290, alignment: .leading)
            .glassCard(radius: 26, tint: Color(hex: quiz.color))
            .contentShape(.rect)
        }
        .buttonStyle(PressScale())
        .accessibilityElement(children: .combine)
    }
}

/// A cover that opens its topic. Posters carry their title; tiles have it underneath.
struct TopicLink: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    let quiz: Quiz
    let source: String
    let width: CGFloat
    let zoom: Namespace.ID

    var body: some View {
        let level = profile.level(quiz.id).number
        Button {
            FX.play(.open)
            router.go(.topic(quiz, size: 7, source: source))
        } label: {
            VStack(alignment: .leading, spacing: 8) {
                TopicCover(quiz: quiz, width: width)
                    .overlay(alignment: .topTrailing) {
                        if level > 1 {
                            Text("Lv \(level)").font(.caption2.weight(.heavy)).fontDesign(.rounded).foregroundStyle(.white)
                                .padding(.horizontal, 7).padding(.vertical, 3)
                                .background(.black.opacity(0.6), in: .capsule).padding(7)
                        }
                    }
                    .matchedTransitionSource(id: source + quiz.id, in: zoom)
                if quiz.format == .tile {
                    Text(quiz.title).font(.subheadline.weight(.semibold)).foregroundStyle(.primary)
                        .lineLimit(2, reservesSpace: true).multilineTextAlignment(.leading)
                        .frame(width: width, alignment: .leading)
                }
            }
            .contentShape(.rect)
        }
        .buttonStyle(PressScale(depth: 0.94))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(quiz.title), level \(level)")
        .accessibilityAddTraits(.isButton)
    }
}

/// Covers in columns that fit the width, posters and tiles in their own blocks.
struct CoverGrid: View {
    let quizzes: [Quiz]
    let source: String
    let zoom: Namespace.ID
    @State private var width: CGFloat = 350

    var body: some View {
        let columns = max(3, Int(width / 128)), gap: CGFloat = 14
        let cell = max(60, (width - gap * CGFloat(columns - 1)) / CGFloat(columns))
        VStack(alignment: .leading, spacing: Theme.l) {
            ForEach([true, false], id: \.self) { tall in
                let list = quizzes.filter { ($0.format != .tile) == tall }
                if !list.isEmpty {
                    LazyVGrid(columns: Array(repeating: GridItem(.fixed(cell), spacing: gap, alignment: .top), count: columns), alignment: .leading, spacing: 18) {
                        ForEach(list) { TopicLink(quiz: $0, source: source, width: cell, zoom: zoom) }
                    }
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
    }
}

private struct GroupView: View {
    let group: TopicGroup
    let zoom: Namespace.ID

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Theme.l) {
                HStack(spacing: Theme.m) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(group.title).font(.system(.largeTitle, design: .rounded, weight: .black))
                            .accessibilityAddTraits(.isHeader)
                        if !group.subtitle.isEmpty { Text(group.subtitle).font(.subheadline).foregroundStyle(.primary.opacity(0.7)) }
                    }
                    Spacer(minLength: 0)
                    if !["recent", "saved"].contains(group.id) { FloatingIcon(path: group.icon, size: 92) }
                }
                CoverGrid(quizzes: group.quizzes, source: "grid" + group.id, zoom: zoom)
            }
            .padding(.horizontal, Theme.gutter).padding(.bottom, Theme.xl)
            .frame(maxWidth: 966).frame(maxWidth: .infinity)
        }
        .background {
            ZStack {
                MeshBackground(strength: 0.4)
                LinearGradient(colors: [Color(hex: group.color).opacity(0.45), .clear], startPoint: .top, endPoint: .center).ignoresSafeArea()
            }
        }
        .navigationBarTitleDisplayMode(.inline)
        .softTopEdge()
    }
}

private struct SearchView: View {
    @Environment(CatalogStore.self) private var catalog
    let zoom: Namespace.ID
    @State private var query = ""
    @State private var searching = true

    private var results: [Quiz] {
        let q = query.trimmingCharacters(in: .whitespaces)
        guard !q.isEmpty else { return catalog.quizzes }
        return catalog.quizzes.filter { $0.title.localizedStandardContains(q) || $0.category.localizedStandardContains(q) }
    }

    var body: some View {
        ScrollView {
            if results.isEmpty {
                ContentUnavailableView.search(text: query).padding(.top, 60)
            } else {
                CoverGrid(quizzes: results, source: "search", zoom: zoom)
                    .padding(.horizontal, Theme.gutter).padding(.vertical, Theme.s)
                    .frame(maxWidth: 966).frame(maxWidth: .infinity)
            }
        }
        .background { MeshBackground(strength: 0.5) }
        .scrollDismissesKeyboard(.immediately)
        .navigationTitle("Search")
        .navigationBarTitleDisplayMode(.inline)
        .searchable(text: $query, isPresented: $searching, prompt: "Topics and categories")
    }
}
