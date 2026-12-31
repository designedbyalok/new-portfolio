#if !APPCLIP
import SwiftUI

/// One screen: who leads, the ways to play together, then your people with the best week on top.
struct FriendsHome: View {
    @Environment(FriendStore.self) private var friends
    @Environment(ChallengeList.self) private var challenges
    @Environment(AccountStore.self) private var account
    @Environment(GameModel.self) private var game
    @Environment(Router.self) private var router
    @State private var leaders: RankingBoard?
    @State private var leadersFailed = false
    @State private var shown: Person?
    @State private var adding = false
    @State private var joining = false
    @State private var signIn = false
    @State private var all = false
    @State private var problem: String?
    @State private var ask: Ask?

    var body: some View {
        let turns = challenges.items.count(where: \.yourTurn)
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                HStack {
                    Text("Friends").font(.system(size: 44, weight: .black)).tracking(-1.5).accessibilityAddTraits(.isHeader)
                    Spacer()
                    Button { FX.play(.open); adding = true } label: {
                        Image(systemName: "person.badge.plus").font(.system(size: 19, weight: .semibold)).frame(width: 48, height: 48).contentShape(.circle)
                    }
                    .buttonStyle(PressScale()).glassCircle().accessibilityLabel("Add a friend")
                }
                Button { FX.play(.open); router.go(.rankings("all")) } label: { TopPlayersCard(board: leaders, failed: leadersFailed) }
                    .buttonStyle(PressScale())
                HStack(spacing: 12) {
                    way("Party", "Party") { game.start(.party, topic: "mixed", size: 7, difficulty: "climb") }
                    way(turns > 0 ? "Your turn" : "Challenge", "Challenges", badge: turns) { router.go(.challenges) }
                        .accessibilityLabel(turns > 0 ? "Challenges, \(turns) waiting for you" : "Challenge")
                    way("Join", "Join") { joining = true }
                        .accessibilityLabel("Join with a room code")
                }
                people
            }
            .padding(.horizontal, 20).padding(.top, 8).padding(.bottom, 24)
        }
        .scrollIndicators(.hidden)
        .refreshable { await load() }
        .task { await load() }
        .sheet(item: $shown) { PlayerSheet(person: $0) }
        .sheet(isPresented: $adding) { AddFriendSheet { shown = $0 } }
        .sheet(isPresented: $joining) { JoinSheet() }
        .sheet(isPresented: $signIn) { SignInSheet() }
        .onChange(of: problem) { _, text in
            guard let text else { return }
            problem = nil
            ask = Ask(face: .sad, paint: "Friends", title: "That didn’t work", note: text)
        }
        .ask($ask)
    }

    private func load() async {
        async let list: Void = friends.refresh(linked: true)
        async let turns: Void = challenges.refresh()
        do { leaders = try await RankingAPI.board(scope: "world", period: "week", topic: "all"); leadersFailed = false }
        catch { leadersFailed = leaders == nil }
        _ = await (list, turns)
    }

    private func way(_ name: String, _ paint: String, badge: Int = 0, action: @escaping () -> Void) -> some View {
        let p = Paint.of(paint)
        return Button { FX.play(.open); action() } label: {
            ZStack(alignment: .bottomTrailing) {
                p.bg
                TileArt(name: "ui-" + paint.lowercased()).frame(width: 84, height: 84).offset(x: 8, y: 14).accessibilityHidden(true)
                Text(name).font(.system(size: 17, weight: .heavy)).tracking(-0.3).lineLimit(1).minimumScaleFactor(0.8)
                    .foregroundStyle(p.ink)
                    .padding(.leading, 14).padding(.top, 12)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                if badge > 0 {
                    Text("\(badge)").font(.system(size: 14, weight: .heavy)).foregroundStyle(.white)
                        .frame(minWidth: 26, minHeight: 26).background(Color(hex: "#e8432f"), in: .capsule)
                        .padding(12).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomLeading)
                }
            }
            .frame(height: 106)
            .clipShape(.card(26))
            .contentShape(.card(26))
        }
        .buttonStyle(PressScale())
    }

    @ViewBuilder private var people: some View {
        if let list = friends.list {
            let sorted = list.friends.sorted { ($0.points ?? -1) > ($1.points ?? -1) }
            if !list.asking.isEmpty {
                group("Friend requests") {
                    ForEach(list.asking) { p in
                        row(p, note: p.handle ?? "Wants to be friends") {
                            circle("xmark", "Decline \(p.name)") { attempt { _ = try await friends.remove(p) } }
                            Button { attempt { _ = try await friends.add(p); FX.play(.found) } } label: {
                                Image(systemName: "checkmark").font(.body.weight(.bold)).foregroundStyle(Theme.onAccent)
                                    .frame(width: 44, height: 44).background(Theme.accent, in: .circle)
                            }
                            .buttonStyle(PressScale()).accessibilityLabel("Accept \(p.name)")
                        }
                    }
                }
            }
            if !sorted.isEmpty || !list.asked.isEmpty {
                group(sorted.isEmpty ? "Your friends" : "This week", more: sorted.count > 1 ? ("All time", {
                    UserDefaults.standard.set("friends", forKey: "rankingScope")
                    router.go(.rankings("all"))
                }) : nil) {
                    ForEach(all ? sorted : Array(sorted.prefix(5))) { p in
                        row(p, note: note(p)) {
                            if let s = p.streak { Flames(streak: s) }
                            circle("paperplane", "Challenge \(p.name)") {
                                router.show(.create(mode: "friend", topic: "mixed", size: 7, difficulty: "climb", to: p.pid))
                            }
                        }
                    }
                    if !all && sorted.count > 5 {
                        Button("Show all \(sorted.count)") { withAnimation(.snappy) { all = true } }
                            .font(.subheadline.weight(.bold)).frame(minHeight: 44)
                    }
                    ForEach(list.asked) { p in row(p, note: "Request sent") { EmptyView() } }
                }
            } else if list.asking.isEmpty {
                VStack(spacing: 14) {
                    HStack(spacing: -18) {
                        ForEach([1, 0, 3], id: \.self) { n in
                            AvatarView(index: n, size: n == 0 ? 92 : 72)
                                .overlay(Circle().strokeBorder(Color(uiColor: .systemBackground), lineWidth: 4))
                                .zIndex(n == 0 ? 1 : 0)
                        }
                    }
                    .accessibilityHidden(true)
                    Text("Better with friends").font(.system(size: 24, weight: .heavy)).tracking(-0.6)
                    Button { FX.play(.open); adding = true } label: {
                        Text("Add a friend").font(.headline).foregroundStyle(Theme.onAccent)
                            .padding(.horizontal, 26).frame(minHeight: 52).background(Theme.accent, in: .capsule)
                    }
                    .buttonStyle(PressScale())
                }
                .frame(maxWidth: .infinity).padding(.top, 22)
            }
            if !list.blocked.isEmpty {
                group("Blocked") { ForEach(list.blocked) { p in row(p, note: p.handle ?? "") { EmptyView() } } }
            }
            if !account.signedIn && !sorted.isEmpty {
                Button("Sign in to keep your friends on every device") { signIn = true }
                    .font(.subheadline.weight(.semibold)).frame(maxWidth: .infinity, minHeight: 44)
            }
        } else if friends.failure != nil {
            EmptyNote(art: "Offline", title: "Friends didn’t load", text: "Check your connection.", button: "Try again") { Task { await load() } }
                .padding(.top, -44) // Keeps the button above the tab bar.
        } else {
            VStack(spacing: 10) {
                ForEach(0..<3, id: \.self) { _ in RoundedRectangle.card(18).fill(Theme.fill).frame(height: 58) }
            }
            .accessibilityLabel("Loading your friends")
        }
    }

    private func note(_ p: Person) -> String {
        if let s = p.streak, !s.safe { return s.you ? "Hasn’t played today" : "Play today to keep it" }
        if let points = p.points { return points == 1 ? "1 point" : "\(points.formatted()) points" }
        return p.handle ?? ""
    }

    private func group<Rows: View>(_ name: String, more: (String, () -> Void)? = nil, @ViewBuilder rows: () -> Rows) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack {
                Text(name).font(.system(size: 20, weight: .heavy)).tracking(-0.4).accessibilityAddTraits(.isHeader)
                Spacer()
                if let more { Button(more.0, action: more.1).font(.subheadline.weight(.bold)) }
            }
            .frame(minHeight: 36)
            rows()
        }
        .padding(.top, 6)
    }

    private func row<Extra: View>(_ p: Person, note: String, @ViewBuilder extra: () -> Extra) -> some View {
        HStack(spacing: 10) {
            Button { FX.play(.tap); shown = p } label: { PersonRow(avatar: p.avatar, name: p.name, note: note) }
                .buttonStyle(PressScale())
            extra()
        }
        .frame(minHeight: 58)
    }

    private func circle(_ symbol: String, _ label: String, action: @escaping () -> Void) -> some View {
        Button { FX.play(.tap); action() } label: {
            Image(systemName: symbol).font(.body.weight(.semibold)).frame(width: 44, height: 44).contentShape(.circle)
        }
        .buttonStyle(PressScale()).background(Theme.fill, in: .circle).accessibilityLabel(label)
    }

    private func attempt(_ work: @escaping () async throws -> Void) {
        Task { do { try await work() } catch { problem = error.plain } }
    }
}

