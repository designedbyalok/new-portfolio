import SwiftUI

/// Who is on top: the best three on a podium, then everyone after them. By topic shows who leads each one.
struct RankingsPage: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    @Environment(GameModel.self) private var game
    @Environment(FriendStore.self) private var friends
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @AppStorage("rankingScope") private var scope = RankingsView.Scope.world
    @State private var period = RankingsView.Period.week
    @State private var topic: String
    @State private var byTopic = false
    @State private var board: RankingBoard?
    @State private var leaders: TopicLeaders?
    @State private var place: RankingPlace?
    @State private var failure: String?
    @State private var choosing: Choice?
    @State private var editing = false
    @State private var saving = false
    @State private var naming = false
    #if !APPCLIP
    @State private var shown: Person?
    #endif

    init(topic: String) { _topic = State(initialValue: topic) }

    private enum Choice: String, Identifiable { case scope, period, topic; var id: String { rawValue } }
    private struct Query: Hashable { let scope: RankingsView.Scope, period: RankingsView.Period, topic: String, byTopic: Bool, place: Place?, hidden: Bool? }

    private let paint = Paint.of("Rankings")
    private var daily: Bool { topic == "daily" }
    private var waiting: Bool {
        guard let place else { return false }
        return scope == .city && place.city == nil || scope == .state && place.region == nil || scope == .country && place.country == nil
    }
    private var alone: Bool { scope == .friends && friends.list?.friends.isEmpty == true }
    private var blocked: Bool { failure != nil || place?.hidden == true || alone || waiting }

    private func name(_ scope: RankingsView.Scope) -> String {
        switch scope {
        case .friends: "Friends"
        case .world: "World"
        case .country: place?.country.map { Place.countryName($0) } ?? "My country"
        case .state: place?.region ?? "My state"
        case .city: place?.city ?? "My city"
        }
    }

    /// The coloured part's height, which changes with the podium.
    @State private var tall: CGFloat = 600

    var body: some View {
        ScrollView {
            VStack(spacing: 0) {
                header.onGeometryChange(for: CGFloat.self) { $0.size.height } action: { tall = $0 }
                VStack(alignment: .leading, spacing: 4) { content }
                    .padding(.horizontal, Theme.gutter).padding(.top, 12).padding(.bottom, 24)
                    .frame(maxWidth: 760).frame(maxWidth: .infinity)
            }
        }
        .scrollIndicators(.hidden)
        .ignoresSafeArea(edges: .top)
        .colourTop("Rankings", on: paint, colour: max(0, tall - 100))
        .background(Theme.background.ignoresSafeArea())
        .safeAreaInset(edge: .bottom) { if !blocked, board != nil || leaders != nil { standing } }
        .refreshable { await load() }
        .task(id: Query(scope: scope, period: period, topic: topic, byTopic: byTopic, place: place?.confirmed == true ? place?.place : nil, hidden: place?.hidden)) { await load() }
        .onChange(of: scope) { FX.play(.select) }
        .onChange(of: period) { FX.play(.select) }
        #if !APPCLIP
        .sheet(item: $shown, onDismiss: { Task { await load() } }) { PlayerSheet(person: $0) }
        #endif
        .sheet(isPresented: $naming, onDismiss: { Task { await load() } }) { NameSheet() }
        .sheet(isPresented: $editing) {
            if let place { PlaceSheet(current: place) { self.place = $0; board = nil } }
        }
        .sheet(item: $choosing) { choice in
            ChoiceSheet(title: choice == .scope ? "Ranked against" : choice == .period ? "Time" : "Topic") { options(choice) }
        }
    }

    // MARK: Header

    private var header: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text("Rankings").font(.system(size: 40, weight: .black)).tracking(-1.4).accessibilityAddTraits(.isHeader)
            HStack(spacing: 4) {
                tab("Players", on: !byTopic) { byTopic = false }
                tab("By topic", on: byTopic) { byTopic = true }
            }
            .padding(4).background(paint.ink.opacity(0.12), in: .capsule)
            .frame(maxWidth: 420).padding(.top, 16)
            HStack(spacing: 8) {
                pick(name(scope), "Ranked against") { choosing = .scope }
                if daily && !byTopic {
                    Text("Today").font(.system(size: 15, weight: .bold)).padding(.horizontal, 13).frame(height: 44)
                } else {
                    pick(period.title, "Time") { choosing = .period }
                }
                if !byTopic {
                    pick(daily ? "Daily Quiz" : topic == "all" ? "All Topics" : catalog.title(topic).titleCased, "Topic") { choosing = .topic }
                        .transition(.scale(scale: 0.9).combined(with: .opacity))
                }
                Spacer(minLength: 0)
            }
            .padding(.top, 12).padding(.bottom, 22)
            if !blocked && !byTopic {
                Podium(rows: board?.rows, ink: paint.ink, bg: paint.bg) { open($0) }
                    .id(board == nil ? "wait" : "in")
                    .transition(.opacity)
            }
        }
        .foregroundStyle(paint.ink)
        .padding(.horizontal, Theme.gutter).padding(.top, 112)
        .frame(maxWidth: 760).frame(maxWidth: .infinity)
        .background(paint.bg)
        .animation(reduceMotion ? nil : .smooth(duration: 0.4), value: byTopic)
    }

    private func tab(_ title: String, on: Bool, action: @escaping () -> Void) -> some View {
        Button { FX.play(.select); action() } label: {
            Text(title).font(.system(size: 16, weight: .bold)).tracking(-0.3)
                .frame(maxWidth: .infinity, minHeight: 42)
                .background(on ? AnyShapeStyle(.white) : AnyShapeStyle(.clear), in: .capsule)
                .foregroundStyle(on ? Color(hex: "#15141a") : paint.ink)
                .contentShape(.capsule)
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(on ? .isSelected : [])
    }

    private func pick(_ shown: String, _ label: String, action: @escaping () -> Void) -> some View {
        Button { FX.play(.open); action() } label: {
            HStack(spacing: 5) {
                Text(shown).lineLimit(1)
                Image(systemName: "chevron.down").font(.system(size: 12, weight: .bold))
            }
            .font(.system(size: 15, weight: .bold)).tracking(-0.3)
            .foregroundStyle(Color(hex: "#15141a"))
            .padding(.horizontal, 13).frame(height: 44)
            .background(.white, in: .card(15))
            .contentShape(.card(15))
        }
        .buttonStyle(PressScale())
        .accessibilityLabel("\(label): \(shown)")
    }

    // MARK: Body

    @ViewBuilder private var content: some View {
        if let failure {
            notice("Rankings didn’t load", "Offline", failure) { action("Try again") { Task { await load() } } }
        } else if place?.hidden == true {
            notice("You’re hidden from rankings", "Hidden", "Nobody can see your name or points. You still earn them.") { action("Show me again") { save(nil) } }
        } else if alone {
            notice("Add friends to compare", "Friends", "See who’s ahead, on any topic.") { action("Add friends") { router.path = []; router.tab = .friends } }
        } else if waiting, let place {
            let s = place.suggested, known = scope == .city ? s.city : s.region
            notice(known.map { "Are you in \($0)?" } ?? (scope == .country ? "Where are you playing from?" : "Choose your \(scope.rawValue)"),
                   "World", tile: "capitals", "Everyone on the rankings can see the place you choose.") {
                if let known {
                    action("Yes, rank me in \(known)") { save(s) }.disabled(saving)
                    Button("Somewhere else") { editing = true }.font(.headline).frame(minHeight: 44)
                } else {
                    action("Choose a place") { editing = true }
                }
            }
        } else if byTopic {
            if let leaders {
                if leaders.topics.isEmpty {
                    fine("Nobody has scored on a topic here yet. Win a match and you lead it.")
                } else {
                    let by = Dictionary(uniqueKeysWithValues: leaders.topics.map { ($0.topic, $0) })
                    ForEach(TopicGroup.all(catalog.quizzes)) { group in
                        let rows = group.quizzes.compactMap { quiz in by[quiz.id].map { (quiz, $0) } }
                        if !rows.isEmpty {
                            Text(group.title.titleCased).font(.system(size: 22, weight: .heavy)).tracking(-0.7)
                                .padding(.top, 18).accessibilityAddTraits(.isHeader)
                            ForEach(rows, id: \.0.id) { quiz, lead in
                                Button { FX.play(.tap); topic = quiz.id; byTopic = false } label: { LeadRow(quiz: quiz, lead: lead) }
                                    .buttonStyle(PressScale())
                            }
                        }
                    }
                    fine("\(leaders.ends.map { "Starts again in \(DailyQuiz.remaining(until: $0)). " } ?? "")Topics nobody has scored on yet aren’t listed.")
                }
            } else { loading }
        } else if let board {
            ForEach(Array(board.rows.dropFirst(3).enumerated()), id: \.offset) { i, row in
                Button { open(row) } label: { RankLine(row: row) }
                    .buttonStyle(PressScale())
                    .disabled(row.pid == nil && !row.you)
            }
            if profile.unnamed, let mine = board.rows.first(where: \.you) {
                VStack(spacing: 14) {
                    Text("Others see you as \(mine.name)").font(.system(size: 20, weight: .heavy)).tracking(-0.4)
                    action("Add your name") { naming = true }
                }
                .multilineTextAlignment(.center)
                .padding(20).frame(maxWidth: .infinity)
                .background(Theme.fill, in: .card(28)).padding(.top, 12)
            }
            fine("\(board.ends.map { "Starts again in \(DailyQuiz.remaining(until: $0)). " } ?? "")Points come from live matches, finished challenges and the Daily Quiz. Practice doesn’t count.")
        } else { loading }
    }

    private var loading: some View {
        ProgressView().controlSize(.large).frame(maxWidth: .infinity).padding(.vertical, 50)
    }

    private func fine(_ text: String) -> some View {
        Text(text).font(.footnote).foregroundStyle(.secondary).padding(.top, 14)
    }

    private func action(_ title: String, action: @escaping () -> Void) -> some View {
        Button { FX.play(.tap); action() } label: {
            Text(title).font(.headline).foregroundStyle(Color(uiColor: .systemBackground))
                .padding(.horizontal, 24).frame(minHeight: 52).background(Color.primary, in: .capsule)
        }
        .buttonStyle(PressScale())
    }

    private func notice(_ title: String, _ art: String, tile: String? = nil, _ text: String, @ViewBuilder actions: () -> some View) -> some View {
        VStack(spacing: 8) {
            SpotArt(art: art, tile: tile)
            Text(title).font(.system(size: 22, weight: .heavy)).tracking(-0.5)
            Text(text).font(.subheadline).foregroundStyle(.secondary)
            VStack(spacing: 6) { actions() }.padding(.top, 12)
        }
        .multilineTextAlignment(.center)
        .padding(24).frame(maxWidth: .infinity)
        .background(Theme.fill, in: .card(28))
        .padding(.top, 12)
    }

    /// Where you stand, or a way onto the board. The pin sets your place.
    private var standing: some View {
        let you = board?.you
        return HStack(spacing: 10) {
            if let you {
                HStack {
                    Text("You’re \(Text(DailyQuiz.ordinal(you.rank)).fontWeight(.heavy))")
                    Spacer()
                    Text("\(you.points.formatted()) points").fontWeight(.heavy).monospacedDigit()
                }
                .font(.system(size: 17))
                .foregroundStyle(Color(uiColor: .systemBackground))
                .padding(.horizontal, 20).frame(height: 54)
                .background(Color.primary, in: .capsule)
                .accessibilityElement(children: .combine)
            } else if board == nil {
                // By topic, before the players' board has ever loaded.
                Spacer(minLength: 0)
            } else {
                Button {
                    FX.play(daily ? .daily : .begin)
                    if daily { router.challenge = .daily } else { game.start(.random, topic: topic == "all" || byTopic ? "mixed" : topic, size: 7) }
                } label: {
                    Text(daily ? "Play the Daily Quiz" : "Play to join").font(.headline).foregroundStyle(Color(uiColor: .systemBackground))
                        .frame(maxWidth: .infinity, minHeight: 54).background(Color.primary, in: .capsule)
                }
                .buttonStyle(PressScale())
            }
            Button { FX.play(.open); editing = true } label: {
                Image(systemName: "mappin.and.ellipse").font(.system(size: 19, weight: .semibold)).frame(width: 54, height: 54).contentShape(.circle)
            }
            .buttonStyle(PressScale()).glassCircle().foregroundStyle(Color.primary).disabled(place == nil)
            .accessibilityLabel("Set your place")
        }
        .padding(.horizontal, Theme.gutter).padding(.bottom, 8)
        .frame(maxWidth: 600)
    }

    // MARK: Choosing

    @ViewBuilder private func options(_ choice: Choice) -> some View {
        switch choice {
        case .scope:
            ForEach([RankingsView.Scope.world, .country, .state, .city, .friends]) { s in
                ChoiceRow(title: name(s), note: note(s), symbol: symbol(s), on: scope == s) { scope = s; board = nil; leaders = nil; choosing = nil }
            }
        case .period:
            ChoiceRow(title: "This week", note: "Starts again every Monday", symbol: "calendar", on: period == .week) { period = .week; board = nil; leaders = nil; choosing = nil }
            ChoiceRow(title: "All time", note: "Every point ever earned", symbol: "infinity", on: period == .all) { period = .all; board = nil; leaders = nil; choosing = nil }
        case .topic:
            ChoiceRow(title: "All Topics", note: "Points from everything", symbol: "square.grid.2x2", on: topic == "all") { topic = "all"; board = nil; choosing = nil }
            ChoiceRow(title: "Daily Quiz", note: "Today’s seven questions", symbol: "sun.max", on: daily) { topic = "daily"; board = nil; choosing = nil }
            ForEach(TopicGroup.all(catalog.quizzes)) { group in
                Text(group.title.titleCased).font(.system(size: 15, weight: .bold)).foregroundStyle(.secondary)
                    .frame(maxWidth: .infinity, alignment: .leading).padding(.top, 12)
                ForEach(group.quizzes) { quiz in
                    ChoiceRow(title: quiz.title.titleCased, note: nil, symbol: nil, on: topic == quiz.id) { topic = quiz.id; board = nil; choosing = nil }
                }
            }
        }
    }

    private func note(_ s: RankingsView.Scope) -> String {
        switch s {
        case .world: "Everyone who plays"
        case .friends: "You and your friends"
        case .country: place?.country == nil ? "Choose where you play" : "Your country"
        case .state: place?.region == nil ? "Choose where you play" : "Your state"
        case .city: place?.city == nil ? "Choose where you play" : "Your city"
        }
    }
    private func symbol(_ s: RankingsView.Scope) -> String {
        switch s {
        case .world: "globe"
        case .friends: "person.2"
        case .country: "flag"
        case .state: "map"
        case .city: "mappin"
        }
    }

    // MARK: Data

    private func open(_ row: RankingRow) {
        FX.play(row.you ? .profile : .tap)
        if row.you { router.go(.profile); return }
        #if !APPCLIP
        if let pid = row.pid { shown = Person(pid: pid, name: row.name, avatar: row.avatar) }
        #endif
    }

    private func save(_ place: Place?) {
        saving = true
        Task {
            defer { saving = false }
            do {
                self.place = try await RankingAPI.save(place: place, hidden: false, name: profile.displayName, avatar: profile.avatar)
                board = nil
                await load()
            } catch { failure = error.plain }
        }
    }

    private func load() async {
        let asked = Query(scope: scope, period: period, topic: topic, byTopic: byTopic, place: nil, hidden: nil)
        func current() -> Bool { !Task.isCancelled && asked == Query(scope: scope, period: period, topic: topic, byTopic: byTopic, place: nil, hidden: nil) }
        do {
            if byTopic {
                let fresh = try await RankingAPI.leaders(scope: scope.rawValue, period: period.rawValue)
                guard current() else { return }
                withAnimation(.smooth) { leaders = fresh }
                place = fresh.place
            } else {
                let fresh = try await RankingAPI.board(scope: scope.rawValue, period: period.rawValue, topic: topic)
                guard current() else { return }
                withAnimation(.smooth) { board = fresh }
                place = fresh.place
            }
            failure = nil
        } catch {
            guard current() else { return }
            failure = error.plain
        }
    }
}

