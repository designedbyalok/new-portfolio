#if !APPCLIP
import SwiftUI

struct PersonRow: View {
    let avatar: Int
    let name: String
    var note = ""
    var symbol: String?
    private var detail: String { note.isEmpty ? Look.title(avatar) ?? "" : note }

    var body: some View {
        HStack(spacing: 12) {
            AvatarView(index: avatar, size: 42)
            VStack(alignment: .leading, spacing: 1) {
                Text(name).font(.headline).foregroundStyle(Color(uiColor: .label))
                if !detail.isEmpty { Text(detail).font(.subheadline).foregroundStyle(Color(uiColor: .secondaryLabel)) }
            }
            .lineLimit(1)
            Spacer(minLength: 0)
            if let symbol { Image(systemName: symbol).font(.footnote.weight(.bold)).foregroundStyle(Color(uiColor: .secondaryLabel)).accessibilityHidden(true) }
        }
        .contentShape(.rect)
        .accessibilityElement(children: .combine)
    }
}

/// A friend link to look up, from outside the app.
struct FriendLink: Identifiable, Hashable { let id: String }

/// Opened by a friend link: finds who it belongs to, then shows them.
struct FriendLinkSheet: View {
    @Environment(FriendStore.self) private var friends
    let link: FriendLink
    @State private var person: Person?
    @State private var failure: String?

    var body: some View {
        Group {
            if let person { PlayerSheet(person: person, code: link.id) }
            else if let failure { EmptyNote(art: "Offline", title: "Friend link didn’t open", text: failure).padding(.horizontal, 24) }
            else { ProgressView() }
        }
        .presentationDetents([.medium, .large])
        .task { do { person = try await friends.look("code", link.id) } catch { failure = error.plain } }
    }
}

/// One player, and what you can do about them.
struct PlayerSheet: View {
    @Environment(FriendStore.self) private var friends
    @Environment(GameModel.self) private var game
    @Environment(Router.self) private var router
    @Environment(\.dismiss) private var dismiss
    @State var person: Person
    /// Set when this came from their friend link, which makes friends at once.
    var code: String?
    @State private var topic = "all"
    @State private var busy = false
    @State private var problem: String?
    @State private var more = false

    @Environment(ProfileStore.self) private var profile
    @Environment(CatalogStore.self) private var catalog
    @State private var picking = false

