import SwiftUI

/// Finds topics by name, forgiving a slip or two.
enum TopicSearch {
    /// Best first: the name itself, the start of the name, the start of a word in it, anywhere in it, its category, then near misses.
    static func hits(_ text: String, in quizzes: [Quiz]) -> [Quiz] {
        let words = plain(text)
        guard !words.isEmpty else { return [] }
        let found = quizzes.compactMap { quiz -> (Quiz, Int)? in score(words, quiz).map { (quiz, $0) } }
        return found.sorted { ($0.1, $0.0.title.count, $0.0.title) < ($1.1, $1.0.title.count, $1.0.title) }.map(\.0)
    }

    private static func plain(_ text: String) -> String {
        text.folding(options: [.caseInsensitive, .diacriticInsensitive], locale: nil).lowercased()
            .map { $0.isLetter || $0.isNumber ? String($0) : " " }.joined().split(separator: " ").joined(separator: " ")
    }

    private static func score(_ words: String, _ quiz: Quiz) -> Int? {
        let title = plain(quiz.title), parts = title.split(separator: " ").map(String.init), asked = words.split(separator: " ").map(String.init)
        if title == words { return 0 }
        if title.hasPrefix(words) { return 1 }
        // Every word you typed starts a word in the name, in any order.
        if asked.allSatisfy({ a in parts.contains { $0.hasPrefix(a) } }) { return 2 }
        // One or two letters match half the library, so those only count at the start of a word.
        guard words.count > 2 else { return nil }
        if title.contains(words) { return 3 }
        if plain(quiz.category).hasPrefix(words) { return 4 }
        if words.count > 3, asked.allSatisfy({ a in parts.contains { near(a, $0) } }) { return 5 }
        return nil
    }

    /// Whether two words are a slip of the finger apart. Only the start of the longer one has to match.
    private static func near(_ typed: String, _ word: String) -> Bool {
        let a = Array(typed), b = Array(word.prefix(typed.count + 1)), slips = a.count > 6 ? 2 : 1
        guard a.count > 2, b.count + slips >= a.count, a.first == b.first else { return typed.count < 3 && word.hasPrefix(typed) }
        var row = Array(0...b.count)
        for i in 1...a.count {
            var last = row[0]; row[0] = i
            for j in 1...b.count {
                let was = row[j]
                row[j] = min(row[j] + 1, row[j - 1] + 1, last + (a[i - 1] == b[j - 1] ? 0 : 1))
                last = was
            }
        }
        return row.suffix(slips + 1).min()! <= slips
    }
}

/// The topics you opened from search, newest first.
enum RecentTopics {
    static let key = "recentSearches"
    static func add(_ id: String, to list: String) -> String { ([id] + ids(list).filter { $0 != id }).prefix(8).joined(separator: ",") }
    static func ids(_ list: String) -> [String] { list.split(separator: ",").map(String.init) }
}