/// The best three on their steps. Places nobody holds yet stay open.
private struct Podium: View {
    let rows: [RankingRow]?
    let ink: Color
    let bg: Color
    let open: (RankingRow) -> Void
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var risen = false

    var body: some View {
        HStack(alignment: .bottom, spacing: 8) {
            ForEach([1, 0, 2], id: \.self) { i in
                let row = rows.flatMap { $0.indices.contains(i) ? $0[i] : nil }
                step(row, place: i + 1).frame(maxWidth: .infinity)
            }
        }
        .frame(maxWidth: 520).frame(maxWidth: .infinity)
        .onAppear {
            guard rows != nil else { return }
            withAnimation(reduceMotion ? nil : .spring(duration: 0.5, bounce: 0.2).delay(0.1)) { risen = true }
        }
    }

    private func step(_ row: RankingRow?, place: Int) -> some View {
        let first = place == 1, size: CGFloat = first ? 98 : 72, height: CGFloat = first ? 96 : place == 2 ? 62 : 44
        return VStack(spacing: 0) {
            Button { if let row { open(row) } } label: {
                VStack(spacing: 0) {
                    Group {
                        if let row { AvatarView(index: row.avatar, size: size).overlay(Circle().strokeBorder(.white, lineWidth: 4)) }
                        else { Circle().strokeBorder(.white.opacity(0.75), style: StrokeStyle(lineWidth: 4, dash: [7, 6])).frame(width: size, height: size) }
                    }
                    Text(row.map { $0.you ? "You" : $0.name } ?? (rows == nil ? " " : "Open"))
                        .font(.system(size: 16, weight: .heavy)).tracking(-0.4).lineLimit(1).padding(.top, 8)
                    Text(row.map { $0.points.formatted() } ?? " ").font(.system(size: 15, weight: .semibold)).monospacedDigit()
                }
                .padding(.bottom, 12)
                .contentShape(.rect)
            }
            .buttonStyle(PressScale())
            .disabled(row == nil || row?.pid == nil && row?.you != true)
            .accessibilityLabel(row.map { "\(DailyQuiz.ordinal($0.rank)), \($0.you ? "you" : $0.name), \($0.points) points" } ?? "\(DailyQuiz.ordinal(place)) place, open")
            Text("\(row?.rank ?? place)")
                .font(.system(size: first ? 46 : place == 2 ? 32 : 26, weight: .heavy)).tracking(-1)
                .foregroundStyle(first ? Color(hex: "#15141a") : ink)
                .frame(maxWidth: .infinity).frame(height: height)
                .background(first ? AnyShapeStyle(.white) : AnyShapeStyle(bg.mix(with: .white, by: 0.48)),
                            in: UnevenRoundedRectangle(topLeadingRadius: 20, topTrailingRadius: 20, style: .continuous))
                .offset(y: risen || rows == nil || reduceMotion ? 0 : height)
                .frame(height: height, alignment: .top).clipped()
                .accessibilityHidden(true)
        }
    }
}

