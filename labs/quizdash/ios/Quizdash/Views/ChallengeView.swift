import SwiftUI

/// Full-screen async challenge: intro, countdown, ten-second questions, then the comparison.
/// Shares its building blocks with live matches so both feel the same.
struct ChallengeView: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let launch: ChallengeLaunch
    @State private var model: ChallengeModel?

    private var quiz: Quiz? { (model?.turn?.question?.topic ?? model?.topic).flatMap(catalog.quiz) }

    private var inQuestion: Bool { model.map { [.question, .reveal].contains($0.stage) } ?? false }

    private var paint: Paint {
        #if !APPCLIP
        if let learn = model?.learn { return LearnLook.of(learn.path).paint }
        #endif
        return model?.isDaily == true ? .of("Daily") : (model?.topic).flatMap(catalog.quiz).map { Paint.of($0) } ?? .of("Mixed")
    }

    var body: some View {
        GeometryReader { proxy in
            let island = Island.frame(screenWidth: proxy.size.width, topInset: proxy.safeAreaInsets.top)
            VStack(spacing: 0) {
                if let island {
                    IslandBand(island: island, deadline: inQuestion ? model?.deadline : nil,
                               total: model?.turn?.question?.seconds ?? 10,
                               timerActive: model?.stage == .question) {
                        if inQuestion, let model, let turn = model.turn {
                            Text("\(turn.turn + 1)/\(turn.size)")
                                .font(.title3.weight(.heavy).monospacedDigit())
                                .accessibilityLabel("Question \(turn.turn + 1) of \(turn.size)")
                        }
                    } trailing: {
                        if inQuestion, let model {
                            Label("\(model.marks.filter { $0 == true }.count)", systemImage: "checkmark.circle.fill")
                                .font(.title3.weight(.heavy).monospacedDigit())
                                .foregroundStyle(Theme.win)
                                .contentTransition(.numericText())
                                .accessibilityLabel("\(model.marks.filter { $0 == true }.count) correct")
                        }
                    }
                }
                GameBar(needsRoom: island == nil, close: { dismiss() }) {
                    if inQuestion, let model, let turn = model.turn {
                        HStack(spacing: 14) {
                            ChallengeProgress(marks: model.marks, turn: turn.turn, count: turn.size)
                            if island == nil { TimerRing(deadline: model.deadline, active: model.stage == .question, total: turn.question?.seconds ?? 10) }
                        }
                    }
                }
                .zIndex(1) // Stays above a result's hill as it scrolls.
                Group {
                    if let model { Stage(model: model) } else { Color.clear }
                }
                .frame(maxWidth: 560)
                .padding(.horizontal, Theme.m + 4)
            }
            .ignoresSafeArea(.container, edges: island == nil ? [] : .top)
        }
        .background {
            // The Daily Quiz opens on a walk outdoors, until the first question.
            if let model, model.isDaily, [.loading, .intro, .countdown].contains(model.stage) { DailyWalk(stage: model.stage).transition(.opacity) }
            else { GameScene(colour: paint.bg, hills: model?.stage != .finished, place: model?.stage == .intro ? .letter : model?.stage == .countdown ? .start : nil) }
        }
        .arena(paint)
        .gameStatusBarHidden()
        .task {
            let model = ChallengeModel(launch: launch, profile: profile)
            self.model = model
            await model.begin()
        }
    }
}

private struct ChallengeProgress: View {
    let marks: [Bool?]
    let turn: Int
    let count: Int

    var body: some View {
        ProgressSegments(count: count) { i in
            i < marks.count ? (marks[i] == true ? .right : .wrong) : i == turn ? .on : .ahead
        }
        .padding(.trailing, Theme.xs)
    }
}

