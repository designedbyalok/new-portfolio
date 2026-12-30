import SwiftUI

/// Home with the profile drawer behind it. The mascot button or a swipe from the left
/// edge pulls it out; a tap or swipe on the remaining sliver of home puts it back.
struct DrawerHost<Content: View>: View {
    @Environment(Router.self) private var router
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @ViewBuilder var content: Content
    @GestureState private var drag: CGFloat = 0

    var body: some View {
        GeometryReader { g in
            let width = min(360, g.size.width * 0.86)
            let offset = min(width, max(0, (router.drawer ? width : 0) + drag))
            let open = offset / width
            ZStack(alignment: .leading) {
                ProfileDrawer()
                    .safeAreaPadding(g.safeAreaInsets)
                    .frame(width: width)
                    .offset(x: reduceMotion ? 0 : (open - 1) * 60)
                    .opacity(open)
                    .accessibilityHidden(!router.drawer)
                content
                    .allowsHitTesting(open == 0)
                    .accessibilityHidden(router.drawer)
                    .overlay {
                        Color.black.opacity(0.28 * open).ignoresSafeArea()
                            .allowsHitTesting(open > 0)
                            .onTapGesture { close() }
                            .gesture(pull(width))
                            .accessibilityElement()
                            .accessibilityLabel("Close profile")
                            .accessibilityAddTraits(.isButton)
                            .accessibilityAction { close() }
                            .accessibilityHidden(!router.drawer)
                    }
                    .overlay(alignment: .leading) {
                        // Only on Home itself: deeper screens use this edge to go back.
                        if router.path.isEmpty && !router.drawer {
                            Color.clear.frame(width: 18).contentShape(.rect).gesture(pull(width)).ignoresSafeArea().accessibilityHidden(true)
                        }
                    }
                    .background(Theme.background)
                    .mask { RoundedRectangle(cornerRadius: open > 0 ? 44 : 0, style: .continuous) }
                    .shadow(color: .black.opacity(0.3 * open), radius: 30)
                    .scaleEffect(reduceMotion ? 1 : 1 - 0.06 * open, anchor: .trailing)
                    .offset(x: offset)
            }
            .ignoresSafeArea()
            .animation(reduceMotion ? .easeInOut(duration: 0.2) : .spring(duration: 0.42, bounce: 0.16), value: router.drawer)
            .animation(.interactiveSpring, value: drag)
        }
        .background { MeshBackground(strength: 1.2) }
    }

    private func close() {
        FX.play(.back)
        router.drawer = false
    }

    private func pull(_ width: CGFloat) -> some Gesture {
        DragGesture(minimumDistance: 8, coordinateSpace: .global)
            .updating($drag) { value, state, _ in state = value.translation.width }
            .onEnded { value in
                let end = (router.drawer ? width : 0) + value.predictedEndTranslation.width
                let open = end > width / 2
                if open != router.drawer { FX.play(open ? .drawer : .back) }
                router.drawer = open
            }
    }
}

/// Who you are, how you are doing, and the way to everything that is not a quiz.
private struct ProfileDrawer: View {
    @Environment(Router.self) private var router
    @Environment(AccountStore.self) private var account
    @Environment(ChallengeList.self) private var challenges
    @Environment(FriendStore.self) private var friends
    @Environment(ProfileStore.self) private var profile
    @State private var signIn = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                DrawerHeader()
                if !account.signedIn {
                    Button { signIn = true } label: {
                        HStack(spacing: 12) {
                            Image(systemName: "icloud.and.arrow.up.fill").font(.title3).foregroundStyle(Theme.ink)
                            VStack(alignment: .leading, spacing: 1) {
                                Text("Save your progress").font(.subheadline.weight(.bold))
                                Text("Sign in to keep your XP everywhere").font(.caption).foregroundStyle(.primary.opacity(0.7))
                            }
                            Spacer(minLength: 0)
                        }
                        .foregroundStyle(.primary)
                        .padding(14).contentShape(.rect)
                    }
                    .buttonStyle(PressScale()).glassCard(radius: 20)
                }
                VStack(spacing: 2) {
                    let turns = challenges.items.count(where: \.yourTurn)
                    DrawerRow(title: "Friends", symbol: "person.2.fill", tint: .green, badge: friends.requests) { router.go(.friends) }
                    DrawerRow(title: "Challenges", symbol: "paperplane.fill", tint: .blue, badge: turns) { router.go(.challenges) }
                    DrawerRow(title: "Rankings", symbol: "trophy.fill", tint: .indigo) { router.go(.rankings("all")) }
                    DrawerRow(title: "Awards", symbol: "medal.fill", tint: .orange) { router.go(.awards) }
                    DrawerRow(title: "Match history", symbol: "clock.fill", tint: .purple) { router.go(.history) }
                    DrawerRow(title: "Your Dash", symbol: "paintbrush.fill", tint: .pink) { router.go(.customize) }
                    if account.signedIn { DrawerRow(title: "Account", symbol: "person.fill", tint: .teal) { router.go(.account) } }
                }
                BestTopics()
                if Bundled.image(named: "poster-friends.jpg") != nil {
                    // Wording required by TMDB's terms.
                    Text("Posters from TMDB, book covers from Open Library. This product uses the TMDB API but is not endorsed or certified by TMDB.")
                        .font(.caption2).foregroundStyle(.primary.opacity(0.7))
                }
            }
            .padding(.horizontal, Theme.gutter)
            .padding(.vertical, Theme.m)
        }
        .scrollIndicators(.hidden)
        .sheet(isPresented: $signIn) { SignInSheet() }
    }
}

