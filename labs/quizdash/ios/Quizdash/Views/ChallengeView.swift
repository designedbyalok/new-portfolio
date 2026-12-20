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

    private var tint: Color {
        let topic = model?.turn?.question?.topic ?? model?.topic
        return topic.flatMap(catalog.quiz).map { Color(hex: $0.color) } ?? Theme.accent
    }

    private var inQuestion: Bool { model.map { [.question, .reveal].contains($0.stage) } ?? false }

    var body: some View {
        GeometryReader { proxy in
            let island = Island.frame(screenWidth: proxy.size.width, topInset: proxy.safeAreaInsets.top)
            VStack(spacing: 0) {
                if let island {
                    IslandBand(island: island, deadline: inQuestion ? model?.deadline : nil,
                               timerActive: model?.stage == .question, close: { dismiss() }) {
                        if inQuestion, let model, let turn = model.turn {
                            Text("\(turn.turn + 1)/\(turn.size)")
                                .font(.title3.weight(.heavy).monospacedDigit()).fontDesign(.rounded)
                                .accessibilityLabel("Question \(turn.turn + 1) of \(turn.size)")
                        }
                    } trailing: {
                        if inQuestion, let model {
                            Label("\(model.marks.filter { $0 == true }.count)", systemImage: "checkmark.circle.fill")
                                .font(.title3.weight(.heavy).monospacedDigit()).fontDesign(.rounded)
                                .foregroundStyle(Theme.win)
                                .contentTransition(.numericText())
                                .accessibilityLabel("\(model.marks.filter { $0 == true }.count) correct")
                        }
                    }
                } else {
                    TopBar(deadline: model?.deadline ?? .now, timerActive: model?.stage == .question, showTimer: inQuestion) { dismiss() }
                }
                Group {
                    if let model { Stage(model: model) } else { Color.clear }
                }
                .frame(maxWidth: 560)
                .padding(.horizontal, Theme.m + 4)
            }
            .ignoresSafeArea(.container, edges: island == nil ? [] : .top)
        }
        .background(GameBackground(tint: tint))
        .gameStatusBarHidden()
        .task {
            let model = ChallengeModel(launch: launch, profile: profile)
            self.model = model
            await model.begin()
        }
    }
}

private struct Stage: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let model: ChallengeModel

    var body: some View {
        Group {
            switch model.stage {
            case .loading:
                ProgressView().controlSize(.large).frame(maxHeight: .infinity)
            case .intro:
                Intro(model: model)
            case .countdown:
                VStack(spacing: Theme.l) {
                    Spacer()
                    Text("\(catalog.title(model.topic)) · \(model.size) questions")
                        .font(.subheadline.weight(.semibold)).foregroundStyle(Theme.accent)
                    CountdownNumber(deadline: model.deadline)
                    Spacer()
                    Spacer()
                }
            case .question, .reveal:
                if let turn = model.turn, let question = turn.question {
                    Play(model: model, turn: turn, question: question)
                        .id(turn.turn)
                        .transition(.question(reduceMotion))
                }
            case .finished:
                if let summary = model.summary { Finished(summary: summary) }
            case .failed(let message):
                ContentUnavailableView("Challenge unavailable", systemImage: "exclamationmark.triangle", description: Text(message))
            }
        }
        .animation(.app(reduceMotion), value: model.stage)
        .animation(.app(reduceMotion), value: model.turn?.turn)
        .sensoryFeedback(trigger: model.answer?.turn) { _, _ in model.answer.map { $0.correct ? .success : .error } }
    }
}

private struct Intro: View {
    @Environment(CatalogStore.self) private var catalog
    let model: ChallengeModel

