import SwiftUI

/// What a player has done alone, kept on this device: the best score for each topic and length,
/// and the difficulty they reached, so the next game carries on from there.
enum SoloStore {
    static let clockKey = "soloClock"
    /// Whether solo games run against the clock. On unless switched off in a topic's match options.
    static var timed: Bool { UserDefaults.standard.object(forKey: clockKey) as? Bool ?? true }
    static func level(_ topic: String) -> String? { UserDefaults.standard.string(forKey: "solo.level." + topic) }

    /// Scores with the clock off are kept apart: they have no speed points.
    private static func bestKey(_ topic: String, _ size: Int, _ timed: Bool) -> String { "solo.best.\(topic).\(size)" + (timed ? "" : ".calm") }
    static func best(_ topic: String, size: Int, timed: Bool) -> Int { UserDefaults.standard.integer(forKey: bestKey(topic, size, timed)) }

    /// Keeps a finished game. Returns the best before it.
    static func finish(_ state: MatchState) -> Int {
        guard let solo = state.solo else { return 0 }
        let key = bestKey(state.topic, state.size, solo.timed), was = UserDefaults.standard.integer(forKey: key)
        UserDefaults.standard.set(max(was, state.players[state.me].score), forKey: key)
        UserDefaults.standard.set(solo.next, forKey: "solo.level." + state.topic)
        return was
    }
}

private let soloOrder = ["easy", "medium", "hard"]
private func soloRank(_ level: String?) -> Int { soloOrder.firstIndex(of: level ?? "") ?? 1 }

/// A game played alone: questions get harder after two right answers in a row and easier after a miss.
struct SoloMatchView: View {
    let state: MatchState

    var body: some View {
        switch state.phase {
        case .waiting, .ready: SoloReady(state: state)
        case .play, .reveal: SoloQuestion(state: state)
        case .end: SoloResult(state: state)
        }
    }
}

/// How hard the questions are now: one, two or three bars.
private struct LevelChip: View {
    let level: String

    var body: some View {
        HStack(spacing: 8) {
            HStack(alignment: .bottom, spacing: 3) {
                ForEach(0..<3, id: \.self) { i in
                    Capsule().frame(width: 5, height: CGFloat(6 + i * 4)).opacity(i <= soloRank(level) ? 1 : 0.28)
                }
            }
            Text(level.capitalized).font(.subheadline.weight(.bold))
        }
        .padding(.horizontal, 12).frame(minHeight: 32)
        .background(.arena.opacity(0.16), in: .capsule)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Difficulty: \(level.capitalized)")
    }
}

private struct SoloReady: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    let state: MatchState

    var body: some View {
        let solo = state.solo, timed = solo?.timed != false
        let best = SoloStore.best(state.topic, size: state.size, timed: timed)
        VStack(spacing: 16) {
            Spacer(minLength: 0)
            AvatarView(index: profile.avatar, size: 132)
            Text("Solo").font(.system(size: 54, weight: .black)).tracking(-1.5).accessibilityAddTraits(.isHeader)
            Group {
                if best > 0 { Text("Your best is \(Text(best, format: .number).bold()). Can you beat it?") }
                else { Text("Two right in a row and it gets harder. A miss makes it easier.") }
            }
            .font(.body).multilineTextAlignment(.center).foregroundStyle(.arena.opacity(0.9)).frame(maxWidth: 300)
            CountdownNumber(deadline: game.deadline)
                .foregroundStyle(.black)
                .frame(width: 104, height: 104)
                .background(.white, in: .card(34))
            HStack(spacing: 10) {
                LevelChip(level: solo?.level ?? "easy")
                Label(timed ? "Clock on" : "No clock", systemImage: timed ? "timer" : "infinity")
                    .font(.subheadline.weight(.bold))
                    .padding(.horizontal, 12).frame(minHeight: 32)
                    .background(.arena.opacity(0.16), in: .capsule)
            }
            Spacer(minLength: 0)
        }
        .foregroundStyle(.arena)
        .frame(maxWidth: .infinity)
    }
}