private struct Stage: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let model: ChallengeModel

    var body: some View {
        Group {
            switch model.stage {
            case .loading where !model.isDaily: ProgressView().controlSize(.large).frame(maxHeight: .infinity)
            // Your bird is already walking.
            case .loading:
                VStack(spacing: 4) {
                    Text("Daily Quiz").font(.system(size: 17, weight: .bold)).opacity(0.85)
                    Text("On the way…").font(.system(size: 40, weight: .black)).tracking(-1.5)
                }
                .foregroundStyle(Color(hex: "#2f1c00")).frame(minHeight: 216, alignment: .top).padding(.bottom, Theme.m)
                .frame(maxHeight: .infinity, alignment: .bottom)
            case .intro where !model.isDaily: Intro(model: model)
            case .countdown where !model.isDaily:
                VStack(spacing: Theme.l) {
                    Spacer()
                    ChallengeSquare(topic: model.topic, learn: model.learn, size: 96)
                    Text("\(model.learn?.title ?? catalog.title(model.topic).titleCased) · \(model.size) questions").font(.headline)
                    CountdownNumber(deadline: model.deadline)
                        .foregroundStyle(Color(hex: "#15141a")).frame(width: 104, height: 104).background(.white, in: .card(34))
                    Spacer()
                    Spacer()
                }
            // One view for both, so the bird walks on through the countdown.
            case .intro, .countdown: DailyIntro(model: model)
            case .question, .reveal:
                if let turn = model.turn, let question = turn.question {
                    Play(model: model, turn: turn, question: question)
                        .id(turn.turn)
                        .transition(.question(reduceMotion))
                }
            case .finished:
                if let daily = model.daily, model.isDaily { DailyFinished(summary: daily, extras: model.extras) }
                else if let summary = model.summary { Finished(summary: summary, extras: model.extras) }
            case .failed(let message):
                EmptyNote(art: "Offline", title: model.isDaily ? "Daily Quiz unavailable" : "Challenge unavailable", text: message).padding(.horizontal, 24)
            }
        }
        .animation(.app(reduceMotion), value: model.stage)
        .animation(.app(reduceMotion), value: model.turn?.turn)
    }
}

private struct Intro: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.dismiss) private var dismiss
    @State private var problem: String?
    let model: ChallengeModel

    var body: some View {
        let summary = model.summary
        let invited = summary?.you != 0
        VStack(spacing: Theme.l) {
            Spacer()
            Spacer()
            AvatarView(index: (invited ? summary?.creator?.avatar : summary?.me?.avatar) ?? 0, size: 116).overlay(Circle().strokeBorder(.white, lineWidth: 5))
            VStack(spacing: Theme.s) {
                Text(invited ? "\(summary?.creator?.name ?? "A friend") challenged you" : "Your challenge")
                    .font(.system(size: 34, weight: .black)).tracking(-1.2)
                Text("\(model.learn?.title ?? catalog.title(model.topic).titleCased) · \(model.size) questions")
                    .font(.headline)
            }
            Text("You get the same questions. Quicker correct answers score more, and the last one counts double.")
                .font(.body).opacity(0.85)
            Spacer().frame(maxHeight: Theme.m)
            switch summary?.state {
            case .join, .play:
                PrimaryButton(title: summary?.state == .play ? "Continue" : "Play", systemImage: "play.fill") {
                    Task { await model.play() }
                }
                if summary?.state == .join, summary?.to != nil {
                    Button("No thanks") { Task { do { try await model.decline(); dismiss() } catch { problem = error.plain } } }
                        .font(.headline).foregroundStyle(.secondary).buttonStyle(.plain).frame(minHeight: 44)
                }
                if let problem { Text(problem).font(.subheadline).foregroundStyle(Theme.loss) }
            case .closed:
                Text(summary?.to?.declined == true ? "You declined this challenge." : "Someone else already accepted this challenge.").foregroundStyle(.secondary)
            default:
                Text("This challenge has expired.").foregroundStyle(.secondary)
            }
        }
        .multilineTextAlignment(.center)
        .padding(.bottom, Theme.m)
    }
}

private struct Play: View {
    @Environment(CatalogStore.self) private var catalog
    let model: ChallengeModel
    let turn: ChallengeTurn
    let question: Question

    var body: some View {
        QuestionStage(question: question, caption: (model.learn.map { "\($0.title) · " } ?? "") + "Question \(turn.turn + 1) of \(turn.size)", quiz: catalog.quiz(question.topic), double: turn.turn == turn.size - 1,
                      enabled: model.stage == .question, chosen: model.picked,
                      reveal: model.stage == .reveal ? model.answer?.key : nil,
                      note: AnyView(verdict)) { model.submit($0) }
            .padding(.bottom, Theme.xs)
    }

    private var verdict: some View {
        Text(feedback.text)
            .font(.subheadline.weight(.bold))
            .foregroundStyle(feedback.good.map { AnyShapeStyle($0 ? Theme.winFill : Theme.lossFill) } ?? AnyShapeStyle(.arena))
            .verdict(feedback.good != nil)
    }

