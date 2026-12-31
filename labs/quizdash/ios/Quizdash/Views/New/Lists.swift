import SwiftUI

/// A plain page in the new look: a big title, an optional line under it, then its rows.
struct ListPage<Rows: View>: View {
    let title: String
    var lead: String?
    @ViewBuilder var rows: Rows

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 6) {
                BigTitle(title)
                if let lead { Text(lead).font(.body.weight(.semibold)).foregroundStyle(.secondary).padding(.top, -4).padding(.bottom, 6) }
                rows
            }
            .padding(.horizontal, Theme.gutter).padding(.bottom, 30)
            .frame(maxWidth: 620).frame(maxWidth: .infinity, alignment: .leading)
        }
        .scrollIndicators(.hidden)
        .smallTitle(title)
        .background(Theme.background.ignoresSafeArea())
    }
}

// MARK: The top of a page

// The big title is part of the page. On the four tabs it sits at the very top, level with the bar's buttons (`underBar`); on pages
// with a back button it sits just below it. Scroll, and the system blurs what passes under Apple's own bar and a small title fades in.
// Back and the page's own buttons always stay. Nothing else is pinned.

/// The large title at the top of a page.
struct BigTitle: View {
    let text: String
    init(_ text: String) { self.text = text }

    var body: some View {
        Text(text).font(.system(size: 44, weight: .black)).tracking(-1.5).lineLimit(1).minimumScaleFactor(0.7)
            .accessibilityAddTraits(.isHeader)
    }
}

enum TopBar {
    /// The height of the system's bar, without the clock above it.
    static var height: CGFloat { if #available(iOS 26.0, *) { 54 } else { 44 } }
}

extension View {
    /// For a tab: its big title starts level with the bar's buttons, as there is no back button to clear.
    func underBar() -> some View { padding(.top, -TopBar.height - 4) }
    /// A plain page. `shown` is false while another page covers this one.
    func smallTitle(_ title: String, shown: Bool = true) -> some View {
        modifier(ScrollTop(title: title, paint: nil, colour: 0, after: 40, shown: shown))
    }
    /// A page that opens on a strong colour. `colour` is how far down the page it runs, and `after` how far to scroll before the
    /// big title is out of sight.
    func colourTop(_ title: String, on paint: Paint, colour: CGFloat = .infinity, after: CGFloat = 52) -> some View {
        modifier(ScrollTop(title: title, paint: paint, colour: colour, after: after, shown: true))
    }
}

private struct ScrollTop: ViewModifier {
    let title: String
    let paint: Paint?
    let colour: CGFloat
    let after: CGFloat
    let shown: Bool
    @State private var moved = false
    @State private var past = false
    @State private var left = false
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    /// The page's strong colour, while it is still behind the bar.
    private var over: Paint? { left ? nil : paint }
    /// Named outright, as the bar can still be set for the page before.
    private var ink: Color { over?.ink ?? (scheme == .dark ? .white : Color(hex: "#15141a")) }

    func body(content: Content) -> some View {
        edge(content
            .onScrollGeometryChange(for: CGFloat.self) { $0.contentOffset.y + $0.contentInsets.top } action: { _, y in
                if moved != (y > 2) { withAnimation(.easeOut(duration: 0.18)) { moved = y > 2 } }
                if past != (y > after) { withAnimation(reduceMotion ? nil : .easeOut(duration: 0.18)) { past = y > after } }
                if left != (y > colour) { left = y > colour }
            })
            .navigationTitle(title)
            .navigationBarTitleDisplayMode(.inline)
            // Given nothing, the bar would keep the colour's own setting after the colour has gone.
            .toolbarColorScheme(over.map { $0.dark ? .dark : .light } ?? scheme, for: .navigationBar)
            .toolbar {
                if shown {
                    ToolbarItem(placement: .principal) {
                        Text(title).font(.system(size: 18, weight: .heavy)).tracking(-0.3).lineLimit(1).foregroundStyle(ink)
                            // The big title already says this to VoiceOver.
                            .opacity(past ? 1 : 0).accessibilityHidden(!past)
                    }
                }
            }
            .tint(ink)
    }

    /// Nothing is laid over the page until it scrolls.
    @ViewBuilder private func edge(_ page: some View) -> some View {
        if #available(iOS 26.0, *) {
            page.scrollEdgeEffectStyle(.soft, for: .top).scrollEdgeEffectHidden(!moved, for: .top)
        } else {
            page.toolbarBackground(moved ? .visible : .hidden, for: .navigationBar)
        }
    }
}

/// A topic's square: its new illustration, or its first letter on its colour until that exists.
struct TopicSquare: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.arena) private var arena
    let topic: String
    var size: CGFloat = 62

    var body: some View {
        let quiz = catalog.quiz(topic), paint = quiz.map { Paint.of($0) } ?? Paint.of("Mixed")
        TileArt(name: topic) { Text(String((quiz?.title ?? "Mix").prefix(1))).font(.system(size: size * 0.44, weight: .black)).foregroundStyle(paint.ink) }
            .padding(tileImage(topic) == nil ? 0 : size * 0.05)
            .frame(width: size, height: size).background(paint.bg)
            .clipShape(.card(size * 0.3))
            // In a game the ground can be the same colour, so a ring keeps it visible.
            .overlay { if arena != nil { RoundedRectangle.card(size * 0.3).strokeBorder(.arena.opacity(0.4), lineWidth: 2) } }
            .accessibilityHidden(true)
    }
}

