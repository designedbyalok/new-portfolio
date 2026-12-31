import SwiftUI

/// How a category's topics are grouped: the web's own arrangement (web/shelves.js), written to shelves.json by scripts/ios-art.ts.
struct TopicShelf: Identifiable {
    let head: String
    let quizzes: [Quiz]
    var id: String { head }

    private struct Plan: Decodable { let head: String; let look: String; let topics: [String] }
    private static let plans: [String: [Plan]] = Bundle.main.url(forResource: "shelves", withExtension: "json")
        .flatMap { try? Data(contentsOf: $0) }.flatMap { try? JSONDecoder().decode([String: [Plan]].self, from: $0) } ?? [:]

    /// A topic no shelf names joins the last one, or the first if it is about many films or shows.
    static func all(_ group: TopicGroup, xp: (Quiz) -> Int) -> [TopicShelf] {
        guard let plans = plans[group.title] else { return [TopicShelf(head: "", quizzes: played(group.quizzes, xp))] }
        var piles = Array(repeating: [Quiz](), count: plans.count)
        for quiz in group.quizzes {
            let named = plans.firstIndex { $0.topics.contains(quiz.id) }
            piles[named ?? (["TV shows", "Movies"].contains(group.title) && tileImage(quiz.id) != nil ? 0 : plans.count - 1)].append(quiz)
        }
        return zip(plans, piles).filter { !$1.isEmpty }.map { plan, pile in
            let place = { (q: Quiz) in plan.topics.firstIndex(of: q.id) ?? plan.topics.count }
            return TopicShelf(head: plan.head, quizzes: played(pile.enumerated().sorted { (place($0.element), $0.offset) < (place($1.element), $1.offset) }.map(\.element), xp))
        }
    }
    /// What you play most comes first.
    private static func played(_ list: [Quiz], _ xp: (Quiz) -> Int) -> [Quiz] {
        list.enumerated().sorted { a, b in xp(a.element) == xp(b.element) ? a.offset < b.offset : xp(a.element) > xp(b.element) }.map(\.element)
    }
}

/// One category: its name on its colour, then its topics in sections. Short sections are cards, films and shows are posters,
/// and a long section is a list.
struct CategoryPage: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    let group: TopicGroup

    var body: some View {
        let paint = Paint.of(group.title)
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                ZStack(alignment: .bottomTrailing) {
                    paint.bg
                    LiveTile(name: group.tile).frame(width: 180, height: 180).offset(x: 10, y: 20).accessibilityHidden(true)
                    Text(group.title.titleCased)
                        .font(.system(size: 46, weight: .black)).tracking(-1.5)
                        .foregroundStyle(paint.ink)
                        .padding(.horizontal, Theme.gutter).padding(.bottom, 20)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .accessibilityAddTraits(.isHeader)
                }
                .frame(height: 210)
                .clipped()
                VStack(alignment: .leading, spacing: 34) {
                    ForEach(TopicShelf.all(group, xp: xp)) { shelf in
                        VStack(alignment: .leading, spacing: 12) {
                            if !shelf.head.isEmpty { ShelfTitle(text: shelf.head) }
                            if shelf.quizzes.contains(where: { tileImage($0.id) == nil && posterImage($0.id) != nil }) { posters(shelf.quizzes) }
                            else if shelf.quizzes.count <= 8 { cards(shelf.quizzes) }
                            else { LongList(quizzes: shelf.quizzes) }
                        }
                    }
                }
                .padding(.horizontal, Theme.gutter).padding(.top, 24).padding(.bottom, 28)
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
    private func note(_ quiz: Quiz) -> String? { xp(quiz) > 0 ? "Level \(profile.level(quiz.id).number)" : nil }
    private func open(_ quiz: Quiz) { FX.play(FX.topic(quiz.id)); router.go(.topic(quiz, size: 7, source: "card")) }

    /// Two to a row. With an odd number the first card takes a whole row, so there is never a gap.
    private func cards(_ quizzes: [Quiz]) -> some View {
        let odd = quizzes.count % 2 == 1
        return VStack(spacing: 12) {
            if odd, let first = quizzes.first { card(first, wide: true) }
            LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible())], spacing: 12) {
                ForEach(quizzes.dropFirst(odd ? 1 : 0)) { card($0) }
            }
        }
    }
    private func card(_ quiz: Quiz, wide: Bool = false) -> some View {
        Button { open(quiz) } label: { ColourTile(title: quiz.title.titleCased, paint: .of(quiz), art: quiz.id, note: note(quiz), height: wide ? 136 : 152, artSide: wide ? 132 : 98) }
            .buttonStyle(PressScale())
    }

    private func posters(_ quizzes: [Quiz]) -> some View {
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 100), spacing: 12, alignment: .top)], spacing: 18) {
            ForEach(quizzes) { quiz in
                Button { open(quiz) } label: {
                    VStack(alignment: .leading, spacing: 6) {
                        Paint.of(quiz).bg.aspectRatio(2 / 3, contentMode: .fit)
                            .overlay { TileArt(name: quiz.id).padding(tileImage(quiz.id) == nil ? 0 : 10) }
                            .clipShape(.card(20)).accessibilityHidden(true)
                        Text(quiz.title.titleCased).font(.system(size: 15, weight: .bold)).tracking(-0.2).lineLimit(2).multilineTextAlignment(.leading)
                        if let note = note(quiz) { Text(note).font(.footnote.weight(.semibold)).foregroundStyle(.secondary) }
                    }
                    .contentShape(.rect)
                }
                .buttonStyle(PressScale())
            }
        }
    }
}

/// A long section: the first few as rows, the rest one press away.
private struct LongList: View {
    let quizzes: [Quiz]
    @State private var all = false

    var body: some View {
        VStack(spacing: 10) {
            TopicRows(quizzes: all ? quizzes : Array(quizzes.prefix(6)))
            if !all {
                Button { FX.play(.tap); withAnimation(.smooth) { all = true } } label: {
                    Text("Show all \(quizzes.count)").font(.system(size: 17, weight: .bold)).frame(maxWidth: .infinity, minHeight: 52)
                        .background(Theme.fill, in: .card(20))
                }
                .buttonStyle(PressScale())
            }
        }
    }
}
