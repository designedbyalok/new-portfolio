import AuthenticationServices
import SwiftUI

/// First launch: the mascots face off over a moving gradient, three quick slides, then
/// Continue with Apple or play as a guest. Shown once.
struct OnboardingView: View {
    static let key = "onboarded"
    @Environment(AccountStore.self) private var account
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @AppStorage(OnboardingView.key) private var onboarded = false
    @State private var page = 0

    private let slides: [(title: String, detail: String, pills: [(String, String)])] = [
        ("Ten seconds. One winner.", "Head-to-head trivia where the first right answer scores.",
         [("bolt.fill", "Live duels"), ("timer", "10s rounds")]),
        ("Challenge anyone", "Send a link. They play the same questions whenever they like.",
         [("paperplane.fill", "Challenges"), ("link", "Invite links")]),
        ("Collect your medals", "Level up every topic, from flags to Formula 1 trivia.",
         [("medal.fill", "Milestones"), ("flame.fill", "Streaks")])
    ]

    var body: some View {
        VStack(spacing: 0) {
            Spacer(minLength: Theme.l)
            Mascots(reduceMotion: reduceMotion)
                .frame(height: 220)
            Spacer(minLength: Theme.l)
            TabView(selection: $page) {
                ForEach(slides.indices, id: \.self) { i in
                    VStack(spacing: Theme.m) {
                        Text(slides[i].title)
                            .font(.largeTitle.weight(.heavy)).fontDesign(.rounded)
                            .multilineTextAlignment(.center)
                        Text(slides[i].detail)
                            .font(.body).foregroundStyle(.secondary)
                            .multilineTextAlignment(.center)
                        HStack(spacing: Theme.s) {
                            ForEach(Array(slides[i].pills.enumerated()), id: \.offset) { j, pill in
                                GlowPill(color: AccentTheme.current.palette[(i + j) % 5]) {
                                    Label(pill.1, systemImage: pill.0).foregroundStyle(.primary)
                                }
                            }
                        }
                        .padding(.top, Theme.xs)
                    }
                    .padding(.horizontal, Theme.l)
                    .padding(.bottom, 44)
                    .tag(i)
                }
            }
            .tabViewStyle(.page(indexDisplayMode: .always))
            .frame(height: 290)
            .sensoryFeedback(.selection, trigger: page)
            VStack(spacing: 12) {
                SignInWithAppleButton(.continue, onRequest: account.prepare) { result in
                    account.complete(result)
                    if case .success = result { finish() }
                }
                .signInWithAppleButtonStyle(colorScheme == .dark ? .white : .black)
                .frame(height: 54)
                .clipShape(.capsule)
                Button("Play as guest") { finish() }
                    .font(.headline).fontDesign(.rounded)
                    .foregroundStyle(.primary)
                    .frame(maxWidth: .infinity, minHeight: 44)
            }
            .padding(.horizontal, Theme.l)
            .padding(.bottom, Theme.m)
        }
        .background { MeshBackground(strength: 1.4) }
    }

    private func finish() {
        FX.play(.found)
        withAnimation(.smooth) { onboarded = true }
    }
}

/// The two mascots bobbing toward each other with the bolt crackling between them.
private struct Mascots: View {
    let reduceMotion: Bool

    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 30, paused: reduceMotion)) { context in
            let t = reduceMotion ? 0 : context.date.timeIntervalSinceReferenceDate
            HStack(spacing: -10) {
                AvatarView(index: 0, size: 140)
                    .rotationEffect(.degrees(-8 + 3 * sin(t * 1.6)))
                    .offset(y: 8 * sin(t * 1.4))
                    .shadow(color: .purple.opacity(0.4), radius: 20, y: 10)
                Image(systemName: "bolt.fill")
                    .font(.system(size: 54, weight: .black))
                    .foregroundStyle(.yellow.gradient)
                    .shadow(color: .orange.opacity(0.8), radius: 14)
                    .scaleEffect(1 + 0.08 * sin(t * 5))
                    .zIndex(1)
                AvatarView(index: 1, size: 140)
                    .rotationEffect(.degrees(8 - 3 * sin(t * 1.6 + 1)))
                    .offset(y: 8 * sin(t * 1.4 + 1.5))
                    .shadow(color: .orange.opacity(0.4), radius: 20, y: 10)
            }
        }
        .accessibilityHidden(true)
    }
}
