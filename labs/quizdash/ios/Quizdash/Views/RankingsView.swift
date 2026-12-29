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
        [row.country == nil ? nil : "\(row.place.flag) \(row.place.short)", Look.title(row.avatar)].compactMap(\.self).joined(separator: " · ")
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

/// Pick a place, or stay off the rankings.
private struct PlaceSheet: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(\.dismiss) private var dismiss
    let current: RankingPlace
    let done: (RankingPlace) -> Void
    @State private var place: Place
    @State private var shown: Bool
    @State private var list: PlaceList?
    @State private var failure: String?
    @State private var saving = false

    init(current: RankingPlace, done: @escaping (RankingPlace) -> Void) {
        self.current = current
        self.done = done
        _place = State(initialValue: current.confirmed ? current.place : current.suggested)
        _shown = State(initialValue: !current.hidden)
    }

    private var here: Place { current.suggested }
    private var countries: [(code: String, name: String)] {
        let codes = Set(list?.countries ?? []).union([place.country, here.country].compactMap(\.self))
        return codes.map { ($0, Place.countryName($0)) }.sorted { $0.name.localizedCompare($1.name) == .orderedAscending }
    }
    private var regions: [String] {
        var names = place.country == "IN" ? (list?.states.map(\.name) ?? []) : []
        for option in [here, current.place] + [place] where option.country == place.country {
            if let region = option.region, !names.contains(region) { names.append(region) }
        }
        return names
    }
    private var cities: [String] {
        var names = place.country == "IN" ? (list?.states.first { $0.name == place.region }?.cities ?? []) : []
        for option in [here, current.place] + [place] where option.country == place.country && option.region == place.region {
            if let city = option.city, !names.contains(city) { names.append(city) }
        }
        return names.sorted()
    }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Picker("Country", selection: Binding(get: { place.country }, set: { place = Place(country: $0) })) {
                        if place.country == nil { Text("Choose").tag(String?.none) }
                        ForEach(countries, id: \.code) { Text($0.name).tag(String?.some($0.code)) }
                    }
                    if !regions.isEmpty {
                        Picker("State or region", selection: Binding(get: { place.region }, set: { place = Place(country: place.country, region: $0) })) {
                            Text("Don't show").tag(String?.none)
                            ForEach(regions, id: \.self) { Text($0).tag(String?.some($0)) }
                        }
                    }
                    if !cities.isEmpty {
                        Picker("City", selection: $place.city) {
                            Text("Don't show").tag(String?.none)
                            ForEach(cities, id: \.self) { Text($0).tag(String?.some($0)) }
                        }
                    }
                } footer: {
                    if let failure { Text(failure).foregroundStyle(Theme.loss) }
                }
                Section {
                    Toggle("Show me on rankings", isOn: $shown)
                } footer: {
                    Text(shown ? "Everyone can see your name, mascot, place and points." : "Your name and points are hidden from everyone.")
                }
            }
            .navigationTitle("Your place")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) { Button("Save", action: save).disabled(saving || place.country == nil) }
            }
            .task { list = try? await RankingAPI.places() }
        }
        .presentationDetents([.medium, .large])
    }

    private func save() {
        saving = true
        Task {
            defer { saving = false }
            do {
                done(try await RankingAPI.save(place: place, hidden: !shown, name: profile.displayName, avatar: profile.avatar))
                dismiss()
            } catch { failure = error.localizedDescription }
        }
    }
}
