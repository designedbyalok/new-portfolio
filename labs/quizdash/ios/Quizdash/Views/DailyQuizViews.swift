import SwiftUI

/// The Daily Quiz, the rankings and parties, under Quick match.
struct TodayCards: View {
    @Environment(Router.self) private var router
    @Environment(GameModel.self) private var game
    @AppStorage(DailyQuiz.key) private var result = ""

    var body: some View {
        VStack(spacing: 12) {
        AdaptiveStack(spacing: 12) {
            TodayCard(title: "Daily Quiz", detail: DailyQuiz.score(result).map { "Done · \($0) points" } ?? "One try a day",
                      symbol: "calendar", tint: Color(hex: "#E8750C")) { router.challenge = .daily }
            TodayCard(title: "Rankings", detail: "Friends to world", symbol: "trophy.fill", tint: Color(hex: "#6B4DE8")) { router.go(.rankings("all")) }
        }
        TodayCard(title: "Party", detail: "2 to 8 friends, or 2 against 2", symbol: "person.3.fill", tint: Color(hex: "#12934F")) {
            game.start(.party, topic: "mixed", size: 7)
        }
        }
    }
}

private struct TodayCard: View {
    let title: String
    let detail: String
    let symbol: String
    let tint: Color
    let action: () -> Void

    var body: some View {
        Button { FX.play(.tap); action() } label: {
            HStack(spacing: 10) {
                Image(systemName: symbol).font(.headline).foregroundStyle(.white)
                    .frame(width: 40, height: 40).background(tint.gradient, in: .card(13))
                VStack(alignment: .leading, spacing: 1) {
                    Text(title).font(.headline).fontDesign(.rounded).foregroundStyle(.primary)
                    Text(detail).font(.caption.weight(.medium)).foregroundStyle(.primary.opacity(0.7))
                }
                .lineLimit(1).minimumScaleFactor(0.8)
                Spacer(minLength: 0)
            }
            .padding(12).frame(maxWidth: .infinity)
            .background(tint.opacity(0.16), in: .card(24)).contentShape(.card(24))
        }
        .buttonStyle(PressScale())
        .glassCard(radius: 24)
        .accessibilityElement(children: .combine)
    }
}

struct DailyIntro: View {
    let model: ChallengeModel

    var body: some View {
        let resume = model.daily?.status == "play"
        VStack(spacing: Theme.l) {
            Spacer()
            Image(systemName: "calendar").font(.system(size: 64, weight: .semibold)).accessibilityHidden(true)
            VStack(spacing: Theme.s) {
                Text("Daily Quiz").font(.largeTitle.weight(.heavy)).fontDesign(.rounded)
                Text("\(model.size) questions · 10 seconds each").font(.subheadline).foregroundStyle(.secondary)
            }
            Text(resume ? "Your quiz is still going, and the clock kept running."
                 : "Everyone gets the same questions, and you get one try. The next quiz starts in \(DailyQuiz.remaining(until: model.daily?.ends ?? 0)).")
                .font(.body).foregroundStyle(.secondary)
            Spacer()
            PrimaryButton(title: resume ? "Continue" : "Start", systemImage: "play.fill") { Task { await model.play() } }
        }
        .multilineTextAlignment(.center)
        .padding(.bottom, Theme.m)
    }
}

struct DailyFinished: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(Router.self) private var router
    let summary: DailySummary
    let items: [String]

    var body: some View {
        ScrollView {
            VStack(spacing: Theme.l) {
                VStack(spacing: Theme.s) {
                    Text("Daily Quiz").font(.subheadline.weight(.semibold)).foregroundStyle(Theme.ink)
                    Text("\(summary.score ?? 0) points").font(.largeTitle.weight(.heavy)).fontDesign(.rounded)
                    Text("\(summary.correct ?? 0) of \(summary.size) correct · \(DailyQuiz.ordinal(summary.rank ?? 1)) of \(summary.players ?? 1) so far today")
                    Text("Next quiz in \(DailyQuiz.remaining(until: summary.ends))").foregroundStyle(.secondary)
                }
                .multilineTextAlignment(.center)
                .padding(.top, Theme.l)
                NewItems(items: items)
                VStack(spacing: 10) {
                    #if !APPCLIP
                    PrimaryButton(title: "See today's rankings", systemImage: "trophy.fill") {
                        dismiss()
                        router.drawer = false
                        router.path = [.rankings("daily")]
                    }
                    #endif
                    ShareLink(item: Config.publicSite.appending(queryItems: [URLQueryItem(name: "daily", value: "1")]),
                              message: Text("I scored \(summary.score ?? 0) in today's Quizdash Daily Quiz. Can you beat that?")) {
                        Label("Share", systemImage: "square.and.arrow.up").font(.headline).foregroundStyle(.white)
                            .frame(maxWidth: .infinity, minHeight: 52).contentShape(.capsule)
                    }
                    .buttonStyle(PressScale()).glassCapsule(interactive: true)
                }
                if let rounds = summary.rounds {
                    VStack(spacing: 0) {
                        ForEach(Array(rounds.enumerated()), id: \.offset) { i, round in
                            RoundRow(round: round, you: 0, alone: true)
                            if i < rounds.count - 1 { Divider().padding(.leading, Theme.m) }
                        }
                    }
                    .background(Theme.fill, in: .card(16))
                }
                SecondaryButton(title: "Done") { dismiss() }.padding(.bottom, Theme.m)
            }
        }
        .scrollIndicators(.hidden)
    }
}
