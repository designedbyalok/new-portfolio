import SwiftUI

/// The first thing you see: Dash hops in over the brand colour with the name underneath,
/// then the whole card lifts away and Home is already there behind it. Runs once per launch; a tap skips it.
struct SplashView: View {
    /// The picture has landed and holds still: a good moment for heavy work behind it.
    let settled: () -> Void
    let done: () -> Void
    @State private var landed = false
    @State private var named = false
    @State private var lifted = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        GeometryReader { g in
            ZStack {
                Color("LaunchBackground")
                VStack(spacing: 14) {
                    if let portrait = Bundled.image(named: "sunny.webp") {
                        Image(uiImage: portrait).resizable().scaledToFit()
                            .frame(width: 150, height: 150)
                            .scaleEffect(landed || reduceMotion ? 1 : 0.3, anchor: .bottom)
                            .offset(y: landed || reduceMotion ? 0 : 60)
                    }
                    Text("Quizdash")
                        .font(.system(size: 46, weight: .black)).tracking(-1.5)
                        .foregroundStyle(Color(hex: "#301a04"))
                        .scaleEffect(named || reduceMotion ? 1 : 0.5)
                        .opacity(named || reduceMotion ? 1 : 0)
                }
            }
            .offset(y: lifted && !reduceMotion ? -g.size.height - 60 : 0)
            .opacity(lifted && reduceMotion ? 0 : 1)
        }
        .ignoresSafeArea()
        .contentShape(.rect)
        .onTapGesture { finish() }
        .accessibilityHidden(true)
        .task {
            withAnimation(.spring(duration: 0.6, bounce: 0.5)) { landed = true }
            try? await Task.sleep(for: .seconds(0.12))
            withAnimation(.spring(duration: 0.45, bounce: 0.4)) { named = true }
            try? await Task.sleep(for: .seconds(0.6))
            settled()
            // Counts from when Home is up, so the opening never stutters.
            try? await Task.sleep(for: .seconds(0.35))
            finish()
        }
    }

    private func finish() {
        guard !lifted else { return }
        settled()
        withAnimation(reduceMotion ? .easeOut(duration: 0.25) : .easeIn(duration: 0.34)) { lifted = true } completion: { done() }
    }
}