/// One row above the question: your score, a bar that fills toward your best, and how hard the questions are now.
private struct SoloHud: View {
    let state: MatchState
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let score = state.players[state.me].score, timed = state.solo?.timed != false
        let best = SoloStore.best(state.topic, size: state.size, timed: timed)
        let goal = max(1, best > 0 ? best : state.best), beaten = best > 0 && score > best
        let gain = state.phase == .reveal ? state.results.last?.points?.first ?? 0 : 0
        HStack(spacing: 12) {
            Text(score, format: .number)
                .font(.system(size: 27, weight: .heavy)).monospacedDigit()
                .contentTransition(.numericText(value: Double(score)))
                .animation(.snappy, value: score)
                .keyframeAnimator(initialValue: 1.0, trigger: score) { view, scale in view.scaleEffect(scale) } keyframes: { _ in
                    SpringKeyframe(reduceMotion ? 1 : 1.3, duration: 0.15)
                    SpringKeyframe(1, duration: 0.35, spring: .bouncy)
                }
                .accessibilityLabel("\(score) points")
            Capsule().fill(.arena.opacity(0.2)).frame(height: 10)
                .overlay(alignment: .leading) {
                    GeometryReader { g in
                        Capsule().fill(.arena).frame(width: max(10, g.size.width * min(1, Double(score) / Double(goal))))
                            .animation(reduceMotion ? nil : .spring(duration: 0.7, bounce: 0.35), value: score)
                    }
                }
                .overlay(alignment: .bottomLeading) {
                    if gain > 0 {
                        Text("+\(gain)")
                            .font(.subheadline.weight(.heavy)).foregroundStyle(Color(hex: "#15141a"))
                            .padding(.horizontal, 10).padding(.vertical, 3)
                            .background(.white, in: .capsule)
                            .offset(y: 34)
                            .transition(.scale(scale: 0.5).combined(with: .opacity))
                            .accessibilityHidden(true)
                    }
                }
                .animation(.spring(duration: 0.4, bounce: 0.45), value: gain)
                .accessibilityHidden(true)
            Label {
                Text(beaten ? "New best" : "\(goal)").monospacedDigit()
            } icon: {
                Image(systemName: best > 0 ? (beaten ? "trophy.fill" : "trophy") : "target")
                    .symbolEffect(.bounce, value: beaten)
            }
            .font(.subheadline.weight(.bold))
            .accessibilityLabel(beaten ? "New best. Your old best was \(best)" : best > 0 ? "Your best is \(best)" : "Out of \(goal)")
            LevelChip(level: state.solo?.level ?? "easy")
                .id(state.solo?.level)
                .transition(.scale(scale: 0.7).combined(with: .opacity))
        }
        .frame(height: 36)
        .animation(.spring(duration: 0.4, bounce: 0.4), value: state.solo?.level)
    }
}

private struct SoloQuestion: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let state: MatchState

    var body: some View {
        if let q = state.question {
            // The gap leaves room for the points that pop out under the bar.
            VStack(spacing: 24) {
                SoloHud(state: state)
                QuestionStage(question: q, caption: "Question \(state.turn + 1) of \(state.size)", quiz: catalog.quiz(q.topic),
                              double: state.turn == state.size - 1,
                              enabled: state.phase == .play, chosen: chosen,
                              reveal: state.phase == .reveal ? state.results.last?.key : nil,
                              note: AnyView(feedback)) { game.submit($0) }
                    .id(state.turn)
                    .transition(.question(reduceMotion))
                    .frame(maxHeight: .infinity)
            }
            .frame(maxHeight: .infinity)
            .padding(.bottom, Theme.xs)
            .foregroundStyle(.arena)
            .animation(.app(reduceMotion), value: state.turn)
        }
    }

    private var chosen: Answer? {
        if let c = state.choice { return .choice(c) }
        if let p = game.pending { return p }
        if state.phase == .reveal, let pick = state.results.last?.pick(state.me) { return Answer(pick) }
        return nil
    }

    @ViewBuilder private var feedback: some View {
        if state.phase == .reveal, let q = state.results.last, let solo = state.solo {
            let mine = q.pick(state.me), right = q.isCorrect(mine), shift = soloRank(solo.next) - soloRank(solo.level)
            Label {
                Text(right ? "Correct" + (shift > 0 ? ". Next one is harder" : "")
                           : (mine == nil ? "Out of time" : "Not quite") + (shift < 0 ? ". Next one is easier" : ""))
            } icon: {
                Image(systemName: right ? "checkmark.circle.fill" : "xmark.circle.fill")
            }
            .font(.subheadline.weight(.bold))
            .foregroundStyle(right ? Theme.winFill : Theme.lossFill)
            .verdict(true)
        } else if state.answered == true || game.pending != nil {
            Text("Answer locked in").font(.subheadline.weight(.bold)).foregroundStyle(.arena.opacity(0.8))
        } else {
            Color.clear
        }
    }
}

/// How the difficulty moved: a bar for each question, taller when it was harder, solid when you got it.
private struct SoloClimb: View {
    let rounds: [Round]
    let me: Int

