import SwiftUI

/// Play tab: the mascot duel hero, then every topic as a colorful card.
struct LobbyView: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router

    @State private var category = "All"
    @State private var search = ""
    @State private var showJoin = false

    private var filters: [String] { ["All", "Saved"] + catalog.categories }

    private var visible: [Quiz] {
        let query = search.trimmingCharacters(in: .whitespaces)
        return catalog.quizzes.filter { quiz in
            guard query.isEmpty else {
                return quiz.title.localizedStandardContains(query) || quiz.category.localizedStandardContains(query)
            }
            switch category {
            case "All": return true
            case "Saved": return profile.saved.contains(quiz.id)
            default: return quiz.category == category
            }
        }
    }

    var body: some View {
        @Bindable var router = router
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: Theme.l) {
                    if catalog.needsUpdate { UpdateBanner() }
                    if search.isEmpty {
                        DuelHero()
                    }
                    VStack(alignment: .leading, spacing: Theme.m) {
                        if search.isEmpty {
                            Text("Explore quizzes").font(.title2.weight(.bold)).fontDesign(.rounded)
                            CategoryChips(filters: filters, selection: $category)
                        }
                        let covers = visible.filter(\.landscape)
                        if !covers.isEmpty {
                            if category == "All" && search.isEmpty { Text(Set(covers.map(\.category)).count == 1 ? covers[0].category : "Featured").font(.headline) }
                            ScrollView(.horizontal) {
                                LazyHStack(spacing: 12) {
                                    ForEach(covers) { quiz in
                                        NavigationLink(value: quiz) {
                                            TopicCard(quiz: quiz, level: profile.level(quiz.id).number)
                                                .frame(width: 278, height: 178)
                                        }.buttonStyle(PressScale())
                                    }
                                }.scrollTargetLayout()
                            }.scrollTargetBehavior(.viewAligned).scrollIndicators(.hidden)
                        }
                        let other = visible.filter { !$0.landscape }
                        if !covers.isEmpty && !other.isEmpty { Text("More quizzes").font(.headline).padding(.top, 6) }
                        if !other.isEmpty || visible.isEmpty { TopicGrid(quizzes: other) }
                    }
                }
                .padding(.horizontal, Theme.m + 4)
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

/// The two mascots squaring off, with the main way to play. Always on a dark purple
/// stage in both appearances, so the artwork and white text keep their contrast.
private struct DuelHero: View {
    @Environment(GameModel.self) private var game
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        // Fixed-size stage first; the wide artwork sits in an overlay so it can never widen the page.
        LinearGradient(colors: [Color(hex: "#1d0b4a"), Color(hex: "#3a1690")], startPoint: .topLeading, endPoint: .bottomTrailing)
            .frame(height: 218)
            .overlay {
                // The artwork is 3:1. Fit its height and shift it so the point where the two
                // mascots meet (72% across) sits two thirds of the way across the card.
                GeometryReader { g in
                    let height = max(g.size.height, g.size.width / 2.55)
                    let width = height * 3
                    ArtImage(path: "art/duel.webp")
                        .frame(width: width, height: height)
                        .offset(x: g.size.width * 0.68 - width * 0.72,
                                y: (g.size.height - height) / 2)
                        .phaseAnimator(reduceMotion ? [0.0] : [0.0, 1.0]) { art, phase in
                            art.scaleEffect(1 + phase * 0.04)
                        } animation: { _ in .easeInOut(duration: 3.2) }
                }
                .accessibilityHidden(true)
            }
            .overlay {
                LinearGradient(colors: [Color(hex: "#1d0b4a").opacity(0.95), Color(hex: "#1d0b4a").opacity(0.5), .clear],
                               startPoint: .leading, endPoint: .trailing)
            }
            .overlay(alignment: .topLeading) {
                VStack(alignment: .leading, spacing: Theme.xs) {
                    Label("1v1 trivia", systemImage: "bolt.fill")
                        .font(.caption.weight(.heavy))
                        .textCase(.uppercase)
                        .foregroundStyle(.yellow)
                    Text("Quick match")
                        .font(.title.weight(.heavy))
                        .fontDesign(.rounded)
                        .foregroundStyle(.white)
                    Text("7 mixed questions\n10 seconds each")
                        .font(.subheadline.weight(.medium))
                        .foregroundStyle(.white.opacity(0.75))
                    Spacer(minLength: Theme.m)
                    HStack(spacing: 10) {
                        Button { game.start(.random, topic: "mixed", size: 7) } label: {
                            Label("Play", systemImage: "play.fill").font(.headline).padding(.horizontal, Theme.s)
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(.white)
                        .foregroundStyle(Color(hex: "#2a1070"))
                        Button { game.start(.private, topic: "mixed", size: 7) } label: {
                            Label("Invite", systemImage: "person.badge.plus").font(.headline)
                        }
                        .buttonStyle(.bordered)
                        .tint(.white)
                    }
                    .buttonBorderShape(.capsule)
                    .controlSize(.large)
                }
                .padding(Theme.m + 4)
            }
            .clipShape(.card(28))
            .environment(\.colorScheme, .dark)
            .padding(.top, Theme.s)
    }
}

