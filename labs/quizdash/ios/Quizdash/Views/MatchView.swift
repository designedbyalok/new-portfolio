import SwiftUI
#if APPCLIP
import StoreKit
#endif

/// Full-screen live match. Each phase reads only the state it needs.
struct MatchView: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    /// Mixed matches take the color of the current question's topic.
    private var tint: Color {
        let topic = game.state?.question?.topic ?? game.state?.topic
        return topic.flatMap(catalog.quiz).map { Color(hex: $0.color) } ?? Theme.accent
    }

    var body: some View {
        GeometryReader { proxy in
            let island = Island.frame(screenWidth: proxy.size.width, topInset: proxy.safeAreaInsets.top)
            VStack(spacing: 0) {
                if let island {
                    // On iPhones with a Dynamic Island the top band wraps around it.
                    IslandBand(island: island,
                               deadline: inQuestion ? game.deadline : nil,
                               timerActive: game.state?.phase == .play,
                               ripples: game.state?.phase == .waiting || game.state == nil,
                               close: { game.leave() }) {
                        if inQuestion, let s = game.state { ScorePip(state: s, index: s.me) }
                    } trailing: {
                        if inQuestion, let s = game.state { ScorePip(state: s, index: s.opponent, trailing: true) }
                    }
                } else {
                    TopBar(deadline: game.deadline, timerActive: game.state?.phase == .play, showTimer: inQuestion) { game.leave() }
                }
                Group {
                    if let state = game.state {
                        switch state.phase {
                        case .waiting: WaitingView(state: state)
                        case .ready: ReadyView(state: state)
                        case .play, .reveal: QuestionView(state: state, scoresInIsland: island != nil)
                        case .end: ResultView(state: state)
                        }
                    } else {
                        VStack(spacing: Theme.m) {
                            ProgressView().controlSize(.large)
                            Text("Connecting…").font(.headline).foregroundStyle(.secondary)
                        }
                        .frame(maxHeight: .infinity)
                    }
                }
                .frame(maxWidth: 560)
                .padding(.horizontal, Theme.m + 4)
            }
            .ignoresSafeArea(.container, edges: island == nil ? [] : .top)
        }
        .background(GameBackground(tint: tint))
        .gameStatusBarHidden()
        .overlay(alignment: .top) {
            if game.reconnecting {
                Label("Connection lost. Rejoining…", systemImage: "wifi.exclamationmark")
                    .font(.subheadline.weight(.medium))
                    .padding(.horizontal, Theme.m).padding(.vertical, 10)
                    .background(.regularMaterial, in: .capsule)
                    .padding(.top, Theme.xl)
                    .transition(.move(edge: .top).combined(with: .opacity))
            }
        }
        .animation(.app(reduceMotion), value: game.state?.phase)
        .animation(.app(reduceMotion), value: game.reconnecting)
        .sensoryFeedback(trigger: game.state?.phase) { _, phase in
            switch phase {
            case .ready: .impact(weight: .medium)
            case .play: .impact(weight: .light)
            default: nil
            }
        }
    }

    private var inQuestion: Bool { game.state.map { [.play, .reveal].contains($0.phase) } ?? false }
}

/// A player's avatar and score beside the Dynamic Island, with a check once they lock in.
struct ScorePip: View {
    let state: MatchState
    let index: Int
    var trailing = false

    var body: some View {
        let p = state.players[index]
        let locked = state.locked.indices.contains(index) && state.locked[index]
        HStack(spacing: 8) {
            if trailing { score(p.score) }
            AvatarView(index: state.avatar(index), size: 30)
                .overlay(alignment: .bottomTrailing) {
                    if locked {
                        Image(systemName: "checkmark.circle.fill")
                            .font(.caption2)
                            .foregroundStyle(.white, Theme.win)
                            .transition(.scale.combined(with: .opacity))
                    }
                }
                .opacity(p.away ? 0.4 : 1)
                .animation(.spring(duration: 0.3, bounce: 0.5), value: locked)
            if !trailing { score(p.score) }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(index == state.me ? "You" : p.name), \(p.score) points\(locked ? ", locked in" : "")")
    }

    private func score(_ value: Int) -> some View {
        Text("\(value)")
            .font(.title2.weight(.heavy).monospacedDigit())
            .fontDesign(.rounded)
            .contentTransition(.numericText(value: Double(value)))
            .animation(.snappy, value: value)
            .keyframeAnimator(initialValue: 1.0, trigger: value) { t, s in t.scaleEffect(s) } keyframes: { _ in
                SpringKeyframe(1.5, duration: 0.15)
                SpringKeyframe(1, duration: 0.35, spring: .bouncy)
            }
    }
}

/// Close on the leading side, the question timer in the center, balanced spacing on the trailing side.
struct TopBar: View {
    let deadline: Date
    let timerActive: Bool
    let showTimer: Bool
    let close: () -> Void

