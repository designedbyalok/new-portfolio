#if APPCLIP
import SwiftUI
import StoreKit

/// What a friend sees after tapping an invite link without the app installed:
/// the invite, a name, one button. Matches use the same screens as the app.
struct ClipHomeView: View {
    @Environment(Router.self) private var router
    @Environment(CatalogStore.self) private var catalog
    @Environment(GameModel.self) private var game
    @Environment(ProfileStore.self) private var profile
    @State private var showStore = false
    @FocusState private var nameFocused: Bool

    var body: some View {
        @Bindable var profile = profile
        VStack(spacing: Theme.l) {
            Spacer()
            cover
            VStack(spacing: Theme.s) { content }
                .multilineTextAlignment(.center)
            if needsName {
                TextField("Your name", text: $profile.name)
                    .focused($nameFocused)
                    .multilineTextAlignment(.center)
                    .font(.headline)
                    .textInputAutocapitalization(.words)
                    .submitLabel(.done)
                    .padding(.vertical, 14)
                    .background(Theme.fill, in: .capsule)
                    .onChange(of: profile.name) { _, new in if new.count > 18 { profile.name = String(new.prefix(18)) } }
            }
            Spacer()
            actions
            Button("Get the full app") { showStore = true }
                .font(.subheadline.weight(.semibold))
                .padding(.top, Theme.xs)
        }
        .frame(maxWidth: 480)
        .padding(.horizontal, Theme.l)
        .padding(.bottom, Theme.m)
        .frame(maxWidth: .infinity)
        .background { MeshBackground() }
        .scrollDismissesKeyboard(.immediately)
        .appStoreOverlay(isPresented: $showStore) { SKOverlay.AppClipConfiguration(position: .bottom) }
        .modifier(MatchNotice())
        // A finished room can't be joined again: offer a fresh match on the same topic instead.
        .onChange(of: game.isPresented) { _, presented in
            if !presented, game.lastRecord != nil, case .join(_, let topic, let size) = router.invite {
                router.invite = .play(topic: topic ?? "mixed", size: size ?? 7)
            }
        }
    }

    private var needsName: Bool {
        if case .join = router.invite { return true }
        return false
    }

    private var topic: String? {
        switch router.invite {
        case .join(_, let topic, _): topic
        case .play(let topic, _), .topic(let topic): topic
        case .challenge, .friend, .daily, nil: nil
        }
    }

    /// The topic's own illustration, or Dash when the invite isn't about one.
    @ViewBuilder private var cover: some View {
        if let topic {
            TopicSquare(topic: topic, size: 168)
        } else if let dash = Bundled.image(named: "sunny.webp") {
            Image(uiImage: dash).resizable().scaledToFit().frame(width: 188).accessibilityHidden(true)
        }
    }

    @ViewBuilder private var content: some View {
        switch router.invite {
        case .join(let code, let topic, let size):
            Text("You're invited to a duel").font(.title.weight(.bold))
            Text("\(catalog.title(topic ?? "mixed")) · \(size ?? 7) questions").font(.subheadline).foregroundStyle(.secondary)
            Text("Room \(code)").font(.subheadline.monospaced().weight(.semibold)).foregroundStyle(Theme.ink)
        case .challenge:
            Text("You've been challenged").font(.title.weight(.bold))
            Text("Same questions for both of you. Beat their answers to win.").font(.subheadline).foregroundStyle(.secondary)
        case .play(let topic, let size):
            Text("Can you beat that?").font(.title.weight(.bold))
            Text("\(catalog.title(topic)) · \(size) questions").font(.subheadline).foregroundStyle(.secondary)
        case .topic(let topic):
            Text(catalog.title(topic)).font(.title.weight(.bold))
            Text(catalog.quiz(topic)?.intro ?? "").font(.subheadline).foregroundStyle(.secondary)
        case .daily:
            Text("Today’s Daily Quiz").font(.title.weight(.bold))
            Text("The same questions for everyone, once a day.").font(.subheadline).foregroundStyle(.secondary)
        case .friend, nil:
            Text("Quizdash").font(.largeTitle.weight(.bold))
            Text("1v1 trivia. Open an invite link from a friend to join their match.").font(.subheadline).foregroundStyle(.secondary)
        }
    }

    @ViewBuilder private var actions: some View {
        VStack(spacing: 10) {
            switch router.invite {
            case .join(let code, let topic, _):
                PrimaryButton(title: "Join match", systemImage: "play.fill") { game.join(code: code, topic: topic) }
            case .challenge(let id):
                PrimaryButton(title: "Open challenge", systemImage: "play.fill") { router.challenge = .open(id) }
            case .play(let topic, let size):
                PrimaryButton(title: "Play", systemImage: "play.fill") { game.start(.random, topic: topic, size: size) }
                SecondaryButton(title: "Practice with Dash", systemImage: "sparkles") { game.start(.bot, topic: topic, size: size) }
            case .topic(let topic):
                PrimaryButton(title: "Play", systemImage: "play.fill") { game.start(.random, topic: topic, size: 7) }
                SecondaryButton(title: "Practice with Dash", systemImage: "sparkles") { game.start(.bot, topic: topic, size: 7) }
            case .daily:
                PrimaryButton(title: "Play today’s quiz", systemImage: "play.fill") { router.challenge = .daily }
            case .friend, nil:
                PrimaryButton(title: "Practice with Dash", systemImage: "sparkles") { game.start(.bot, topic: "mixed", size: 5) }
            }
        }
    }
}
#endif
