import SwiftUI

extension Look {
    /// What stands behind each bird, in the order of `birds` in web/bird-art.js.
    private static let behind = ["#ffd23f", "#ffd9c9", "#d2fbe9", "#e2d5ff", "#fff0b0", "#ffd3e4", "#c9dcff", "#ffe3bf", "#d9f3c0", "#f0e6ff", "#d3d3e8", "#8fd0ff"]
    /// The colour a bird stands on. Dash's own orange comes first, and Zip's blue takes Tangerine's place.
    static func stage(_ avatar: Int) -> Color {
        let mascot = max(0, avatar) % mascots
        if kind(of: avatar) == 0 { return Color(hex: mascot == 0 ? "#ffdc7a" : mascot == 7 ? behind[0] : behind[mascot]) }
        return Color(hex: behind[mascot])
    }
}

/// You: your bird, your level, what you have done, and the way to everything that is yours.
struct ProfilePage: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    @Environment(AccountStore.self) private var account
    @Environment(Router.self) private var router
    #if !APPCLIP
    @Environment(FriendStore.self) private var friends
    #endif
    @State private var act = BirdAct(mood: "happy", move: "wave")
    @State private var pokes = 0
    @State private var naming = false
    @State private var signIn = false
    @State private var allTopics = false
    @State private var rank: Int?

    private var username: String? {
        #if APPCLIP
        nil
        #else
        friends.list?.username
        #endif
    }

    var body: some View {
        let level = profile.overall, days = Daily.running(profile.daily)
        let best = profile.played(catalog)
        let awards = Feat.all.count { $0.progress(profile).done } + CourseAward.all.count { $0.progress(profile).done } + best.reduce(0) { sum, p in sum + AwardTier.all.count { p.stats.xp >= $0.xp } }
        ScrollView {
            VStack(spacing: 0) {
                stage
                VStack(alignment: .leading, spacing: 12) {
                    Button { FX.play(.open); naming = true } label: {
                        HStack(spacing: 10) {
                            Text(profile.unnamed ? "Add your name" : profile.displayName)
                                .font(.system(size: 36, weight: .heavy)).tracking(-1.6).lineLimit(2).multilineTextAlignment(.leading)
                            Image(systemName: "pencil").font(.system(size: 18, weight: .bold)).foregroundStyle(.secondary)
                        }
                        .foregroundStyle(Color.primary)
                    }
                    .buttonStyle(PressScale())
                    .accessibilityLabel("\(profile.displayName). Change your name")
                    let about = [username.map { "@" + $0 }, Look.title(profile.avatar)].compactMap(\.self).joined(separator: " · ")
                    if !about.isEmpty { Text(about).font(.body.weight(.semibold)).foregroundStyle(.secondary).padding(.top, -8) }
                    levelCard(level)
                    LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible())], spacing: 12) {
                        stat(days, days == 1 ? "Day in a row" : "Days in a row", "Play today to start", "ui-streak", "#d9480f") { router.path = []; router.tab = .play }
                        stat(profile.wins, profile.wins == 1 ? "Win" : "Wins", "The first is waiting", "ui-wins", "#a86400") { router.go(.history) }
                        stat(profile.history.count, profile.history.count == 1 ? "Match" : "Matches", "Play your first", "ui-matches", "#2166d8") { router.go(.history) }
                        stat(awards, awards == 1 ? "Award" : "Awards", "Win one today", "ui-awards", "#c42c75") { router.go(.awards) }
                    }
                    rankCard
                    if !account.signedIn {
                        Button { signIn = true } label: {
                            HStack(spacing: 14) {
                                Image(systemName: "icloud.and.arrow.up").font(.system(size: 22, weight: .semibold))
                                VStack(alignment: .leading, spacing: 1) {
                                    Text("Save your progress").font(.system(size: 17, weight: .bold))
                                    Text("Sign in to keep it on every device").font(.subheadline).foregroundStyle(.secondary)
                                }
                                Spacer(minLength: 0)
                                Image(systemName: "chevron.right").font(.subheadline.weight(.bold)).foregroundStyle(.secondary)
                            }
                            .foregroundStyle(Color.primary)
                            .padding(16).background(Theme.fill, in: .card(26)).contentShape(.card(26))
                        }
                        .buttonStyle(PressScale())
                    }
                    if !best.isEmpty {
                        heading("Your topics", more: best.count > 6 ? (allTopics ? "Show less" : "See all") : nil) { withAnimation(.snappy) { allTopics.toggle() } }
                        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 12, alignment: .top), count: 3), spacing: 18) {
                            ForEach(allTopics ? best.map(\.quiz) : best.prefix(6).map(\.quiz)) { quiz in
                                Button { FX.play(.open); router.go(.topic(quiz, size: 7, source: "profile")) } label: { PlayedTopic(quiz: quiz, level: profile.level(quiz.id).number) }
                                    .buttonStyle(PressScale())
                            }
                        }
                    }
                    if !profile.history.isEmpty {
                        heading("Recent matches", more: "See all") { router.go(.history) }
                        VStack(spacing: 0) { ForEach(profile.history.prefix(3)) { MatchLine(match: $0) } }
                    }
                }
                .padding(.horizontal, Theme.gutter).padding(.top, 20).padding(.bottom, 24)
                .frame(maxWidth: 620).frame(maxWidth: .infinity)
            }
        }
        .scrollIndicators(.hidden)
        .ignoresSafeArea(edges: .top)
        .background(Theme.background.ignoresSafeArea())
        .colourHeader(dark: false)
        .navigationBarTitleDisplayMode(.inline)
        .tint(Color(hex: "#15141a"))
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button("Settings", systemImage: "gearshape") { FX.play(.open); router.go(.settings) }.tint(Color(hex: "#15141a"))
            }
        }
        .safeAreaInset(edge: .bottom) {
            Button { FX.play(.open); router.go(.customize) } label: {
                Label("Customise", systemImage: "paintbrush.fill").font(.headline).foregroundStyle(Color(uiColor: .systemBackground))
                    .padding(.horizontal, 26).frame(minHeight: 54).background(Color.primary, in: .capsule)
                    .shadow(color: .black.opacity(0.2), radius: 14, y: 6)
            }
            .buttonStyle(PressScale()).padding(.bottom, 8)
        }
        .sheet(isPresented: $naming) { NameSheet() }
        .sheet(isPresented: $signIn) { SignInSheet() }
        .task {
            #if !APPCLIP
            if friends.list == nil { await friends.refresh() }
            #endif
            rank = (try? await RankingAPI.board(scope: "world", period: "week", topic: "all"))?.you?.rank
        }
    }

    /// Your bird itself, moving, on the colour it stands on. Tap it and it answers.
    private var stage: some View {
        ZStack(alignment: .bottom) {
            BirdStageScene(look: profile.avatar)
            BirdView(look: profile.avatar, act: act, whole: "yes") {
                let moves = [("happy", "wave"), ("laugh", "jump"), ("wink", "spin"), ("happy", "dance")]
                let next = moves[pokes % moves.count]
                pokes += 1
                FX.play(.tap)
                act = BirdAct(turn: act.turn + 1, mood: next.0, move: next.1)
            }
            .frame(height: 300)
            .accessibilityLabel("Say hi to your bird")
        }
        .frame(height: 390)
        .clipped()
    }

    private func levelCard(_ level: Level) -> some View {
        HStack(spacing: 14) {
            TileArt(name: "ui-level").frame(width: 68, height: 68)
                .overlay { Text("\(level.number)").font(.system(size: 22, weight: .black)).foregroundStyle(Color(hex: "#3b2600")) }
            VStack(alignment: .leading, spacing: 6) {
                Text("Level \(level.number)").font(.system(size: 20, weight: .heavy)).tracking(-0.6)
                Capsule().fill(.white.opacity(0.23)).frame(height: 12)
                    .overlay(alignment: .leading) {
                        GeometryReader { g in Capsule().fill(Color(hex: "#ffd21f")).frame(width: max(12, g.size.width * Double(level.progress) / 100)) }
                    }
                Text("\(100 - level.progress) XP to level \(level.number + 1)").font(.system(size: 14, weight: .semibold)).opacity(0.85)
            }
        }
        .foregroundStyle(.white)
        .padding(.leading, 12).padding(.trailing, 18).padding(.vertical, 14)
        .background(Color(hex: "#7a3be8"), in: .card(26))
        .padding(.top, 6)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Level \(level.number), \(100 - level.progress) XP to level \(level.number + 1)")
    }

    private func stat(_ n: Int, _ name: String, _ none: String, _ art: String, _ colour: String, action: @escaping () -> Void) -> some View {
        Button { FX.play(.tap); action() } label: {
            VStack(alignment: .leading, spacing: 5) {
                Spacer(minLength: 0)
                Text(n.formatted()).font(.system(size: 42, weight: .heavy)).tracking(-2).monospacedDigit()
                Text(name).font(.system(size: 16, weight: .bold)).tracking(-0.3)
                if n == 0 { Text(none).font(.system(size: 14, weight: .semibold)).opacity(0.88) }
            }
            .frame(maxWidth: .infinity, minHeight: 110, alignment: .bottomLeading)
            .padding(16)
            .overlay(alignment: .topTrailing) {
                TileArt(name: art).frame(width: 76, height: 76).padding(8).accessibilityHidden(true)
            }
            .foregroundStyle(.white)
            .background(Color(hex: colour), in: .card(26))
            .contentShape(.card(26))
        }
        .buttonStyle(PressScale())
    }

    private var rankCard: some View {
        let paint = Paint.of("Rankings")
        return Button { FX.play(.open); router.go(.rankings("all")) } label: {
            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text(rank.map { "\(DailyQuiz.ordinal($0)) in the world" } ?? "Rankings").font(.system(size: 20, weight: .heavy)).tracking(-0.5)
                    Text(rank == nil ? "Win points to get your place" : "See who’s just ahead of you").font(.system(size: 15, weight: .semibold)).opacity(0.85)
                }
                Spacer(minLength: 0)
                TileArt(name: "ui-rankings").frame(width: 84, height: 84).accessibilityHidden(true)
            }
            .foregroundStyle(paint.ink)
            .padding(.horizontal, 18).frame(minHeight: 92)
            .background(paint.bg, in: .card(26)).contentShape(.card(26))
        }
        .buttonStyle(PressScale())
    }

    private func heading(_ name: String, more: String?, action: @escaping () -> Void) -> some View {
        HStack {
            Text(name).font(.system(size: 22, weight: .heavy)).tracking(-0.7).accessibilityAddTraits(.isHeader)
            Spacer()
            if let more { Button(more, action: action).font(.subheadline.weight(.bold)).tint(Color.primary) }
        }
        .padding(.top, 14)
    }
}