    var body: some View {
        let summary = model.summary
        let invited = summary?.you != 0
        VStack(spacing: Theme.l) {
            Spacer()
            AvatarView(index: (invited ? summary?.creator?.avatar : summary?.me?.avatar) ?? 0, size: 96)
            VStack(spacing: Theme.s) {
                Text(invited ? "\(summary?.creator?.name ?? "A friend") challenged you" : "Your challenge")
                    .font(.title.weight(.bold))
                Text("\(catalog.title(model.topic)) · \(model.size) questions · 10 seconds each")
                    .font(.subheadline).foregroundStyle(.secondary)
            }
            Text("You get the same questions. Answer correctly, and faster, to win each one.")
                .font(.body).foregroundStyle(.secondary)
            Spacer()
            switch summary?.state {
            case .join, .play:
                PrimaryButton(title: summary?.state == .play ? "Continue" : "Play", systemImage: "play.fill") {
                    Task { await model.play() }
                }
            case .closed:
                Text("Someone else already accepted this challenge.").foregroundStyle(.secondary)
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
        VStack(alignment: .leading, spacing: Theme.m) {
            ProgressSegments(count: turn.size) { i in
                if i < model.marks.count {
                    switch model.marks[i] {
                    case true?: return Theme.win
                    case false?: return Theme.loss
                    case nil: return Color.secondary.opacity(0.35)
                    }
                }
                return i == turn.turn ? Theme.accent : Color.secondary.opacity(0.2)
            }
            VStack(alignment: .leading, spacing: Theme.m) {
                Text("\(catalog.title(question.topic)) · Question \(turn.turn + 1) of \(turn.size)")
                    .font(.footnote.weight(.medium)).foregroundStyle(.secondary)
                Text(question.prompt)
                    .font((question.image == nil ? Font.title : .title2).weight(.bold))
                    .fixedSize(horizontal: false, vertical: true)
                if let image = question.image {
                    QuestionImage(path: image, alt: question.alt).frame(maxWidth: .infinity)
                } else {
                    TopicBadge(quiz: catalog.quiz(question.topic)).padding(.top, Theme.m)
                }
            }
            .padding(.top, Theme.s)
            Spacer(minLength: Theme.m)
            AnswerList(options: question.options, state: answerState,
                       enabled: model.stage == .question && model.picked == nil) { model.pick($0) }
                .sensoryFeedback(.impact(weight: .light), trigger: model.picked)
            Text(feedback.text)
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(feedback.color)
                .frame(maxWidth: .infinity)
                .frame(height: 24)
                .padding(.bottom, Theme.s)
        }
    }

    private func answerState(_ i: Int) -> AnswerState {
        if model.stage == .reveal, let key = model.answer?.key {
            if i == key { return .correct }
            if i == model.picked { return .wrong }
            return .dimmed
        }
        if model.picked == i { return .chosen }
        return model.picked == nil ? .idle : .dimmed
    }

    private var feedback: (text: String, color: Color) {
        guard model.stage == .reveal else { return (model.picked != nil ? "Checking…" : "", .secondary) }
        guard let answer = model.answer else { return ("Out of time", Theme.loss) }
        guard let time = answer.time else { return ("Too late", Theme.loss) }
        let seconds = (time / 1000).formatted(.number.precision(.fractionLength(1)))
        return answer.correct ? ("Correct in \(seconds) s", Theme.win) : ("Not quite", Theme.loss)
    }
}

private struct Finished: View {
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.dismiss) private var dismiss
    let summary: ChallengeSummary

    private var headline: String {
        guard summary.state == .done, let me = summary.me?.score, let them = summary.rival?.score else {
            return "\(summary.me?.correct ?? 0) of \(summary.size) correct"
        }
        return me > them ? "You win" : me < them ? "You lost" : "Draw"
    }

    private var detail: String {
        switch summary.state {
        case .done: "\(summary.me?.score ?? 0) – \(summary.rival?.score ?? 0) against \(summary.rival?.name ?? "them")"
        case .waiting: "Waiting for \(summary.rival?.name ?? "your opponent") to play. The result appears in Challenges."
        case .open where summary.mode == "open": "The next player on this topic gets your questions. The result appears in Challenges."
        default: "Send the link. Your friend gets the same questions and ten seconds each."
        }
    }

    var body: some View {
        ScrollView {
            VStack(spacing: Theme.l) {
                VStack(spacing: Theme.s) {
                    Text(catalog.title(summary.topic)).font(.subheadline.weight(.semibold)).foregroundStyle(Theme.accent)
                    Text(headline).font(.largeTitle.weight(.heavy)).fontDesign(.rounded)
                    Text(detail).font(.body).foregroundStyle(.secondary).multilineTextAlignment(.center)
                }
                .padding(.top, Theme.l)
                if summary.state == .open && summary.mode == "friend" {
                    ShareLink(item: summary.shareURL,
                              message: Text("I challenge you to \(summary.size) \(catalog.title(summary.topic)) questions on Quizdash. Can you beat me?")) {
                        Label("Send challenge", systemImage: "paperplane.fill").font(.headline).frame(maxWidth: .infinity, minHeight: 34)
                    }
                    .prominentCapsule()
                }
                if let rounds = summary.rounds {
                    VStack(spacing: 0) {
                        HStack {
                            Text("Questions").frame(maxWidth: .infinity, alignment: .leading)
                            Text("You").frame(width: 52)
                            Text(summary.rival?.name ?? "Them").lineLimit(1).frame(width: 60)
                        }
                        .font(.footnote.weight(.semibold))
                        .foregroundStyle(.secondary)
                        .padding(.horizontal, Theme.m)
                        .padding(.bottom, Theme.s)
                        VStack(spacing: 0) {
                            ForEach(Array(rounds.enumerated()), id: \.offset) { i, round in
                                RoundRow(round: round, you: summary.you ?? 0)
                                if i < rounds.count - 1 { Divider().padding(.leading, Theme.m) }
                            }
                        }
                        .background(Theme.fill, in: .card(16))
                    }
                }
                SecondaryButton(title: "Done") { dismiss() }.padding(.bottom, Theme.m)
            }
        }
        .scrollIndicators(.hidden)
        .overlay { if headline == "You win" { Confetti().ignoresSafeArea() } }
    }
}

private struct RoundRow: View {
    let round: Round
    let you: Int

