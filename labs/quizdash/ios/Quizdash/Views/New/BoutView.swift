import SwiftUI

/// The topic and how long the match is, beside the cross at the top of the versus screen.
struct MatchTag: View {
    @Environment(CatalogStore.self) private var catalog
    let topic: String
    let size: Int

    var body: some View {
        HStack(spacing: 10) {
            TopicSquare(topic: topic, size: 42)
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
    private var karate: Bool { FaceOff.karate(for: state.id, ready: ready) }

    private var ready: Bool { state.phase == .ready }

    var body: some View {
        VStack(spacing: 12) {
            VStack(spacing: 4) {
                if ready {
                    let them = state.players[state.opponent]
                    boxer(name: rival(them), about: BirdPortrait.billing(state.avatar(state.opponent)), label: "You against \(rival(them))") {
                        FaceOff(look: state.avatar(state.opponent), karate: karate, deadline: game.deadline)
                    }
                    .id("them")
                } else {
                    boxer(name: "Finding a player", about: "Could be anyone", label: "Finding a player") {
                        FaceOff(look: nil, karate: karate)
                    }
                    .id("maybe")
                }
                boxer(name: "You", about: BirdPortrait.billing(state.avatar(state.me)), label: "You") {
                    FaceOff(look: state.avatar(state.me), mine: true, karate: karate, deadline: ready ? game.deadline : nil)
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

    /// VS while looking, then the countdown, on a paper burst.
    private var mark: some View {
        TimelineView(.periodic(from: .now, by: 0.05)) { context in
            let beat = ready ? FaceOff.beat(game.deadline, context.date) : nil
            Text(beat.map { $0 == 0 ? "Go" : "\($0)" } ?? "VS").font(.system(size: beat == nil ? 32 : 42, weight: .black)).monospacedDigit()
                .contentTransition(.numericText(countsDown: true))
                .scaleEffect(beat == 0 ? 1.3 : 1)
                .background { ArtPicture(name: "bout-burst").frame(width: 116, height: 116).scaleEffect(beat == 0 ? 1.3 : 1) }
                .animation(reduceMotion ? nil : .snappy(duration: 0.2), value: beat)
        }
        .frame(width: 104, height: 104)
        .rotationEffect(.degrees(ready || !nudge ? 7 : -9))
        .scaleEffect(ready || !nudge ? 1 : 1.05)
        .accessibilityHidden(!ready)
        .allowsHitTesting(false)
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
