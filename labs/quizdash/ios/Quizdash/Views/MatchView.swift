import SwiftUI
#if APPCLIP
import StoreKit
#endif

/// Full-screen live match. Each phase reads only the state it needs.
struct MatchView: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    @State private var leaving = false

    /// Mixed matches take the world of the current question's topic.
    private var quiz: Quiz? { (game.state?.question?.topic ?? game.state?.topic).flatMap(catalog.quiz) }

    var body: some View {
        GeometryReader { proxy in
            let island = Island.frame(screenWidth: proxy.size.width, topInset: proxy.safeAreaInsets.top)
            VStack(spacing: 0) {
                if let island {
                    // On iPhones with a Dynamic Island the top band wraps around it.
                    IslandBand(island: island,
                               deadline: inQuestion ? game.deadline : nil,
                               timerActive: game.state?.phase == .play,
                               ripples: game.state?.phase == .waiting || game.state == nil) {
                        if inQuestion, let s = game.state, !s.isParty { ScorePip(state: s, index: s.me) }
                    } trailing: {
                        if inQuestion, let s = game.state, !s.isParty { ScorePip(state: s, index: s.opponent, trailing: true) }
                    }
                }
                GameBar(close: { if inQuestion { leaving = true } else { game.leave() } }) {
                    if inQuestion, let state = game.state {
                        HStack(spacing: 14) {
                            MatchProgress(state: state)
                            if island == nil { TimerRing(deadline: game.deadline, active: state.phase == .play) }
                        }
                    }
                }
                Group {
                    if let state = game.state {
                        if state.isParty { PartyMatchView(state: state) } else { switch state.phase {
                        case .waiting: WaitingView(state: state)
                        case .ready: ReadyView(state: state)
                        case .play, .reveal: QuestionView(state: state, scoresInIsland: island != nil)
                        case .end: ResultView(state: state)
                        } }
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
        .background {
            if let state = game.state, state.phase == .ready, !state.isParty {
                VersusBackdrop(top: state.avatar(state.opponent), bottom: state.avatar(state.me))
            } else {
                TopicBackdrop(quiz: quiz, vivid: !inQuestion && game.state?.phase != .end && game.state?.mode != .private && game.state?.isParty != true)
                    .id(quiz?.id).transition(.opacity)
            }
        }
        .environment(\.colorScheme, .dark)
        .gameStatusBarHidden()
        .alert("Leave this match?", isPresented: $leaving) {
            Button("Leave", role: .destructive) { game.leave() }
            Button("Keep playing", role: .cancel) {}
        } message: {
            Text(game.state?.isParty == true ? "The others can keep playing, but you won't earn XP for this game." : "The match ends for both of you.")
        }
        // The match can finish while the question is on screen.
        .onChange(of: inQuestion) { _, playing in if !playing { leaving = false } }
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
/// Close and progress in one row, exactly where the back button sits on every other screen.
struct GameBar<Middle: View>: View {
    /// Where the row starts under a Dynamic Island, matching the system navigation bar.
    static var top: CGFloat { 62 }

    let close: () -> Void
    @ViewBuilder var middle: Middle

    var body: some View {
        HStack(spacing: 14) {
            CloseButton(label: "Leave", action: close)
            middle.frame(maxWidth: .infinity)
        }
        // Holds the button at the leading edge when there is nothing beside it.
        .frame(maxWidth: .infinity, minHeight: 44, maxHeight: 44, alignment: .leading)
        .padding(.horizontal, Theme.m)
        .padding(.bottom, Theme.s)
    }
}

/// How each question went, and which one is on.
private struct MatchProgress: View {
    let state: MatchState

    var body: some View {
        ProgressSegments(count: state.size) { i in
            if i < state.results.count {
                let q = state.results[i], w = q.winner
                // Older players' matches carry no points: only the first correct answer scores.
                return q.points.map { $0[state.me] > 0 } ?? (w == state.me) ? Theme.win : w == -1 ? Color.white.opacity(0.4) : Theme.loss
            }
            return .white.opacity(i == state.turn ? 1 : 0.18)
        }
        .padding(.trailing, Theme.xs)
    }
}

// MARK: Phases

private struct WaitingView: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    @Environment(Router.self) private var router
    let state: MatchState

    private var inviteURL: URL {
        var parts = URLComponents(url: Config.server.appending(path: state.topic == "mixed" ? "/" : "quiz/\(state.topic)/"),
                                  resolvingAgainstBaseURL: false)!
        parts.queryItems = [URLQueryItem(name: "room", value: state.code), URLQueryItem(name: "n", value: String(state.size))]
        return parts.url!
    }

    var body: some View {
        VStack(spacing: Theme.l) {
            Spacer()
            if state.mode == .private { PulsingAvatar(index: state.avatar(state.me)) } else { OpponentSearch(me: state.avatar(state.me)) }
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
                    SecondaryButton(title: "Play now, match later", systemImage: "clock.arrow.2.circlepath") {
                        let (topic, size) = (state.topic, state.size)
                        game.leave()
                        router.show(.create(mode: "open", topic: topic, size: size, difficulty: game.difficulty))
                    }
                }
                Text("Looking for someone on the same topic, length and difficulty.").font(.footnote).foregroundStyle(.secondary)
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

/// You, and a slot that spins through mascots until someone takes it.
private struct OpponentSearch: View {
    let me: Int
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        HStack(spacing: 18) {
            AvatarView(index: me, size: 108).overlay(Circle().strokeBorder(.white, lineWidth: 4))
            Image(systemName: "bolt.fill").font(.largeTitle.weight(.black)).foregroundStyle(.yellow.gradient)
            TimelineView(.periodic(from: .now, by: reduceMotion ? 60 : 0.22)) { context in
                let step = Int(context.date.timeIntervalSinceReferenceDate / 0.22)
                ZStack {
                    Circle().fill(.black.opacity(0.35))
                    if reduceMotion {
                        Image(systemName: "questionmark").font(.system(size: 44, weight: .black, design: .rounded))
                    } else {
                        AvatarView(index: step * 5 % AvatarView.count, size: 108).id(step)
                            .transition(.asymmetric(insertion: .move(edge: .top), removal: .move(edge: .bottom)))
                            .opacity(0.75)
                    }
                }
                .frame(width: 108, height: 108).clipShape(.circle)
                .overlay(Circle().strokeBorder(.white.opacity(0.6), style: StrokeStyle(lineWidth: 4, dash: [9, 7])))
                .animation(.linear(duration: 0.2), value: step)
            }
        }
        .accessibilityHidden(true)
    }
}

/// The screen cut in two: your rival above, you below, the countdown on the seam.
private struct ReadyView: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    let state: MatchState

    var body: some View {
        VStack(spacing: 0) {
            Contender(avatar: state.avatar(state.opponent), name: rival(state.players[state.opponent]), from: 1)
                .frame(maxHeight: .infinity)
            CountdownNumber(deadline: game.deadline)
                .foregroundStyle(.black)
                .frame(width: 116, height: 116)
                .background(Color(hex: "#FFD32E").gradient, in: .circle)
                .overlay(Circle().strokeBorder(.white, lineWidth: 6))
                .shadow(color: .black.opacity(0.35), radius: 18, y: 8)
            Contender(avatar: state.avatar(state.me), name: "You", from: -1)
                .frame(maxHeight: .infinity)
            Text("\(catalog.title(state.topic)) · \(state.size) questions")
                .font(.headline).fontDesign(.rounded).foregroundStyle(.white)
                .padding(.horizontal, 18).padding(.vertical, 12)
                .background(.black.opacity(0.4), in: .capsule)
                .padding(.bottom, Theme.m)
        }
        .frame(maxWidth: .infinity)
    }
}

private struct Contender: View {
    let avatar: Int
    let name: String
    /// The side it slides in from: -1 leading, 1 trailing.
    let from: CGFloat
    @State private var shown = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        VStack(spacing: 12) {
            AvatarView(index: avatar, size: 136)
                .overlay(Circle().strokeBorder(.white, lineWidth: 5))
                .shadow(color: .black.opacity(0.3), radius: 18, y: 10)
            VStack(spacing: 2) {
                Text(name).font(.system(.title, design: .rounded, weight: .black)).lineLimit(1).minimumScaleFactor(0.6)
                TitleText(avatar: avatar).font(.subheadline.weight(.bold)).fontDesign(.rounded)
            }
            .foregroundStyle(.white).shadow(color: .black.opacity(0.6), radius: 4, y: 1)
        }
        .offset(x: shown || reduceMotion ? 0 : from * 420)
        .opacity(shown || !reduceMotion ? 1 : 0)
        .onAppear { withAnimation(reduceMotion ? .easeIn(duration: 0.2) : .spring(duration: 0.6, bounce: 0.35)) { shown = true } }
    }
}

/// Two fur colors meeting on a slant.
private struct VersusBackdrop: View {
    let top: Int
    let bottom: Int
    @State private var closed = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        GeometryReader { g in
            let w = g.size.width, h = g.size.height
            ZStack {
                Color.black
                AvatarView.color(top).mix(with: .black, by: 0.22)
                    .clipShape(Slant(top: true)).offset(x: closed || reduceMotion ? 0 : w)
                AvatarView.color(bottom).mix(with: .black, by: 0.22)
                    .clipShape(Slant(top: false)).offset(x: closed || reduceMotion ? 0 : -w)
                Path { p in p.move(to: CGPoint(x: 0, y: h * 0.56)); p.addLine(to: CGPoint(x: w, y: h * 0.44)) }
                    .stroke(.white, lineWidth: 7).opacity(closed ? 1 : 0)
            }
        }
        .ignoresSafeArea()
        .onAppear { withAnimation(.spring(duration: 0.45, bounce: 0.1)) { closed = true } }
        .accessibilityHidden(true)
    }
}

struct Slant: Shape {
    let top: Bool
    nonisolated func path(in r: CGRect) -> Path {
        Path { p in
            p.move(to: CGPoint(x: 0, y: r.height * 0.56))
            p.addLine(to: CGPoint(x: r.width, y: r.height * 0.44))
            p.addLine(to: CGPoint(x: r.width, y: top ? 0 : r.height))
            p.addLine(to: CGPoint(x: 0, y: top ? 0 : r.height))
            p.closeSubpath()
        }
    }
}

func rival(_ p: Player) -> String { p.name + (p.bot == true ? " (bot)" : "") }

private struct QuestionView: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let state: MatchState
    var scoresInIsland = false
    @State private var tray = false
    private var answered: Bool { state.phase == .reveal || state.answered == true || game.pending != nil }

    var body: some View {
        if let q = state.question {
            VStack(spacing: 12) {
                if !scoresInIsland { Scoreboard(state: state) }
                HStack(spacing: 14) {
                    ScoreRail(score: state.players[state.me].score, best: state.best, avatar: state.avatar(state.me))
                    VStack(spacing: 12) {
                        QuestionStage(question: q, caption: "Question \(state.turn + 1) of \(state.size)", quiz: catalog.quiz(q.topic),
                                      double: state.scored && state.turn == state.size - 1,
                                      enabled: state.phase == .play, chosen: chosen,
                                      reveal: state.phase == .reveal ? state.results.last?.key : nil,
                                      theirs: state.phase == .reveal ? state.results.last?.pick(state.opponent) : nil,
                                      mascots: (state.avatar(state.me), state.avatar(state.opponent))) { game.submit($0) }
                            .id(state.turn)
                            .transition(.question(reduceMotion))
                        HStack(spacing: 0) {
                            Color.clear.frame(width: 44, height: 44)
                            Feedback(state: state).frame(maxWidth: .infinity, minHeight: 36)
                            Button { FX.play(.tap); tray.toggle() } label: {
                                Image(systemName: tray ? "xmark" : "face.smiling").font(.title3.weight(.semibold)).foregroundStyle(.white)
                                    .frame(width: 44, height: 44).background(.white.opacity(0.16), in: .circle).contentShape(.circle)
                            }
                            .buttonStyle(PressScale())
                            .accessibilityLabel(tray ? "Close reactions" : "Reactions")
                            .opacity(answered ? 1 : 0).disabled(!answered)
                        }
                        .overlay(alignment: .bottomTrailing) {
                            if tray && answered {
                                ReactionTray { tray = false }
                                    .offset(y: -52)
                                    .transition(.scale(scale: 0.8, anchor: .bottomTrailing).combined(with: .opacity))
                            }
                        }
                        .zIndex(1)
                        .animation(.app(reduceMotion), value: tray)
                        .animation(.app(reduceMotion), value: answered)
                    }
                    ScoreRail(score: state.players[state.opponent].score, best: state.best, avatar: state.avatar(state.opponent))
                }
                .padding(.horizontal, -8)
            }
            .padding(.bottom, Theme.xs)
            .animation(.app(reduceMotion), value: state.turn)
            .onChange(of: state.turn) { tray = false }
            .overlay(alignment: .topLeading) { FlashBubble(flash: game.flashes[state.me]).offset(y: scoresInIsland ? -4 : 44) }
            .overlay(alignment: .topTrailing) { FlashBubble(flash: game.flashes[state.opponent], trailing: true).offset(y: scoresInIsland ? -4 : 44) }
        }
    }

    /// The pick confirmed by the server, the one just tapped, or (after reveal) the recorded one.
    private var chosen: Answer? {
        if let c = state.choice { return .choice(c) }
        if let p = game.pending { return p }
        if state.phase == .reveal, let pick = state.results.last?.pick(state.me) { return Answer(pick) }
        return nil
    }
}

extension Answer {
    init?(_ pick: Pick) {
        if let c = pick.choice { self = .choice(c) }
        else if let v = pick.value { self = .value(v) }
        else if let o = pick.order { self = .order(o) }
        else { return nil }
    }
}

/// One question from prompt to answers. Live matches and challenges both use it.
/// True or false questions put the statement on the swipe card instead of up top.
struct QuestionStage: View {
    /// A party member's mascot and answer.
    struct Picker { let avatar: Int; let pick: Pick? }
    let question: Question
    let caption: String
    let quiz: Quiz?
    /// The last question, which counts twice.
    var double = false
    let enabled: Bool
    let chosen: Answer?
    let reveal: AnswerKey?
    var theirs: Pick? = nil
    var mascots: (mine: Int, theirs: Int)? = nil
    /// Everyone in a party, for showing who picked what after the reveal.
    var crowd: [Picker] = []
    let submit: (Answer) -> Void

    var body: some View {
        VStack(spacing: 14) {
            HStack(spacing: 6) {
                if let quiz { ArtImage(path: quiz.cover, fit: !quiz.hasScene).frame(width: 22, height: 22).clipShape(.card(6)) }
                Text(quiz.map { "\($0.title) · \(caption)" } ?? caption).lineLimit(1)
                if let hint {
                    Label(hint.text, systemImage: hint.icon).foregroundStyle(hint.color).fixedSize()
                }
            }
            .font(.footnote.weight(.semibold)).foregroundStyle(.white.opacity(0.85))
            if double {
                Label("Double points", systemImage: "bolt.fill")
                    .font(.footnote.weight(.bold)).fontDesign(.rounded).foregroundStyle(Color(hex: "#2B1A00"))
                    .padding(.horizontal, 12).padding(.vertical, 4)
                    .background(Color(hex: "#FFC83A"), in: .capsule)
            }
            if question.kind != .truefalse {
                Text(question.prompt)
                    .font((question.image == nil && question.kind == .choice ? Font.title : .title2).weight(.heavy)).fontDesign(.rounded)
                    .multilineTextAlignment(.center)
                    .minimumScaleFactor(0.6)
                    .layoutPriority(1)
                    .accessibilityAddTraits(.isHeader)
            }
            if let image = question.image {
                QuestionImage(path: image, alt: question.alt, maxWidth: 300).frame(maxWidth: .infinity)
                Spacer(minLength: 0)
            } else if question.kind != .order, let quiz {
                TopicBadge(quiz: quiz)
            } else {
                Spacer(minLength: 0)
            }
            QuestionInput(question: question, enabled: enabled, chosen: chosen, reveal: reveal, theirs: theirs, mascots: mascots, crowd: crowd, submit: submit)
        }
        .frame(maxWidth: .infinity)
        .padding(.top, 6)
    }

    private var hint: (text: String, icon: String, color: Color)? {
        switch question.kind {
        case .choice: return nil
        case .truefalse: return ("Swipe it", "hand.draw.fill", .yellow)
        case .estimate: return ("Get close", "slider.horizontal.3", .cyan)
        case .order: return ("Tap in order", "list.number", .orange)
        }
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
        if let points = q.points, points.indices.contains(state.me), points[state.me] > 0 {
            let got = points[state.me], them = points.indices.contains(state.opponent) ? points[state.opponent] : 0
            if q.winner == state.opponent { return ("+\(got) but they were faster", Theme.accent, true) }
            return (q.winner == state.me && them > 0 && them != got ? "+\(got) and faster" : "+\(got) points", Theme.win, true)
        }
        if q.winner == state.me { return ("You won the point", Theme.win, true) }
        if q.isCorrect(mine) { return (q.kind == .estimate ? "Close, but they were closer" : "Correct, but they were faster", Theme.accent, true) }
        if mine == nil { return ("Out of time", Theme.loss, false) }
        return ("Not quite", Theme.loss, false)
    }

    /// Correct answers in a row, ending with this question.
    private var streak: Int {
        guard state.phase == .reveal else { return 0 }
        var n = 0
        for q in state.results.reversed() {
            guard q.isCorrect(q.pick(state.me)) else { break }
            n += 1
        }
        return n
    }

    var body: some View {
        let o = outcome
        HStack(spacing: Theme.s) {
            if let success = o.success { Image(systemName: success ? "checkmark.circle.fill" : "xmark.circle.fill") }
            Text(o.text)
            if streak >= 2 {
                Label("\(streak) in a row", systemImage: "flame.fill")
                    .foregroundStyle(.orange)
                    .transition(.scale.combined(with: .opacity))
            }
        }
        .font(.subheadline.weight(.bold)).fontDesign(.rounded)
        .foregroundStyle(o.color)
        .contentTransition(.opacity)
        .animation(.spring(duration: 0.35, bounce: 0.4), value: o.success)
        .accessibilityElement(children: .combine)
    }
}

/// The outcome, what you earned, and one tap to go again. Actions stay pinned at the bottom.
private struct ResultView: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    let state: MatchState
    @State private var landed = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let mine = state.players[state.me].score, theirs = state.players[state.opponent].score
        ScrollView {
            VStack(spacing: 22) {
                VStack(spacing: 2) {
                    Text(mine > theirs ? "You win!" : mine < theirs ? (theirs - mine <= (state.scored ? 10 : 1) ? "So close!" : "You lost") : "It’s a draw")
                        .font(.system(size: 54, weight: .black, design: .rounded))
                        .minimumScaleFactor(0.6).lineLimit(1)
                        .foregroundStyle(mine > theirs ? AnyShapeStyle(Color(hex: "#FFD32E").gradient) : AnyShapeStyle(.white))
                        .scaleEffect(landed || reduceMotion ? 1 : 0.4)
                        .accessibilityAddTraits(.isHeader)
                    Text("\(catalog.title(state.topic)) · \(state.size) questions").font(.subheadline.weight(.semibold)).foregroundStyle(.white.opacity(0.85))
                }
                HStack(spacing: Theme.s) {
                    Fighter(avatar: state.avatar(state.me), name: "You", enterFrom: -1, crowned: mine > theirs)
                        .overlay(alignment: .topLeading) { FlashBubble(flash: game.flashes[state.me]).offset(y: -22) }
                    Text("\(landed ? mine : 0)–\(landed ? theirs : 0)")
                        .font(.system(size: state.scored ? 38 : 50, weight: .black, design: .rounded).monospacedDigit())
                        .contentTransition(.numericText()).fixedSize()
                        .accessibilityLabel("\(mine) to \(theirs)")
                    Fighter(avatar: state.avatar(state.opponent), name: rival(state.players[state.opponent]), enterFrom: 1, crowned: theirs > mine)
                        .overlay(alignment: .topTrailing) { FlashBubble(flash: game.flashes[state.opponent], trailing: true).offset(y: -22) }
                }
                .padding(.top, 26)
                .zIndex(1)
                if state.closed != true { ReactionRow() }
                #if !APPCLIP
                MetRow(state: state)
                #endif
                if let record = game.lastRecord { Earnings(record: record, size: state.size, landed: landed) }
                Recap(rounds: state.results, me: state.me)
            }
            .padding(.vertical, Theme.m)
        }
        .scrollIndicators(.hidden)
        .scrollBounceBehavior(.basedOnSize)
        .softTopEdge()
        .floatingBar { ResultActions(state: state) }
        .overlay { if mine > theirs { Confetti().ignoresSafeArea() } }
        .onAppear { withAnimation(reduceMotion ? .easeInOut(duration: 0.2) : .spring(duration: 0.7, bounce: 0.45).delay(0.15)) { landed = true } }
    }
}

