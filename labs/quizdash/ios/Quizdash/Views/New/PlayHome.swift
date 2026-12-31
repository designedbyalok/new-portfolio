import SwiftUI

/// One thing home suggests: where it goes, and the colours it turns the screen.
struct HomePick: Identifiable, Equatable {
    enum Kind: Equatable {
        case daily, quick, topic(Quiz)
        #if !APPCLIP
        /// The course's id gives the picture.
        case learn(LearnLaunch, course: String)
        #endif
    }
    let id: String
    let why: LocalizedStringKey
    let name: String
    let press: LocalizedStringKey
    let paint: Paint
    let kind: Kind

    static func == (a: HomePick, b: HomePick) -> Bool { a.id == b.id }

    /// Good first games, one a day until you have played them all.
    private static let starters = ["flags", "space", "harry-potter", "football", "capitals", "music", "indian-food", "movies", "history", "gaming", "cars", "nature"]

    /// What home suggests, best first: never more than five, each with one thing to press.
    static func list(catalog: CatalogStore, profile: ProfileStore, dailyDone: Bool, learn: HomePick? = nil) -> [HomePick] {
        var picks: [HomePick] = []
        if !dailyDone {
            picks.append(HomePick(id: "daily", why: "Same questions for everyone", name: "Daily Quiz", press: "Play", paint: .of("Daily"), kind: .daily))
        }
        if let learn { picks.append(learn) }
        var seen = Set<String>()
        let recent = profile.history.map(\.topic).filter { seen.insert($0).inserted }.compactMap(catalog.quiz).prefix(2)
        for quiz in recent {
            picks.append(HomePick(id: quiz.id, why: "Carry on", name: quiz.title.titleCased, press: "Play", paint: .of(quiz), kind: .topic(quiz)))
        }
        // What they said they like comes before the usual first games.
        let liked = Likes.all.flatMap { name in catalog.quizzes.filter { $0.category == name }.prefix(3) }
        let fresh = (liked.isEmpty ? starters.compactMap(catalog.quiz) : liked).filter { profile.level($0.id).number == 1 && profile.level($0.id).progress == 0 && !seen.contains($0.id) }
        if !fresh.isEmpty {
            let day = Int(Date.now.timeIntervalSince1970 / 86400)
            let quiz = fresh[day % fresh.count]
            picks.append(HomePick(id: quiz.id, why: "Something new", name: quiz.title.titleCased, press: "Play", paint: .of(quiz), kind: .topic(quiz)))
        }
        picks.append(HomePick(id: "mixed", why: "A bit of everything", name: "Quick match", press: "Play", paint: .of("Mixed"), kind: .quick))
        // Learn takes the place of the suggestions home can best do without.
        if learn != nil {
            let spare = [recent.count > 1 ? recent.last?.id : nil, fresh.isEmpty ? nil : picks.dropLast().last?.id, recent.first?.id]
            for id in spare.compactMap({ $0 }) where picks.count > 5 { picks.removeAll { $0.id == id } }
        }
        return picks
    }

    #if !APPCLIP
    /// Learn's suggestion, for someone who has begun a course.
    static func learning(_ learn: LearnStore) -> HomePick? {
        guard let home = learn.overview.home, let path = learn.index.path(home.path) else { return nil }
        let paint = LearnLook.of(path.id).paint
        if let due = home.due {
            return HomePick(id: "learn", why: "From what you learned", name: "\(due) idea\(due == 1 ? "" : "s") to review", press: "Review", paint: paint, kind: .learn(.reviews, course: path.id))
        }
        guard let unit = path.units.first(where: { $0.id == home.unit }) else { return nil }
        let step = unit.steps.first { $0.id == home.next }
        return HomePick(id: "learn", why: "Carry on learning", name: step?.title ?? "Unit check", press: "Carry on", paint: paint,
                        kind: .learn(step.map { .step($0.id) } ?? .check(unit.id), course: path.id))
    }
    #endif
}

