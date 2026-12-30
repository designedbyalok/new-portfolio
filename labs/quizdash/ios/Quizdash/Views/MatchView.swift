import SwiftUI
#if APPCLIP
import StoreKit
#endif

/// Full-screen live match. Each phase reads only the state it needs.
struct MatchView: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    @State private var ask: Ask?

    /// Mixed matches take the world of the current question's topic.
    private var quiz: Quiz? { (game.state?.question?.topic ?? game.state?.topic).flatMap(catalog.quiz) }

    var body: some View {
        GeometryReader { proxy in
            let island = Island.frame(screenWidth: proxy.size.width, topInset: proxy.safeAreaInsets.top)
            VStack(spacing: 0) {
                if let island {
                    // On iPhones with a Dynamic Island the top band wraps around it.
                    IslandBand(island: island,
                               deadline: inQuestion && timed ? game.deadline : nil,
                               total: game.state?.question?.seconds ?? 10,
                               timerActive: game.state?.phase == .play,
                               ripples: game.state == nil) {
                        if inQuestion, let s = game.state, !s.isParty, !s.isSolo { ScorePip(state: s, index: s.me) }
                    } trailing: {
                        if inQuestion, let s = game.state, !s.isParty, !s.isSolo { ScorePip(state: s, index: s.opponent, trailing: true) }
                    }
                }
                GameBar(needsRoom: island == nil, close: { if inQuestion { FX.play(.tap); ask = leaving } else { game.leave() } }) {
                    if let state = game.state, state.isBout || [.waiting, .ready].contains(state.phase) {
                        MatchTag(topic: state.topic, size: state.size)
                    } else if inQuestion, let state = game.state {
                        HStack(spacing: 14) {
                            MatchProgress(state: state)
                            if island == nil && timed { TimerRing(deadline: game.deadline, active: state.phase == .play, total: state.question?.seconds ?? 10) }
                        }
                    }
                }
                .zIndex(1) // Stays above a result's hill as it scrolls.
                Group {
                    if let state = game.state {
                        if state.isParty { PartyMatchView(state: state) } else if state.isSolo { SoloMatchView(state: state) } else { switch state.phase {
                        case .waiting: if state.isBout { BoutView(state: state) } else { WaitingView(state: state) }
                        case .ready: BoutView(state: state)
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
            if let state = game.state, state.isBout {
                Color(hex: "#121116").ignoresSafeArea()
            } else {
                GameScene(colour: paint.bg, hills: game.state?.isParty == true || game.state?.phase != .end, place: place)
            }
        }
        .modifier(GameColours(paint: game.state?.isBout == true ? nil : paint))
        .animation(.easeOut(duration: 0.4), value: paint)
        .gameStatusBarHidden()
        .ask($ask)
        // A link opened during a game.
        .onChange(of: game.notice) { _, text in
            guard let text, game.state != nil else { return }
            game.notice = nil
            ask = Ask(face: .wow, paint: "Challenges", title: "One game at a time", note: text)
        }
        // The match can finish while the question is on screen.
        .onChange(of: inQuestion) { _, playing in if !playing { ask = nil } }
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

    private var leaving: Ask {
        let state = game.state
        return Ask(face: .sad, paint: "Challenges", title: state?.isSolo == true ? "Leave this game?" : "Leave this match?",
                   note: state?.isParty == true ? "The others can keep playing, but you won’t earn XP for this game." : state?.isSolo == true ? "This game won’t earn XP if you leave now." : "The match ends for both of you.",
                   yes: "Leave", no: "Keep playing") { game.leave() }
    }

    /// The topic's colour. A mixed match keeps its own, so the ground doesn't change with every question.
    private var paint: Paint { game.state.flatMap { catalog.quiz($0.topic) }.map { Paint.of($0) } ?? Paint.of("Mixed") }
    /// Questions keep a plain page, so nothing competes with them.
    private var place: Setting? {
        guard let state = game.state, !inQuestion else { return nil }
        if state.isParty { return .lights }
        return state.phase == .waiting ? .letter : state.phase == .ready ? (state.isSolo ? .gate : .start) : nil
    }
    private var inQuestion: Bool { game.state.map { [.play, .reveal].contains($0.phase) } ?? false }
    /// Solo can switch its clock off.
    private var timed: Bool { game.state?.solo?.timed != false }
}

/// The topic's colours around a game, or the dark ring of the versus screen.
private struct GameColours: ViewModifier {
    let paint: Paint?
    func body(content: Content) -> some View {
        if let paint { content.arena(paint) } else { content.foregroundStyle(.arena).environment(\.colorScheme, .dark) }
    }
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

    /// On for phones without an island: with the status bar hidden, nothing else holds the row off the top edge.
    var needsRoom = false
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
        .padding(.top, needsRoom ? 10 : 0)
        .padding(.bottom, Theme.s)
    }
}

/// How each question went, and which one is on.
private struct MatchProgress: View {
    let state: MatchState

    var body: some View {
        ProgressSegments(count: state.size) { i in
            guard i < state.results.count else { return i == state.turn ? .on : .ahead }
            let q = state.results[i]
            // Older players' matches carry no points: only the first correct answer scores.
            return q.points.map { $0[state.me] > 0 } ?? (q.winner == state.me) ? .right : .wrong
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
        VStack(spacing: 14) {
            Spacer(minLength: 0)
            PulsingAvatar(index: state.avatar(state.me))
            Text("Invite a friend").font(.system(size: 40, weight: .black)).tracking(-1.4).minimumScaleFactor(0.7).lineLimit(1).accessibilityAddTraits(.isHeader)
            Text("The match starts when they join.").font(.system(size: 17, weight: .semibold)).opacity(0.85)
            VStack(spacing: 4) {
                Text("Room code").font(.system(size: 14, weight: .bold)).foregroundStyle(.secondary)
                Text(state.code).font(.system(size: 44, weight: .black, design: .monospaced)).tracking(6).textSelection(.enabled)
            }
            .frame(maxWidth: .infinity).padding(.vertical, 18).arenaCard(26).padding(.top, 10)
            Spacer(minLength: 0)
            ShareLink(item: inviteURL,
                      message: Text("Join my \(state.size)-question \(catalog.title(state.topic)) duel on Quizdash. Room \(state.code).")) {
                Label("Share invite", systemImage: "square.and.arrow.up").frame(maxWidth: .infinity)
            }
            .prominentCapsule()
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
            if !reduceMotion { Circle().stroke(.arena.opacity(0.4), lineWidth: 3).scaleEffect(pulse ? 1.45 : 1).opacity(pulse ? 0 : 1) }
            AvatarView(index: index, size: 116).overlay(Circle().strokeBorder(.white, lineWidth: 5))
        }
        .frame(width: 116, height: 116).padding(24)
        .onAppear { withAnimation(.easeOut(duration: 1.8).repeatForever(autoreverses: false)) { pulse = true } }
    }
}

func rival(_ p: Player) -> String { p.name + (p.bot == true ? " (bot)" : "") }

private struct QuestionView: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let state: MatchState
    var scoresInIsland = false
    private var answered: Bool { state.phase == .reveal || state.answered == true || game.pending != nil }

    var body: some View {
        if let q = state.question {
            VStack(spacing: 12) {
                if !scoresInIsland { Scoreboard(state: state) }
                QuestionStage(question: q, caption: "Question \(state.turn + 1) of \(state.size)", quiz: catalog.quiz(q.topic),
                              double: state.scored && state.turn == state.size - 1,
                              enabled: state.phase == .play, chosen: chosen,
                              reveal: state.phase == .reveal ? state.results.last?.key : nil,
                              theirs: state.phase == .reveal ? state.results.last?.pick(state.opponent) : nil,
                              mascots: (state.avatar(state.me), state.avatar(state.opponent)),
                              note: AnyView(NoteRow(answered: answered) { Feedback(state: state) })) { game.submit($0) }
                    .id(state.turn)
                    .transition(.question(reduceMotion))
            }
            .padding(.bottom, Theme.xs)
            .animation(.app(reduceMotion), value: state.turn)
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

/// The verdict in the middle, and the reactions button beside it once you have answered.
struct NoteRow<Verdict: View>: View {
    let answered: Bool
    @ViewBuilder var verdict: Verdict
    @State private var tray = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        HStack(spacing: 0) {
            Color.clear.frame(width: 44, height: 44)
            verdict.frame(maxWidth: .infinity)
            Button { FX.play(.tap); tray.toggle() } label: {
                Image(systemName: tray ? "xmark" : "face.smiling").font(.title3.weight(.semibold)).foregroundStyle(.arena)
                    .frame(width: 44, height: 44).background(.arena.opacity(0.16), in: .circle).contentShape(.circle)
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
        .animation(.app(reduceMotion), value: tray)
        .animation(.app(reduceMotion), value: answered)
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
    /// The verdict line. It sits above the answers, so they stay at the very bottom, under your thumb.
    var note: AnyView?
    /// For Learn: a slider shows no number until it is moved, as the answer may sit where it starts,
    /// and an answered question keeps only the right option and yours, to leave room for the reason.
    var learning = false
    let submit: (Answer) -> Void

    var body: some View {
        VStack(spacing: 14) {
            HStack(spacing: 6) {
                Text(quiz.map { "\($0.title.titleCased) · \(caption)" } ?? caption).lineLimit(1)
                if let hint {
                    Label(hint.text, systemImage: hint.icon).fixedSize()
                }
            }
            .font(.footnote.weight(.semibold)).foregroundStyle(.arena.opacity(0.85))
            if double {
                Label("Double points", systemImage: "bolt.fill")
                    .font(.footnote.weight(.bold)).foregroundStyle(Color(hex: "#2B1A00"))
                    .padding(.horizontal, 12).padding(.vertical, 4)
                    .background(Color(hex: "#FFC83A"), in: .capsule)
            }
            if question.kind != .truefalse {
                Text(question.prompt)
                    .font((question.image == nil && question.kind != .order ? Font.title : .title2).weight(.heavy))
                    .multilineTextAlignment(.center)
                    .minimumScaleFactor(0.6)
                    .layoutPriority(1)
                    // With no picture under it, the question takes the middle of the space.
                    .frame(maxHeight: art ? nil : .infinity)
                    .accessibilityAddTraits(.isHeader)
            }
            if let image = question.image {
                QuestionImage(path: image, alt: question.alt, maxWidth: 300, maxHeight: LearnFiles.isPose(image) ? 198 : 190, film: question.film == true, play: reveal != nil).frame(maxWidth: .infinity)
                Spacer(minLength: 0)
            } else if art, let quiz {
                TileArt(name: quiz.id, whole: true).frame(maxWidth: .infinity, maxHeight: 190).frame(maxHeight: .infinity)
            } else if question.kind == .truefalse {
                Spacer(minLength: 0)
            }
            // Always in the layout, so nothing moves when the verdict arrives.
            if let note { note.frame(maxWidth: .infinity).frame(height: 44).zIndex(1) }
            QuestionInput(question: question, enabled: enabled, chosen: chosen, reveal: reveal, theirs: theirs, mascots: mascots, crowd: crowd, learning: learning, submit: submit)
        }
        .frame(maxWidth: .infinity)
        .padding(.top, 6)
    }

    /// Only a choice leaves room for the topic's illustration.
    private var art: Bool { question.image != nil || question.kind == .choice && quiz.map { tileImage($0.id) != nil || posterImage($0.id) != nil } == true }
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
                    .transition(.scale.combined(with: .opacity))
            }
        }
        .font(.subheadline.weight(.bold))
        .foregroundStyle(o.success == nil ? AnyShapeStyle(.arena) : AnyShapeStyle(o.success == true ? Theme.winFill : Theme.lossFill))
        .verdict(o.success != nil)
        .contentTransition(.opacity)
        .animation(.spring(duration: 0.35, bounce: 0.4), value: o.success)
        .accessibilityElement(children: .combine)
    }
}

/// Your bird, how it went, and what you earned. Going again stays pinned at the bottom.
private struct ResultView: View {
    @Environment(GameModel.self) private var game
    @Environment(ProfileStore.self) private var profile
    let state: MatchState
    @State private var landed = false
    @State private var act = BirdAct(mood: "happy", move: nil)
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let mine = state.players[state.me].score, theirs = state.players[state.opponent].score
        ScrollView {
            VStack(spacing: 14) {
                BirdView(look: profile.avatar, act: act, whole: "yes").frame(height: 230).accessibilityHidden(true)
                Text(mine > theirs ? "You win!" : mine < theirs ? (theirs - mine <= (state.scored ? 10 : 1) ? "So close!" : "You lost") : "It’s a draw")
                    .font(.system(size: 54, weight: .black)).tracking(-1.8)
                    .minimumScaleFactor(0.6).lineLimit(1)
                    .scaleEffect(landed || reduceMotion ? 1 : 0.4)
                    .accessibilityAddTraits(.isHeader)
                HStack(spacing: 12) {
                    side(state.me, "You", mine)
                    side(state.opponent, rival(state.players[state.opponent]), theirs)
                }
                .zIndex(1)
                #if !APPCLIP
                MetRow(state: state)
                #endif
                if let record = game.lastRecord { Earnings(record: record, size: state.size, landed: landed) }
                if state.closed != true { ReactionRow() }
                Recap(rounds: state.results, me: state.me)
            }
            .padding(.bottom, Theme.m)
        }
        .scrollIndicators(.hidden)
        .scrollBounceBehavior(.basedOnSize)
        .floatingBar { ResultActions(state: state) }
        .onHill(birdHeight: 230, place: .after(mine - theirs))
        .overlay { if mine > theirs { Confetti().ignoresSafeArea() } }
        .onAppear {
            act = mine > theirs ? BirdAct(turn: 1, mood: "happy", move: "dance") : mine < theirs ? BirdAct(turn: 1, mood: "sad", move: nil) : BirdAct(turn: 1, mood: "wow", move: "wave")
            withAnimation(reduceMotion ? .easeInOut(duration: 0.2) : .spring(duration: 0.7, bounce: 0.45).delay(0.15)) { landed = true }
        }
    }

    private func side(_ index: Int, _ name: String, _ score: Int) -> some View {
        let left = index == state.me
        return HStack(spacing: 10) {
            AvatarView(index: state.avatar(index), size: 44)
            VStack(alignment: .leading, spacing: 0) {
                Text(name).font(.system(size: 14.5, weight: .bold)).lineLimit(1).opacity(0.85)
                Text("\(landed ? score : 0)").font(.system(size: 30, weight: .black)).tracking(-1).monospacedDigit().contentTransition(.numericText())
            }
            Spacer(minLength: 0)
        }
        .padding(10).background(.arena.opacity(left ? 0.22 : 0.11), in: .card(22))
        .overlay(alignment: left ? .topLeading : .topTrailing) { FlashBubble(flash: game.flashes[index], trailing: !left).offset(y: -26) }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(name), \(score) points")
    }
}

/// What a game earned: one white card with the topic's level, the XP and a dot for each question, then anything special.
struct Earnings: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    let record: MatchRecord
    let size: Int
    let landed: Bool

    var body: some View {
        let quiz = catalog.quiz(record.topic), now = profile.level(record.topic), leveled = record.upgrades.contains(record.topic)
        VStack(spacing: 12) {
            VStack(spacing: 12) {
                HStack(spacing: 12) {
                    TopicSquare(topic: record.topic, size: 48)
                    VStack(alignment: .leading, spacing: 6) {
                        Text(quiz == nil ? "Mixed Topics" : leveled ? "Level \(now.number)!" : "Level \(now.number)").font(.system(size: 17, weight: .heavy)).tracking(-0.3)
                        if quiz != nil {
                            Capsule().fill(Color.primary.opacity(0.1)).frame(height: 10).overlay(alignment: .leading) {
                                GeometryReader { g in
                                    Capsule().fill(Color(hex: "#7a3be8"))
                                        .frame(width: max(10, g.size.width * Double(landed ? now.progress : leveled ? 0 : max(0, now.progress - record.xp)) / 100))
                                        .animation(.smooth(duration: 1).delay(0.5), value: landed)
                                }
                            }
                        } else if !record.upgrades.isEmpty {
                            Text(record.upgrades.map { "\(catalog.title($0).titleCased) levelled up" }.joined(separator: ", ")).font(.footnote).foregroundStyle(.secondary)
                        }
                    }
                    Spacer(minLength: 0)
                    Text("+\(landed ? record.xp : 0) XP").font(.system(size: 20, weight: .black)).tracking(-0.5).monospacedDigit().contentTransition(.numericText()).fixedSize()
                }
                HStack(spacing: 6) {
                    ForEach(Array(record.results.enumerated()), id: \.offset) { _, q in
                        let right = q.isCorrect(q.pick(record.me))
                        Image(systemName: right ? "checkmark" : "xmark").font(.system(size: 10, weight: .black)).foregroundStyle(right ? .white : Color.secondary)
                            .frame(width: 22, height: 22).background(right ? Theme.winFill : Color.primary.opacity(0.09), in: .circle)
                    }
                    Spacer(minLength: 4)
                    Text("\(record.correct) of \(size)").font(.system(size: 15, weight: .bold)).foregroundStyle(.secondary)
                }
            }
            .padding(14).arenaCard(26)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("You earned \(record.xp) XP and got \(record.correct) of \(size) right")
            if let days = record.days, days > 1 { DailyRun(days: days) }
            ExtrasView(extras: Extras(items: record.items ?? [], goals: record.goals ?? [], awards: record.awards ?? [], shield: record.shield))
        }
    }
}

/// Anything special a game brought: a shield, goals finished, something new to wear, and medals.
struct ExtrasView: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(ProfileStore.self) private var profile
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let extras: Extras
    @State private var landed = false

    var body: some View {
        let won = extras.awards.compactMap { AwardInfo($0, profile: profile, catalog: catalog) }.prefix(4)
        if extras.shield != nil || !extras.goals.isEmpty || !extras.items.isEmpty || !won.isEmpty {
            VStack(spacing: 12) {
                if let shield = extras.shield { ShieldNote(saved: shield == "saved") }
                if !extras.goals.isEmpty { GoalNote(goals: extras.goals) }
                NewItems(items: extras.items)
                if !won.isEmpty {
                    HStack(alignment: .top, spacing: 8) {
                        ForEach(won) { award in
                            VStack(spacing: 8) {
                                MedalView(look: award.look, tone: award.color).frame(width: 74)
                                Text(award.name).font(.system(size: 14, weight: .bold)).multilineTextAlignment(.center).lineLimit(2)
                            }
                            .frame(maxWidth: 110)
                            .scaleEffect(landed || reduceMotion ? 1 : 0.3)
                            .accessibilityElement(children: .combine)
                            .accessibilityLabel("New award: \(award.name)")
                        }
                    }
                    .padding(.top, 4)
                }
            }
            .onAppear { withAnimation(.spring(duration: 0.6, bounce: 0.5).delay(0.4)) { landed = true } }
        }
    }
}

/// Every question with its answer, so a miss teaches you something.
struct Recap: View {
    let rounds: [Round]
    let me: Int

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text("Your answers").font(.headline).padding(.bottom, 10)
            ForEach(Array(rounds.enumerated()), id: \.offset) { i, round in
                let right = round.isCorrect(round.pick(me))
                HStack(alignment: .firstTextBaseline, spacing: 12) {
                    Image(systemName: right ? "checkmark.circle.fill" : "xmark.circle.fill")
                        .foregroundStyle(right ? Theme.winFill : Theme.lossFill)
                        .accessibilityLabel(right ? "Correct" : "Missed")
                    VStack(alignment: .leading, spacing: 2) {
                        Text(round.prompt).font(.subheadline).foregroundStyle(.secondary)
                        Text(round.answerText).font(.subheadline.weight(.bold))
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                .padding(.vertical, 10)
                .accessibilityElement(children: .combine)
                if i < rounds.count - 1 { Divider() }
            }
        }
        .padding(18)
        .arenaCard(26)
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
        let other = state.players[state.opponent], waiting = state.players[state.me].again == true
        VStack(spacing: 10) {
            if state.closed == true { note("Your opponent left") }
            else if waiting { note("Waiting for \(other.name)…") }
            else if other.again == true { note("\(other.name) wants a rematch!") }
            HStack(alignment: .top, spacing: 10) {
                if state.closed == true {
                    #if APPCLIP
                    PrimaryButton(title: "Get the app", systemImage: "arrow.down.app") { showStore = true }
                    #else
                    PrimaryButton(title: "New opponent") { game.start(.random, topic: state.topic, size: state.size, difficulty: game.difficulty) }
                    #endif
                } else if waiting {
                    PrimaryButton(title: "Cancel") { game.cancelRematch() }
                } else {
                    PrimaryButton(title: other.again == true ? "Accept rematch" : other.bot == true ? "Play again" : "Rematch") { game.again() }
                }
                #if APPCLIP
                if state.closed != true { Button { showStore = true } label: { circle("arrow.down.app") }.buttonStyle(PressScale()).glassCircle().accessibilityLabel("Get the app") }
                #endif
                ShareLink(item: shareURL,
                          message: Text("I got \(game.lastRecord?.correct ?? 0)/\(state.size) right in \(catalog.title(state.topic)). Can you beat that?")) { circle("square.and.arrow.up") }
                    .buttonStyle(PressScale()).glassCircle().accessibilityLabel("Share score")
            }
        }
        .padding(.bottom, Theme.xs)
        #if APPCLIP
        .appStoreOverlay(isPresented: $showStore) { SKOverlay.AppClipConfiguration(position: .bottom) }
        #endif
    }

    private func note(_ text: String) -> some View { Text(text).font(.system(size: 16, weight: .bold)) }

    private func circle(_ symbol: String) -> some View {
        Image(systemName: symbol).font(.title3.weight(.semibold)).frame(width: 56, height: 56).contentShape(.circle)
    }
}
