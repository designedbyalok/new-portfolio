import AuthenticationServices
import SwiftUI

// MARK: Join

struct JoinSheet: View {
    @Environment(GameModel.self) private var game
    @Environment(\.dismiss) private var dismiss
    @State private var code = ""
    @FocusState private var focused: Bool

    private var valid: Bool { code.range(of: "^[A-HJ-NP-Z2-9]{5}$", options: .regularExpression) != nil }

    var body: some View {
        NavigationStack {
            VStack(spacing: Theme.l) {
                Text("Enter the five-character code your friend shared. The match starts as soon as you join.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                TextField("ABCDE", text: $code)
                    .font(.system(.largeTitle, design: .monospaced, weight: .bold))
                    .multilineTextAlignment(.center)
                    .textInputAutocapitalization(.characters)
                    .autocorrectionDisabled()
                    .focused($focused)
                    .onChange(of: code) { _, new in code = String(new.uppercased().filter { $0.isLetter || $0.isNumber }.prefix(5)) }
                    .padding(.vertical, Theme.m)
                    .glassCard(radius: 18)
                    .submitLabel(.join)
                    .onSubmit(join)
                PrimaryButton(title: "Join match", action: join)
                    .disabled(!valid)
                Spacer()
            }
            .padding(Theme.l)
            .background(Theme.background)
            .navigationTitle("Join with code")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } } }
            .onAppear { focused = true }
        }
        .presentationDetents([.medium])
    }

    private func join() {
        guard valid else { return }
        dismiss()
        game.join(code: code)
    }
}

// MARK: Challenges tab

struct ChallengesView: View {
    @Environment(ChallengeList.self) private var challenges
    @Environment(CatalogStore.self) private var catalog
    @Environment(Router.self) private var router

    private var yourTurn: [ChallengeSummary] { challenges.items.filter { $0.state == .play } }
    private var waiting: [ChallengeSummary] { challenges.items.filter { [.open, .waiting].contains($0.state) } }
    private var finished: [ChallengeSummary] { challenges.items.filter { $0.state == .done } }

    var body: some View {
        NavigationStack {
            List {
                if challenges.items.isEmpty {
                    ContentUnavailableView {
                        Label("No challenges yet", systemImage: "paperplane")
                    } description: {
                        Text("Open a topic and choose Send a challenge. Your friend plays the same questions whenever they like.")
                    }
                    .listRowBackground(Color.clear)
                }
                section("Your turn", yourTurn)
                section("Waiting", waiting)
                section("Finished", finished)
            }
            .listStyle(.insetGrouped)
            .scrollContentBackground(.hidden)
            .background { MeshBackground(strength: 0.8) }
            .navigationTitle("Challenges")
            .refreshable { await challenges.refresh() }
            .task { await challenges.refresh() }
        }
    }

    @ViewBuilder private func section(_ title: String, _ items: [ChallengeSummary]) -> some View {
        if !items.isEmpty {
            Section(title) {
                ForEach(items) { item in
                    Button { router.challenge = .open(item.id) } label: { ChallengeRow(item: item) }
                }
            }
        }
    }
}

private struct ChallengeRow: View {
    @Environment(CatalogStore.self) private var catalog
    let item: ChallengeSummary

    var body: some View {
        HStack(spacing: Theme.m) {
            CoverImage(path: catalog.quiz(item.topic)?.cover ?? "art/duel.webp",
                       color: catalog.quiz(item.topic)?.color ?? "#6b4ddb", ratio: 1, radius: 10)
                .frame(width: 48)
            VStack(alignment: .leading, spacing: 2) {
                Text(item.rival.map { "vs \($0.name)" } ?? catalog.title(item.topic))
                    .font(.headline).foregroundStyle(Color(uiColor: .label))
                Text("\(catalog.title(item.topic)) · \(item.size) questions")
                    .font(.subheadline).foregroundStyle(Color(uiColor: .secondaryLabel))
            }
            Spacer()
            GlowPill(color: status.color) {
                Text(status.text).font(.caption.weight(.bold).monospacedDigit()).foregroundStyle(.primary)
            }
            .fixedSize()
        }
        .padding(.vertical, 2)
    }

    private var status: (text: String, color: Color) {
        switch item.state {
        case .play: return ("Play", Theme.accent)
        case .waiting: return ("Waiting", .secondary)
        case .open: return (item.mode == "open" ? "Matching" : "Not sent", .secondary)
        case .done:
            let me = item.me?.score ?? 0, them = item.rival?.score ?? 0
            return me > them ? ("Won \(me)–\(them)", Theme.win) : me < them ? ("Lost \(me)–\(them)", Theme.loss) : ("Draw", .secondary)
        default: return ("Closed", .secondary)
        }
    }
}

// MARK: Profile tab