    var body: some View {
        HStack {
            CloseButton(label: "Leave", action: close)
            Spacer()
            if showTimer { TimerRing(deadline: deadline, active: timerActive).transition(.opacity) }
            Spacer()
            Color.clear.frame(width: 44, height: 44)
        }
        .padding(.horizontal, Theme.s)
        .frame(height: 52)
    }
}

// MARK: Phases

private struct WaitingView: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    @Environment(Router.self) private var router
    let state: MatchState

    private var inviteURL: URL {
        var parts = URLComponents(url: Config.publicSite.appending(path: state.topic == "mixed" ? "/" : "quiz/\(state.topic)/"),
                                  resolvingAgainstBaseURL: false)!
        parts.queryItems = [URLQueryItem(name: "room", value: state.code), URLQueryItem(name: "n", value: String(state.size))]
        return parts.url!
    }

    var body: some View {
        VStack(spacing: Theme.l) {
            Spacer()
            PulsingAvatar(index: state.avatar(state.me))
            if state.mode == .private {
                VStack(spacing: Theme.s) {
                    Text("Invite a friend").font(.title.weight(.bold))
                    Text("\(catalog.title(state.topic)) · \(state.size) questions").font(.subheadline).foregroundStyle(.secondary)
                }
                VStack(spacing: Theme.xs) {
                    Text("Room code").font(.footnote.weight(.medium)).foregroundStyle(.secondary)
                    Text(state.code)
                        .font(.system(.largeTitle, design: .monospaced, weight: .bold))
                        .tracking(6)
                        .textSelection(.enabled)
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, Theme.m)
                .background(Theme.fill, in: .card)
                Spacer()
                ShareLink(item: inviteURL,
                          message: Text("Join my \(state.size)-question \(catalog.title(state.topic)) duel on Quizdash. Room \(state.code).")) {
                    Label("Share invite", systemImage: "square.and.arrow.up").font(.headline).frame(maxWidth: .infinity, minHeight: 34)
                }
                .prominentCapsule()
                Text("The match starts when your friend joins.").font(.footnote).foregroundStyle(.secondary)
            } else {
                VStack(spacing: Theme.s) {
                    Text("Finding an opponent").font(.title.weight(.bold))
                    Text("\(catalog.title(state.topic)) · \(state.size) questions").font(.subheadline).foregroundStyle(.secondary)
                }
                Spacer()
                VStack(spacing: 10) {
                    SecondaryButton(title: "Play Dash instead", systemImage: "sparkles") { game.practice() }
                    // Nobody online: play against whoever plays this topic next, or played it last.
                    SecondaryButton(title: "Play an async match", systemImage: "clock.arrow.2.circlepath") {
                        let (topic, size) = (state.topic, state.size)
                        game.leave()
                        router.show(.create(mode: "open", topic: topic, size: size))
                    }
                }
                Text("Looking for someone on the same topic and length.").font(.footnote).foregroundStyle(.secondary)
            }
        }
        .multilineTextAlignment(.center)
        .padding(.bottom, Theme.m)
    }
}

private struct PulsingAvatar: View {
    let index: Int
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var pulse = false

    var body: some View {
        ZStack {
            if !reduceMotion {
                Circle().stroke(Theme.accent.opacity(0.4), lineWidth: 2)
                    .scaleEffect(pulse ? 1.5 : 1).opacity(pulse ? 0 : 1)
            }
            AvatarView(index: index, size: 96)
        }
        .frame(width: 144, height: 144)
        .onAppear {
            withAnimation(.easeOut(duration: 1.8).repeatForever(autoreverses: false)) { pulse = true }
        }
    }
}

