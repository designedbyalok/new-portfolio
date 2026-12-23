import SwiftUI

/// Quick match followed by personal and themed shelves.
struct LobbyView: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router

    @State private var search = ""
    @State private var showJoin = false

    private var results: [Quiz] {
        let query = search.trimmingCharacters(in: .whitespaces)
        return catalog.quizzes.filter {
            $0.title.localizedStandardContains(query) || $0.category.localizedStandardContains(query)
                || TopicGroup.title(for: $0.category).localizedStandardContains(query)
        }
    }

    /// Your own rows first, then one row per broad group.
    private var shelves: [TopicGroup] {
        var rows: [TopicGroup] = []
        var seen = Set<String>()
        let recent = profile.history.map(\.topic).filter { seen.insert($0).inserted }
            .compactMap { id in catalog.quizzes.first { $0.id == id } }
        if !recent.isEmpty {
            rows.append(TopicGroup(id: "recent", title: "Jump back in", subtitle: "Topics you played recently", quizzes: Array(recent.prefix(8))))
        }
        let saved = catalog.quizzes.filter { profile.saved.contains($0.id) }
        if !saved.isEmpty {
            rows.append(TopicGroup(id: "saved", title: "Saved", subtitle: "Topics you starred", quizzes: saved))
        }
        return rows + TopicGroup.all(catalog.quizzes)
    }

    var body: some View {
        @Bindable var router = router
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: Theme.l) {
                    if catalog.needsUpdate { UpdateBanner() }
                    if search.isEmpty {
                        DuelHero()
                        ForEach(shelves) { TopicShelf(group: $0) }
                    } else {
                        TopicGrid(quizzes: results)
                    }
                }
                .padding(.horizontal, Theme.m + 4)
                .frame(maxWidth: 966)
                .frame(maxWidth: .infinity)
                .padding(.bottom, Theme.xl)
            }
            .background { MeshBackground(strength: 0.65) }
            .softTopEdge()
            .scrollDismissesKeyboard(.immediately)
            // A compact bar instead of a large title: no empty band at the top.
            .navigationTitle("Quizdash")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) { PlayerButton() }
                ToolbarItem(placement: .principal) { Color.clear.frame(width: 1, height: 1) }
                ToolbarItem(placement: .topBarTrailing) { Button("Join", systemImage: "ticket") { showJoin = true }.labelStyle(.titleAndIcon) }
            }
            .searchable(text: $search, prompt: "Topics and categories")
            .navigationDestination(for: Quiz.self) { TopicDetailView(quiz: $0) }
            .navigationDestination(for: TopicGroup.self) { TopicGroupView(group: $0) }
            .navigationDestination(item: $router.topicSheet) { quiz in
                TopicDetailView(quiz: quiz, initialSize: router.topicSize)
            }
            .sheet(isPresented: $showJoin) { JoinSheet() }
        }
    }
}

