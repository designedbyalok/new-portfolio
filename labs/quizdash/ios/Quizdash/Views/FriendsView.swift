#if !APPCLIP
import SwiftUI

/// Friends, requests, and the ways to add someone.
struct FriendsView: View {
    @Environment(FriendStore.self) private var friends
    @Environment(ProfileStore.self) private var profile
    @Environment(AccountStore.self) private var account
    @Environment(Router.self) private var router
    @State private var shown: Person?
    @State private var search = ""
    @State private var username = ""
    @State private var naming = false
    @State private var replacing = false
    @State private var signIn = false
    @State private var problem: String?

    var body: some View {
        List {
            if let list = friends.list {
                if !list.asking.isEmpty {
                    Section("Friend requests") { ForEach(list.asking) { request($0) } }
                }
                addSection(list)
                Section {
                    Button { username = list.username ?? ""; naming = true } label: {
                        PersonRow(avatar: profile.avatar, name: list.username.map { "@" + $0 } ?? "Choose a username",
                                  note: list.username == nil ? "So friends can find you" : "Friends can find you by this name", symbol: "pencil")
                    }
                }
                if !list.friends.isEmpty {
                    Section(list.friends.count == 1 ? "1 friend" : "\(list.friends.count) friends") {
                        ForEach(list.friends) { person in row(person, note: note(person)) }
                        Button("See who's ahead", systemImage: "trophy") {
                            UserDefaults.standard.set("friends", forKey: "rankingScope")
                            router.go(.rankings("all"))
                        }
                    }
                }
                if !list.asked.isEmpty { Section("Waiting for an answer") { ForEach(list.asked) { row($0, note: $0.handle ?? "Request sent") } } }
                if !list.blocked.isEmpty { Section("Blocked") { ForEach(list.blocked) { row($0, note: $0.handle ?? "") } } }
                Section {
                    if !account.signedIn { Button("Sign in to keep your friends on every device") { signIn = true } }
                    if list.code != nil { Button("Replace your friend link") { replacing = true } }
                }
            } else if let failure = friends.failure {
                ContentUnavailableView { Label("Friends didn't load", systemImage: "person.2") } description: { Text(failure) } actions: {
                    Button("Try again") { Task { await friends.refresh(linked: true) } }
                }
                .listRowBackground(Color.clear)
            } else {
                ProgressView().frame(maxWidth: .infinity).listRowBackground(Color.clear)
            }
        }
        .scrollContentBackground(.hidden)
        .background { MeshBackground(strength: 0.65) }
        .navigationTitle("Friends")
        .refreshable { await friends.refresh(linked: true) }
        .task { await friends.refresh(linked: true) }
        .sheet(item: $shown) { PlayerSheet(person: $0) }
        .sheet(isPresented: $signIn) { SignInSheet() }
        .alert("Your username", isPresented: $naming) {
            TextField("quizfan_92", text: $username).textInputAutocapitalization(.never).autocorrectionDisabled()
            Button("Save") { attempt { try await friends.rename(username) } }
            Button("Cancel", role: .cancel) {}
        } message: {
            Text("3 to 15 letters, numbers or underscores. Anyone who plays you or sees you on the rankings can see it.")
        }
        .confirmationDialog("Replace your friend link?", isPresented: $replacing, titleVisibility: .visible) {
            Button("Replace link") { attempt { try await friends.newLink() } }
        } message: {
            Text("The link you shared before stops working. Your friends stay.")
        }
        .alert("Friends", isPresented: Binding(get: { problem != nil }, set: { if !$0 { problem = nil } })) {
            Button("OK", role: .cancel) {}
        } message: { Text(problem ?? "") }
    }