struct Earnings: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    let record: MatchRecord
    let size: Int
    let landed: Bool

    var body: some View {
        VStack(spacing: 12) {
            HStack(spacing: 10) {
                StatTile(value: "+\(landed ? record.xp : 0)", label: "XP", symbol: "bolt.fill", tint: Color(hex: "#FFD32E"))
                StatTile(value: "\(landed ? record.correct : 0)/\(size)", label: "Correct", symbol: "target", tint: Color(hex: "#5EE6A4"))
                StatTile(value: "\(landed ? record.streak : 0)", label: "Best run", symbol: "flame.fill", tint: Color(hex: "#FF9B57"))
            }
            if let days = record.days { DailyRun(days: days) }
            if let quiz = catalog.quiz(record.topic) {
                let now = profile.level(quiz.id)
                let leveled = record.upgrades.contains(quiz.id)
                HStack(spacing: 14) {
                    TopicCover(quiz: quiz, width: quiz.format == .tile ? 52 : 40)
                    VStack(alignment: .leading, spacing: 7) {
                        Text(leveled ? "Level up! You reached level \(now.number)" : "Level \(now.number) · \(100 - now.progress) XP to go")
                            .font(.subheadline.weight(.bold)).fontDesign(.rounded)
                        ProgressView(value: Double(landed ? now.progress : leveled ? 0 : max(0, now.progress - record.xp)), total: 100)
                            .tint(Color(hex: "#FFD32E"))
                            .animation(.smooth(duration: 1).delay(0.5), value: landed)
                    }
                }
                .padding(14)
                .glassCard(radius: 24)
                .accessibilityElement(children: .combine)
            } else {
                ForEach(record.upgrades, id: \.self) { topic in
                    Label("\(catalog.title(topic)) reached a new level", systemImage: "arrow.up.circle.fill")
                        .font(.subheadline.weight(.semibold)).foregroundStyle(Theme.win)
                }
            }
            NewItems(items: record.items ?? [])
            ForEach(record.awards ?? [], id: \.self) { key in
                let parts = key.components(separatedBy: ".")
                if let tier = AwardTier.all.first(where: { String($0.xp) == parts.last }) {
                    AwardButton(topic: parts[0], tier: tier, compact: true).padding(12).glassCard(radius: 24)
                }
            }
        }
    }
}