/// Fourth place and after.
private struct RankLine: View {
    let row: RankingRow

    var body: some View {
        HStack(spacing: 12) {
            Text("\(row.rank)").font(.system(size: 16, weight: .heavy)).monospacedDigit().foregroundStyle(.secondary)
                .minimumScaleFactor(0.6).lineLimit(1).frame(width: 30)
            AvatarView(index: row.avatar, size: 48)
            VStack(alignment: .leading, spacing: 1) {
                HStack(spacing: 6) {
                    Text(row.name).font(.system(size: 17, weight: .bold)).tracking(-0.3).lineLimit(1)
                    if row.you {
                        Text("You").font(.caption2.weight(.heavy)).foregroundStyle(Color(uiColor: .systemBackground))
                            .padding(.horizontal, 7).padding(.vertical, 2).background(Color.primary, in: .capsule).fixedSize()
                    }
                }
                if !detail.isEmpty { Text(detail).font(.subheadline).foregroundStyle(.secondary).lineLimit(1) }
            }
            Spacer(minLength: 4)
            Text(row.points.formatted()).font(.system(size: 18, weight: .heavy)).monospacedDigit()
        }
        .foregroundStyle(Color.primary)
        .padding(.vertical, 9).padding(.horizontal, 10)
        .background(row.you ? AnyShapeStyle(Theme.fill) : AnyShapeStyle(.clear), in: .card(20))
        .padding(.horizontal, -10)
        .contentShape(.rect)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(DailyQuiz.ordinal(row.rank)), \(row.you ? "you, " : "")\(row.name), \(row.points) points")
    }