    private var feedback: (text: String, good: Bool?) {
        guard model.stage == .reveal else { return (model.picked != nil ? "Checking…" : "", nil) }
        guard let answer = model.answer else { return ("Out of time", false) }
        guard let time = answer.time else { return ("Too late", false) }
        let seconds = (time / 1000).formatted(.number.precision(.fractionLength(1)))
        return answer.correct ? (answer.points.map { "+\($0) in \(seconds) s" } ?? "Correct in \(seconds) s", true) : ("Not quite", false)
    }
}

private struct Finished: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.dismiss) private var dismiss
    let summary: ChallengeSummary
    let extras: Extras
    #if !APPCLIP
    @State private var shown: Person?
    #endif

    @Environment(ProfileStore.self) private var profile
    @State private var act = BirdAct(mood: "happy", move: nil)

    private var over: (mine: Int, theirs: Int)? {
        guard summary.state == .done, let me = summary.me?.score, let them = summary.rival?.score else { return nil }
        return (me, them)
    }
    private var unsent: Bool { summary.state == .open && summary.mode == "friend" && summary.to == nil }
    /// The server keeps both scores back until both have played, so until then your own come from your answers.
    private var mine: Int {
        if let score = summary.me?.score { return score }
        guard let you = summary.you else { return 0 }
        return (summary.rounds ?? []).reduce(0) { $0 + ($1.points?[you] ?? 0) }
    }
    private var allRight: Bool {
        guard let you = summary.you, let rounds = summary.rounds, !rounds.isEmpty else { return false }
        return rounds.allSatisfy { $0.isCorrect($0.pick(you)) }
    }
    private var headline: String {
        guard let over else { return "\(mine) points" }
        return over.mine > over.theirs ? "You win!" : over.mine < over.theirs ? "You lost" : "It’s a draw"
    }
    private var detail: String? {
        switch summary.state {
        case .done: nil
        case .waiting: "Waiting for \(summary.rival?.name ?? "your opponent") to play."
        case .open where summary.to != nil: summary.to!.declined ? "\(summary.to!.name) declined this one." : "Sent to \(summary.to!.name). We’ll show who won in Challenges."
        case .open where summary.mode == "open": "The next player on this topic gets your questions. We’ll show who won in Challenges."
        default: "Now send it. Your friend gets the same questions and the same time."
        }
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 14) {
                BirdView(look: profile.avatar, act: act, whole: "yes", finale: over.map { $0.mine > $0.theirs } ?? true).frame(height: 220).zIndex(2).accessibilityHidden(true)
                Text(headline).font(.system(size: 54, weight: .black)).tracking(-1.8).minimumScaleFactor(0.6).lineLimit(1).accessibilityAddTraits(.isHeader)
                if let detail { Text(detail).font(.system(size: 17, weight: .semibold)).multilineTextAlignment(.center).frame(maxWidth: 320) }
                if let over, let rival = summary.rival {
                    HStack(spacing: 12) {
                        side(profile.avatar, "You", over.mine, 0.22)
                        #if APPCLIP
                        side(rival.avatar, rival.name, over.theirs, 0.11)
                        #else
                        Button { if let pid = rival.pid { FX.play(.tap); shown = Person(pid: pid, name: rival.name, avatar: rival.avatar) } } label: { side(rival.avatar, rival.name, over.theirs, 0.11) }
                            .buttonStyle(PressScale()).disabled(rival.pid == nil)
                            .sheet(item: $shown) { PlayerSheet(person: $0) }
                        #endif
                    }
                }
                ExtrasView(extras: extras)
                if let rounds = summary.rounds {
                    if summary.rival == nil { Recap(rounds: rounds, me: summary.you ?? 0) } else { against(rounds) }
                }
            }
            .padding(.bottom, Theme.m)
        }
        .scrollIndicators(.hidden)
        .floatingBar {
            Group {
                if unsent {
                    ShareLink(item: summary.shareURL,
                              message: Text("I challenge you to \(summary.size) \(summary.learn?.title ?? catalog.title(summary.topic)) questions on Quizdash. Can you beat me?")) {
                        Label("Send challenge", systemImage: "paperplane.fill")
                    }
                    .prominentCapsule()
                } else { PrimaryButton(title: "Done") { FX.play(.tap); dismiss() } }
            }
            .padding(.bottom, Theme.xs)
        }
        .onHill(birdHeight: 220, place: .after(over.map { $0.mine - $0.theirs } ?? (allRight ? 1 : 0)))
        .overlay { if let over, over.mine > over.theirs { Confetti().ignoresSafeArea() } }
        .onAppear {
            act = over.map { $0.mine > $0.theirs ? BirdAct(turn: 1, mood: "happy", move: "dance") : $0.mine < $0.theirs ? BirdAct(turn: 1, mood: "sad", move: nil) : BirdAct(turn: 1, mood: "wry", move: nil) }
                ?? BirdAct(turn: 1, mood: "happy", move: "wave")
        }
    }

    private func side(_ avatar: Int, _ name: String, _ score: Int, _ wash: Double) -> some View {
        HStack(spacing: 10) {
            AvatarView(index: avatar, size: 44)
            VStack(alignment: .leading, spacing: 0) {
                Text(name).font(.system(size: 14.5, weight: .bold)).lineLimit(1).opacity(0.85)
                Text("\(score)").font(.system(size: 30, weight: .black)).tracking(-1).monospacedDigit()
            }
            Spacer(minLength: 0)
        }
        .padding(10).background(.arena.opacity(wash), in: .card(22)).contentShape(.card(22))
        .accessibilityElement(children: .combine)
    }

    /// Every question, yours beside theirs.
    private func against(_ rounds: [Round]) -> some View {
        VStack(spacing: 0) {
            HStack {
                Text("Questions").frame(maxWidth: .infinity, alignment: .leading)
                Text("You").frame(width: 52)
                Text(summary.rival?.name ?? "Them").lineLimit(1).frame(width: 60)
            }
            .font(.footnote.weight(.bold)).foregroundStyle(.secondary)
            .padding(.horizontal, Theme.m).padding(.top, 14).padding(.bottom, 4)
            ForEach(Array(rounds.enumerated()), id: \.offset) { i, round in
                RoundRow(round: round, you: summary.you ?? 0)
                if i < rounds.count - 1 { Divider().padding(.leading, Theme.m) }
            }
        }
        .arenaCard(26)
    }
}