/// Home: one suggestion at a time, with your bird standing in it. Swipe for the next.
struct PlayHome: View {
    /// Whether this is the tab on show. Home stays in place behind the others.
    var active = true
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    @Environment(GameModel.self) private var game
    @Environment(Router.self) private var router
    #if !APPCLIP
    @Environment(LearnStore.self) private var learn
    #endif
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var at = 0
    @State private var act = BirdAct()
    @State private var hellos = 0
    @State private var today = false
    /// How much of the screen the words and buttons take, down to its very bottom.
    @State private var floor: CGFloat = 320
    /// Today's quiz, once it is finished. Any other game leaves it on offer.
    @AppStorage(DailyQuiz.key) private var dailyResult = ""

    private static let greetings: [(String, String?)] = [("happy", "clap"), ("wink", "wave"), ("laugh", nil), ("happy", "dance"), ("wow", "jump")]

    var body: some View {
        let picks = picks
        let pick = picks[min(at, picks.count - 1)]
        let paint = pick.paint
        VStack(spacing: 0) {
            BirdView(look: profile.avatar, act: act, whole: "tall", active: active) { greet() }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .accessibilityLabel("Your bird")
            Ground(pick: pick, count: picks.count, at: min(at, picks.count - 1)) { go(pick) } choose: { show($0, of: picks.count) }
                .onGeometryChange(for: CGFloat.self) { $0.size.height + $0.safeAreaInsets.bottom } action: { floor = $0 }
        }
        .foregroundStyle(paint.ink)
        .background { HomeScene(pick: pick, floor: floor).ignoresSafeArea() }
        .animation(reduceMotion ? .easeInOut(duration: 0.2) : .spring(duration: 0.45, bounce: 0.2), value: pick.id)
        .contentShape(.rect)
        .gesture(DragGesture(minimumDistance: 30).onEnded { drag in
            guard abs(drag.translation.width) > 46, abs(drag.translation.width) > abs(drag.translation.height) else { return }
            show((min(at, picks.count - 1) + (drag.translation.width < 0 ? 1 : -1) + picks.count) % picks.count, of: picks.count)
        })
        .environment(\.colorScheme, paint.dark ? .dark : .light)
        .toolbar { if active { TopKeys(paint: paint, today: $today) } }
        // Attached outside the page's own colours, so the sheet follows the app's.
        .sheet(isPresented: $today) { TodaySheet() }
    }

    private var picks: [HomePick] {
        let dailyDone = DailyQuiz.score(dailyResult) != nil
        #if APPCLIP
        return HomePick.list(catalog: catalog, profile: profile, dailyDone: dailyDone)
        #else
        return HomePick.list(catalog: catalog, profile: profile, dailyDone: dailyDone, learn: HomePick.learning(learn))
        #endif
    }

    private func show(_ index: Int, of count: Int) {
        guard index != at, index < count else { return }
        FX.play(.select)
        at = index
        act = BirdAct(turn: act.turn + 1, mood: "happy", move: reduceMotion ? nil : "jump")
    }

    private func greet() {
        let (mood, move) = Self.greetings[hellos % Self.greetings.count]
        hellos += 1
        FX.play(.chirp)
        act = BirdAct(turn: act.turn + 1, mood: mood, move: reduceMotion ? nil : move)
    }

    private func go(_ pick: HomePick) {
        switch pick.kind {
        case .daily: FX.play(.daily)
        case .quick, .topic: FX.play(.begin)
        #if !APPCLIP
        case .learn: FX.play(.lesson)
        #endif
        }
        switch pick.kind {
        case .daily: router.challenge = .daily
        case .quick: game.start(.random, topic: "mixed", size: 7)
        case .topic(let quiz): game.start(.random, topic: quiz.id, size: 7)
        #if !APPCLIP
        case .learn(let launch, _): router.lesson = launch
        #endif
        }
    }
}

/// Your profile and your streak, in the bar at the top of home.
private struct TopKeys: ToolbarContent {
    let paint: Paint
    @Binding var today: Bool