    private var detail: String {
        [row.country == nil ? nil : row.place.short, Look.title(row.avatar)].compactMap(\.self).joined(separator: " · ")
    }
}

/// A topic, who leads it, and their points.
private struct LeadRow: View {
    let quiz: Quiz
    let lead: TopicLeaders.Leader

    var body: some View {
        HStack(spacing: 14) {
            TopicSquare(topic: quiz.id, size: 60)
            VStack(alignment: .leading, spacing: 3) {
                Text(quiz.title.titleCased).font(.system(size: 17, weight: .bold)).tracking(-0.3).lineLimit(1)
                HStack(spacing: 7) {
                    AvatarView(index: lead.avatar, size: 22)
                    Text(lead.you ? "You lead" : lead.name).font(.system(size: 15)).foregroundStyle(.secondary).lineLimit(1)
                }
            }
            Spacer(minLength: 4)
            VStack(alignment: .trailing, spacing: 1) {
                Label(lead.points.formatted(), systemImage: "bolt.fill").labelStyle(.titleAndIcon)
                    .font(.system(size: 18, weight: .heavy)).monospacedDigit()
                if !lead.you && lead.mine > 0 { Text("You \(lead.mine.formatted())").font(.footnote.weight(.semibold)).foregroundStyle(.secondary) }
            }
        }
        .foregroundStyle(Color.primary)
        .padding(.vertical, 9)
        .contentShape(.rect)
        .accessibilityElement(children: .combine)
    }
}