private struct ReadyView: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    let state: MatchState

    var body: some View {
        VStack(spacing: Theme.xl) {
            Spacer()
            Text("\(catalog.title(state.topic)) · \(state.size) questions")
                .font(.subheadline.weight(.semibold)).foregroundStyle(Theme.accent)
            HStack(alignment: .center, spacing: Theme.s) {
                Fighter(avatar: state.avatar(state.me), name: "You", enterFrom: -1)
                VersusBolt()
                Fighter(avatar: state.avatar(state.opponent), name: rival(state.players[state.opponent]), enterFrom: 1)
            }
            CountdownNumber(deadline: game.deadline)
            Spacer()
            Spacer()
        }
    }
}

func rival(_ p: Player) -> String { p.name + (p.bot == true ? " (bot)" : "") }

/// The lightning bolt between the two players, as in the duel artwork.
struct VersusBolt: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var shown = false

    var body: some View {
        Image(systemName: "bolt.fill")
            .font(.system(.largeTitle, weight: .black))
            .imageScale(.large)
            .foregroundStyle(.yellow.gradient)
            .shadow(color: .orange.opacity(0.6), radius: 10)
            .scaleEffect(shown || reduceMotion ? 1 : 0.2)
            .rotationEffect(.degrees(shown || reduceMotion ? 0 : -30))
            .onAppear { withAnimation(.spring(duration: 0.5, bounce: 0.6).delay(0.25)) { shown = true } }
            .accessibilityLabel("versus")
    }
}

private struct QuestionView: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let state: MatchState
    var scoresInIsland = false

    var body: some View {
        if let q = state.question {
            VStack(alignment: .leading, spacing: Theme.m) {
                if !scoresInIsland { Scoreboard(state: state) }
                ProgressSegments(count: state.size) { i in
                    if i < state.results.count {
                        let w = state.results[i].winner
                        return w == state.me ? Theme.win : w == -1 ? Color.secondary.opacity(0.35) : Theme.loss
                    }
                    return i == state.turn ? Theme.accent : Color.secondary.opacity(0.2)
                }
                VStack(alignment: .leading, spacing: Theme.m) {
                    Text("\(catalog.title(q.topic)) · Question \(state.turn + 1) of \(state.size)")
                        .font(.footnote.weight(.medium)).foregroundStyle(.secondary)
                    Text(q.prompt)
                        .font((q.image == nil ? Font.title : .title2).weight(.bold))
                        .fixedSize(horizontal: false, vertical: true)
                    if let image = q.image {
                        QuestionImage(path: image, alt: q.alt).frame(maxWidth: .infinity)
                    } else {
                        TopicBadge(quiz: catalog.quiz(q.topic)).padding(.top, Theme.m)
                    }
                }
                .padding(.top, Theme.s)
                Spacer(minLength: Theme.m)
                AnswerList(options: q.options, state: { answerState($0) }, enabled: state.phase == .play && chosen == nil) { game.pick($0) }
                    .sensoryFeedback(.impact(weight: .light), trigger: game.pending)
                Feedback(state: state).frame(maxWidth: .infinity).frame(height: 24).padding(.bottom, Theme.s)
            }
            .id(state.turn)
            .transition(.question(reduceMotion))
        }
    }

    private var chosen: Int? { state.choice ?? game.pending }

    private func answerState(_ i: Int) -> AnswerState {
        if state.phase == .reveal, let key = state.results.last?.key {
            if i == key { return .correct }
            if i == chosen { return .wrong }
            return .dimmed
        }
        if chosen == i { return .chosen }
        return chosen == nil ? .idle : .dimmed
    }
}

private struct Scoreboard: View {
    let state: MatchState

    var body: some View {
        let me = state.players[state.me], other = state.players[state.opponent]
        HStack(spacing: Theme.m) {
            PlayerChip(avatar: state.avatar(state.me), name: "You", detail: status(me, state.me), score: me.score)
            Divider().frame(height: 28)
            PlayerChip(avatar: state.avatar(state.opponent), name: rival(other), detail: status(other, state.opponent),
                       score: other.score, trailing: true)
        }
    }

    private func status(_ p: Player, _ index: Int) -> String {
        if p.away { return "Reconnecting" }
        return state.locked.indices.contains(index) && state.locked[index] ? "Locked in" : "Thinking"
    }
}

private struct Feedback: View {
    let state: MatchState