private struct DrawerHeader: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router

    var body: some View {
        let level = profile.overall
        VStack(alignment: .leading, spacing: 14) {
            Button { FX.play(.tap); router.go(.customize) } label: {
                LevelRing(avatar: profile.avatar, progress: Double(level.progress) / 100, size: 104)
                    .overlay(alignment: .bottomTrailing) {
                        Image(systemName: "pencil").font(.footnote.weight(.heavy)).foregroundStyle(Theme.onAccent)
                            .frame(width: 32, height: 32).background(Theme.accent, in: .circle)
                    }
            }
            .buttonStyle(PressScale())
            .accessibilityLabel("Dress up Dash and change your name")
            VStack(alignment: .leading, spacing: 2) {
                Text(profile.displayName).font(.system(.title, design: .rounded, weight: .black)).lineLimit(1).minimumScaleFactor(0.7)
                TitleText(avatar: profile.avatar).font(.subheadline.weight(.bold))
                Text("Level \(level.number) · \(100 - level.progress) XP to level \(level.number + 1)")
                    .font(.subheadline.weight(.medium)).foregroundStyle(.primary.opacity(0.7))
            }
            HStack(spacing: 0) {
                stat("\(profile.history.count)", "Matches")
                stat("\(profile.wins)", "Wins")
                stat("\(profile.history.map(\.streak).max() ?? 0)", "Best run")
            }
            .padding(.vertical, 14)
            .glassCard(radius: 22)
            let days = Daily.running(profile.daily)
            if days > 0 { DailyRun(days: days, played: Daily.doneToday(profile.daily)) }
        }
    }

    private func stat(_ value: String, _ label: String) -> some View {
        VStack(spacing: 1) {
            Text(value).font(.system(.title2, design: .rounded, weight: .heavy).monospacedDigit())
            Text(label).font(.caption.weight(.medium)).foregroundStyle(.primary.opacity(0.7))
        }
        .frame(maxWidth: .infinity)
        .accessibilityElement(children: .combine)
    }
}

private struct DrawerRow: View {
    let title: LocalizedStringKey
    let symbol: String
    let tint: Color
    var badge = 0
    let action: () -> Void

    var body: some View {
        Button { FX.play(.tap); action() } label: {
            HStack(spacing: 14) {
                Image(systemName: symbol).font(.subheadline.weight(.bold)).foregroundStyle(.white)
                    .frame(width: 34, height: 34).background(tint.gradient, in: .card(11))
                Text(title).font(.headline).fontDesign(.rounded).foregroundStyle(.primary)
                Spacer()
                if badge > 0 {
                    Text("\(badge)").font(.footnote.weight(.bold)).foregroundStyle(.white)
                        .frame(minWidth: 24, minHeight: 24).background(.red, in: .capsule)
                }
            }
            .frame(minHeight: 50).contentShape(.rect)
        }
        .buttonStyle(PressScale())
    }
}

private struct BestTopics: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile

    var body: some View {
        let best = profile.played(catalog).prefix(4)
        if !best.isEmpty {
            VStack(alignment: .leading, spacing: 12) {
                Text("Your best topics").font(.headline).fontDesign(.rounded)
                ForEach(best, id: \.quiz.id) { TopicProgressRow(quiz: $0.quiz, xp: $0.stats.xp) }
            }
        }
    }
}

/// A topic's cover, level and progress.
struct TopicProgressRow: View {
    let quiz: Quiz
    let xp: Int

    var body: some View {
        let level = Level(xp: xp)
        HStack(spacing: 12) {
            TopicCover(quiz: quiz, width: quiz.format == .tile ? 44 : 36)
                .frame(width: 44)
            VStack(alignment: .leading, spacing: 5) {
                HStack {
                    Text(quiz.title).font(.subheadline.weight(.semibold)).lineLimit(1)
                    Spacer(minLength: 4)
                    Text("Lv \(level.number)").font(.caption.weight(.bold)).foregroundStyle(.primary.opacity(0.7))
                }
                ProgressView(value: Double(level.progress), total: 100).tint(Tone(quiz.color).rich)
            }
        }
        .accessibilityElement(children: .combine)
    }
}

// MARK: Screens from the drawer