/// A bottom sheet of choices, in place of the system's menu.
struct ChoiceSheet<Rows: View>: View {
    @Environment(\.dismiss) private var dismiss
    let title: String
    @ViewBuilder var rows: Rows

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Text(title).font(.system(size: 26, weight: .heavy)).tracking(-0.6).accessibilityAddTraits(.isHeader)
                Spacer()
                CloseButton(label: "Close") { dismiss() }
            }
            .padding(.horizontal, 20).padding(.top, 20).padding(.bottom, 8)
            ScrollView {
                VStack(spacing: 6) { rows }.padding(.horizontal, 20).padding(.bottom, 20)
            }
            .scrollIndicators(.hidden)
        }
        .presentationDetents([.medium, .large])
        .sheetStyle()
    }
}

struct ChoiceRow: View {
    let title: String
    let note: String?
    let symbol: String?
    let on: Bool
    let action: () -> Void

    var body: some View {
        Button { FX.play(.select); action() } label: {
            HStack(spacing: 12) {
                if let symbol {
                    Image(systemName: symbol).font(.system(size: 18, weight: .semibold))
                        .frame(width: 42, height: 42).background(Color.primary.opacity(0.08), in: .circle)
                }
                VStack(alignment: .leading, spacing: 1) {
                    Text(title).font(.system(size: 17, weight: .bold)).lineLimit(1)
                    if let note { Text(note).font(.subheadline).foregroundStyle(.secondary) }
                }
                Spacer(minLength: 0)
                if on {
                    Image(systemName: "checkmark").font(.system(size: 13, weight: .heavy)).foregroundStyle(Color(uiColor: .systemBackground))
                        .frame(width: 26, height: 26).background(Color.primary, in: .circle)
                }
            }
            .foregroundStyle(Color.primary)
            .padding(.horizontal, 12).frame(minHeight: 58)
            .background(on ? AnyShapeStyle(Color.primary.opacity(0.07)) : AnyShapeStyle(Theme.fill), in: .card(20))
            .contentShape(.card(20))
        }
        .buttonStyle(PressScale())
        .accessibilityAddTraits(on ? .isSelected : [])
    }
}