/// Every question with its answer, so a miss teaches you something.
struct Recap: View {
    let rounds: [Round]
    let me: Int

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text("Your answers").font(.headline).fontDesign(.rounded).padding(.bottom, 10)
            ForEach(Array(rounds.enumerated()), id: \.offset) { i, round in
                let right = round.isCorrect(round.pick(me))
                HStack(alignment: .firstTextBaseline, spacing: 12) {
                    Image(systemName: right ? "checkmark.circle.fill" : "xmark.circle.fill")
                        .foregroundStyle(right ? Theme.win : Theme.loss)
                        .accessibilityLabel(right ? "Correct" : "Missed")
                    VStack(alignment: .leading, spacing: 2) {
                        Text(round.prompt).font(.subheadline).foregroundStyle(.white.opacity(0.85))
                        Text(round.answerText).font(.subheadline.weight(.bold))
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                .padding(.vertical, 10)
                .accessibilityElement(children: .combine)
                if i < rounds.count - 1 { Divider().overlay(.white.opacity(0.1)) }
            }
        }
        .padding(18)
        .background(.white.opacity(0.08), in: .card(24))
    }
}

private struct ResultActions: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    let state: MatchState
    #if APPCLIP
    @State private var showStore = false
    #endif

    private var shareURL: URL {
        Config.publicSite.appending(path: state.topic == "mixed" ? "" : "quiz/\(state.topic)/")
            .appending(queryItems: [URLQueryItem(name: "play", value: "1"), URLQueryItem(name: "n", value: String(state.size))])
    }

    var body: some View {
        let other = state.players[state.opponent]
        VStack(spacing: 10) {
            if state.closed == true {
                Text("Your opponent left").font(.subheadline.weight(.semibold)).foregroundStyle(.white.opacity(0.85))
                #if !APPCLIP
                PrimaryButton(title: "Find a new opponent", systemImage: "bolt.fill") {
                    game.start(.random, topic: state.topic, size: state.size, difficulty: game.difficulty)
                }
                #endif
            } else if state.players[state.me].again == true {
                SecondaryButton(title: "Waiting for \(other.name)… Cancel", systemImage: "hourglass") { game.cancelRematch() }
            } else {
                if other.again == true { Text("\(other.name) wants a rematch!").font(.subheadline.weight(.bold)) }
                PrimaryButton(title: other.again == true ? "Accept rematch" : other.bot == true ? "Play again" : "Rematch",
                              systemImage: "arrow.clockwise") { game.again() }
            }
            GlassGroup {
                HStack(spacing: 10) {
                    SecondaryButton(title: "Done") { FX.play(.back); game.leave() }
                    #if APPCLIP
                    SecondaryButton(title: "Get the app", systemImage: "arrow.down.app") { showStore = true }
                    #else
                    Button { game.start(.private, topic: state.topic, size: state.size) } label: { circle("person.badge.plus") }
                        .buttonStyle(PressScale()).glassCircle().accessibilityLabel("Invite a friend")
                    #endif
                    ShareLink(item: shareURL,
                              message: Text("I got \(game.lastRecord?.correct ?? 0)/\(state.size) right in \(catalog.title(state.topic)). Can you beat that?")) { circle("square.and.arrow.up") }
                        .buttonStyle(PressScale()).glassCircle().accessibilityLabel("Share score")
                }
            }
        }
        .foregroundStyle(.white)
        .padding(.bottom, Theme.xs)
        #if APPCLIP
        .appStoreOverlay(isPresented: $showStore) { SKOverlay.AppClipConfiguration(position: .bottom) }
        #endif
    }

    private func circle(_ symbol: String) -> some View {
        Image(systemName: symbol).font(.title3.weight(.semibold)).frame(width: 52, height: 52).contentShape(.circle)
    }
}
