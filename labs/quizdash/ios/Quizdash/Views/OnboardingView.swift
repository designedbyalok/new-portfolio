import SwiftUI

/// Invites skip this screen and go directly to the requested game.
struct OnboardingView: View {
    static let key = "openedQuizdash"
    @AppStorage(OnboardingView.key) private var entered = false
    @Environment(GameModel.self) private var game
    @Environment(AccountStore.self) private var account
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var join = false
    @State private var signIn = false

    var body: some View {
        GeometryReader { g in
            ScrollView {
                VStack(spacing: 12) {
                    Text("Quizdash")
                        .font(.system(size: 30, weight: .black, design: .rounded)).italic()
                        .foregroundStyle(AccentTheme.current == .sunshine ? Color(hex: "#321906") : .white)
                        .shadow(color: .black.opacity(0.08), radius: 4, y: 2)
                    Spacer(minLength: 0)
                    Sunny().frame(height: min(420, max(146, g.size.height * 0.36)))
                    Spacer(minLength: 0)
                    VStack(spacing: 14) {
                        Text("Think fast.\nBeat your rival.")
                            .font(.system(size: min(54, g.size.width * 0.11), weight: .heavy, design: .rounded))
                            .tracking(-1.5).lineSpacing(-2)
                        Text("Pick a topic and challenge a friend.\nQuick, correct answers score the most.")
                            .font(.body).foregroundStyle(.primary.opacity(0.7))
                    }
                    .multilineTextAlignment(.center)
                    .padding(.horizontal)
                    Spacer(minLength: 8)
                    VStack(spacing: 12) {
                        PrimaryButton(title: "Play", systemImage: "play.fill") {
                            FX.play(.found)
                            withAnimation(reduceMotion ? nil : .smooth) { entered = true }
                        }
                        SecondaryButton(title: "Join with a code", systemImage: "ticket") { join = true }
                        Button { signIn = true } label: {
                            Text("Have an account? \(Text("Sign in").bold().foregroundStyle(.primary))")
                                .foregroundStyle(.primary.opacity(0.7))
                        }
                        .buttonStyle(.plain).font(.subheadline).frame(minHeight: 44)
                    }.padding(.horizontal, 26).frame(maxWidth: 440)
                }
                .padding(.top, 16).padding(.bottom, 8)
                .frame(maxWidth: .infinity, minHeight: g.size.height)
            }.scrollBounceBehavior(.basedOnSize)
        }
        .background { Sunrise().ignoresSafeArea() }
        .sheet(isPresented: $join) { JoinSheet() }
        .sheet(isPresented: $signIn) { SignInSheet() }
        .onChange(of: account.signedIn) { _, signedIn in if signedIn { entered = true } }
        .onChange(of: game.isPresented) { _, active in if active { entered = true } }
    }
}