    var body: some View {
        VStack(spacing: 0) {
            ScrollView {
                VStack(spacing: 0) {
                    ZStack(alignment: .bottom) {
                        BirdStageScene(look: person.avatar)
                        if let bird = BirdPortrait.standing(person.avatar) { Image(uiImage: bird).resizable().scaledToFit().frame(height: 200) }
                    }
                    .frame(height: 230).clipped().accessibilityHidden(true)
                    VStack(alignment: .leading, spacing: 14) {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(person.name).font(.system(size: 34, weight: .heavy)).tracking(-1.4).lineLimit(2).accessibilityAddTraits(.isHeader)
                            let about = [person.handle, Look.title(person.avatar), person.place?.short].compactMap(\.self).filter { !$0.isEmpty }.joined(separator: " · ")
                            if !about.isEmpty { Text(about).font(.body.weight(.semibold)).foregroundStyle(.secondary) }
                        }
                        facts
                        if let problem { Text(problem).font(.subheadline).foregroundStyle(Theme.loss) }
                    }
                    .padding(20).frame(maxWidth: 560, alignment: .leading).frame(maxWidth: .infinity)
                }
            }
            .scrollIndicators(.hidden)
            next.disabled(busy).padding(.horizontal, 20).padding(.bottom, 10)
        }
        .overlay(alignment: .top) {
            HStack {
                if let r = person.relation, r != .you, r != .blocked {
                    Button { FX.play(.open); more = true } label: { Image(systemName: "ellipsis").font(.title3.weight(.semibold)).foregroundStyle(Color(hex: "#15141a")).frame(width: 44, height: 44).contentShape(.circle) }
                        .buttonStyle(PressScale()).glassCircle().accessibilityLabel("More")
                }
                Spacer()
                CloseButton(label: "Close") { dismiss() }.environment(\.colorScheme, .light)
            }
            .padding(16)
        }
        .background(Theme.background)
        .presentationDetents([.large])
        .sheetStyle()
        .sheet(isPresented: $picking) {
            ChoiceSheet(title: "Challenge \(person.name)") {
                ChoiceRow(title: "Anything", note: "A mix of every topic", symbol: "sparkles", on: false) { topic = "all"; challenge() }
                ForEach(TopicGroup.all(catalog.quizzes)) { group in
                    Text(group.title.titleCased).font(.system(size: 15, weight: .bold)).foregroundStyle(.secondary).frame(maxWidth: .infinity, alignment: .leading).padding(.top, 12)
                    ForEach(group.quizzes) { quiz in ChoiceRow(title: quiz.title.titleCased, note: nil, symbol: nil, on: false) { topic = quiz.id; challenge() } }
                }
            }
        }
        .task {
            guard code == nil else { return }
            do { person = try await friends.look("pid", person.pid, full: true); problem = nil }
            // A sheet that is still opening can cancel this and start it again, which is no problem to show.
            catch { if !Task.isCancelled { problem = error.plain } }
        }
        .sheet(isPresented: $more) {
            PersonActions(person: person) { action in
                run {
                    switch action {
                    case .remove: try await friends.remove(person)
                    case .report(let reason): try await friends.report(person, reason)
                    case .block: try await friends.block(person)
                    }
                }
            }
        }
    }

    /// How they are doing, and against you this week.
    @ViewBuilder private var facts: some View {
        if person.relation == .friend {
            HStack(spacing: 8) {
                if let s = person.streak { Flames(streak: s); Text(s.safe ? (s.days == 1 ? "You both played today" : "days in a row together") : s.you ? "Hasn’t played today" : "Play today to keep it") }
                else { Image(systemName: "person.fill.checkmark"); Text("You’re friends") }
            }
            .font(.subheadline.weight(.bold))
        }
        if person.relation == .blocked {
            hint("You blocked \(person.name). You won’t meet or hear from them.")
        } else if code == nil, person.relation != nil {
            if person.points == nil { hint("\(person.name) isn’t showing their points.") }
            else if (person.points ?? 0) == 0 { hint("\(person.name) hasn’t won any points yet.") }
            else {
                HStack(spacing: 10) {
                    fact((person.points ?? 0).formatted(), "Points")
                    if let rank = person.rank { fact(DailyQuiz.ordinal(rank), "In the world") }
                    if let n = person.played { fact("\(n)", n == 1 ? "Topic" : "Topics") }
                }
                if person.relation != .you, let week = person.week, let yours = person.yours, week + yours > 0 {
                    heading("This week")
                    let most = Double(max(week, yours, 1))
                    ForEach([(person.avatar, person.name, week), (profile.avatar, "You", yours)].sorted { $0.2 > $1.2 }, id: \.1) { row in
                        HStack(spacing: 12) {
                            AvatarView(index: row.0, size: 44)
                            VStack(spacing: 5) {
                                HStack { Text(row.1).fontWeight(.bold).lineLimit(1); Spacer(); Text(row.2.formatted()).fontWeight(.heavy).monospacedDigit() }
                                Capsule().fill(Color.primary.opacity(0.08)).frame(height: 12)
                                    .overlay(alignment: .leading) { GeometryReader { g in Capsule().fill(AvatarView.color(row.0)).frame(width: max(12, g.size.width * Double(row.2) / most)) } }
                            }
                        }
                        .accessibilityElement(children: .combine)
                    }
                }
                let top = (person.topics ?? []).compactMap { t in catalog.quiz(t.topic).map { ($0, t.points) } }
                if !top.isEmpty {
                    heading("Top topics")
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 12, alignment: .top), count: 3), spacing: 16) {
                        ForEach(top, id: \.0.id) { quiz, points in
                            VStack(spacing: 5) {
                                TopicSquare(topic: quiz.id, size: 92)
                                Text(quiz.title.titleCased).font(.system(size: 14.5, weight: .bold)).lineLimit(2).multilineTextAlignment(.center)
                                Text(points.formatted()).font(.footnote.weight(.semibold)).foregroundStyle(.secondary)
                            }
                            .accessibilityElement(children: .combine)
                        }
                    }
                }
            }
        }
    }
    private func hint(_ text: String) -> some View { Text(text).foregroundStyle(.secondary) }
    private func heading(_ text: String) -> some View { Text(text).font(.system(size: 20, weight: .heavy)).tracking(-0.5).padding(.top, 8).accessibilityAddTraits(.isHeader) }
    private func fact(_ value: String, _ name: String) -> some View {
        VStack(spacing: 1) {
            Text(value).font(.system(size: 24, weight: .black)).tracking(-0.8).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
            Text(name).font(.footnote.weight(.semibold)).foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 14).background(Theme.fill, in: .card(22)).accessibilityElement(children: .combine)
    }

    /// The one thing to do next, by the thumb.
    @ViewBuilder private var next: some View {
        switch person.relation {
        case nil: if problem == nil { ProgressView().frame(height: 54) }
        case .you: if code != nil { hint("This is your own friend link. Send it to a friend.") }
        case .friend: InkButton(title: "Challenge", symbol: "paperplane.fill") { picking = true }
        case .asking:
            VStack(spacing: 4) {
                InkButton(title: "Accept request", symbol: "checkmark", action: add)
                Button("Decline") { run { try await friends.remove(person) } }.font(.headline).tint(Color.primary).frame(minHeight: 44)
            }
        case .asked: Label("Request sent", systemImage: "checkmark").font(.headline).foregroundStyle(.secondary).frame(minHeight: 54)
        case .blocked: InkButton(title: "Unblock") { run { try await friends.unblock(person) } }
        case .some(.none): InkButton(title: code == nil ? "Add friend" : "Be friends", symbol: "person.badge.plus", action: add)
        }
    }

    private func add() {
        run {
            let next = try await friends.add(person, code: code)
            FX.play(.found)
            game.friended(next)
            return next
        }
    }

    private func run(_ work: @escaping () async throws -> Person) {
        busy = true
        problem = nil
        Task {
            defer { busy = false }
            do {
                let was = person
                person = try await work()
                // Answers to a change don't repeat how they are doing.
                person.points = was.points; person.week = was.week; person.yours = was.yours; person.rank = was.rank
                person.played = was.played; person.topics = was.topics; person.place = was.place
                // Blocking the person you are with ends the match too.
                if person.relation == .blocked {
                    dismiss()
                    if game.state?.players.contains(where: { $0.pid == person.pid }) == true { game.leave() }
                }
            } catch { problem = error.plain }
        }
    }

    private func challenge() {
        picking = false
        dismiss()
        if game.isPresented { game.leave() }
        router.challenge = nil
        router.show(.create(mode: "friend", topic: topic == "all" ? "mixed" : topic, size: 7, difficulty: "climb", to: person.pid))
    }
}