struct ProfileView: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(CatalogStore.self) private var catalog
    private var played: [(quiz: Quiz, stats: TopicStats)] {
        catalog.quizzes.compactMap { q in profile.stats[q.id].map { (q, $0) } }
            .sorted { $0.stats.xp > $1.stats.xp }
    }

    var body: some View {
        @Bindable var profile = profile
        NavigationStack {
            Form {
                Section {
                    NavigationLink { CustomizeView() } label: {
                        HStack(spacing: Theme.m) {
                            AvatarView(index: profile.avatar, size: 64)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(profile.displayName).font(.title2.weight(.heavy)).fontDesign(.rounded)
                                Text("\(profile.history.count) matches · \(played.reduce(0) { $0 + $1.stats.xp }) XP")
                                    .font(.subheadline).foregroundStyle(.secondary)
                                Label("Customize", systemImage: "paintbrush.fill")
                                    .font(.subheadline.weight(.semibold))
                                    .foregroundStyle(Theme.accent)
                                    .padding(.top, 2)
                            }
                        }
                        .padding(.vertical, Theme.xs)
                    }
                }

                AccountSection()

                Section {
                    if played.isEmpty {
                        Text("Play a match to earn your first medal.").foregroundStyle(.secondary)
                    } else {
                        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: Theme.m), count: 3), spacing: Theme.l) {
                            ForEach(played, id: \.quiz.id) { entry in
                                let level = Level(xp: entry.stats.xp)
                                let tone = Color(hex: entry.quiz.color)
                                VStack(spacing: 6) {
                                    Medal(level: level.number,
                                          colors: [tone, AccentTheme.current.palette[0], AccentTheme.current.palette[2], tone.opacity(0.7)],
                                          progress: Double(level.progress) / 100, size: 92)
                                    Text("\(entry.stats.xp) XP").font(.caption2.weight(.semibold).monospacedDigit()).textCase(.uppercase).foregroundStyle(.secondary)
                                    Text(entry.quiz.title).font(.footnote.weight(.semibold)).lineLimit(1).minimumScaleFactor(0.8)
                                }
                                .accessibilityElement(children: .combine)
                            }
                        }
                        .padding(.vertical, Theme.s)
                    }
                } header: {
                    Text("Milestones")
                }

                if !profile.history.isEmpty {
                    Section("Recent matches") {
                        ForEach(profile.history.prefix(10)) { match in
                            let mine = match.players[match.me].score, theirs = match.players[1 - match.me].score
                            HStack {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(catalog.title(match.topic)).font(.subheadline.weight(.semibold))
                                    Text("vs \(match.players[1 - match.me].name) · \(match.date.formatted(.relative(presentation: .named)))")
                                        .font(.caption).foregroundStyle(.secondary)
                                }
                                Spacer()
                                Text("\(mine)–\(theirs)")
                                    .font(.subheadline.weight(.semibold).monospacedDigit())
                                    .foregroundStyle(mine > theirs ? Theme.win : mine < theirs ? Theme.loss : .secondary)
                            }
                        }
                    }
                }
            }
            .scrollContentBackground(.hidden)
            .background { MeshBackground(strength: 0.8) }
            .navigationTitle("Profile")
        }
    }
}

// MARK: Account

/// Sign in with Apple to keep progress and challenges across devices, or sign out and delete.
struct AccountSection: View {
    @Environment(AccountStore.self) private var account
    @Environment(\.colorScheme) private var colorScheme
    @State private var confirmDelete = false

    var body: some View {
        @Bindable var account = account
        Section {
            if let user = account.account {
                LabeledContent("Signed in with Apple") {
                    Text(user.name).foregroundStyle(.secondary)
                }
                Button("Sign Out") { account.signOut() }
                Button("Delete Account", role: .destructive) { confirmDelete = true }
            } else {
                SignInWithAppleButton(.signIn, onRequest: account.prepare, onCompletion: account.complete)
                    .signInWithAppleButtonStyle(colorScheme == .dark ? .white : .black)
                    .frame(height: 50)
                    .listRowInsets(EdgeInsets())
                    .listRowBackground(Color.clear)
                    .disabled(account.busy)
            }
        } header: {
            Text("Account")
        } footer: {
            Text(account.signedIn
                 ? "Your XP, saved topics and challenges follow you to any device you sign in on."
                 : "Sign in to keep your XP, saved topics and challenges on all your devices. Quizdash only asks for your name.")
        }
        .confirmationDialog("Delete your account?", isPresented: $confirmDelete, titleVisibility: .visible) {
            Button("Delete Account", role: .destructive) { Task { await account.deleteAccount() } }
        } message: {
            Text("This removes your account and its challenges from Quizdash. Progress on this device stays.")
        }
        .alert("Account", isPresented: Binding(get: { account.error != nil }, set: { if !$0 { account.error = nil } })) {
            Button("OK", role: .cancel) {}
        } message: {
            Text(account.error ?? "")
        }
    }
}