/// The days you and a friend have both played. Bright once today is safe.
struct Flames: View {
    let streak: Person.Together

    var body: some View {
        Label("\(streak.days)", systemImage: "flame.fill")
            .font(.subheadline.weight(.heavy)).monospacedDigit()
            .foregroundStyle(streak.safe ? Color(hex: "#ff7a1a") : Color.secondary)
            .accessibilityLabel("\(streak.days)-day streak together")
    }
}

/// The best three players anywhere this week, and where you are.
private struct TopPlayersCard: View {
    let board: RankingBoard?
    let failed: Bool

    var body: some View {
        let paint = Paint.of("Rankings")
        VStack(spacing: 10) {
            HStack {
                VStack(alignment: .leading, spacing: 1) {
                    Text("Top players").font(.system(size: 20, weight: .heavy)).tracking(-0.4)
                    Text(line).font(.system(size: 14.5, weight: .semibold)).opacity(0.85).lineLimit(1)
                }
                Spacer()
                Image(systemName: "chevron.right").font(.system(size: 17, weight: .bold))
            }
            HStack(alignment: .bottom, spacing: 8) {
                ForEach([1, 0, 2], id: \.self) { i in
                    let row = board.flatMap { $0.rows.indices.contains(i) ? $0.rows[i] : nil }
                    spot(row, place: i + 1, big: i == 0, ink: paint.ink).frame(maxWidth: .infinity)
                }
            }
        }
        .foregroundStyle(paint.ink)
        .padding(.horizontal, 16).padding(.top, 14).padding(.bottom, 12)
        .background(paint.bg, in: .card(26))
        .contentShape(.card(26))
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isButton)
    }

    private var line: String {
        if board?.place.hidden == true { return "You’re hidden from rankings" }
        if let you = board?.you { return "You’re \(DailyQuiz.ordinal(you.rank)) with \(you.points.formatted()) points" }
        if board != nil { return "Win points to join them" }
        return failed ? "Rankings didn’t load" : " "
    }

    private func spot(_ row: RankingRow?, place: Int, big: Bool, ink: Color) -> some View {
        let size: CGFloat = big ? 68 : 52
        return VStack(spacing: 0) {
            Group {
                if let row { AvatarView(index: row.avatar, size: size) }
                else { Circle().strokeBorder(.white.opacity(0.75), style: StrokeStyle(lineWidth: 3, dash: [6, 5])).frame(width: size, height: size) }
            }
            .overlay { if row != nil { Circle().strokeBorder(.white, lineWidth: 3) } }
            Text("\(row?.rank ?? place)").font(.system(size: 13, weight: .heavy)).monospacedDigit()
                .foregroundStyle(big ? .white : Color(hex: "#15141a"))
                .frame(minWidth: 23, minHeight: 23).background(big ? ink : .white, in: .capsule)
                .offset(y: -11).padding(.bottom, -11)
            Text(row.map { $0.you ? "You" : $0.name } ?? (board != nil ? "Open" : " "))
                .font(.system(size: 16, weight: .heavy)).tracking(-0.4).lineLimit(1).padding(.top, 3)
            Text(row.map { $0.points.formatted() } ?? " ").font(.system(size: 14, weight: .semibold)).monospacedDigit()
        }
    }
}