/// A topic you have played: its picture and how far along you are.
private struct PlayedTopic: View {
    let quiz: Quiz
    let level: Int

    var body: some View {
        let paint = Paint.of(quiz)
        VStack(spacing: 6) {
            ZStack(alignment: .bottomLeading) {
                paint.bg
                TileArt(name: quiz.id) { Text(String(quiz.title.prefix(1))).font(.system(size: 40, weight: .black)).foregroundStyle(paint.ink.opacity(0.9)) }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .padding(tileImage(quiz.id) == nil ? 0 : 8)
                Text("Level \(level)").font(.system(size: 12, weight: .heavy)).foregroundStyle(Color(hex: "#15141a"))
                    .padding(.horizontal, 8).frame(height: 24).background(.white, in: .capsule).padding(8)
            }
            .aspectRatio(1, contentMode: .fit)
            .clipShape(.card(24))
            Text(quiz.title.titleCased).font(.system(size: 15, weight: .bold)).tracking(-0.3).lineLimit(2).multilineTextAlignment(.center)
                .foregroundStyle(Color.primary)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(quiz.title), level \(level)")
    }
}

/// One finished game: who, what, and how it went.
private struct MatchLine: View {
    @Environment(CatalogStore.self) private var catalog
    let match: MatchRecord

    var body: some View {
        let mine = match.players[match.me].score, solo = match.players.count < 2
        let theirs = solo ? 0 : match.players[1 - match.me].score
        HStack(spacing: 12) {
            AvatarView(index: solo ? match.players[match.me].avatar : match.players[1 - match.me].avatar, size: 46)
            VStack(alignment: .leading, spacing: 1) {
                Text(solo ? "Solo" : match.players[1 - match.me].name).font(.system(size: 17, weight: .bold)).lineLimit(1)
                Text(catalog.title(match.topic).titleCased).font(.subheadline).foregroundStyle(.secondary).lineLimit(1)
            }
            Spacer(minLength: 4)
            VStack(alignment: .trailing, spacing: 1) {
                Text(solo ? "\(mine)" : "\(mine)–\(theirs)").font(.system(size: 17, weight: .heavy)).monospacedDigit()
                if !solo {
                    Text(mine > theirs ? "Won" : mine < theirs ? "Lost" : "Draw").font(.footnote.weight(.bold))
                        .foregroundStyle(mine > theirs ? Theme.win : mine < theirs ? Theme.loss : Color.secondary)
                }
            }
        }
        .frame(minHeight: 62)
        .accessibilityElement(children: .combine)
    }
}

/// What others call you, and how friends find you.
struct NameSheet: View {
    @Environment(ProfileStore.self) private var profile
    #if !APPCLIP
    @Environment(FriendStore.self) private var friends
    #endif
    @Environment(\.dismiss) private var dismiss
    @State private var name = ""
    @State private var username = ""
    @State private var problem: String?
    @State private var busy = false

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text("Your name").font(.system(size: 26, weight: .heavy)).tracking(-0.6)
                Spacer()
                CloseButton(label: "Close") { dismiss() }
            }
            field("Name", "Player", $name).textContentType(.nickname)
            #if !APPCLIP
            field("Username", "quizfan_92", $username).textInputAutocapitalization(.never).autocorrectionDisabled()
            Text("Friends can find you by your username. Use 3 to 15 letters, numbers or underscores. Everyone you play sees both.")
                .font(.subheadline).foregroundStyle(.secondary)
            #endif
            if let problem { Text(problem).font(.subheadline).foregroundStyle(Theme.loss) }
            Spacer(minLength: 0)
            Button(action: save) {
                Text(busy ? "Saving…" : "Save").font(.headline).foregroundStyle(Color(uiColor: .systemBackground))
                    .frame(maxWidth: .infinity, minHeight: 54).background(Color.primary, in: .capsule)
            }
            .buttonStyle(PressScale()).disabled(busy)
        }
        .padding(20)
        .fittedSheet(430)
        .onAppear {
            name = profile.unnamed ? "" : profile.name
            #if !APPCLIP
            username = friends.list?.username ?? ""
            #endif
        }
        #if !APPCLIP
        .task {
            guard friends.list == nil else { return }
            await friends.refresh()
            if username.isEmpty { username = friends.list?.username ?? "" }
        }
        #endif
    }

    private func field(_ label: String, _ hint: String, _ text: Binding<String>) -> some View {
        VStack(alignment: .leading, spacing: 5) {
            Text(label).font(.subheadline.weight(.bold))
            TextField(hint, text: text).font(.system(size: 18, weight: .semibold))
                .padding(.horizontal, 16).frame(minHeight: 54).background(Theme.fill, in: .card(18))
        }
    }

    private func save() {
        busy = true
        problem = nil
        Task {
            defer { busy = false }
            profile.name = String(name.trimmingCharacters(in: .whitespaces).prefix(18))
            #if !APPCLIP
            let wanted = username.trimmingCharacters(in: .whitespaces).replacingOccurrences(of: "@", with: "")
            if !wanted.isEmpty, wanted != friends.list?.username {
                do { try await friends.rename(wanted) } catch { problem = error.plain; return }
            }
            #endif
            _ = try? await RankingAPI.introduce(name: profile.displayName, avatar: profile.avatar)
            dismiss()
        }
    }
}