private struct CategoryChips: View {
    let filters: [String]
    @Binding var selection: String

    var body: some View {
        ScrollView(.horizontal) {
            HStack(spacing: Theme.s) {
                ForEach(filters, id: \.self) { name in
                    let selected = selection == name
                    Button {
                        withAnimation(.snappy) { selection = name }
                    } label: {
                        GlowPill(color: chipColor(name), selected: selected) {
                            Label(name, systemImage: chipIcon(name)).foregroundStyle(.primary)
                        }
                    }
                    .buttonStyle(PressScale())
                    .accessibilityAddTraits(selected ? .isSelected : [])
                }
            }
            .padding(.horizontal, Theme.m + 4)
        }
        .padding(.horizontal, -(Theme.m + 4))
        .scrollIndicators(.hidden)
        .sensoryFeedback(.selection, trigger: selection)
    }

    /// Each category gets its own glow, from the theme's palette.
    private func chipColor(_ name: String) -> Color {
        let palette = AccentTheme.current.palette
        guard let i = filters.firstIndex(of: name) else { return Theme.accent }
        return i == 0 ? Theme.accent : palette[i % palette.count]
    }

    private func chipIcon(_ name: String) -> String {
        switch name {
        case "All": "square.grid.2x2.fill"
        case "Saved": "bookmark.fill"
        case "TV shows": "tv.fill"
        case "World": "globe.europe.africa.fill"
        case "Politics": "building.columns.fill"
        case "Music": "music.note"
        case "Movies": "film.fill"
        case "Sports": "figure.soccer"
        case "Science": "atom"
        case "Gaming": "gamecontroller.fill"
        default: "sparkles"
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

    var body: some View {
        let tone = Color(hex: quiz.color)
        tone.opacity(0.18)
            .aspectRatio(quiz.landscape ? 278.0/178 : 1.06, contentMode: .fit)
            .overlay {
                if quiz.landscape { ArtImage(path: quiz.cover) }
                else { ArtImage(path: quiz.cover).frame(width: 72,height: 72).offset(y: -21) }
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
                    Text("\(quiz.count) questions\(quiz.visual ? " · Pictures" : "")")
                        .font(.caption.weight(.medium))
                        .foregroundStyle(quiz.landscape ? Color.white.opacity(0.88) : Color.primary.opacity(0.72))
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
        .accessibilityLabel("\(quiz.title), \(quiz.count) questions, level \(level)")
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
                        Text("\(quiz.category) · \(quiz.count) questions · Level \(profile.level(quiz.id).number)")
                            .font(.subheadline.weight(.medium))
                            .foregroundStyle(Theme.accent)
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
                .foregroundStyle(Theme.accent)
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