struct AwardsView: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile

    var body: some View {
        let played = profile.played(catalog)
        List {
            if played.isEmpty {
                VStack(spacing: Theme.m) {
                    HStack {
                        ForEach(AwardTier.all) { AwardTier.art($0.xp).resizable().scaledToFit().frame(maxWidth: 76) }
                    }
                    Text("Five awards to win in every topic").font(.title3.weight(.bold)).fontDesign(.rounded)
                    Text("Earn 15 XP in any topic to collect your first.").font(.subheadline).foregroundStyle(.secondary)
                }
                .multilineTextAlignment(.center).frame(maxWidth: .infinity).padding(.vertical, Theme.l)
            }
            ForEach(played, id: \.quiz.id) { entry in
                Section {
                    TopicProgressRow(quiz: entry.quiz, xp: entry.stats.xp).padding(.vertical, 4)
                    ForEach(AwardTier.all) { AwardButton(topic: entry.quiz.id, tier: $0) }
                }
            }
        }
        .scrollContentBackground(.hidden)
        .background { MeshBackground(strength: 0.65) }
        .navigationTitle("Awards")
    }
}

struct HistoryView: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile

    var body: some View {
        List(profile.history) { match in
            // A solo game has nobody to beat, so it shows your points against none.
            let mine = match.players[match.me].score, theirs = match.players.count > 1 ? match.players[1 - match.me].score : 0
            HStack(spacing: 12) {
                if let quiz = catalog.quiz(match.topic) {
                    TopicCover(quiz: quiz, width: quiz.format == .tile ? 48 : 38).frame(width: 48)
                } else {
                    ArtImage(path: "art/sunny.webp", fit: true).frame(width: 48, height: 48)
                }
                VStack(alignment: .leading, spacing: 2) {
                    Text(catalog.title(match.topic)).font(.headline)
                    Text("\(rival(match)) · \(match.date.formatted(.relative(presentation: .named)))")
                        .font(.subheadline).foregroundStyle(.secondary)
                }
                Spacer()
                Text("\(mine)–\(theirs)").font(.system(.title3, design: .rounded, weight: .heavy).monospacedDigit())
                    .foregroundStyle(mine > theirs ? Theme.win : mine < theirs ? Theme.loss : .secondary)
            }
            .accessibilityElement(children: .combine)
        }
        .scrollContentBackground(.hidden)
        .background { MeshBackground(strength: 0.65) }
        .overlay {
            if profile.history.isEmpty {
                ContentUnavailableView("No matches yet", systemImage: "bolt", description: Text("Your last 50 matches appear here."))
            }
        }
        .navigationTitle("Match history")
    }
}

private func rival(_ match: MatchRecord) -> String {
    if let party = match.party, !party.teams { return "Party · \(DailyQuiz.ordinal(party.place)) of \(party.of)" }
    return match.players.count > 1 ? match.players[1 - match.me].name : "Solo"
}

/// Who you are signed in as, and the two ways out.
struct AccountView: View {
    @Environment(AccountStore.self) private var account
    @Environment(ProfileStore.self) private var profile
    @State private var email = false
    @State private var ask: Ask?

    var body: some View {
        ListPage(title: "Account", lead: account.signedIn ? "Your XP, awards, topics and friends follow you to any device." : "Sign in and your XP, awards and friends follow you to any device.") {
            if let user = account.account {
                HStack(spacing: 14) {
                    AvatarView(index: profile.avatar, size: 56)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(user.name).font(.system(size: 20, weight: .heavy)).tracking(-0.4)
                        Label("Signed in", systemImage: "checkmark.circle.fill").font(.subheadline.weight(.semibold)).foregroundStyle(Color(hex: "#17976b"))
                    }
                    Spacer(minLength: 0)
                }
                .padding(16).background(Theme.fill, in: .card(24))
                ChoiceRow(title: "Sign out", note: "Your account stays safe", symbol: "rectangle.portrait.and.arrow.right", on: false) {
                    ask = Ask(face: .sad, paint: "Offline", title: "Sign out?", note: "Everything is saved. Sign in again to pick up where you left off.", yes: "Sign out", danger: false, no: "Stay") { account.signOut() }
                }
                .padding(.top, 10)
                ChoiceRow(title: "Delete account", note: "Gone for good", symbol: "trash.fill", on: false) {
                    ask = Ask(face: .sad, paint: "Gift", title: "Delete your account?", note: "This removes your account, friends, username and challenges for good. Your guest profile stays on this device.", yes: "Delete account", no: "Keep it") { Task { await account.deleteAccount() } }
                }
            } else {
                SignInButtons { email = true }.padding(.top, 8)
            }
            if let error = account.error, !email { Text(error).font(.subheadline.weight(.semibold)).foregroundStyle(Theme.loss).padding(.top, 8) }
        }
        .onAppear { account.error = nil }
        .ask($ask)
        .sheet(isPresented: $email) { SignInSheet(start: .email) }
    }
}