    @ViewBuilder private func addSection(_ list: FriendList) -> some View {
        Section("Add a friend") {
            if let link = friends.link {
                ShareLink(item: link, message: Text("Be my friend on Quizdash, then play me.")) {
                    Label("Share your friend link", systemImage: "square.and.arrow.up").font(.headline).frame(maxWidth: .infinity, minHeight: 34)
                }
                .prominentCapsule()
                .listRowBackground(Color.clear).listRowInsets(EdgeInsets())
            }
        }
        .listSectionSpacing(Theme.s)
        Section {
            HStack(spacing: 4) {
                Text("@").foregroundStyle(.secondary).accessibilityHidden(true)
                TextField("username", text: $search)
                    .textInputAutocapitalization(.never).autocorrectionDisabled().submitLabel(.search).onSubmit(find)
                    .accessibilityLabel("Find by username")
                Button("Find", action: find).font(.headline).buttonStyle(.borderless).disabled(search.count < 3)
            }
            .frame(minHeight: 34)
        } footer: {
            Text(list.friends.isEmpty ? "Whoever opens your link becomes your friend. You can also add someone after you play them." : "Whoever opens your link becomes your friend.")
        }
    }

    private func request(_ person: Person) -> some View {
        HStack(spacing: Theme.s) {
            Button { shown = person } label: { PersonRow(avatar: person.avatar, name: person.name, note: person.handle ?? "Wants to be friends") }
                .buttonStyle(.plain)
            Button { attempt { _ = try await friends.remove(person) } } label: { Image(systemName: "xmark").frame(width: 44, height: 44) }
                .buttonStyle(.plain).glassCircle().accessibilityLabel("Decline \(person.name)")
            Button { attempt { _ = try await friends.add(person); FX.play(.found) } } label: {
                Image(systemName: "checkmark").foregroundStyle(Theme.onAccent).frame(width: 44, height: 44).background(Theme.accent, in: .circle)
            }
            .buttonStyle(.plain).accessibilityLabel("Accept \(person.name)")
        }
        .font(.body.weight(.bold))
    }

    private func row(_ person: Person, note: String) -> some View {
        Button { FX.play(.tap); shown = person } label: { PersonRow(avatar: person.avatar, name: person.name, note: note, symbol: "chevron.right") }
    }

    private func note(_ person: Person) -> String {
        [person.handle, person.points.map { "\($0.formatted()) points this week" }].compactMap(\.self).joined(separator: " · ")
    }

    private func find() {
        let name = search
        attempt {
            shown = try await friends.look("username", name)
            search = ""
        }
    }

