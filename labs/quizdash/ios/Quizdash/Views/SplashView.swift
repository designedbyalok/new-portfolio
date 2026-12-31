import SwiftUI

/// The first thing you see: the sun bursts open, the hills roll up and Dash pops out from behind one as the name bounces in.
/// Then the picture lifts away and Home is already there, or it fades into the welcome, which happens in the same place.
/// Runs once per launch; a tap skips it.
struct SplashView: View {
    /// How far down the top of the hill is. The welcome keeps it there.
    static let ground: CGFloat = 0.54
    /// The welcome comes next.
    var welcoming = false
    /// The picture has landed: a good moment for heavy work behind it.
    let settled: () -> Void
    let done: () -> Void
    @State private var up = false
    @State private var dash = false
    @State private var named = false
    @State private var lifted = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        GeometryReader { g in
            let ground = g.size.height * Self.ground, size = min(76, g.size.width * 0.185)
            ZStack {
                Color("LaunchBackground")
                DashWorld(up: up, ground: ground, dash: dash)
                HStack(spacing: 0) {
                    ForEach(Array("Quizdash".enumerated()), id: \.offset) { i, letter in
                        Text(String(letter))
                            .rotationEffect(.degrees(i.isMultiple(of: 2) ? -3 : 3))
                            .offset(y: i.isMultiple(of: 2) ? 2 : -3)
                            .scaleEffect(named || reduceMotion ? 1 : 0.1, anchor: .bottom)
                            .opacity(named || reduceMotion ? 1 : 0)
                            .animation(.spring(duration: 0.5, bounce: 0.55).delay(Double(i) * 0.045), value: named)
                    }
                }
                .font(.system(size: size, weight: .black)).tracking(-size * 0.04)
                .foregroundStyle(Color(hex: "#fff6e2"))
                .shadow(color: Color(hex: "#053824"), radius: 0, y: size * 0.075)
                .position(x: g.size.width / 2, y: ground + (g.size.height - ground) * 0.44)
            }
            .offset(y: lifted && !reduceMotion && !welcoming ? -g.size.height - 60 : 0)
            // Fades as one picture, so nothing behind something else shows through.
            .compositingGroup()
            .opacity(lifted && (reduceMotion || welcoming) ? 0 : 1)
        }
        .ignoresSafeArea()
        .contentShape(.rect)
        .onTapGesture { finish() }
        .accessibilityHidden(true)
        .task {
            up = true
            FX.prepare()
            try? await Task.sleep(for: .seconds(0.42))
            dash = true
            // Timed to Dash, then to the letters. Not if a link has already moved you on, or you tapped to skip.
            if !Task.isCancelled && !lifted { FX.play(.launch) }
            try? await Task.sleep(for: .seconds(0.2))
            named = true
            try? await Task.sleep(for: .seconds(0.95))
            settled()
            // Counts from when Home is up, so the opening never stutters.
            try? await Task.sleep(for: .seconds(0.9))
            finish()
        }
    }

    private func finish() {
        guard !lifted else { return }
        settled()
        withAnimation(reduceMotion || welcoming ? .easeOut(duration: 0.4) : .easeIn(duration: 0.36)) { lifted = true } completion: { done() }
    }
}