/// Your link, or a username.
private struct AddFriendSheet: View {
    @Environment(FriendStore.self) private var friends
    @Environment(\.dismiss) private var dismiss
    let found: (Person) -> Void
    @State private var search = ""
    @State private var problem: String?
    @State private var busy = false
    @State private var naming = false
    private var wanted: String { search.replacingOccurrences(of: "@", with: "").trimmingCharacters(in: .whitespaces) }

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            HStack {
                Text("Add a friend").font(.system(size: 26, weight: .heavy)).tracking(-0.6)
                Spacer()
                CloseButton(label: "Close") { dismiss() }
            }
            Text("Whoever opens your link becomes your friend.").foregroundStyle(.secondary)
            if let link = friends.link {
                ShareLink(item: link, message: Text("Be my friend on Quizdash, then play me.")) {
                    Label("Share your link", systemImage: "square.and.arrow.up").font(.headline).foregroundStyle(Theme.onAccent)
                        .frame(maxWidth: .infinity, minHeight: 54).background(Theme.accent, in: .capsule)
                }
            } else if friends.failure != nil {
                Button { Task { await friends.refresh(linked: true) } } label: {
                    Label("Load your link again", systemImage: "arrow.clockwise").font(.headline)
                        .frame(maxWidth: .infinity, minHeight: 54).background(Theme.fill, in: .capsule)
                }
                .buttonStyle(PressScale())
            } else {
                ProgressView().frame(maxWidth: .infinity, minHeight: 54).background(Theme.fill, in: .capsule).accessibilityLabel("Loading your link")
            }
            HStack(spacing: 6) {
                Text("@").foregroundStyle(.secondary).accessibilityHidden(true)
                TextField("Find by username", text: $search)
                    .textInputAutocapitalization(.never).autocorrectionDisabled().submitLabel(.search).onSubmit(find)
                Button("Find", action: find).font(.headline).disabled(wanted.count < 3 || busy)
            }
            .padding(.horizontal, 16).frame(minHeight: 54)
            .background(Theme.fill, in: .capsule)
            if let problem { Text(problem).font(.subheadline).foregroundStyle(Theme.loss) }
            if let name = friends.list?.username {
                Text("Friends can find you as \(Text("@" + name).bold()).").font(.subheadline).foregroundStyle(.secondary)
            } else if friends.list != nil {
                Button("Choose a username so friends can find you") { FX.play(.open); naming = true }
                    .font(.subheadline.weight(.semibold)).frame(minHeight: 44)
            }
            Spacer(minLength: 0)
        }
        .padding(20)
        .fittedSheet(380)
        .task { if friends.link == nil { await friends.refresh(linked: true) } }
        .sheet(isPresented: $naming) { NameSheet() }
    }

    private func find() {
        let name = wanted
        guard name.count >= 3, !busy else { return }
        busy = true
        problem = nil
        Task {
            do {
                let person = try await friends.look("username", name)
                dismiss()
                try? await Task.sleep(for: .milliseconds(400))
                found(person)
            } catch { problem = error.plain }
            busy = false
        }
    }
}
#endif