/// Who you play as, how the game sounds and looks, your account, and help.
struct SettingsPage: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(AccountStore.self) private var account
    @Environment(Router.self) private var router
    #if !APPCLIP
    @Environment(FriendStore.self) private var friends
    #endif
    @AppStorage(Appearance.key) private var appearance = Appearance.system
    @AppStorage(SoundBoard.settingKey) private var sound = true
    @AppStorage(Haptics.settingKey) private var haptics = true
    @AppStorage(Reaction.settingKey) private var reactions = true
    @State private var naming = false
    @State private var signIn = false
    @State private var rules = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 8) {
                Text("Settings").font(.system(size: 44, weight: .black)).tracking(-1.5).accessibilityAddTraits(.isHeader)
                heading("Play as")
                HStack(spacing: 12) {
                    character(0, "Dash", "Quick off the mark")
                    character(1, "Zip", "Quick thinker")
                }
                Button { FX.play(.open); router.go(.customize) } label: {
                    HStack(spacing: 12) {
                        AvatarView(index: profile.avatar, size: 52)
                        VStack(alignment: .leading, spacing: 1) {
                            Text(profile.displayName).font(.system(size: 17, weight: .bold))
                            Text("Hats, colours, titles").font(.subheadline).foregroundStyle(.secondary)
                        }
                        Spacer(minLength: 0)
                        Label("Customise", systemImage: "paintbrush.fill").font(.subheadline.weight(.bold)).fixedSize()
                            .padding(.horizontal, 12).frame(height: 36).background(Color.primary.opacity(0.08), in: .capsule)
                    }
                    .foregroundStyle(Color.primary).padding(12).background(Theme.fill, in: .card(24)).contentShape(.card(24))
                }
                .buttonStyle(PressScale())
                heading("You")
                group {
                    row("person.fill", "#2874ee", "Name", value: profile.name.isEmpty ? "Not set" : profile.name) { naming = true }
                    #if !APPCLIP
                    row("magnifyingglass", "#7a3be8", "Username", value: friends.list?.username.map { "@" + $0 } ?? "Not set") { naming = true }
                    #endif
                    row("mappin", "#e0428c", "Your place on rankings") { router.go(.rankings("all")) }
                }
                heading("Playing")
                group {
                    toggle(sound ? "speaker.wave.2.fill" : "speaker.slash.fill", "#f0681c", "Sound", "Taps, right answers and wins", $sound)
                    toggle("iphone.radiowaves.left.and.right", "#2874ee", "Vibration", "A tap you can feel", $haptics)
                    toggle("face.smiling", "#17976b", "Reactions", "See what opponents send you", $reactions)
                }
                heading("Appearance")
                HStack(spacing: 10) {
                    ForEach(Appearance.allCases, id: \.self) { mode in
                        Button { FX.play(.select); appearance = mode } label: {
                            VStack(spacing: 8) {
                                Image(systemName: mode.symbol).font(.system(size: 24, weight: .semibold))
                                Text(mode == .system ? "Automatic" : mode.rawValue.capitalized).font(.system(size: 15, weight: .bold))
                            }
                            .foregroundStyle(Color.primary)
                            .frame(maxWidth: .infinity, minHeight: 92)
                            .background(Theme.fill, in: .card(22))
                            .overlay { if appearance == mode { RoundedRectangle.card(22).strokeBorder(Color.primary, lineWidth: 3) } }
                            .contentShape(.card(22))
                        }
                        .buttonStyle(PressScale())
                        .accessibilityAddTraits(appearance == mode ? .isSelected : [])
                    }
                }
                AppIconPicker().padding(16).background(Theme.fill, in: .card(24)).padding(.top, 8)
                heading("Account")
                group {
                    if account.signedIn { row("checkmark.shield.fill", "#17976b", "Signed in") { router.go(.account) } }
                    else { row("icloud.and.arrow.up.fill", "#2874ee", "Save your progress", value: "Sign in") { signIn = true } }
                }
                heading("Help")
                group {
                    row("questionmark.circle.fill", "#7a3be8", "How to play") { rules = true }
                    Link(destination: Config.publicSite.appending(path: "privacy/")) { line("lock.fill", "#5d6472", "Privacy policy", value: nil, symbol: "arrow.up.right") }
                    row("heart.fill", "#e0457b", "Credits") { router.go(.credits) }
                }
            }
            .padding(.horizontal, Theme.gutter).padding(.bottom, 30)
            .frame(maxWidth: 620).frame(maxWidth: .infinity)
        }
        .scrollIndicators(.hidden)
        .background(Theme.background.ignoresSafeArea())
        .navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(.hidden, for: .navigationBar)
        .tint(Color.primary)
        .sheet(isPresented: $naming) { NameSheet() }
        .sheet(isPresented: $signIn) { SignInSheet() }
        .sheet(isPresented: $rules) { RulesSheet() }
    }

    private func heading(_ name: String) -> some View {
        Text(name).font(.system(size: 20, weight: .heavy)).tracking(-0.5).padding(.top, 18).accessibilityAddTraits(.isHeader)
    }

    private func group<Rows: View>(@ViewBuilder rows: () -> Rows) -> some View {
        VStack(spacing: 0) { rows() }.padding(.horizontal, 12).padding(.vertical, 4).background(Theme.fill, in: .card(24))
    }

    private func line(_ symbol: String, _ colour: String, _ name: String, value: String?, symbol trailing: String = "chevron.right") -> some View {
        HStack(spacing: 12) {
            Image(systemName: symbol).font(.system(size: 15, weight: .bold)).foregroundStyle(.white)
                .frame(width: 34, height: 34).background(Color(hex: colour), in: .card(11))
            Text(name).font(.system(size: 17, weight: .semibold))
            Spacer(minLength: 8)
            if let value { Text(value).foregroundStyle(.secondary).lineLimit(1) }
            Image(systemName: trailing).font(.footnote.weight(.bold)).foregroundStyle(.secondary)
        }
        .foregroundStyle(Color.primary)
        .frame(minHeight: 54).contentShape(.rect)
    }

    private func row(_ symbol: String, _ colour: String, _ name: String, value: String? = nil, action: @escaping () -> Void) -> some View {
        Button { FX.play(.tap); action() } label: { line(symbol, colour, name, value: value) }.buttonStyle(PressScale())
    }

    private func toggle(_ symbol: String, _ colour: String, _ name: String, _ about: String, _ on: Binding<Bool>) -> some View {
        Toggle(isOn: on) {
            HStack(spacing: 12) {
                Image(systemName: symbol).font(.system(size: 15, weight: .bold)).foregroundStyle(.white)
                    .frame(width: 34, height: 34).background(Color(hex: colour), in: .card(11))
                VStack(alignment: .leading, spacing: 1) {
                    Text(name).font(.system(size: 17, weight: .semibold))
                    Text(about).font(.footnote).foregroundStyle(.secondary)
                }
            }
        }
        .tint(Color(hex: "#17976b"))
        .frame(minHeight: 60)
    }

    private func character(_ kind: Int, _ name: String, _ about: String) -> some View {
        let on = Look.kind(of: profile.avatar) == kind
        let look = Look.kindBase * kind + profile.avatar % Look.kindBase
        return Button {
            FX.play(.select)
            profile.avatar = look
        } label: {
            VStack(spacing: 6) {
                BirdPortrait.band(look).frame(height: 120)
                    .overlay(alignment: .bottom) {
                        if let bird = BirdPortrait.standing(look) { Image(uiImage: bird).resizable().scaledToFit().frame(height: 112) }
                    }
                Text(name).font(.system(size: 19, weight: .heavy))
                Text(about).font(.footnote.weight(.semibold)).foregroundStyle(.secondary)
            }
            .foregroundStyle(Color.primary)
            .padding(.bottom, 12)
            .frame(maxWidth: .infinity)
            .background(Theme.fill, in: .card(24))
            .clipShape(.card(24))
            .overlay { if on { RoundedRectangle.card(24).strokeBorder(Color.primary, lineWidth: 3) } }
            .contentShape(.card(24))
        }
        .buttonStyle(PressScale())
        .accessibilityLabel("\(name). \(about)")
        .accessibilityAddTraits(on ? .isSelected : [])
    }
}

