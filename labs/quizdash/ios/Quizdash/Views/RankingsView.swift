import SwiftUI

/// Who is on top: friends, city, state, country or world, for the week or all time, on one topic or all of them.
struct RankingsView: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    @Environment(GameModel.self) private var game
    @Environment(FriendStore.self) private var friends
    @AppStorage("rankingScope") private var scope = Scope.country
    @State private var period = Period.week
    @State private var topic: String
    @State private var board: RankingBoard?
    @State private var place: RankingPlace?
    @State private var failure: String?
    @State private var editing = false
    @State private var saving = false
    #if !APPCLIP
    @State private var shown: Person?
    #endif

    init(topic: String) { _topic = State(initialValue: topic) }

    enum Scope: String, CaseIterable, Identifiable {
        case friends, city, state, country, world
        var id: String { rawValue }
    }
    enum Period: String, CaseIterable, Identifiable {
        case week, all
        var id: String { rawValue }
        var title: String { self == .week ? "This week" : "All time" }
    }
    private struct Query: Hashable { let scope: Scope, period: Period, topic: String, place: Place?, hidden: Bool? }

    private var daily: Bool { topic == "daily" }
    private var country: String { Place.countryName(place?.country) }

    private func title(_ scope: Scope) -> String {
        // Only short names fit five across.
        scope == .country && !country.isEmpty && country.count <= 8 ? country : scope.rawValue.capitalized
    }

    var body: some View {
        ScrollView {
            VStack(spacing: Theme.m) {
                Picker("Who to compare with", selection: $scope) { ForEach(Scope.allCases) { Text(title($0)).tag($0) } }
                    .pickerStyle(.segmented)
                AdaptiveStack(spacing: 10) {
                    TopicMenu(topic: $topic)
                    if daily {
                        Text("Today").font(.subheadline.weight(.semibold)).foregroundStyle(.secondary).frame(maxWidth: .infinity)
                    } else {
                        Picker("Period", selection: $period) { ForEach(Period.allCases) { Text($0.title).tag($0) } }.pickerStyle(.segmented)
                    }
                }
                content
                Text("\(board?.ends.map { "Starts again in \(DailyQuiz.remaining(until: $0)). " } ?? "")You earn ranking points in live matches, finished challenges and the Daily Quiz. Practice with Dash doesn't count.")
                    .font(.footnote).foregroundStyle(.secondary).multilineTextAlignment(.center)
                    .padding(.top, Theme.s)
            }
            .padding(.horizontal, Theme.gutter).padding(.vertical, Theme.s)
            .frame(maxWidth: 620).frame(maxWidth: .infinity)
        }
        .background { MeshBackground(strength: 0.65) }
        .navigationTitle("Rankings")
        .toolbar {
            Button("Your place", systemImage: "mappin.and.ellipse") { FX.play(.tap); editing = true }.disabled(place == nil)
        }
        .refreshable { await load() }
        .task(id: Query(scope: scope, period: period, topic: topic, place: place?.confirmed == true ? place?.place : nil, hidden: place?.hidden)) { await load() }
        .onChange(of: scope) { board = nil; FX.play(.select) }
        .onChange(of: period) { board = nil; FX.play(.select) }
        .onChange(of: topic) { board = nil }
        #if !APPCLIP
        .sheet(item: $shown, onDismiss: { Task { await load() } }) { PlayerSheet(person: $0) }
        #endif
        .sheet(isPresented: $editing) {
            if let place { PlaceSheet(current: place) { self.place = $0; board = nil } }
        }
    }

    @ViewBuilder private var content: some View {
        if let failure {
            notice("Rankings didn't load", "trophy", failure) { SecondaryButton(title: "Try again") { Task { await load() } } }
        } else if let place, place.hidden {
            notice("You're hidden from rankings", "eye.slash", "Nobody can see your name or points. You still earn them.") {
                PrimaryButton(title: "Show me again") { save(nil) }
            }
        } else if scope == .friends, friends.list?.friends.isEmpty == true {
            notice("Add friends to compare", "person.2", "See who's ahead this week, on any topic.") {
                PrimaryButton(title: "Add friends", systemImage: "person.badge.plus") { router.go(.friends) }
            }
        } else if let place, needsPlace(place) {
            placeCard(place.suggested)
        } else if let board {
            if board.rows.isEmpty {
                notice("No one's here yet", "trophy", daily ? "Finish today's quiz to take first place." : "Finish a match against someone to take first place.") {
                    if daily { PrimaryButton(title: "Play the Daily Quiz") { router.challenge = .daily } }
                    else { PrimaryButton(title: "Play", systemImage: "play.fill") { game.start(.random, topic: topic == "all" ? "mixed" : topic, size: 7) } }
                }
            } else {
                Text("\(scope == .friends ? "You and your friends" : "Top in \(where_)") \(daily ? "today" : period == .week ? "this week" : "of all time")")
                    .font(.headline).fontDesign(.rounded).frame(maxWidth: .infinity, alignment: .leading)
                    .accessibilityAddTraits(.isHeader)
                VStack(spacing: 0) {
                    ForEach(Array(board.rows.enumerated()), id: \.offset) { i, row in
                        if i > 0 { Divider().padding(.leading, 60) }
                        #if APPCLIP
                        RankingRowView(row: row)
                        #else
                        if let pid = row.pid {
                            Button { FX.play(.tap); shown = Person(pid: pid, name: row.name, avatar: row.avatar) } label: { RankingRowView(row: row).contentShape(.rect) }
                                .buttonStyle(.plain)
                        } else { RankingRowView(row: row) }
                        #endif
                    }
                }
                .clipShape(.card(24))
                .glassCard(radius: 24)
                if let you = board.you, !board.rows.contains(where: \.you) {
                    Text("You're \(DailyQuiz.ordinal(you.rank)) with \(you.points) points").font(.headline)
                        .padding(.horizontal, 20).padding(.vertical, 14).glassCapsule()
                } else if board.you == nil {
                    Text("You're not on this board yet. Play a match to join it.").font(.subheadline).foregroundStyle(.secondary)
                }
            }
        } else {
            ProgressView().controlSize(.large).padding(.vertical, 60)
        }
    }

    private var where_: String {
        switch scope {
        case .city: place?.city ?? "your city"
        case .state: place?.region ?? "your state"
        case .country: country
        default: "the world"
        }
    }

    private func needsPlace(_ place: RankingPlace) -> Bool {
        scope == .city && place.city == nil || scope == .state && place.region == nil || scope == .country && place.country == nil
    }

    private func notice(_ title: String, _ symbol: String, _ text: String, @ViewBuilder action: () -> some View) -> some View {
        VStack(spacing: Theme.s) {
            Image(systemName: symbol).font(.largeTitle).foregroundStyle(Theme.ink).padding(.bottom, Theme.xs).accessibilityHidden(true)
            Text(title).font(.title3.weight(.bold)).fontDesign(.rounded)
            Text(text).font(.subheadline).foregroundStyle(.secondary)
            action().padding(.top, Theme.m)
        }
        .multilineTextAlignment(.center)
        .padding(Theme.l).frame(maxWidth: .infinity).glassCard(radius: 28)
    }

    /// Asks before a city is stored or shown.
    private func placeCard(_ suggested: Place) -> some View {
        let known = scope == .city ? suggested.city : suggested.region
        return notice(known.map { "Are you in \($0)?" } ?? "Choose your \(scope.rawValue)", "mappin.and.ellipse", "Everyone on the rankings can see the place you choose.") {
            VStack(spacing: 10) {
                if known != nil {
                    PrimaryButton(title: "Yes, rank me in \(suggested.city ?? suggested.region ?? "")") { save(suggested) }.disabled(saving)
                    SecondaryButton(title: "Somewhere else") { editing = true }
                } else {
                    PrimaryButton(title: "Choose a place") { editing = true }
                }
            }
        }
    }

    private func save(_ place: Place?) {
        saving = true
        Task {
            defer { saving = false }
            do {
                self.place = try await RankingAPI.save(place: place, hidden: false, name: profile.displayName, avatar: profile.avatar)
                board = nil
                await load()
            } catch { failure = error.localizedDescription }
        }
    }

    private func load() async {
        let asked = (scope, period, topic)
        do {
            let fresh = try await RankingAPI.board(scope: scope.rawValue, period: period.rawValue, topic: topic)
            // Another board may have been picked while this one loaded.
            guard !Task.isCancelled, asked == (scope, period, topic) else { return }
            failure = nil
            board = fresh
            place = fresh.place
        } catch {
            guard !Task.isCancelled, asked == (scope, period, topic) else { return }
            failure = error.localizedDescription
        }
    }
}

