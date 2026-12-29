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
            ScrollView { VStack(spacing: Theme.l) {
                Text("Enter the five-character code your friend shared. A match starts as soon as you join. A party waits for its host.")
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
                PrimaryButton(title: "Join", action: join)
                    .disabled(!valid)
                Spacer()
            }
            .padding(Theme.l) }
            .background(Theme.background)
            .navigationTitle("Join with code")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } } }
            .onAppear { focused = true }
        }
        .presentationDetents([.medium,.large])
    }

    private func join() {
        guard valid else { return }
        dismiss()
        game.join(code: code)
    }
}

// MARK: Challenges

struct ChallengesView: View {
    @Environment(ChallengeList.self) private var challenges
    @Environment(CatalogStore.self) private var catalog
    @Environment(Router.self) private var router

    private var yourTurn: [ChallengeSummary] { challenges.items.filter(\.yourTurn) }
    private var waiting: [ChallengeSummary] { challenges.items.filter { [.open, .waiting].contains($0.state) } }
    private var finished: [ChallengeSummary] { challenges.items.filter { $0.state == .done } }

    var body: some View {
        List {
            if challenges.items.isEmpty {
                ContentUnavailableView {
                    Label("No challenges yet", systemImage: "paperplane")
                } description: {
                    Text("Play a topic, then dare a friend to beat you. They get the same questions and play whenever they like.")
                } actions: {
                    PrimaryButton(title: "Pick a topic", systemImage: "square.grid.2x2.fill") { router.path = [.search] }
                }
                .listRowBackground(Color.clear)
            }
            section("Your turn", yourTurn)
            section("Waiting", waiting)
            section("Finished", finished)
        }
        .listStyle(.insetGrouped)
        .scrollContentBackground(.hidden)
        .background { MeshBackground(strength: 0.65) }
        .navigationTitle("Challenges")
        .refreshable { await challenges.refresh() }
        .task { await challenges.refresh() }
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
            CoverImage(path: catalog.quiz(item.topic)?.cover ?? "art/sunny.webp",
                       color: catalog.quiz(item.topic)?.color ?? "#ffb530", ratio: 1, radius: 10)
                .frame(width: 48)
            VStack(alignment: .leading, spacing: 2) {
                Text((item.rival?.name ?? item.to?.name).map { "vs \($0)" } ?? catalog.title(item.topic))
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
        case .play, .join: return ("Play", Theme.ink)
        case .waiting: return ("Waiting", .secondary)
        case .open: return (item.to?.declined == true ? "Declined" : item.to != nil ? "Sent" : item.mode == "open" ? "Matching" : "Not sent", .secondary)
        case .done:
            let me = item.me?.score ?? 0, them = item.rival?.score ?? 0
            return me > them ? ("Won \(me)–\(them)", Theme.win) : me < them ? ("Lost \(me)–\(them)", Theme.loss) : ("Draw", .secondary)
        default: return ("Closed", .secondary)
        }
    }
}

// MARK: Account

/// The signed-in account: who you are, sign out and delete.
struct AccountSection: View {
    @Environment(AccountStore.self) private var account
    @State private var confirmDelete = false

    var body: some View {
        @Bindable var account = account
        Section {
            if let user = account.account {
                LabeledContent("Signed in") {
                    Text(user.name).foregroundStyle(.secondary)
                }
                Button("Sign Out") { account.signOut() }
                Button("Delete Account", role: .destructive) { confirmDelete = true }
            }
        } header: {
            Text("Account")
        } footer: {
            Text("Your XP, awards, saved topics and challenges follow you to any device you sign in on.")
        }
        .confirmationDialog("Delete your account?", isPresented: $confirmDelete, titleVisibility: .visible) {
            Button("Delete Account", role: .destructive) { Task { await account.deleteAccount() } }
        } message: {
            Text("This removes your account, friends, username and challenges from Quizdash. Your guest profile stays on this device.")
        }
        .alert("Account", isPresented: Binding(get: { account.error != nil }, set: { if !$0 { account.error = nil } })) {
            Button("OK", role: .cancel) {}
        } message: {
            Text(account.error ?? "")
        }
    }
}