/// What you can do about a player: end the friendship, report or block. Each asks before it does anything, in the same sheet.
private struct PersonActions: View {
    enum Action { case remove, block, report(ReportReason) }
    private enum Step { case list, remove, report, block }

    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let person: Person
    let act: (Action) -> Void
    @State private var step = Step.list

    var body: some View {
        Group {
            switch step {
            case .list:
                VStack(alignment: .leading, spacing: 8) {
                    SheetHead(title: person.name).padding(.bottom, 4)
                    if person.relation == .friend { ChoiceRow(title: "Remove friend", note: "You’ll leave each other’s lists", symbol: "person.badge.minus", on: false) { step = .remove } }
                    if person.relation == .asked { ChoiceRow(title: "Cancel request", note: "Take back your friend request", symbol: "arrow.uturn.backward", on: false) { finish(.remove) } }
                    ChoiceRow(title: "Report", note: "Tell us what they did", symbol: "flag.fill", on: false) { step = .report }
                    ChoiceRow(title: "Block", note: "Never meet or hear from them", symbol: "hand.raised.fill", on: false) { step = .block }
                }
                .padding(20)
            case .report:
                VStack(alignment: .leading, spacing: 8) {
                    SheetHead(title: "What happened?")
                    Text("We’ll review it. You won’t meet or hear from \(person.name) again.").font(.body).foregroundStyle(.secondary).padding(.bottom, 4)
                    ForEach(ReportReason.allCases) { reason in ChoiceRow(title: String(localized: reason.title), note: nil, symbol: nil, on: false) { finish(.report(reason)) } }
                }
                .padding(20)
            case .remove:
                AskBody(ask: Ask(face: .sad, paint: "Friends", title: "Remove \(person.name)?", note: "You’ll leave each other’s friends lists. We won’t tell them.", yes: "Remove friend", no: "Keep them")) { $0 ? finish(.remove) : dismiss() }
            case .block:
                AskBody(ask: Ask(face: .think, paint: "Friends", title: "Block \(person.name)?", note: "You won’t be matched again, and they can’t add or challenge you. We won’t tell them.", yes: "Block", no: "Never mind")) { $0 ? finish(.block) : dismiss() }
            }
        }
        .transition(.opacity)
        .animation(reduceMotion ? nil : .smooth(duration: 0.3), value: step)
        .fittedSheet(330)
    }
    private func finish(_ action: Action) { dismiss(); act(action) }
}

