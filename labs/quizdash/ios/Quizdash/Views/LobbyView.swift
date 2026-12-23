import SwiftUI

/// A short quick match, your topics, then one folder per category.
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
        }
    }

    /// Jump back in and Saved. Categories are folders, not rows of every topic.
    private var personal: [TopicGroup] {
        var rows: [TopicGroup] = []
        var seen = Set<String>()
        let recent = profile.history.map(\.topic).filter { seen.insert($0).inserted }
            .compactMap { id in catalog.quizzes.first { $0.id == id } }
        if !recent.isEmpty {
            rows.append(TopicGroup(id: "recent", title: "Jump back in", subtitle: "Topics you played recently", quizzes: Array(recent.prefix(8)), wide: []))
        }
        let saved = catalog.quizzes.filter { profile.saved.contains($0.id) }
        if !saved.isEmpty {
            rows.append(TopicGroup(id: "saved", title: "Saved", subtitle: "Topics you starred", quizzes: saved, wide: []))
        }
        return rows
    }

    var body: some View {
        @Bindable var router = router
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: Theme.l) {
                    if catalog.needsUpdate { UpdateBanner() }
                    if search.isEmpty {
                        DuelHero()
                        ForEach(personal) { TopicShelf(group: $0) }
                        CategoryIndex()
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
    @State private var difficulty = "climb"
    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            VStack(alignment: .leading, spacing: 4) {
                Text("Quick match")
                    .font(.title3.weight(.bold)).fontDesign(.rounded)
                Text("7 mixed questions · 10 seconds each")
                    .font(.subheadline).foregroundStyle(.secondary)
            }
            Picker("Difficulty", selection: $difficulty) {
                Text("Easy").tag("easy")
                Text("Medium").tag("medium")
                Text("Hard").tag("hard")
                Text("Climb").tag("climb")
            }
            .pickerStyle(.segmented)
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 10) { actions }
                VStack(spacing: 8) { actions }
            }
        }
        .padding(18)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background { Sunrise(card: true) }
        .clipShape(.card(24))
        .overlay(RoundedRectangle.card(24).strokeBorder(Theme.border))
        .padding(.top, Theme.s)
    }

    @ViewBuilder private var actions: some View {
        PrimaryButton(title: "Play", systemImage: "play.fill") {
            game.start(.random, topic: "mixed", size: 7, difficulty: difficulty)
        }
        SecondaryButton(title: "Invite", systemImage: "person.badge.plus") {
            game.start(.private, topic: "mixed", size: 7, difficulty: difficulty)
        }
    }
}

/// One category folder. `wide` lists the survey topics; the rest are specific.
/// Keep `folders` in step with `folders` in public/lobby.js.
struct TopicGroup: Identifiable, Hashable {
    let id: String
    let title: String
    let subtitle: String
    let quizzes: [Quiz]
    /// Survey topic ids, in display order. Empty for Jump back in and Saved.
    let wide: [String]

    static let folders: [(title: String, subtitle: String, broad: [String])] = [
        ("TV shows", "Sitcoms, dramas and the shows you rewatch", ["tv-rewind", "sitcoms", "anime", "cartoons"]),
        ("Movies", "Films, franchises and the people who make them", ["movies", "hollywood", "bollywood", "directors", "film-cast", "oscars"]),
        ("Music", "Artists, albums and the decades", ["music"]),
        ("Gaming", "Consoles, series and the games you know", ["gaming"]),
        ("Sports", "The games, the teams and the records", ["sports", "us-sports"]),
        ("World", "Flags, places, history and myth", ["geography", "history"]),
        ("Politics", "Leaders and how countries are run", ["world-politics"]),
        ("Science", "Space, nature and how things work", ["science", "nature"]),
        ("Comedy", "Stand-up and the people on stage", []),
        ("Arts", "Comics and drawn worlds", []),
        ("Lifestyle", "Cars, fame and the rest of the week", [])
    ]

    /// One folder per real category. A category that is not in `folders` still gets its own.
    static func all(_ quizzes: [Quiz]) -> [TopicGroup] {
        let known = Set(folders.map(\.title))
        var rows: [TopicGroup] = folders.compactMap { folder in
            let list = quizzes.filter { $0.category == folder.title }
            guard !list.isEmpty else { return nil }
            let wide = folder.broad.filter { id in list.contains { $0.id == id } }
            let wideSet = Set(wide)
            let ordered = wide.compactMap { id in list.first { $0.id == id } } + list.filter { !wideSet.contains($0.id) }
            return TopicGroup(id: folder.title, title: folder.title, subtitle: folder.subtitle, quizzes: ordered, wide: wide)
        }
        for title in Set(quizzes.map(\.category)).subtracting(known).sorted() {
            let list = quizzes.filter { $0.category == title }
            rows.append(TopicGroup(id: title, title: title, subtitle: "", quizzes: list, wide: []))
        }
        return rows
    }
}