/// Your avatar and a greeting; opens Profile.
private struct PlayerButton: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router

    var body: some View {
        Button { router.tab = .profile } label: {
            HStack(spacing: 8) {
                AvatarView(index: profile.avatar, size: 30)
                VStack(alignment: .leading, spacing: 0) {
                    Text("Hi, \(profile.displayName)").font(.subheadline.weight(.bold)).fontDesign(.rounded).lineLimit(1)
                    Text("\(profile.stats.values.reduce(0) { $0 + $1.xp }) XP").font(.caption2).foregroundStyle(.secondary)
                }
            }
            .padding(.trailing, 8)
            .fixedSize()
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Profile, \(profile.displayName)")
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

private struct DuelHero: View {
    @Environment(GameModel.self) private var game
    @Environment(\.dynamicTypeSize) private var type
    @Environment(\.horizontalSizeClass) private var sizeClass
    private var wide: Bool { sizeClass == .regular && !type.isAccessibilitySize }

    var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            VStack(alignment: .leading, spacing: 6) {
                Label("1v1 trivia", systemImage: "bolt.fill")
                    .font(.caption.weight(.bold)).textCase(.uppercase).tracking(1)
                Text("Quick match")
                    .font(wide ? .largeTitle.weight(.heavy) : .title.weight(.heavy)).fontDesign(.rounded).tracking(-0.7)
                Text("7 mixed questions\n10 seconds each")
                    .font(.subheadline.weight(.medium)).foregroundStyle(.primary.opacity(0.76))
            }
            .frame(maxWidth: .infinity, minHeight: 116, alignment: .leading)
            .background(alignment: .trailing) {
                if !wide && type <= .large {
                    GeometryReader { g in
                        let width = min(g.size.width * 0.43, 141)
                        Sunny().frame(width: width, height: width)
                            .position(x: g.size.width - width * 0.43, y: g.size.height * 0.48)
                    }
                }
            }
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 10) { actions }
                VStack(spacing: 8) { actions }
            }
        }
        .frame(maxWidth: wide ? 325 : .infinity, alignment: .leading)
        .padding(wide ? 30 : 20)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background {
            Sunrise(card: true)
            if wide {
                GeometryReader { g in
                    let s = min(g.size.height * 0.94, g.size.width * 0.32)
                    Sunny().frame(width: s, height: s)
                        .position(x: max(g.size.width * 0.76, g.size.width - s * 0.76), y: g.size.height * 0.5)
                }
            }
        }
        .clipShape(.card(30))
        .overlay(RoundedRectangle.card(30).strokeBorder(Theme.border))
        .padding(.top, Theme.s)
    }

    @ViewBuilder private var actions: some View {
        PrimaryButton(title: "Play", systemImage: "play.fill") {
            game.start(.random, topic: "mixed", size: 7)
        }
        SecondaryButton(title: "Invite", systemImage: "person.badge.plus") {
            game.start(.private, topic: "mixed", size: 7)
        }
    }
}

/// A broad group of topics. Eight content categories fold into five groups, so the
/// lobby reads as a few clear rows instead of a filter bar plus extra headings.
struct TopicGroup: Identifiable, Hashable {
    let id: String
    let title: String
    let subtitle: String
    let quizzes: [Quiz]

    private static let groups: [(title: String, subtitle: String, categories: [String])] = [
        ("TV & movies", "Shows, films and the people behind them", ["TV shows", "Movies"]),
        ("Around the world", "Flags, capitals, history and politics", ["World", "Politics"]),
        ("Sports", "Matches, players and records", ["Sports"]),
        ("Science & nature", "Space, the elements and the living world", ["Science"]),
        ("Music & games", "Artists, albums and video games", ["Music", "Gaming"])
    ]

    static func title(for category: String) -> String {
        groups.first { $0.categories.contains(category) }?.title ?? "More quizzes"
    }

    /// Wide cover art leads each row; anything in a new category lands in "More quizzes".
    static func all(_ quizzes: [Quiz]) -> [TopicGroup] {
        let known = Set(groups.flatMap(\.categories))
        var rows = groups.map { g in
            TopicGroup(id: g.title, title: g.title, subtitle: g.subtitle,
                       quizzes: quizzes.filter { g.categories.contains($0.category) })
        }
        rows.append(TopicGroup(id: "more", title: "More quizzes", subtitle: "Everything else", quizzes: quizzes.filter { !known.contains($0.category) }))
        return rows.filter { !$0.quizzes.isEmpty }
            .map { TopicGroup(id: $0.id, title: $0.title, subtitle: $0.subtitle, quizzes: $0.quizzes.filter(\.landscape) + $0.quizzes.filter { !$0.landscape }) }
    }
}

