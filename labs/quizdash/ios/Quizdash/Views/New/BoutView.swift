import SwiftUI

/// One player's bird on its tilted band of colour, with streaks rushing past. The same look as `.boxer` in public/home.css.
struct FighterView: View {
    var look = 0
    var mine = false
    /// Outlines of who it might be, one after another, while nobody has turned up.
    var maybe = false
    /// Charges in from the side.
    var crash = false
    /// Changes when the other player arrives, so yours takes the knock.
    var jolt = 0
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var here = false
    @State private var breath = false

    private static let guesses = [0, Look.kindBase, 96, Look.kindBase + 108, 48, Look.kindBase + 24]
    private let tilt: CGFloat = 24

    var body: some View {
        GeometryReader { g in
            let rise = min(92, max(34, g.size.height * 0.22)), w = g.size.width, h = g.size.height
            let band = maybe ? Color(hex: "#3a393e") : BirdPortrait.band(look)
            let edge = maybe ? Color(hex: "#242328") : band.mix(with: .white, by: 0.52)
            ZStack(alignment: .top) {
                Lip(tilt: tilt).fill(edge).frame(height: h - rise).offset(y: rise)
                felt(band).frame(height: h - rise - 42).offset(y: rise + 20)
                Group {
                    if maybe {
                        TimelineView(.periodic(from: .now, by: 0.9)) { context in
                            let n = Int(context.date.timeIntervalSinceReferenceDate / 0.9) % Self.guesses.count
                            bird(Self.guesses[n]).colorMultiply(.black).opacity(0.55)
                        }
                    } else { bird(look) }
                }
                .frame(width: w, height: h - 22)
                .clipShape(Floor(tilt: tilt))
                .keyframeAnimator(initialValue: 0.0, trigger: jolt) { view, x in view.offset(x: x) } keyframes: { _ in
                    LinearKeyframe(0, duration: 0.26)
                    LinearKeyframe(reduceMotion ? 0 : 10, duration: 0.1)
                    LinearKeyframe(reduceMotion ? 0 : -6, duration: 0.13)
                    SpringKeyframe(0, duration: 0.2)
                }
            }
            .frame(width: w, height: h, alignment: .top)
            .offset(x: here || reduceMotion ? 0 : (mine ? w : -w) * 1.1)
        }
        .onAppear {
            guard !reduceMotion else { return }
            withAnimation(crash ? .spring(duration: 0.42, bounce: 0.28) : .spring(duration: 0.5, bounce: 0.3)) { here = true }
            withAnimation(.easeInOut(duration: 1.1).repeatForever(autoreverses: true)) { breath = true }
        }
        .accessibilityHidden(true)
    }

    @ViewBuilder private func bird(_ n: Int) -> some View {
        if let image = BirdPortrait.fighter(n) {
            Image(uiImage: image).resizable().scaledToFit()
                .scaleEffect(x: breath ? 1.012 : 1, y: breath ? 1.03 : 1, anchor: .bottom)
                .scaleEffect(x: mine ? -1 : 1)
                .frame(maxHeight: .infinity, alignment: .bottom)
        }
    }

    /// The coloured band itself, with lighter streaks going by.
    private func felt(_ colour: Color) -> some View {
        TimelineView(.animation(minimumInterval: 1 / 60, paused: reduceMotion)) { context in
            let t = context.date.timeIntervalSinceReferenceDate
            Canvas { c, size in
                c.fill(Path(CGRect(origin: .zero, size: size)), with: .color(colour))
                guard !reduceMotion else { return }
                for (top, tall, seconds, delay) in [(0.22, 26.0, 1.5, 0.0), (0.37, 7.0, 1.5, 0.5), (0.63, 32.0, 1.9, 0.9), (0.82, 8.0, 1.5, 0.2)] {
                    let part = ((t + delay) / seconds).truncatingRemainder(dividingBy: 1), long = size.width * 0.46
                    let x = size.width - part * (size.width + long)
                    var streak = c
                    streak.translateBy(x: x, y: size.height * top)
                    streak.rotate(by: .degrees(-3.4))
                    streak.fill(Path(CGRect(x: 0, y: 0, width: long, height: tall)),
                                with: .linearGradient(Gradient(colors: [.white.opacity(0), .white.opacity(0.44)]), startPoint: .zero, endPoint: CGPoint(x: long, y: 0)))
                }
            }
        }
        .scaleEffect(x: mine ? -1 : 1)
        .clipShape(Felt(tilt: tilt))
    }

    private struct Felt: Shape {
        let tilt: CGFloat
        nonisolated func path(in r: CGRect) -> Path {
            Path { $0.addLines([CGPoint(x: 0, y: tilt), CGPoint(x: r.maxX, y: 0), CGPoint(x: r.maxX, y: r.maxY - tilt), CGPoint(x: 0, y: r.maxY)]); $0.closeSubpath() }
        }
    }
    /// The paler edge, with a jag where the two halves of the screen split.
    private struct Lip: Shape {
        let tilt: CGFloat
        nonisolated func path(in r: CGRect) -> Path {
            Path { $0.addLines([CGPoint(x: 0, y: tilt), CGPoint(x: r.maxX, y: 0), CGPoint(x: r.maxX, y: r.maxY - tilt + 8), CGPoint(x: r.maxX * 0.53, y: r.maxY - 3),
                                CGPoint(x: r.maxX * 0.545, y: r.maxY - 16), CGPoint(x: 0, y: r.maxY)]); $0.closeSubpath() }
        }
    }
    private struct Floor: Shape {
        let tilt: CGFloat
        nonisolated func path(in r: CGRect) -> Path {
            Path { $0.addLines([.zero, CGPoint(x: r.maxX, y: 0), CGPoint(x: r.maxX, y: r.maxY - tilt), CGPoint(x: 0, y: r.maxY)]); $0.closeSubpath() }
        }
    }
}

