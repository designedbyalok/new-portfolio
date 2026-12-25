import SwiftUI

/// A single entry screen. Invites go directly to the requested game.
struct OnboardingView: View {
    static let key = "openedQuizdash"
    @AppStorage(OnboardingView.key) private var entered = false
    @Environment(GameModel.self) private var game
    @State private var join = false
    @State private var signIn = false
    @Environment(AccountStore.self) private var account
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        GeometryReader { g in
            ScrollView {
                VStack(spacing: 18) {
                    Text("Quizdash").font(.system(size: 31, weight: .black, design: .rounded)).italic()
                    Spacer(minLength: 10)
                    Color.clear.frame(height: min(340, max(158, g.size.height * 0.36)))
                        .overlay {
                            GeometryReader { box in
                                let h = max(box.size.height, box.size.width / 1.65)
                                ArtImage(path: "art/duel.webp")
                                    .frame(width: 3 * h, height: h)
                                    .position(x: box.size.width / 2 - h * 0.66, y: box.size.height / 2)
                            }
                        }
                        .clipped()
                        .mask(LinearGradient(stops: [.init(color: .clear, location: 0), .init(color: .black, location: 0.18), .init(color: .black, location: 0.72), .init(color: .clear, location: 1)], startPoint: .top, endPoint: .bottom))
                        .accessibilityHidden(true)
                    VStack(spacing: 12) {
                        Text("Think fast.\nBeat your rival.").font(.system(.largeTitle, design: .rounded, weight: .black))
                        Text("Pick a topic and challenge a friend.\nFirst correct answer wins the point.")
                            .font(.body).foregroundStyle(.white.opacity(0.78))
                    }.multilineTextAlignment(.center).padding(.horizontal)
                    Spacer(minLength: 12)
                    VStack(spacing: 12) {
                        Button {
                            FX.play(.found)
                            withAnimation(reduceMotion ? nil : .smooth) { entered = true }
                        } label: {
                            Label("Play", systemImage: "play.fill").font(.headline).frame(maxWidth: .infinity).frame(height: 56)
                        }.foregroundStyle(Color(hex: "#2a1560")).background(.white, in: Capsule())
                        Button("Join with a code") { join = true }
                            .font(.headline).frame(maxWidth: .infinity).frame(height: 50)
                            .background(.ultraThinMaterial, in: Capsule())
                        Button { signIn = true } label: {
                            Text("Have an account? \(Text("Sign in").bold().foregroundStyle(.white))").foregroundStyle(.white.opacity(0.7))
                        }
                        .font(.subheadline).frame(minHeight: 44)
                    }.buttonStyle(.plain).padding(.horizontal, 26).frame(maxWidth: 410)
                }
                .foregroundStyle(.white).padding(.vertical, 22)
                .frame(minHeight: g.size.height)
            }.scrollBounceBehavior(.basedOnSize)
        }
        .background(LinearGradient(colors: [Color(hex: "#201049"),Color(hex: "#120e20"),Color(hex: "#0c0c10")],startPoint: .top,endPoint: .bottom).ignoresSafeArea())
        .environment(\.colorScheme, .dark)
        .sheet(isPresented: $join) { JoinSheet() }
        .sheet(isPresented: $signIn) { SignInSheet() }
        .onChange(of: account.signedIn) { _, signedIn in if signedIn { entered = true } }
        .onChange(of: game.isPresented) { _, active in if active { entered = true } }
    }
}