/// One row of the lobby: a title, a line about what is in it, and cards that scroll sideways.
private struct TopicShelf: View {
    @Environment(ProfileStore.self) private var profile
    let group: TopicGroup
    /// Your own rows stay compact so they don't outweigh the groups below.
    private var personal: Bool { group.id == "recent" || group.id == "saved" }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .firstTextBaseline) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(group.title).font(.title3.weight(.bold)).fontDesign(.rounded)
                    Text(group.subtitle).font(.subheadline).foregroundStyle(Color.primary.opacity(0.72))
                }
                Spacer()
                if group.quizzes.count > 2 {
                    NavigationLink(value: group) { Text("See all").font(.subheadline.weight(.semibold)) }
                        .accessibilityLabel("See all \(group.title)")
                }
            }
            if personal, group.quizzes.count == 1, let quiz = group.quizzes.first {
                let level = profile.level(quiz.id)
                NavigationLink(value: quiz) {
                    HStack(spacing: 14) {
                        CoverImage(path: quiz.cover, color: quiz.color, ratio: 1, radius: 15)
                            .frame(width: 68)
                        VStack(alignment: .leading, spacing: 5) {
                            Text(quiz.title).font(.headline).fontDesign(.rounded)
                            Text("Level \(level.number) · \(level.progress) / 100 XP")
                                .font(.caption.monospacedDigit()).foregroundStyle(Color.primary.opacity(0.78))
                            ProgressView(value: Double(level.progress), total: 100)
                                .tint(Color(hex: quiz.color)).frame(maxWidth: 210)
                        }
                        Spacer(minLength: 0)
                        Image(systemName: "chevron.right").font(.footnote.bold()).foregroundStyle(.secondary)
                    }
                    .padding(12)
                    .padding(.trailing, 6)
                    .glassCard(tint: Color(hex: quiz.color).opacity(0.5))
                }
                .buttonStyle(PressScale())
            } else {
                carousel
            }
        }
        .padding(.top, 4)
    }

    private var carousel: some View {
        ScrollView(.horizontal) {
            LazyHStack(spacing: 12) {
                ForEach(group.quizzes) { quiz in
                    NavigationLink(value: quiz) {
                        TopicCard(quiz: quiz, level: profile.level(quiz.id).number, fill: true)
                            .frame(width: quiz.landscape && !personal ? 278 : 168, height: 178)
                    }
                    .buttonStyle(PressScale())
                }
            }
            .padding(.horizontal, Theme.m + 4)
            .scrollTargetLayout()
        }
        .padding(.horizontal, -(Theme.m + 4))
        .scrollTargetBehavior(.viewAligned)
        .scrollIndicators(.hidden)
    }
}

/// "See all": every topic in one group as a grid.
private struct TopicGroupView: View {
    let group: TopicGroup

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Theme.m) {
                Text(group.subtitle).font(.subheadline).foregroundStyle(.secondary)
                TopicGrid(quizzes: group.quizzes)
            }
            .padding(.horizontal, Theme.m + 4)
            .padding(.bottom, Theme.xl)
            .frame(maxWidth: 966)
            .frame(maxWidth: .infinity)
        }
        .background { MeshBackground(strength: 0.65) }
        .navigationTitle(group.title)
    }
}

private struct TopicGrid: View {
    @Environment(ProfileStore.self) private var profile
    let quizzes: [Quiz]

    var body: some View {
        if quizzes.isEmpty {
            ContentUnavailableView("No topics found", systemImage: "magnifyingglass",
                                   description: Text("Try another name or category."))
                .padding(.top, Theme.xl)
        } else {
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 150), spacing: 12)], alignment: .leading, spacing: 12) {
                ForEach(quizzes) { quiz in
                    NavigationLink(value: quiz) {
                        TopicCard(quiz: quiz, level: profile.level(quiz.id).number)
                    }
                    .buttonStyle(PressScale())
                }
            }
            .animation(.smooth, value: quizzes.map(\.id))
        }
    }
}