/// The picture of what a challenge is about: a topic's, or a Learn unit's or course's.
struct ChallengeSquare: View {
    let topic: String
    let learn: LessonRef?
    var size: CGFloat = 62

    var body: some View {
        #if APPCLIP
        TopicSquare(topic: topic, size: size)
        #else
        if let learn { LearnSquare(lesson: learn, size: size) } else { TopicSquare(topic: topic, size: size) }
        #endif
    }
}

extension View {
    /// The page's colour, with the phone's own corners. iOS 26 rounds a sheet to sit evenly inside the screen's
    /// corners by itself, and any radius set by hand breaks that.
    @ViewBuilder func sheetStyle() -> some View {
        if #available(iOS 26.0, *) { presentationBackground(Theme.background) }
        else { presentationBackground(Theme.background).presentationCornerRadius(34) }
    }
    /// A sheet exactly as tall as what is in it. It scrolls when that is more than the screen, such as with large text.
    /// `guess` is its height before it has been measured.
    func fittedSheet(_ guess: CGFloat) -> some View { modifier(FittedSheet(height: guess)) }
}
private struct FittedSheet: ViewModifier {
    @State var height: CGFloat

    func body(content: Content) -> some View {
        ScrollView { content.onGeometryChange(for: CGFloat.self) { $0.size.height } action: { height = $0 } }
            .scrollBounceBehavior(.basedOnSize)
            .scrollIndicators(.hidden)
            .presentationDetents([.height(height)])
            .sheetStyle()
    }
}

/// A sheet's title and the cross that closes it.
struct SheetHead: View {
    @Environment(\.dismiss) private var dismiss
    let title: String

    var body: some View {
        HStack {
            Text(title).font(.system(size: 26, weight: .heavy)).tracking(-0.6).accessibilityAddTraits(.isHeader)
            Spacer()
            CloseButton(label: "Close") { dismiss() }
        }
    }
}

/// The main button on a page or sheet.
struct InkButton: View {
    let title: String
    var symbol: String?
    let action: () -> Void

    var body: some View {
        Button { FX.play(.tap); action() } label: {
            HStack(spacing: 8) {
                if let symbol { Image(systemName: symbol) }
                Text(title)
            }
            .font(.headline).foregroundStyle(Color(uiColor: .systemBackground))
            .frame(maxWidth: .infinity, minHeight: 54).background(Color.primary, in: .capsule)
        }
        .buttonStyle(PressScale())
    }
}

/// One of the app's own illustrations on its colour, for a page with nothing on it. `tile` is for one that isn't named after its colours.
struct SpotArt: View {
    let art: String
    var tile: String?
    var size: CGFloat = 132

    var body: some View {
        TileArt(name: tile ?? "ui-" + art.lowercased())
            .padding(size * 0.05).frame(width: size, height: size)
            .background(Paint.of(art).bg).clipShape(.card(size * 0.27))
            .padding(.bottom, 8).accessibilityHidden(true)
    }
}

/// An empty or failed page's message, with one thing to do about it.
struct EmptyNote: View {
    let art: String
    let title: String
    let text: String
    var button: String?
    var action: () -> Void = {}

    var body: some View {
        VStack(spacing: 8) {
            SpotArt(art: art)
            Text(title).font(.system(size: 22, weight: .heavy)).tracking(-0.5)
            Text(text).font(.subheadline).foregroundStyle(.secondary)
            if let button {
                Button { FX.play(.tap); action() } label: {
                    Text(button).font(.headline).foregroundStyle(Color(uiColor: .systemBackground))
                        .padding(.horizontal, 24).frame(minHeight: 52).background(Color.primary, in: .capsule)
                }
                .buttonStyle(PressScale()).padding(.top, 12)
            }
        }
        .multilineTextAlignment(.center)
        .frame(maxWidth: .infinity).padding(.vertical, 50)
    }
}

// MARK: Match history