    private var outcome: (text: String, color: Color, success: Bool?) {
        guard state.phase == .reveal, let q = state.results.last else {
            return (state.choice != nil ? "Answer locked in" : "", .secondary, nil)
        }
        let mine = q.picks.indices.contains(state.me) ? q.picks[state.me] : nil
        if q.winner == state.me { return ("You won the point", Theme.win, true) }
        if mine?.choice == q.key { return ("Correct, but they were faster", Theme.accent, true) }
        if mine == nil { return ("Out of time", Theme.loss, false) }
        return ("Not quite", Theme.loss, false)
    }

    /// Correct answers in a row, ending with this question.
    private var streak: Int {
        guard state.phase == .reveal else { return 0 }
        var n = 0
        for q in state.results.reversed() {
            guard q.picks.indices.contains(state.me), q.picks[state.me]?.choice == q.key else { break }
            n += 1
        }
        return n
    }

    var body: some View {
        let o = outcome
        HStack(spacing: Theme.s) {
            Text(o.text)
            if streak >= 2 {
                Label("\(streak) in a row", systemImage: "flame.fill")
                    .foregroundStyle(.orange)
                    .transition(.scale.combined(with: .opacity))
            }
        }
            .font(.subheadline.weight(.semibold))
            .foregroundStyle(o.color)
            .contentTransition(.opacity)
            .sensoryFeedback(trigger: o.success) { _, new in new.map { $0 ? .success : .error } }
    }
}

private struct ResultView: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    let state: MatchState
    @State private var showStore = false

    private var outcome: String {
        let mine = state.players[state.me].score, theirs = state.players[state.opponent].score
        return mine > theirs ? "You win" : mine < theirs ? "You lost" : "Draw"
    }

    var body: some View {
        VStack(spacing: Theme.l) {
            Spacer()
            VStack(spacing: Theme.xs) {
                Text(catalog.title(state.topic)).font(.subheadline.weight(.semibold)).foregroundStyle(Theme.accent)
                Text(outcome).font(.largeTitle.weight(.heavy)).fontDesign(.rounded)
            }
            HStack(alignment: .center, spacing: Theme.s) {
                Fighter(avatar: state.avatar(state.me), name: "You",
                        crowned: state.players[state.me].score > state.players[state.opponent].score)
                Text("\(state.players[state.me].score) – \(state.players[state.opponent].score)")
                    .font(.system(.largeTitle, design: .rounded, weight: .bold).monospacedDigit())
                    .layoutPriority(1)
                Fighter(avatar: state.avatar(state.opponent), name: rival(state.players[state.opponent]),
                        crowned: state.players[state.opponent].score > state.players[state.me].score)
            }
            if let record = game.lastRecord {
                HStack(spacing: 10) {
                    StatTile(value: "+\(record.xp)", label: "XP")
                    StatTile(value: "\(record.correct)/\(state.size)", label: "Correct")
                    StatTile(value: "\(record.streak)", label: "Best run")
                }
                ForEach(record.upgrades, id: \.self) { topic in
                    Label("\(catalog.title(topic)) reached a new level", systemImage: "arrow.up.circle.fill")
                        .font(.subheadline.weight(.semibold)).foregroundStyle(Theme.win)
                }
            }
            Spacer()
            VStack(spacing: 10) {
                if state.closed == true {
                    Text("Your opponent left").font(.footnote).foregroundStyle(.secondary)
                } else if state.players[state.me].again == true {
                    Label("Waiting for a rematch", systemImage: "hourglass").font(.subheadline).foregroundStyle(.secondary)
                } else {
                    PrimaryButton(title: state.players[state.opponent].again == true ? "Accept rematch" : "Rematch",
                                  systemImage: "arrow.clockwise") { game.again() }
                }
                #if APPCLIP
                SecondaryButton(title: "Get Quizdash for more topics", systemImage: "arrow.down.app") { showStore = true }
                #endif
                SecondaryButton(title: "Done") { game.leave() }
            }
            .padding(.bottom, Theme.m)
        }
        .overlay { if outcome == "You win" { Confetti().ignoresSafeArea() } }
        .sensoryFeedback(.success, trigger: outcome == "You win")
        #if APPCLIP
        .appStoreOverlay(isPresented: $showStore) { SKOverlay.AppClipConfiguration(position: .bottom) }
        #endif
    }
}