/// Search takes over Topics: results on top, and the field where the tabs were, just above the keyboard.
struct SearchPage: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    @AppStorage(RecentTopics.key) private var recents = ""
    let query: String

    var body: some View {
        let words = query.trimmingCharacters(in: .whitespaces)
        ScrollView {
            LazyVStack(alignment: .leading, spacing: 24) {
                Text("Search").font(.system(size: 44, weight: .black)).tracking(-1.5).accessibilityAddTraits(.isHeader)
                if words.isEmpty { start } else { results(words) }
            }
            .padding(.horizontal, Theme.gutter).padding(.top, 8).padding(.bottom, 20)
            .frame(maxWidth: 820).frame(maxWidth: .infinity)
        }
        .scrollIndicators(.hidden)
        .scrollDismissesKeyboard(.interactively)
        .background(Theme.background.ignoresSafeArea())
    }

    /// Before you type: what you looked for last, then a few to try.
    @ViewBuilder private var start: some View {
        let recent = RecentTopics.ids(recents).compactMap(catalog.quiz)
        if !recent.isEmpty {
            VStack(alignment: .leading, spacing: 6) {
                HStack {
                    ShelfTitle(text: "Recent")
                    Spacer()
                    Button("Clear") { FX.play(.tap); withAnimation(.smooth) { recents = "" } }
                        .font(.system(size: 16, weight: .bold)).foregroundStyle(.secondary).frame(minHeight: 44)
                        .accessibilityLabel("Clear recent searches")
                }
                TopicRows(quizzes: recent) { recents = RecentTopics.add($0.id, to: recents) }
            }
        }
        VStack(alignment: .leading, spacing: 10) {
            ShelfTitle(text: "Try These")
            TopicRows(quizzes: ideas(not: Set(recent.map(\.id)))) { recents = RecentTopics.add($0.id, to: recents) }
        }
    }

    /// One topic from each of eight categories, the ones you like first. They change every day.
    private func ideas(not seen: Set<String>) -> [Quiz] {
        let day = Int(Date.now.timeIntervalSince1970 / 86_400), likes = Likes.all
        let groups = TopicGroup.ordered(catalog.quizzes), turn = groups.isEmpty ? 0 : day % groups.count
        let order = groups.filter { likes.contains($0.title) } + (Array(groups[turn...]) + Array(groups[..<turn])).filter { !likes.contains($0.title) }
        return order.prefix(8).compactMap { group in
            let left = group.quizzes.filter { !seen.contains($0.id) }
            return left.isEmpty ? nil : left[(day * 7) % left.count]
        }
    }

    @ViewBuilder private func results(_ words: String) -> some View {
        let hits = TopicSearch.hits(words, in: catalog.quizzes)
        let group = words.count > 2 ? TopicGroup.ordered(catalog.quizzes).first { $0.title.lowercased().hasPrefix(words.lowercased()) } : nil
        if let group {
            Button { FX.play(.group); router.go(.group(group)) } label: {
                ColourTile(title: group.title.titleCased, paint: .of(group.title), art: group.tile, note: "See the category")
            }
            .buttonStyle(PressScale())
        }
        if hits.isEmpty && group == nil {
            VStack(spacing: 6) {
                if let bird = BirdPortrait.standing(profile.avatar) { Image(uiImage: bird).resizable().scaledToFit().frame(height: 150).accessibilityHidden(true) }
                Text("Nothing called “\(words)”").font(.system(size: 22, weight: .heavy)).tracking(-0.5).multilineTextAlignment(.center)
                Text("Try a shorter word, or a show, sport or country.").font(.body).foregroundStyle(.secondary).multilineTextAlignment(.center)
            }
            .frame(maxWidth: .infinity).padding(.top, 20)
        } else {
            TopicRows(quizzes: Array(hits.prefix(40))) { recents = RecentTopics.add($0.id, to: recents) }
        }
    }
}

/// What the tabs turn into while you search: the field, and a round cross beside it that takes you back to Topics.
struct SearchDock: View {
    @Binding var query: String
    let close: () -> Void
    @Environment(Router.self) private var router
    @FocusState private var typing: Bool
    @State private var opened = false

    var body: some View {
        HStack(spacing: 10) {
            HStack(spacing: 10) {
                Image(systemName: "magnifyingglass").font(.system(size: 19, weight: .bold)).accessibilityHidden(true)
                TextField("", text: $query, prompt: Text("Cricket, Friends, flags…").foregroundStyle(Color.primary.opacity(0.6)))
                    .font(.system(size: 18, weight: .semibold))
                    .textInputAutocapitalization(.never).autocorrectionDisabled()
                    .submitLabel(.search).focused($typing)
                    .accessibilityLabel("Search topics")
                if !query.isEmpty {
                    Button("Clear", systemImage: "delete.left.fill") { FX.play(.tap); query = ""; typing = true }
                        .labelStyle(.iconOnly).font(.system(size: 19)).foregroundStyle(.secondary)
                        .frame(width: 44, height: 44).contentShape(.rect)
                }
            }
            .padding(.leading, 20).padding(.trailing, query.isEmpty ? 20 : 6)
            .frame(minHeight: 60)
            .glassCapsule()
            Button { FX.play(.back); typing = false; close() } label: {
                Image(systemName: "xmark").font(.system(size: 20, weight: .bold)).frame(width: 60, height: 60).contentShape(.circle)
            }
            .buttonStyle(PressScale()).glassCircle().accessibilityLabel("Close search")
        }
        .frame(maxWidth: 560)
        .padding(.horizontal, Theme.gutter).padding(.bottom, 6).padding(.top, 20)
        .frame(maxWidth: .infinity)
        .background {
            // The page fades out behind the field, so what you type is never over a bright card.
            VStack(spacing: 0) {
                LinearGradient(colors: [Theme.background.opacity(0), Theme.background.opacity(0.94)], startPoint: .top, endPoint: .bottom).frame(height: 24)
                Theme.background.opacity(0.94)
            }
            .ignoresSafeArea()
        }
        // Once the field has grown into place, so the two movements don't fight.
        .task {
            // Not again on the way back from a topic: then you want to see the results.
            guard !opened else { return }
            opened = true
            try? await Task.sleep(for: .seconds(0.3))
            typing = true
        }
        // Left up, the keyboard would come back on top of the field.
        .onChange(of: router.path.isEmpty) { _, here in if !here { typing = false } }
    }
}

/// The heading over a group of topics.
struct ShelfTitle: View {
    let text: String
    var body: some View { Text(text).font(.system(size: 24, weight: .heavy)).tracking(-0.7).accessibilityAddTraits(.isHeader) }
}