    var body: some ToolbarContent {
        if #available(iOS 26.0, *) {
            // They keep the page's own soft colour, not glass.
            ToolbarItem(placement: .topBarLeading) { ProfileKey(paint: paint) }.sharedBackgroundVisibility(.hidden)
            ToolbarItem(placement: .topBarTrailing) { StreakKey(paint: paint, today: $today) }.sharedBackgroundVisibility(.hidden)
        } else {
            ToolbarItem(placement: .topBarLeading) { ProfileKey(paint: paint) }
            ToolbarItem(placement: .topBarTrailing) { StreakKey(paint: paint, today: $today) }
        }
    }
}

private struct ProfileKey: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    let paint: Paint

    var body: some View {
        Button { FX.play(.profile); router.go(.profile) } label: {
            AvatarView(index: profile.avatar, size: 36).padding(4).background(paint.soft, in: .circle)
        }
        .buttonStyle(PressScale())
        .accessibilityLabel("Profile, \(profile.displayName), level \(profile.overall.number)")
    }
}

private struct StreakKey: View {
    @Environment(ProfileStore.self) private var profile
    let paint: Paint
    @Binding var today: Bool

    var body: some View {
        let days = Daily.running(profile.daily)
        let shielded = days > 0 && !Daily.doneToday(profile.daily) && days > (profile.daily?.count ?? 0)
        Button { FX.play(.flame); today = true } label: {
            HStack(spacing: 6) {
                // A shield is holding the run until you play.
                Image(systemName: shielded ? "shield.fill" : "flame.fill").font(.system(size: 20, weight: .bold))
                Text(days, format: .number).font(.system(size: 19, weight: .heavy, design: .rounded)).monospacedDigit()
            }
            .padding(.horizontal, 14)
            .frame(minHeight: 44)
            .background(paint.soft, in: .capsule)
            .overlay(alignment: .topTrailing) {
                // A gift is waiting.
                if profile.ready > 0 { Circle().fill(.white).frame(width: 12, height: 12).offset(x: 1, y: -1) }
            }
            .contentShape(.capsule)
        }
        .buttonStyle(PressScale())
        .accessibilityLabel((days > 0 ? "\(days)-day streak" : "No streak yet") + ". Today’s goals" + (profile.ready > 0 ? ". A gift is waiting" : ""))
        .foregroundStyle(paint.ink)
    }
}

/// The suggestion's words, its button, and a dot for each suggestion.
private struct Ground: View {
    let pick: HomePick
    let count: Int
    let at: Int
    let go: () -> Void
    let choose: (Int) -> Void

    var body: some View {
        VStack(spacing: 14) {
            VStack(spacing: 2) {
                Text(pick.why).font(.subheadline.weight(.semibold)).opacity(0.85)
                Text(pick.name)
                    .font(.system(size: pick.name.count > 15 ? 34 : 44, weight: .black))
                    .tracking(-1.5)
                    .lineLimit(2).minimumScaleFactor(0.6).multilineTextAlignment(.center)
                    .accessibilityAddTraits(.isHeader)
            }
            .id(pick.id)
            .transition(.opacity.combined(with: .scale(scale: 0.92)))
            Button { go() } label: {
                Text(pick.press)
                    .font(.system(size: 22, weight: .heavy))
                    .foregroundStyle(Color(hex: "#15141a"))
                    .frame(maxWidth: .infinity, minHeight: 64)
                    .background(.white, in: .card(26))
                    .background(pick.paint.c.opacity(0.9), in: .card(26).offset(y: 5))
            }
            .buttonStyle(PressScale())
            HStack(spacing: 8) {
                ForEach(0..<count, id: \.self) { i in
                    Button { choose(i) } label: {
                        Capsule().fill(pick.paint.ink.opacity(i == at ? 1 : 0.3))
                            .frame(width: i == at ? 22 : 8, height: 8)
                            .frame(minWidth: 24, minHeight: 32)
                            .contentShape(.rect)
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("Suggestion \(i + 1) of \(count)")
                    .accessibilityAddTraits(i == at ? .isSelected : [])
                }
            }
        }
        .padding(.horizontal, Theme.gutter)
        .padding(.bottom, 10)
        .frame(maxWidth: 560)
    }
}