private struct RankingRowView: View {
    let row: RankingRow

    var body: some View {
        HStack(spacing: 12) {
            Text("\(row.rank)").font(.subheadline.weight(.heavy).monospacedDigit()).fontDesign(.rounded)
                .foregroundStyle(medal == nil ? Color.secondary : .black.opacity(0.8))
                .minimumScaleFactor(0.6).lineLimit(1)
                .frame(width: 34, height: 34)
                .background { if let medal { Circle().fill(medal.gradient) } }
            AvatarView(index: row.avatar, size: 42)
            VStack(alignment: .leading, spacing: 1) {
                HStack(spacing: 6) {
                    Text(row.name).font(.headline).lineLimit(1)
                    if row.you {
                        Text("You").font(.caption2.weight(.heavy)).foregroundStyle(Theme.background)
                            .padding(.horizontal, 7).padding(.vertical, 2).background(Color.primary, in: .capsule).fixedSize()
                    }
                }
                if !detail.isEmpty {
                    Text(detail).font(.subheadline).foregroundStyle(.secondary).lineLimit(1)
                }
            }
            Spacer(minLength: 4)
            Text(row.points.formatted()).font(.title3.weight(.heavy).monospacedDigit()).fontDesign(.rounded)
        }
        .padding(.leading, 10).padding(.trailing, 18).padding(.vertical, 11)
        .background(row.you ? Theme.accent.opacity(0.18) : .clear)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(DailyQuiz.ordinal(row.rank)), \(row.you ? "you, " : "")\(row.name), \([Look.title(row.avatar), row.place.short].compactMap(\.self).joined(separator: ", ")), \(row.points) points")
    }