/// A topic as a colorful card: the cover art with its title on a wash of the topic color,
/// like the category cards in Apple Games.
private struct TopicCard: View {
    let quiz: Quiz
    let level: Int
    /// Fill the frame it is given (rows), instead of keeping its own shape (grids).
    var fill = false

    var body: some View {
        let tone = Color(hex: quiz.color)
        LinearGradient(colors: [Theme.panel, tone.opacity(0.19)], startPoint: .top, endPoint: .bottom)
            .modifier(CardRatio(ratio: fill ? nil : quiz.landscape ? 278.0/178 : 1.06))
            .overlay {
                if quiz.landscape { ArtImage(path: quiz.cover) }
                else {
                    ArtImage(path: quiz.cover).frame(width: 72, height: 72)
                        .shadow(color: tone.opacity(0.32), radius: 14, y: 7)
                        .offset(y: -21)
                }
            }
            .overlay {
                if quiz.landscape {
                    LinearGradient(stops: [.init(color: .clear, location: 0.35), .init(color: .black.opacity(0.86), location: 1)],
                                   startPoint: .top, endPoint: .bottom)
                }
            }
            .overlay(alignment: .bottomLeading) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(quiz.title)
                        .font(.headline)
                        .fontDesign(.rounded)
                        .foregroundStyle(quiz.landscape ? Color.white : Color.primary)
                        .lineLimit(2)
                        .multilineTextAlignment(.leading)
                }
                .padding(12)
            }
        .overlay(alignment: .topTrailing) {
            if level > 1 {
                Label("Lv \(level)", systemImage: "star.fill")
                    .font(.caption2.weight(.bold))
                    .foregroundStyle(.white)
                    .padding(.horizontal, 8).padding(.vertical, 4)
                    .background(.black.opacity(0.35), in: .capsule)
                    .padding(10)
            }
        }
        .clipShape(.card(22))
        .overlay { RoundedRectangle(cornerRadius: 22).stroke(.white.opacity(0.12)) }
        .accessibilityElement(children: .combine)
        .accessibilityLabel("\(quiz.title), level \(level)")
        .accessibilityAddTraits(.isButton)
    }
}

// MARK: Topic page

/// One topic, laid out like an Apple Games game page: artwork, title, one main action,
/// then the other ways to play in an inset list.
struct TopicDetailView: View {
    @Environment(GameModel.self) private var game
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    let quiz: Quiz
    @State private var size: Int
    @State private var appeared = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    init(quiz: Quiz, initialSize: Int = 7) {
        self.quiz = quiz
        _size = State(initialValue: initialSize)
    }