    var body: some View {
        let top = rounds.map { soloRank($0.difficulty) }.max() ?? 0
        HStack(alignment: .bottom, spacing: 14) {
            HStack(alignment: .bottom, spacing: 6) {
                ForEach(Array(rounds.enumerated()), id: \.offset) { _, q in
                    RoundedRectangle(cornerRadius: 7, style: .continuous)
                        .fill(.arena.opacity(q.isCorrect(q.pick(me)) ? 1 : 0.25))
                        .frame(width: 22, height: CGFloat(16 + soloRank(q.difficulty) * 14))
                }
            }
            Text("Reached \(soloOrder[top].capitalized)").font(.subheadline.weight(.bold))
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("You reached \(soloOrder[top].capitalized)")
    }
}

private struct SoloResult: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(ProfileStore.self) private var profile
    let state: MatchState
    @State private var landed = false
    @State private var act = BirdAct(mood: "happy", move: nil)

    private var shareURL: URL {
        Config.publicSite.appending(path: state.topic == "mixed" ? "" : "quiz/\(state.topic)/")
            .appending(queryItems: [URLQueryItem(name: "play", value: "1"), URLQueryItem(name: "n", value: String(state.size))])
    }

    var body: some View {
        let score = state.players[state.me].score, was = game.soloWas
        let right = state.results.count { $0.isCorrect($0.pick(state.me)) }, share = Double(right) / Double(max(1, state.size))
        let beaten = score > was && score > 0
        ScrollView {
            VStack(spacing: 14) {
                BirdView(look: profile.avatar, act: act, whole: "yes", finale: share >= 0.7).frame(height: 190).zIndex(2).accessibilityHidden(true)
                Text(right == state.size ? "Perfect!" : share >= 0.7 ? "Nicely done" : share >= 0.4 ? "Good going" : "Good try")
                    .font(.system(size: 54, weight: .black)).tracking(-1.5)
                    .minimumScaleFactor(0.6).lineLimit(1)
                    .scaleEffect(landed || reduceMotion ? 1 : 0.4)
                    .accessibilityAddTraits(.isHeader)
                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    Text(landed ? score : 0, format: .number)
                        .font(.system(size: 56, weight: .black)).monospacedDigit()
                        .contentTransition(.numericText())
                    Text("points").font(.title3.weight(.bold))
                }
                .accessibilityElement(children: .ignore)
                .accessibilityLabel("\(score) points")
                Label(beaten && was > 0 ? "New best! You beat \(was)" : beaten ? "That’s your score to beat" : was > 0 ? "Your best is \(was)" : "Every right answer scores",
                      systemImage: beaten ? "trophy.fill" : "trophy")
                    .font(.subheadline.weight(.bold)).opacity(0.9)
                SoloClimb(rounds: state.results, me: state.me)
                if let record = game.lastRecord { Earnings(record: record, size: state.size, landed: landed) }
                Recap(rounds: state.results, me: state.me)
            }
            .padding(.vertical, Theme.m)
            .foregroundStyle(.arena)
        }
        .scrollIndicators(.hidden)
        .scrollBounceBehavior(.basedOnSize)
        .softTopEdge()
        .floatingBar {
            HStack(alignment: .top, spacing: 10) {
                PrimaryButton(title: "Play again") {
                    if state.closed == true { game.startSolo(topic: state.topic, size: state.size) } else { game.again() }
                }
                ShareLink(item: shareURL, message: Text("I scored \(score) playing \(catalog.title(state.topic)) solo. Can you beat that?")) {
                    Image(systemName: "square.and.arrow.up").font(.title3.weight(.semibold)).frame(width: 56, height: 56).contentShape(.circle)
                }
                .buttonStyle(PressScale()).glassCircle().foregroundStyle(.arena).accessibilityLabel("Share score")
            }
            .padding(.bottom, Theme.xs)
        }
        .onHill(birdHeight: 190, place: .after(share >= 0.7 || beaten && was > 0 ? 1 : share >= 0.4 ? 0 : -1))
        .overlay { if beaten && was > 0 { Confetti().ignoresSafeArea() } }
        .onAppear { act = share >= 0.7 || beaten && was > 0 ? BirdAct(turn: 1, mood: "happy", move: "dance") : share >= 0.4 ? BirdAct(turn: 1, mood: "happy", move: "wave") : BirdAct(turn: 1, mood: "wry", move: nil) }
        .onAppear { withAnimation(reduceMotion ? .easeInOut(duration: 0.2) : .spring(duration: 0.7, bounce: 0.45).delay(0.15)) { landed = true } }
    }
}