    private func attempt(_ work: @escaping () async throws -> Void) {
        Task { do { try await work() } catch { problem = error.localizedDescription } }
    }
}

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
            else if let failure { ContentUnavailableView("Friend link", systemImage: "link", description: Text(failure)) }
            else { ProgressView() }
        }
        .presentationDetents([.medium, .large])
        .task { do { person = try await friends.look("code", link.id) } catch { failure = error.localizedDescription } }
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
    @State private var asking: Step?

    private enum Step { case report, block, remove }

    var body: some View {
        ScrollView {
            VStack(spacing: Theme.m) {
                AvatarView(index: person.avatar, size: 104).padding(.top, Theme.l)
                VStack(spacing: 2) {
                    Text(person.name).font(.title2.weight(.heavy)).fontDesign(.rounded).accessibilityAddTraits(.isHeader)
                    TitleText(avatar: person.avatar).font(.subheadline.weight(.semibold))
                    if let handle = person.handle { Text(handle).foregroundStyle(.secondary) }
                }
                actions.disabled(busy)
                if let problem { Text(problem).font(.subheadline).foregroundStyle(Theme.loss) }
                if person.relation != nil, ![.you, .blocked].contains(person.relation) {
                    HStack(spacing: Theme.l) {
                        Button("Report") { asking = .report }
                        Button("Block") { asking = .block }
                    }
                    .font(.subheadline.weight(.semibold)).foregroundStyle(.secondary).buttonStyle(.borderless).frame(minHeight: 44)
                }
            }
            .multilineTextAlignment(.center)
            .padding(.horizontal, Theme.l).padding(.bottom, Theme.m)
            .frame(maxWidth: 460).frame(maxWidth: .infinity)
        }
        .scrollBounceBehavior(.basedOnSize)
        .presentationDetents([.medium, .large])
        .presentationDragIndicator(.visible)
        .task {
            // Lists already know the relation. Rankings and results don't.
            guard code == nil else { return }
            do { person = try await friends.look("pid", person.pid) } catch { problem = error.localizedDescription }
        }
        .confirmationDialog("Report \(person.name)", isPresented: step(.report), titleVisibility: .visible) {
            ForEach(ReportReason.allCases) { reason in Button { run { try await friends.report(person, reason) } } label: { Text(reason.title) } }
        } message: { Text("We'll review it. You won't meet or hear from them again.") }
        .confirmationDialog("Block \(person.name)?", isPresented: step(.block), titleVisibility: .visible) {
            Button("Block", role: .destructive) { run { try await friends.block(person) } }
        } message: { Text("You won't be matched again, and they can't add or challenge you. We won't tell them.") }
        .confirmationDialog("Remove \(person.name)?", isPresented: step(.remove), titleVisibility: .visible) {
            Button("Remove friend", role: .destructive) { run { try await friends.remove(person) } }
        } message: { Text("You'll leave each other's friends lists. We won't tell them.") }
    }

    @ViewBuilder private var actions: some View {
        VStack(spacing: 10) {
            switch person.relation {
            case nil: if problem == nil { ProgressView().padding(Theme.m) }
            case .you: Text(code == nil ? "This is you." : "This is your own friend link. Send it to a friend.").foregroundStyle(.secondary)
            case .friend:
                Label("You're friends", systemImage: "person.fill.checkmark").font(.subheadline.weight(.semibold)).foregroundStyle(.secondary)
                TopicMenu(topic: $topic, any: "Anything", daily: false)
                PrimaryButton(title: "Challenge", systemImage: "paperplane.fill", action: challenge)
                SecondaryButton(title: "Remove friend") { asking = .remove }
            case .asking:
                Text("Wants to be friends").foregroundStyle(.secondary)
                PrimaryButton(title: "Accept", systemImage: "checkmark", action: add)
                SecondaryButton(title: "Decline") { run { try await friends.remove(person) } }
            case .asked:
                Text("Friend request sent").foregroundStyle(.secondary)
                SecondaryButton(title: "Cancel request") { run { try await friends.remove(person) } }
            case .blocked:
                Text("You blocked this player").foregroundStyle(.secondary)
                SecondaryButton(title: "Unblock") { run { try await friends.unblock(person) } }
            case .some(.none):
                PrimaryButton(title: code == nil ? "Add friend" : "Be friends", systemImage: "person.badge.plus", action: add)
            }
        }
    }

    private func step(_ step: Step) -> Binding<Bool> { Binding(get: { asking == step }, set: { if !$0, asking == step { asking = nil } }) }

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
                person = try await work()
                // Blocking the person you are with ends the match too.
                if person.relation == .blocked {
                    dismiss()
                    if game.state?.players.contains(where: { $0.pid == person.pid }) == true { game.leave() }
                }
            } catch { problem = error.localizedDescription }
        }
    }

    private func challenge() {
        dismiss()
        if game.isPresented { game.leave() }
        router.challenge = nil
        router.show(.create(mode: "friend", topic: topic == "all" ? "mixed" : topic, size: 7, difficulty: "climb", to: person.pid))
    }
}

/// Which friend gets this challenge, or a link for someone else.
struct ChallengeWhoSheet: View {
    @Environment(FriendStore.self) private var friends
    @Environment(\.dismiss) private var dismiss
    let start: (Person?) -> Void

    var body: some View {
        NavigationStack {
            List {
                Section {
                    ForEach(friends.list?.friends ?? []) { person in
                        Button { dismiss(); start(person) } label: { PersonRow(avatar: person.avatar, name: person.name, note: person.handle ?? "", symbol: "chevron.right") }
                    }
                } footer: { Text("You play first. They then get the same questions.") }
                Button("Someone else, with a link", systemImage: "link") { dismiss(); start(nil) }
            }
            .navigationTitle("Challenge a friend").navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } } }
        }
        .presentationDetents([.medium, .large])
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
    private func still(_ title: LocalizedStringKey, _ symbol: String) -> some View { capsule(title, symbol).background(.white.opacity(0.1), in: .capsule) }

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