    var body: some View {
        let mine = round.picks.indices.contains(you) ? round.picks[you] : nil
        let theirs = round.picks.indices.contains(1 - you) ? round.picks[1 - you] : nil
        HStack(spacing: Theme.m) {
            if let image = round.image {
                QuestionImage(path: image, alt: round.alt, maxWidth: 44, maxHeight: 32)
            }
            VStack(alignment: .leading, spacing: 2) {
                Text(round.image == nil ? round.prompt : round.options[round.key])
                    .font(.subheadline.weight(.semibold)).lineLimit(2)
                if round.image == nil {
                    Text(round.options[round.key]).font(.caption).foregroundStyle(.secondary)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            PickMark(pick: mine, key: round.key, won: round.winner == you).frame(width: 52)
            PickMark(pick: theirs, key: round.key, won: round.winner == 1 - you).frame(width: 60)
        }
        .padding(.horizontal, Theme.m)
        .padding(.vertical, 12)
    }
}

private struct PickMark: View {
    let pick: Pick?
    let key: Int
    let won: Bool

    var body: some View {
        VStack(spacing: 2) {
            Image(systemName: pick == nil ? "minus" : pick?.choice == key ? "checkmark" : "xmark")
                .font(.subheadline.weight(.bold))
                .foregroundStyle(pick == nil ? Color.secondary : pick?.choice == key ? Theme.win : Theme.loss)
            Text(pick.map { ($0.time / 1000).formatted(.number.precision(.fractionLength(1))) + " s" } ?? "–")
                .font(.caption2.monospacedDigit()).foregroundStyle(.secondary)
        }
        .padding(.vertical, Theme.xs)
        .frame(maxWidth: .infinity)
        .background(won ? Theme.win.opacity(0.12) : .clear, in: .card(8))
        .accessibilityElement(children: .combine)
    }
}