    private var detail: String {
        [row.country == nil ? nil : row.place.short, Look.title(row.avatar)].compactMap(\.self).joined(separator: " · ")
    }
    private var medal: Color? {
        switch row.rank {
        case 1: Color(hex: "#FFC93C")
        case 2: Color(hex: "#C9D1DC")
        case 3: Color(hex: "#E09A66")
        default: nil
        }
    }
}

struct TopicMenu: View {
    @Environment(CatalogStore.self) private var catalog
    @Binding var topic: String
    var any = "All topics"
    var daily = true

    private var title: String { topic == "all" ? any : topic == "daily" ? "Daily Quiz" : catalog.title(topic) }

    var body: some View {
        Menu {
            Button(any) { topic = "all" }
            if daily { Button("Daily Quiz") { topic = "daily" } }
            Divider()
            ForEach(TopicGroup.all(catalog.quizzes)) { group in
                Menu(group.title) { ForEach(group.quizzes) { quiz in Button(quiz.title) { topic = quiz.id } } }
            }
        } label: {
            HStack {
                Text(title).lineLimit(1)
                Spacer(minLength: 4)
                Image(systemName: "chevron.up.chevron.down").font(.footnote.weight(.bold)).foregroundStyle(Color.secondary)
            }
            .font(.subheadline.weight(.semibold)).foregroundStyle(Color.primary)
            .padding(.horizontal, 16).frame(maxWidth: .infinity, minHeight: 44)
        }
        .glassCapsule(interactive: true)
        .accessibilityLabel("Topic, \(title)")
    }
}