/// How a match works, in four lines.
private struct RulesSheet: View {
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            HStack {
                Text("How to play").font(.system(size: 26, weight: .heavy)).tracking(-0.6)
                Spacer()
                CloseButton(label: "Close") { dismiss() }
            }
            point("bolt.fill", "Answer fast", "Right answers score, and quicker ones score more.")
            point("timer", "Each question has its own time", "Longer and harder questions get longer.")
            point("star.fill", "The last one counts double", "A match is never over until it ends.")
            point("flame.fill", "Play every day", "A streak earns more XP each day you keep it.")
            Spacer(minLength: 0)
        }
        .padding(20)
        .fittedSheet(420)
    }

    private func point(_ symbol: String, _ title: String, _ text: String) -> some View {
        HStack(alignment: .top, spacing: 14) {
            Image(systemName: symbol).font(.system(size: 18, weight: .bold)).frame(width: 42, height: 42).background(Color.primary.opacity(0.08), in: .circle)
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.system(size: 17, weight: .bold))
                Text(text).font(.subheadline).foregroundStyle(.secondary)
            }
        }
    }
}

/// Where the posters and logos come from. The full list of logo pictures is on the website.
struct CreditsPage: View {
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 8) {
                Text("Credits").font(.system(size: 44, weight: .black)).tracking(-1.5).accessibilityAddTraits(.isHeader)
                // Wording required by TMDB's terms.
                section("Films and shows", "Film and show posters from [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.")
                // Draft wording, for a lawyer to settle.
                section("Logos", "Logos and brand names belong to their owners. They appear in Quizdash only as quiz questions. Quizdash is not connected with or endorsed by these brands.\n\nTo ask for a logo to be removed, write to [designedbyalok@gmail.com](mailto:designedbyalok@gmail.com).")
                Link(destination: Config.publicSite.appending(path: "credits/")) {
                    HStack {
                        Text("Logo pictures and licences").font(.system(size: 17, weight: .semibold))
                        Spacer(minLength: 8)
                        Image(systemName: "arrow.up.right").font(.footnote.weight(.bold)).foregroundStyle(.secondary)
                    }
                    .foregroundStyle(Color.primary)
                    .padding(.horizontal, 16).frame(minHeight: 58)
                    .background(Theme.fill, in: .card(24)).contentShape(.card(24))
                }
                .padding(.top, 12)
            }
            .padding(.horizontal, Theme.gutter).padding(.bottom, 30)
            .frame(maxWidth: 620).frame(maxWidth: .infinity)
        }
        .scrollIndicators(.hidden)
        .background(Theme.background.ignoresSafeArea())
        .navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(.hidden, for: .navigationBar)
        .tint(Color.primary)
    }

    @ViewBuilder private func section(_ name: LocalizedStringKey, _ text: LocalizedStringKey) -> some View {
        Text(name).font(.system(size: 20, weight: .heavy)).tracking(-0.5).padding(.top, 18).accessibilityAddTraits(.isHeader)
        Text(text).font(.body).foregroundStyle(.secondary)
    }
}