/// Which friend gets this challenge, or a link for someone else.
struct ChallengeWhoSheet: View {
    @Environment(FriendStore.self) private var friends
    @Environment(\.dismiss) private var dismiss
    let start: (Person?) -> Void

    var body: some View {
        ChoiceSheet(title: "Challenge a friend") {
            Text("You play first. They then get the same questions.").foregroundStyle(.secondary).frame(maxWidth: .infinity, alignment: .leading).padding(.bottom, 6)
            ForEach(friends.list?.friends ?? []) { person in
                Button { FX.play(.tap); dismiss(); start(person) } label: {
                    PersonRow(avatar: person.avatar, name: person.name, note: person.handle ?? "", symbol: "chevron.right").padding(.horizontal, 12).frame(minHeight: 62).background(Theme.fill, in: .card(20))
                }
                .buttonStyle(PressScale())
            }
            ChoiceRow(title: "Someone else", note: "Send them a link", symbol: "link", on: false) { dismiss(); start(nil) }
        }
    }
}

/// After a match: add the person you just played, or see more about them.
struct MetRow: View {
    @Environment(FriendStore.self) private var friends
    @Environment(GameModel.self) private var game
    let state: MatchState
    @State private var shown: Person?
    @State private var busy = false

    var body: some View {
        let rival = state.players[state.opponent]
        Group {
            if let met = friends.met, met.pid == rival.pid, met.relation != .you, met.relation != .blocked {
                HStack(spacing: 10) {
                    switch met.relation {
                    case .friend: still("You're friends", "person.fill.checkmark")
                    case .asked: still("Friend request sent", "checkmark")
                    default:
                        Button { add(met) } label: {
                            capsule(met.relation == .asking ? "Accept friend request" : "Add \(rival.name)", "person.badge.plus")
                        }
                        .buttonStyle(PressScale()).glassCapsule(interactive: true).disabled(busy)
                    }
                    Button { shown = met } label: { Image(systemName: "ellipsis").font(.headline).frame(width: 48, height: 48).contentShape(.circle) }
                        .buttonStyle(PressScale()).glassCircle().accessibilityLabel("More about \(rival.name)")
                }
            }
        }
        .task(id: state.id) { await friends.meet(rival.pid) }
        .onChange(of: game.friendHint) { _, id in if id == state.id { Task { await friends.meet(rival.pid); FX.play(.opponentLocked) } } }
        .sheet(item: $shown) { PlayerSheet(person: $0) }
    }

    private func capsule(_ title: LocalizedStringKey, _ symbol: String) -> some View {
        Label(title, systemImage: symbol).font(.subheadline.weight(.bold)).fontDesign(.rounded).lineLimit(1).minimumScaleFactor(0.7)
            .padding(.horizontal, 18).frame(minHeight: 48).contentShape(.capsule)
    }
    private func still(_ title: LocalizedStringKey, _ symbol: String) -> some View { capsule(title, symbol).background(.arena.opacity(0.12), in: .capsule) }

    private func add(_ person: Person) {
        busy = true
        Task {
            defer { busy = false }
            guard let next = try? await friends.add(person) else { return FX.play(.wrong) }
            FX.play(.found)
            game.friended(next)
        }
    }
}
#endif