struct RoundRow: View {
    let round: Round
    let you: Int
    /// The Daily Quiz has no second player.
    var alone = false

    var body: some View {
        let mine = round.picks.indices.contains(you) ? round.picks[you] : nil
        let theirs = round.picks.indices.contains(1 - you) ? round.picks[1 - you] : nil
        HStack(spacing: Theme.m) {
            if let image = round.image {
                QuestionImage(path: image, alt: round.alt, maxWidth: 44, maxHeight: 32)
            }
            VStack(alignment: .leading, spacing: 2) {
                Text(round.image == nil ? round.prompt : round.answerText)
                    .font(.subheadline.weight(.semibold)).lineLimit(2)
                if round.image == nil {
                    Text(round.answerText).font(.caption).foregroundStyle(.secondary).lineLimit(2)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            PickMark(pick: mine, correct: round.isCorrect(mine), won: alone ? (round.points?[you] ?? 0) > 0 : round.winner == you, points: round.points?[you]).frame(width: 52)
            if !alone {
                PickMark(pick: theirs, correct: round.isCorrect(theirs), won: round.winner == 1 - you, points: round.points?[1 - you]).frame(width: 60)
            }
        }
        .padding(.horizontal, Theme.m)
        .padding(.vertical, 12)
    }
}

private struct PickMark: View {
    let pick: Pick?
    let correct: Bool
    let won: Bool
    var points: Int?

    private var detail: String {
        guard let pick else { return "–" }
        if correct, let points { return "+\(points)" }
        return (pick.time / 1000).formatted(.number.precision(.fractionLength(1))) + " s"
    }

    var body: some View {
        VStack(spacing: 2) {
            Image(systemName: pick == nil ? "minus" : correct ? "checkmark" : "xmark")
                .font(.subheadline.weight(.bold))
                .foregroundStyle(pick == nil ? Color.secondary : correct ? Theme.win : Theme.loss)
            Text(detail)
                .font(.caption2.monospacedDigit()).foregroundStyle(.secondary)
        }
        .padding(.vertical, Theme.xs)
        .frame(maxWidth: .infinity)
        .background(won ? Theme.win.opacity(0.12) : .clear, in: .card(8))
        .accessibilityElement(children: .combine)
    }
}
