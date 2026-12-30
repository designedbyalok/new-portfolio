import SwiftUI

/// The picture on a card or a topic's page: one of the illustrations, named `tile-<id>` for a topic and
/// `tile-category-<name>` for a category (made by scripts/tiles.ts). A single show, film or person has its
/// real poster instead, which fills its card. `otherwise` shows when there is neither.
struct TileArt<Otherwise: View>: View {
    let name: String
    /// Shows all of a poster, with rounded corners, where there is room for it.
    var whole = false
    @ViewBuilder var otherwise: Otherwise

    var body: some View {
        if let image = tileImage(name) {
            Image(uiImage: image).resizable().aspectRatio(contentMode: .fit)
        } else if let poster = posterImage(name) {
            if whole {
                Image(uiImage: poster).resizable().aspectRatio(contentMode: .fit).clipShape(.card(26))
            } else {
                // Faces and titles sit in the upper part of a poster.
                Color.clear.overlay(alignment: .top) { Image(uiImage: poster).resizable().scaledToFill() }.clipped()
            }
        } else {
            otherwise
        }
    }
}
/// The illustration with this name.
func tileImage(_ name: String) -> UIImage? { Bundled.image(named: name == "mixed" ? "tile-ui-mixed.webp" : "tile-\(name).webp") }
/// The poster of a topic that is one show, film or person.
func posterImage(_ topic: String) -> UIImage? { Bundled.image(named: "poster-\(topic).jpg") ?? Bundled.image(named: "mix-\(topic).jpg") }
extension TileArt where Otherwise == EmptyView {
    init(name: String, whole: Bool = false) { self.init(name: name, whole: whole) { EmptyView() } }
}
extension TopicGroup {
    /// The name of this category's illustration.
    var tile: String { "category-" + title.lowercased().replacingOccurrences(of: " ", with: "-") }
}

/// A card in its category's colour: the name at the top left, the picture at the bottom right.
struct ColourTile: View {
    let title: String
    let paint: Paint
    /// The illustration's name: see TileArt.
    let art: String
    var note: String?

    var body: some View {
        ZStack(alignment: .bottomTrailing) {
            paint.bg
            TileArt(name: art)
                .frame(width: 96, height: 96)
                .offset(x: 10, y: 10)
                .accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 3) {
                Text(title)
                    .font(.system(size: 20, weight: .heavy)).tracking(-0.5)
                    .lineLimit(2).minimumScaleFactor(0.75).multilineTextAlignment(.leading)
                if let note { Text(note).font(.footnote.weight(.semibold)).opacity(0.85) }
            }
            .foregroundStyle(paint.ink)
            .padding(14)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        }
        .frame(height: 124)
        .clipShape(.card(24))
        .contentShape(.card(24))
    }
}

/// The order on Topics, so neighbours never share a colour. A new category goes to the end.
private let categoryOrder = ["World", "Movies", "Sports", "Music", "India", "Science", "TV shows", "Gaming", "Food", "Tech", "Arts", "Politics", "Comedy", "Business", "Lifestyle"]

/// Every category as a card, with search above them.
struct TopicsHome: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    @State private var query = ""

    var body: some View {
        let groups = TopicGroup.all(catalog.quizzes).sorted { rank($0.title) < rank($1.title) }
        let words = query.trimmingCharacters(in: .whitespaces)
        ScrollView {
            LazyVStack(alignment: .leading, spacing: 16) {
                Text("Topics")
                    .font(.system(size: 44, weight: .black)).tracking(-1.5)
                    .accessibilityAddTraits(.isHeader)
                SearchField(query: $query, count: catalog.quizzes.count)
                if words.isEmpty {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 150), spacing: 12)], spacing: 12) {
                        ForEach(groups) { group in
                            Button { FX.play(.open); router.go(.group(group)) } label: {
                                ColourTile(title: group.title.titleCased, paint: .of(group.title), art: group.tile)
                            }
                            .buttonStyle(PressScale())
                            .accessibilityLabel("\(group.title), \(group.quizzes.count) topics")
                        }
                    }
                } else {
                    let hits = catalog.quizzes.filter { $0.title.localizedCaseInsensitiveContains(words) || $0.category.localizedCaseInsensitiveContains(words) }
                    if hits.isEmpty {
                        Text("No topics match that. Try a shorter word.")
                            .foregroundStyle(.secondary).frame(maxWidth: .infinity).padding(.top, 40)
                    } else {
                        TopicRows(quizzes: hits)
                    }
                }
            }
            .padding(.horizontal, Theme.gutter)
            .padding(.top, 8).padding(.bottom, 24)
            .frame(maxWidth: 820).frame(maxWidth: .infinity)
        }
        .scrollIndicators(.hidden)
        .scrollDismissesKeyboard(.immediately)
        .background(Theme.background.ignoresSafeArea())
    }

    private func rank(_ title: String) -> Int { categoryOrder.firstIndex(of: title) ?? categoryOrder.count }
}

