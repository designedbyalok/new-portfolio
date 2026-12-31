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
/// The illustration with this name. The picture logo topics share their category's until each is drawn.
func tileImage(_ name: String) -> UIImage? {
    Bundled.image(named: name == "mixed" ? "tile-ui-mixed.webp" : "tile-\(name).webp")
        ?? (name.hasSuffix("-logos") ? Bundled.image(named: "tile-category-logos.webp") : nil)
}
/// The poster of a topic that is one show, film or person.
func posterImage(_ topic: String) -> UIImage? { Bundled.image(named: "poster-\(topic).jpg") ?? Bundled.image(named: "mix-\(topic).jpg") }
extension TileArt where Otherwise == EmptyView {
    init(name: String, whole: Bool = false) { self.init(name: name, whole: whole) { EmptyView() } }
}
extension TopicGroup {
    /// The name of this category's illustration.
    var tile: String { title == "Saved" ? "ui-saved" : "category-" + title.lowercased().replacingOccurrences(of: " ", with: "-") }
}

/// A card in its category's colour: the name at the top left, the picture at the bottom right.
struct ColourTile: View {
    let title: String
    let paint: Paint
    /// The illustration's name: see TileArt.
    let art: String
    var note: String?
    var height: CGFloat = 124
    var artSide: CGFloat = 96

    var body: some View {
        ZStack(alignment: .bottomTrailing) {
            paint.bg
            TileArt(name: art)
                .frame(width: artSide, height: artSide)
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
        .frame(height: height)
        .clipShape(.card(24))
        .contentShape(.card(24))
    }
}

/// The order on Topics, so neighbours never share a colour. A new category goes to the end.
private let categoryOrder = ["World", "Movies", "Sports", "Music", "India", "Science", "TV shows", "Gaming", "Food", "Tech", "Arts", "Politics", "Comedy", "Business", "Lifestyle", "Logos"]

extension TopicGroup {
    /// Every category in the order Topics shows them.
    static func ordered(_ quizzes: [Quiz]) -> [TopicGroup] {
        all(quizzes).sorted { rank($0.title) < rank($1.title) }
    }
    private static func rank(_ title: String) -> Int { categoryOrder.firstIndex(of: title) ?? categoryOrder.count }
}

/// Search, then every category as a card.
struct TopicsHome: View {
    /// Search is open on top of it.
    var covered = false
    /// Opens search, whose own field sits above the keyboard.
    let search: () -> Void
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router

    var body: some View {
        let saved = catalog.quizzes.filter { profile.saved.contains($0.id) }
        ScrollView {
            LazyVStack(alignment: .leading, spacing: 16) {
                BigTitle("Topics")
                Button { FX.play(.open); search() } label: {
                    HStack(spacing: 10) {
                        Image(systemName: "magnifyingglass").font(.system(size: 18, weight: .bold)).accessibilityHidden(true)
                        Text("Search \(catalog.quizzes.count) topics").font(.system(size: 18, weight: .semibold)).lineLimit(1)
                        Spacer(minLength: 0)
                    }
                    .foregroundStyle(.secondary)
                    .padding(.horizontal, 20)
                    .frame(minHeight: 56)
                    .background(.primary.opacity(0.07), in: .capsule)
                    .contentShape(.capsule)
                }
                .buttonStyle(PressScale())
                .accessibilityLabel("Search topics")
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 150), spacing: 12)], spacing: 12) {
                    ForEach(TopicGroup.ordered(catalog.quizzes)) { card($0) }
                    if !saved.isEmpty { card(TopicGroup(id: "saved", title: "Saved", subtitle: "", quizzes: saved, wide: [])) }
                }
            }
            .padding(.horizontal, Theme.gutter)
            .padding(.bottom, 24)
            .frame(maxWidth: 820).frame(maxWidth: .infinity)
            .underBar()
        }
        .scrollIndicators(.hidden)
        .smallTitle("Topics", shown: !covered)
        .background(Theme.background.ignoresSafeArea())
        // Gets the moving pictures ready before one is opened.
        .task { try? await Task.sleep(for: .seconds(0.5)); _ = LiveStage.shared }
    }

    private func card(_ group: TopicGroup) -> some View {
        Button { FX.play(.group); router.go(.group(group)) } label: {
            ColourTile(title: group.title.titleCased, paint: .of(group.title), art: group.tile)
        }
        .buttonStyle(PressScale())
        .accessibilityLabel("\(group.title), \(group.quizzes.count) topics")
    }
}

/// Topics as rows: the picture, the name, and your level once you have played.
struct TopicRows: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    let quizzes: [Quiz]
    /// Called as a topic opens.
    var opened: (Quiz) -> Void = { _ in }

    var body: some View {
        LazyVStack(spacing: 8) {
            ForEach(quizzes) { quiz in
                let level = profile.level(quiz.id), played = level.number > 1 || level.progress > 0
                Button { FX.play(FX.topic(quiz.id)); opened(quiz); router.go(.topic(quiz, size: 7, source: "row")) } label: {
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