/// Your last 50 games, newest first.
struct HistoryPage: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router

    var body: some View {
        ListPage(title: "Matches", lead: profile.history.isEmpty ? nil : "\(profile.wins) won of your last \(profile.history.count).") {
            if profile.history.isEmpty {
                EmptyNote(art: "Matches", title: "No matches yet", text: "Your last 50 games appear here.", button: "Pick a topic") { router.pickTopic() }
            }
            ForEach(profile.history) { match in
                let solo = match.players.count < 2, mine = match.players[match.me].score, theirs = solo ? 0 : match.players[1 - match.me].score
                HStack(spacing: 14) {
                    TopicSquare(topic: match.topic)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(catalog.title(match.topic).titleCased).font(.system(size: 17, weight: .bold)).tracking(-0.3).lineLimit(1)
                        Text("\(who(match)) · \(match.date.formatted(.relative(presentation: .named)))")
                            .font(.subheadline).foregroundStyle(.secondary).lineLimit(1)
                    }
                    Spacer(minLength: 4)
                    VStack(alignment: .trailing, spacing: 1) {
                        Text(solo ? "\(mine)" : "\(mine)–\(theirs)").font(.system(size: 18, weight: .heavy)).monospacedDigit()
                        if !solo {
                            Text(mine > theirs ? "Won" : mine < theirs ? "Lost" : "Draw").font(.footnote.weight(.bold))
                                .foregroundStyle(mine > theirs ? Theme.win : mine < theirs ? Theme.loss : Color.secondary)
                        } else {
                            Text("points").font(.footnote.weight(.semibold)).foregroundStyle(.secondary)
                        }
                    }
                }
                .frame(minHeight: 76)
                .accessibilityElement(children: .combine)
            }
        }
    }

    private func who(_ match: MatchRecord) -> String {
        if let party = match.party, !party.teams { return "Party · \(DailyQuiz.ordinal(party.place)) of \(party.of)" }
        return match.players.count > 1 ? match.players[1 - match.me].name : "Solo"
    }
}

// MARK: Challenges

/// Games you and a friend play in turn: yours to play first, then the ones you are waiting on, then the finished.
struct ChallengesPage: View {
    @Environment(ChallengeList.self) private var challenges
    @Environment(CatalogStore.self) private var catalog
    @Environment(Router.self) private var router

    var body: some View {
        let turn = challenges.items.filter(\.yourTurn)
        let waiting = challenges.items.filter { [.open, .waiting].contains($0.state) }
        let finished = challenges.items.filter { $0.state == .done }
        ListPage(title: "Challenges", lead: turn.isEmpty ? nil : turn.count == 1 ? "One is waiting for you." : "\(turn.count) are waiting for you.") {
            if challenges.items.isEmpty, challenges.failed {
                EmptyNote(art: "Offline", title: "Challenges didn’t load", text: "Check your connection.", button: "Try again") { Task { await challenges.refresh() } }
            } else if challenges.items.isEmpty {
                EmptyNote(art: "Challenges", title: "No challenges yet",
                          text: "Play a topic, then dare a friend to beat you. They get the same questions and play whenever they like.",
                          button: "Pick a topic") { router.pickTopic() }
            }
            section("Your turn", turn)
            section("Waiting", waiting)
            section("Finished", finished)
        }
        .refreshable { await challenges.refresh() }
        .task { await challenges.refresh() }
    }

    @ViewBuilder private func section(_ title: String, _ items: [ChallengeSummary]) -> some View {
        if !items.isEmpty {
            Text(title).font(.system(size: 20, weight: .heavy)).tracking(-0.5).padding(.top, 14).accessibilityAddTraits(.isHeader)
            ForEach(items) { item in
                Button { FX.play(.open); router.challenge = .open(item.id) } label: { row(item) }.buttonStyle(PressScale())
            }
        }
    }

    private func row(_ item: ChallengeSummary) -> some View {
        let status = status(item)
        let who = item.rival?.name ?? item.to?.name
        return HStack(spacing: 14) {
            ChallengeSquare(topic: item.topic, learn: item.learn)
            VStack(alignment: .leading, spacing: 2) {
                Text(who.map { "vs \($0)" } ?? item.title(in: catalog))
                    .font(.system(size: 17, weight: .bold)).tracking(-0.3).lineLimit(1)
                Text(who == nil ? "\(item.size) questions" : "\(item.title(in: catalog)) · \(item.size) questions").font(.subheadline).foregroundStyle(.secondary).lineLimit(1)
            }
            Spacer(minLength: 4)
            Text(status.text).font(.system(size: 14, weight: .heavy)).monospacedDigit()
                .foregroundStyle(status.play ? Color(uiColor: .systemBackground) : status.color)
                .padding(.horizontal, 12).frame(height: 34)
                .background(status.play ? AnyShapeStyle(Color.primary) : AnyShapeStyle(status.color.opacity(0.13)), in: .capsule)
        }
        .foregroundStyle(Color.primary)
        .frame(minHeight: 66).contentShape(.rect)
        .accessibilityElement(children: .combine)
    }

    private func status(_ item: ChallengeSummary) -> (text: String, color: Color, play: Bool) {
        switch item.state {
        case .play, .join: return ("Play", .primary, true)
        case .waiting: return ("Waiting", .secondary, false)
        case .open: return (item.to?.declined == true ? "Declined" : item.to != nil ? "Sent" : item.mode == "open" ? "Matching" : "Not sent", .secondary, false)
        case .done:
            let me = item.me?.score ?? 0, them = item.rival?.score ?? 0
            return me > them ? ("Won \(me)–\(them)", Theme.win, false) : me < them ? ("Lost \(me)–\(them)", Theme.loss, false) : ("Draw", .secondary, false)
        default: return ("Closed", .secondary, false)
        }
    }
}