private struct SearchField: View {
    @Binding var query: String
    let count: Int

    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: "magnifyingglass").font(.system(size: 18, weight: .semibold)).foregroundStyle(.secondary)
            TextField("Search \(count) topics", text: $query)
                .font(.body)
                .textInputAutocapitalization(.never).autocorrectionDisabled()
                .submitLabel(.search)
            if !query.isEmpty {
                Button("Clear", systemImage: "xmark.circle.fill") { query = "" }
                    .labelStyle(.iconOnly).foregroundStyle(.secondary)
            }
        }
        .padding(.horizontal, 16)
        .frame(minHeight: 52)
        .background(.primary.opacity(0.07), in: .capsule)
    }
}

/// Topics as rows: the picture, the name, and your level once you have played.
struct TopicRows: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    let quizzes: [Quiz]

    var body: some View {
        LazyVStack(spacing: 8) {
            ForEach(quizzes) { quiz in
                let level = profile.level(quiz.id), played = level.number > 1 || level.progress > 0
                Button { FX.play(.open); router.go(.topic(quiz, size: 7, source: "row")) } label: {
                    HStack(spacing: 14) {
                        Paint.of(quiz).bg
                            .frame(width: 56, height: 56)
                            .overlay {
                                TileArt(name: quiz.id) {
                                    Text(quiz.title.prefix(1)).font(.system(size: 24, weight: .black)).foregroundStyle(Paint.of(quiz).ink)
                                }
                                .padding(tileImage(quiz.id) == nil ? 0 : 6)
                            }
                            .accessibilityHidden(true)
                            .clipShape(.card(16))
                        VStack(alignment: .leading, spacing: 5) {
                            Text(quiz.title.titleCased).font(.system(size: 17, weight: .bold)).lineLimit(2).multilineTextAlignment(.leading)
                            if played { LevelBar(progress: level.progress, fill: Paint.of(quiz).bg, track: .primary.opacity(0.1)).frame(maxWidth: 180) }
                        }
                        Spacer(minLength: 0)
                        if played { Text("Level \(level.number)").font(.subheadline.weight(.semibold)).foregroundStyle(.secondary) }
                    }
                    .padding(.vertical, 6)
                    .contentShape(.rect)
                }
                .buttonStyle(PressScale(depth: 0.98))
            }
        }
    }
}

/// How far through a level you are.
struct LevelBar: View {
    let progress: Int
    let fill: Color
    let track: Color

    var body: some View {
        Capsule().fill(track).frame(height: 10)
            .overlay(alignment: .leading) {
                GeometryReader { g in Capsule().fill(fill).frame(width: max(10, g.size.width * Double(progress) / 100)) }
            }
            .accessibilityHidden(true)
    }
}

/// One category: its name on its colour, then its topics. What you have played comes first.
struct CategoryPage: View {
    @Environment(ProfileStore.self) private var profile
    let group: TopicGroup

    var body: some View {
        let paint = Paint.of(group.title)
        let mine = group.quizzes.filter { profile.level($0.id).number > 1 || profile.level($0.id).progress > 0 }
            .sorted { xp($0) > xp($1) }.prefix(6)
        let rest = group.quizzes.filter { quiz in !mine.contains { $0.id == quiz.id } }
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                ZStack(alignment: .bottomTrailing) {
                    paint.bg
                    TileArt(name: group.tile).frame(width: 170, height: 170).offset(x: 14, y: 22).accessibilityHidden(true)
                    Text(group.title.titleCased)
                        .font(.system(size: 46, weight: .black)).tracking(-1.5)
                        .foregroundStyle(paint.ink)
                        .padding(.horizontal, Theme.gutter).padding(.bottom, 20)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .accessibilityAddTraits(.isHeader)
                }
                .frame(height: 190)
                .clipped()
                VStack(alignment: .leading, spacing: 22) {
                    if !mine.isEmpty { section("Carry On", Array(mine)) }
                    if !rest.isEmpty { section(mine.isEmpty ? nil : "All Topics", rest) }
                }
                .padding(.horizontal, Theme.gutter).padding(.vertical, 20)
                .frame(maxWidth: 820).frame(maxWidth: .infinity)
            }
        }
        .scrollIndicators(.hidden)
        .ignoresSafeArea(edges: .top)
        .background(Theme.background.ignoresSafeArea())
        .colourHeader(dark: paint.dark)
        .navigationBarTitleDisplayMode(.inline)
        .tint(paint.ink)
    }

    private func xp(_ quiz: Quiz) -> Int { let l = profile.level(quiz.id); return (l.number - 1) * 100 + l.progress }

    @ViewBuilder private func section(_ head: String?, _ quizzes: [Quiz]) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            if let head { Text(head).font(.system(size: 22, weight: .heavy)).tracking(-0.5).accessibilityAddTraits(.isHeader) }
            TopicRows(quizzes: quizzes)
        }
    }
}

extension String {
    /// Names of topics, categories and sections are in Title Case.
    var titleCased: String {
        let small: Set<String> = ["and", "of", "the", "in", "a", "to", "for", "on", "with"]
        return split(separator: " ").enumerated().map { i, word in
            let lower = word.lowercased()
            if i > 0 && small.contains(lower) { return lower }
            return word.prefix(1).uppercased() + word.dropFirst()
        }.joined(separator: " ")
    }
}