/// The topic and how long the match is, beside the cross at the top of the versus screen.
struct MatchTag: View {
    @Environment(CatalogStore.self) private var catalog
    let topic: String
    let size: Int

    var body: some View {
        HStack(spacing: 10) {
            // The ring keeps it visible on a ground of its own colour.
            TopicSquare(topic: topic, size: 42).overlay(RoundedRectangle.card(13).strokeBorder(.arena.opacity(0.4), lineWidth: 2))
            VStack(alignment: .leading, spacing: 1) {
                Text(catalog.title(topic).titleCased).font(.system(size: 17, weight: .heavy)).tracking(-0.3).lineLimit(1)
                Text("\(size) questions").font(.system(size: 13.5, weight: .semibold)).foregroundStyle(.secondary)
            }
            Spacer(minLength: 0)
        }
        .accessibilityElement(children: .combine)
    }
}

extension MatchState {
    /// Two players squaring up: looking for someone, or counting down.
    var isBout: Bool { !isParty && !isSolo && (phase == .ready || phase == .waiting && mode == .random) }
}

/// Two birds squaring up. The same screen looks for a player and counts down, so yours holds
/// its ground while the rival charges in.
struct BoutView: View {
    @Environment(GameModel.self) private var game
    @Environment(Router.self) private var router
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let state: MatchState
    @State private var nudge = false

    private var ready: Bool { state.phase == .ready }

    var body: some View {
        VStack(spacing: 12) {
            VStack(spacing: 4) {
                if ready {
                    let them = state.players[state.opponent]
                    boxer(name: rival(them), about: BirdPortrait.billing(state.avatar(state.opponent)), label: "You against \(rival(them))") {
                        FighterView(look: state.avatar(state.opponent), crash: true)
                    }
                    .id("them")
                } else {
                    boxer(name: "Finding a player", about: "Could be anyone", label: "Finding a player") {
                        FighterView(maybe: true)
                    }
                    .id("maybe")
                }
                boxer(name: "You", about: BirdPortrait.billing(state.avatar(state.me)), label: "You") {
                    FighterView(look: state.avatar(state.me), mine: true, jolt: ready ? 1 : 0)
                }
            }
            .padding(.horizontal, -(Theme.m + 4))
            .overlay(alignment: .trailing) { mark.offset(y: 22) }
            if !ready {
                VStack(spacing: 8) {
                    Text("Don’t want to wait?").font(.system(size: 14, weight: .semibold)).foregroundStyle(.secondary)
                    skip("Play a practice bot", "Start now. Not ranked", "cpu") { game.practice() }
                    skip("Play now, get matched later", "The next player gets your questions", "clock") {
                        let (topic, size) = (state.topic, state.size)
                        game.leave()
                        router.show(.create(mode: "open", topic: topic, size: size, difficulty: game.difficulty))
                    }
                }
                .transition(.opacity)
            }
        }
        .padding(.bottom, Theme.s)
        .foregroundStyle(.white)
        .onAppear { withAnimation(reduceMotion ? nil : .easeInOut(duration: 1.1).repeatForever(autoreverses: true)) { nudge = true } }
    }

    /// VS while looking, then the countdown.
    private var mark: some View {
        Group {
            if ready { CountdownNumber(deadline: game.deadline) } else { Text("VS").font(.system(size: 31, weight: .black)) }
        }
        .foregroundStyle(Color(hex: "#15141a"))
        .frame(width: 78, height: 78)
        .background(Theme.accent, in: .card(28))
        .background(Theme.accent.mix(with: .black, by: 0.35), in: RoundedRectangle.card(28).offset(y: 5))
        .rotationEffect(.degrees(ready || !nudge ? 7 : -9))
        .scaleEffect(ready || !nudge ? 1 : 1.05)
        .accessibilityHidden(!ready)
    }

    private func boxer<Bird: View>(name: String, about: String, label: String, @ViewBuilder bird: () -> Bird) -> some View {
        VStack(spacing: 1) {
            bird().frame(maxWidth: .infinity, maxHeight: .infinity)
            Text(name).font(.system(size: 30, weight: .heavy)).tracking(-1.2).lineLimit(1).minimumScaleFactor(0.6)
                .padding(.top, 8).padding(.horizontal, Theme.m)
            // Holds its line while the words arrive.
            Text(about.isEmpty ? " " : about).font(.system(size: 16, weight: .bold)).foregroundStyle(.secondary).lineLimit(1)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label)
    }

    private func skip(_ name: String, _ note: String, _ symbol: String, action: @escaping () -> Void) -> some View {
        Button { FX.play(.tap); action() } label: {
            HStack(spacing: 12) {
                Image(systemName: symbol).font(.system(size: 18, weight: .semibold))
                    .frame(width: 42, height: 42).background(.white.opacity(0.12), in: .circle)
                VStack(alignment: .leading, spacing: 1) {
                    Text(name).font(.system(size: 16.5, weight: .bold))
                    Text(note).font(.system(size: 13.5)).foregroundStyle(.secondary)
                }
                Spacer(minLength: 0)
                Image(systemName: "chevron.right").font(.system(size: 15, weight: .semibold)).opacity(0.6)
            }
            .padding(.leading, 10).padding(.trailing, 12).padding(.vertical, 10)
            .background(.white.opacity(0.09), in: .card(20))
            .contentShape(.card(20))
        }
        .buttonStyle(PressScale())
    }
}