    var body: some View {
        let saved = profile.saved.contains(quiz.id)
        List {
            Section {
                VStack(spacing: Theme.m) {
                    CoverImage(path: quiz.cover, color: quiz.color, ratio: quiz.landscape ? 2 : 1, radius: 26)
                        .frame(maxWidth: quiz.landscape ? 490 : 152)
                        .shadow(color: Color(hex: quiz.color).opacity(0.22), radius: 18, y: 8)
                        .rotationEffect(.degrees(appeared || reduceMotion ? 0 : -6))
                        .scaleEffect(appeared || reduceMotion ? 1 : 0.85)
                        .onAppear { withAnimation(.spring(duration: 0.6, bounce: 0.45)) { appeared = true } }
                    VStack(spacing: Theme.xs) {
                        Text(quiz.title).font(.title.weight(.heavy)).fontDesign(.rounded).multilineTextAlignment(.center)
                        Text("\(quiz.category) · Level \(profile.level(quiz.id).number)")
                            .font(.subheadline.weight(.medium))
                            .foregroundStyle(Theme.ink)
                            .multilineTextAlignment(.center)
                    }
                    if quiz.spoilers { Label("Contains spoilers", systemImage: "eye.slash").font(.caption).foregroundStyle(.secondary) }
                    let progress = profile.level(quiz.id).progress
                    ProgressView(value: Double(progress), total: 100) {
                        Text("\(progress) / 100 XP").font(.caption.monospacedDigit()).foregroundStyle(.secondary)
                    }.frame(maxWidth: 265)
                    Picker("Questions", selection: $size) {
                        ForEach([5, 7, 10], id: \.self) { Text("\($0) questions").tag($0) }
                    }
                    .pickerStyle(.segmented)
                    .padding(.top, Theme.s)
                    PrimaryButton(title: "Find opponent", systemImage: "person.2.fill") { game.start(.random, topic: quiz.id, size: size) }
                    Text("Ten seconds a question. First correct answer scores.")
                        .font(.footnote).foregroundStyle(.secondary)
                }
                .frame(maxWidth: .infinity)
                .listRowBackground(Color.clear)
                .listRowInsets(EdgeInsets(top: Theme.s, leading: 0, bottom: Theme.s, trailing: 0))
            }

            Section {
                Button { game.start(.private, topic: quiz.id, size: size) } label: {
                    Row(title: "Invite a friend", detail: "Play live with a room code", symbol: "person.badge.plus")
                }
                Button { router.show(.create(mode: "friend", topic: quiz.id, size: size)) } label: {
                    Row(title: "Send a challenge", detail: "They play the same questions later", symbol: "paperplane")
                }
                Button { game.start(.bot, topic: quiz.id, size: size) } label: {
                    Row(title: "Practice with Dash", detail: "Play a bot", symbol: "sparkles")
                }
            } header: {
                Text("More ways to play")
            }

            Section {
                Text(quiz.intro).font(.body)
                ForEach(Array(quiz.examples.enumerated()), id: \.offset) { _, pair in
                    VStack(alignment: .leading, spacing: Theme.xs) {
                        Text(pair.first ?? "").font(.subheadline.weight(.semibold))
                        Text(pair.last ?? "").font(.subheadline).foregroundStyle(.secondary)
                    }
                    .padding(.vertical, 2)
                }
            } header: {
                Text("About")
            } footer: {
                if quiz.spoilers { Text("Contains spoilers. Never included in mixed matches.") }
            }
        }
        .listStyle(.insetGrouped)
        .listSectionSpacing(Theme.l)
        .scrollContentBackground(.hidden)
        .background {
            // The topic's color leads the moving gradient behind its page.
            let palette = AccentTheme.current.palette
            MeshBackground(colors: [Color(hex: quiz.color), palette[0], Color(hex: quiz.color), palette[2], palette[1]], strength: 1.2)
        }
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button(saved ? "Remove from Saved" : "Save", systemImage: saved ? "bookmark.fill" : "bookmark") {
                    if saved { profile.saved.remove(quiz.id) } else { profile.saved.insert(quiz.id) }
                }
                .sensoryFeedback(.impact(weight: .light), trigger: saved)
            }
        }
    }
}

private struct Row: View {
    let title: String
    let detail: String
    let symbol: String

    var body: some View {
        HStack(spacing: Theme.m) {
            Image(systemName: symbol)
                .font(.body.weight(.medium))
                .foregroundStyle(Theme.ink)
                .frame(width: 28)
            VStack(alignment: .leading, spacing: 2) {
                // Explicit label colors: buttons in a list would otherwise tint the text.
                Text(title).foregroundStyle(Color(uiColor: .label))
                Text(detail).font(.caption).foregroundStyle(Color(uiColor: .secondaryLabel))
            }
            Spacer()
            Image(systemName: "chevron.forward").font(.footnote.weight(.semibold)).foregroundStyle(Color(uiColor: .tertiaryLabel))
        }
        .padding(.vertical, 2)
        .contentShape(.rect)
    }
}

private struct CardRatio: ViewModifier {
    let ratio: CGFloat?
    func body(content: Content) -> some View {
        if let ratio { content.aspectRatio(ratio, contentMode: .fit) } else { content }
    }
}