/// Say where you play from, as exactly as you like, or stay off the rankings.
struct PlaceSheet: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(\.dismiss) private var dismiss
    let current: RankingPlace
    let done: (RankingPlace) -> Void
    /// The place last looked up. The rows are it and the wider ones around it.
    @State private var base: Place
    @State private var at: Place
    @State private var query = ""
    @State private var shown: Bool
    @State private var list: PlaceList?
    @State private var failure: String?
    @State private var saving = false

    init(current: RankingPlace, done: @escaping (RankingPlace) -> Void) {
        self.current = current
        self.done = done
        let start = current.confirmed || current.suggested.country == nil ? current.place : current.suggested
        _base = State(initialValue: start)
        _at = State(initialValue: start)
        _shown = State(initialValue: !current.hidden)
    }

    /// The place itself and everything around it, from the most exact out.
    private func levels(_ p: Place) -> [Place] {
        [p.city == nil ? nil : p, p.region == nil ? nil : Place(country: p.country, region: p.region), p.country == nil ? nil : Place(country: p.country)].compactMap(\.self)
    }
    private var found: [Place] {
        let words = query.trimmingCharacters(in: .whitespaces)
        guard !words.isEmpty else {
            let near = levels(base), here = levels(current.suggested).first
            return near + (here.map { near.contains($0) ? [] : [$0] } ?? [])
        }
        let india = (list?.states ?? []).flatMap { s in s.cities.map { Place(country: "IN", region: s.name, city: $0) } + [Place(country: "IN", region: s.name)] }
        let all = levels(current.suggested) + india + (list?.countries ?? []).map { Place(country: $0) }
        func rank(_ p: Place) -> Int? {
            let options: String.CompareOptions = [.caseInsensitive, .diacriticInsensitive]
            let hit = p.short.range(of: words, options: options) ?? Self.also[p.short]?.range(of: words, options: options)
            guard hit != nil else { return nil }
            return p.short.range(of: words, options: options.union(.anchored)) != nil || Self.also[p.short]?.range(of: words, options: options.union(.anchored)) != nil ? 0 : 1
        }
        var seen = Set<Place>()
        return Array(all.compactMap { p in rank(p).map { (p, $0) } }.sorted { $0.1 < $1.1 }.map(\.0).filter { seen.insert($0).inserted }.prefix(5))
    }
    /// Names people still type.
    private static let also = ["Bengaluru": "Bangalore", "Mumbai": "Bombay", "Kolkata": "Calcutta", "Chennai": "Madras", "Gurugram": "Gurgaon", "Thiruvananthapuram": "Trivandrum",
                               "Kochi": "Cochin", "Vadodara": "Baroda", "Mysuru": "Mysore", "Puducherry": "Pondicherry", "Varanasi": "Banaras", "Prayagraj": "Allahabad"]
    /// What a place is part of.
    private func inside(_ p: Place) -> String {
        [p.city == nil ? nil : p.region, p.city == nil && p.region == nil ? nil : Place.countryName(p.country)].compactMap(\.self).joined(separator: ", ")
    }

    var body: some View {
        let searching = !query.trimmingCharacters(in: .whitespaces).isEmpty, here = levels(current.suggested).first
        VStack(alignment: .leading, spacing: 14) {
            SheetHead(title: "Your place")
            // How you look to everyone else.
            HStack(spacing: 12) {
                AvatarView(index: profile.avatar, size: 48)
                VStack(alignment: .leading, spacing: 1) {
                    Text(profile.displayName).font(.system(size: 17, weight: .bold))
                    Text(shown ? (at.country == nil ? "Choose a place" : at.short) : "Hidden from everyone").font(.subheadline).foregroundStyle(.secondary)
                }
                Spacer(minLength: 0)
                Image(systemName: shown ? "mappin.and.ellipse" : "eye.slash").font(.system(size: 19, weight: .semibold)).foregroundStyle(.secondary)
            }
            .padding(12).background(Theme.fill, in: .card(24)).opacity(shown ? 1 : 0.6)
            .accessibilityElement(children: .combine)
            HStack(spacing: 10) {
                Image(systemName: "magnifyingglass").foregroundStyle(.secondary)
                TextField("City, state or country", text: $query).autocorrectionDisabled().submitLabel(.search)
                    .onSubmit { if let first = found.first { pick(first) } }
            }
            .font(.system(size: 17, weight: .medium)).padding(.horizontal, 16).frame(minHeight: 52).background(Theme.fill, in: .capsule)
            ScrollView {
                VStack(spacing: 6) {
                    ForEach(found, id: \.self) { p in
                        ChoiceRow(title: p.short, note: (p == here ? "Near you · " : "") + (inside(p).isEmpty ? "Country" : inside(p)), symbol: nil, on: p == at) { pick(p) }
                    }
                    if searching && found.isEmpty { Text(list == nil ? "Loading places…" : "No match. Try your state or country.").foregroundStyle(.secondary).padding(.vertical, 20) }
                }
            }
            .scrollIndicators(.hidden)
            Toggle(isOn: $shown) { Text("Show me on rankings").font(.system(size: 17, weight: .semibold)) }.tint(Color(hex: "#17976b"))
            if let failure { Text(failure).font(.subheadline).foregroundStyle(Theme.loss) }
            InkButton(title: saving ? "Saving…" : "Save", action: save).disabled(saving || at.country == nil).opacity(at.country == nil ? 0.4 : 1)
        }
        .padding(20)
        .task { list = try? await RankingAPI.places() }
        .presentationDetents([.large])
        .presentationCornerRadius(34)
        .presentationBackground(Theme.background)
    }

    private func pick(_ p: Place) {
        at = p
        failure = nil
        if !query.isEmpty { base = p; query = "" }
    }

    private func save() {
        saving = true
        Task {
            defer { saving = false }
            do {
                done(try await RankingAPI.save(place: at, hidden: !shown, name: profile.displayName, avatar: profile.avatar))
                dismiss()
            } catch { failure = error.localizedDescription }
        }
    }
}
