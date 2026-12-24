import SwiftUI

/// The rivals crash together over the launch color, then the screen splits along the versus
/// slant and Home is already there behind it. Runs once per launch; a tap skips it.
struct SplashView: View {
    /// The picture has landed and holds still: a good moment for heavy work behind it.
    let settled: () -> Void
    let done: () -> Void
    @State private var met = false
    @State private var hit = false
    @State private var open = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        GeometryReader { g in
            ZStack {
                ForEach([true, false], id: \.self) { top in
                    SplashArt(met: met || reduceMotion, hit: hit && !reduceMotion)
                        .clipShape(Slant(top: top))
                        .offset(y: open && !reduceMotion ? g.size.height * (top ? -0.62 : 0.62) : 0)
                }
            }
            .opacity(open && reduceMotion ? 0 : 1)
        }
        .ignoresSafeArea()
        .contentShape(.rect)
        .onTapGesture { finish() }
        .accessibilityHidden(true)
        .task {
            withAnimation(.easeIn(duration: 0.28)) { met = true }
            try? await Task.sleep(for: .seconds(0.28))
            withAnimation(.spring(duration: 0.5, bounce: 0.55)) { hit = true }
            try? await Task.sleep(for: .seconds(0.5))
            settled()
            // Counts from when Home is up, so the opening never stutters.
            try? await Task.sleep(for: .seconds(0.35))
            finish()
        }
    }

    private func finish() {
        guard !open else { return }
        settled()
        withAnimation(reduceMotion ? .easeOut(duration: 0.25) : .easeIn(duration: 0.36)) { open = true } completion: { done() }
    }
}

private struct SplashArt: View {
    let met: Bool
    /// The squash and spring back when they collide.
    let hit: Bool
    /// Where the bolt between the rivals sits across the art.
    private let seam: CGFloat = 0.725

    var body: some View {
        GeometryReader { g in
            let w = g.size.width, height = w * 0.68, art = height * 3
            ZStack {
                Color("LaunchBackground")
                ForEach([-1.0, 1.0], id: \.self) { side in
                    ArtImage(path: "art/duel.webp")
                        .frame(width: art, height: height)
                        .mask(alignment: side < 0 ? .leading : .trailing) {
                            // The feathered edges overlap, so the join never shows.
                            LinearGradient(colors: [.white, .clear], startPoint: side < 0 ? UnitPoint(x: 0.94, y: 0.5) : UnitPoint(x: 0.16, y: 0.5),
                                           endPoint: side < 0 ? .trailing : .leading)
                                .frame(width: art * ((side < 0 ? seam : 1 - seam) + 0.02))
                        }
                        .offset(x: art * (0.5 - seam) + (met ? 0 : side * w * 0.75))
                }
                .scaleEffect(hit ? 1.08 : 1)
                .mask {
                    LinearGradient(stops: [.init(color: .clear, location: 0), .init(color: .white, location: 0.2),
                                           .init(color: .white, location: 0.7), .init(color: .clear, location: 1)],
                                   startPoint: .top, endPoint: .bottom)
                        .frame(width: art * 2)
                }
                Text("Quizdash")
                    .font(.system(size: min(64, w * 0.155), weight: .black, design: .rounded)).italic()
                    .foregroundStyle(.white)
                    .scaleEffect(met ? 1 : 0.5).opacity(met ? 1 : 0)
                    .offset(y: height * 0.62)
            }
            .frame(width: w, height: g.size.height)
            .clipped()
        }
    }
}