/// The category folders. Tapping one opens its topics.
private struct CategoryIndex: View {
    @Environment(CatalogStore.self) private var catalog

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                Text("Browse topics").font(.title3.weight(.bold)).fontDesign(.rounded)
                Text("Pick a category, then the quiz you know.")
                    .font(.subheadline).foregroundStyle(Color.primary.opacity(0.72))
            }
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 158), spacing: 12)], alignment: .leading, spacing: 12) {
                ForEach(TopicGroup.all(catalog.quizzes)) { group in
                    NavigationLink(value: group) {
                        CategoryCard(group: group)
                    }
                    .buttonStyle(PressScale())
                }
            }
        }
        .padding(.top, 4)
    }
}

private struct CategoryCard: View {
    let group: TopicGroup

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(group.title).font(.headline).fontDesign(.rounded)
            if !group.subtitle.isEmpty {
                Text(group.subtitle).font(.subheadline).foregroundStyle(.secondary).lineLimit(3)
                    .fixedSize(horizontal: false, vertical: true)
            }
            Text(group.quizzes.count == 1 ? "1 topic" : "\(group.quizzes.count) topics")
                .padding(.top, 8)
                .font(.caption.weight(.semibold)).foregroundStyle(.secondary)
        }
        .padding(14)
        .frame(maxWidth: .infinity, minHeight: 124, alignment: .topLeading)
        .glassCard()
        .accessibilityElement(children: .combine)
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

/// Every topic in one category. Survey topics sit above the specific ones.
private struct TopicGroupView: View {
    let group: TopicGroup

    private var wideQuizzes: [Quiz] {
        group.wide.compactMap { id in group.quizzes.first { $0.id == id } }
    }

    private var specificQuizzes: [Quiz] {
        let wide = Set(group.wide)
        return group.quizzes.filter { !wide.contains($0.id) }
    }

    var body: some View {
        let wide = wideQuizzes
        let specific = specificQuizzes
        ScrollView {
            VStack(alignment: .leading, spacing: Theme.l) {
                if !group.subtitle.isEmpty {
                    Text(group.subtitle).font(.subheadline).foregroundStyle(.secondary)
                }
                if wide.isEmpty || specific.isEmpty {
                    TopicGrid(quizzes: group.quizzes)
                } else {
                    section("Wide quizzes", wide)
                    section("Topics", specific)
                }
            }
            .padding(.horizontal, Theme.m + 4)
            .padding(.bottom, Theme.xl)
            .frame(maxWidth: 966)
            .frame(maxWidth: .infinity)
        }
        .background { MeshBackground(strength: 0.65) }
        .navigationTitle(group.title)
    }

    private func section(_ title: String, _ quizzes: [Quiz]) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(title).font(.title3.weight(.bold)).fontDesign(.rounded)
            TopicGrid(quizzes: quizzes)
        }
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
    @State private var difficulty = "climb"
    @State private var appeared = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    init(quiz: Quiz, initialSize: Int = 7) {
        self.quiz = quiz
        _size = State(initialValue: initialSize)
    }

    private var difficultyNote: String {
        switch difficulty {
        case "easy": "Recognition questions, such as a capital, a language or a sport."
        case "hard": "Exact years, counts and dates."
        case "medium": "A middle set, such as who made something or where a city is."
        default: "Questions start easy and get harder."
        }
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
                    Picker("Difficulty", selection: $difficulty) {
                        Text("Easy").tag("easy")
                        Text("Medium").tag("medium")
                        Text("Hard").tag("hard")
                        Text("Climb").tag("climb")
                    }
                    .pickerStyle(.segmented)
                    Text(difficultyNote).font(.footnote).foregroundStyle(.secondary).multilineTextAlignment(.center)
                    PrimaryButton(title: "Find opponent", systemImage: "person.2.fill") { game.start(.random, topic: quiz.id, size: size, difficulty: difficulty) }
                    Text("Ten seconds a question. First correct answer scores.")
                        .font(.footnote).foregroundStyle(.secondary)
                }
                .frame(maxWidth: .infinity)
                .listRowBackground(Color.clear)
                .listRowInsets(EdgeInsets(top: Theme.s, leading: 0, bottom: Theme.s, trailing: 0))
            }

            Section {
                Button { game.start(.private, topic: quiz.id, size: size, difficulty: difficulty) } label: {
                    Row(title: "Invite a friend", detail: "Play live with a room code", symbol: "person.badge.plus")
                }
                Button { router.show(.create(mode: "friend", topic: quiz.id, size: size, difficulty: difficulty)) } label: {
                    Row(title: "Send a challenge", detail: "They play the same questions later", symbol: "paperplane")
                }
                Button { game.start(.bot, topic: quiz.id, size: size, difficulty: difficulty) } label: {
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
