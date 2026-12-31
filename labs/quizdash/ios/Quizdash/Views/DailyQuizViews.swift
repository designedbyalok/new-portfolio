import SwiftUI

/// The words at the start of the Daily Quiz. Your bird walks behind them: see DailyWalk.
struct DailyIntro: View {
    let model: ChallengeModel

    private var day: String {
        guard let key = model.daily?.day else { return "Today" }
        let format = DateFormatter()
        format.locale = Locale(identifier: "en_US_POSIX"); format.timeZone = .gmt; format.dateFormat = "yyyy-MM-dd"
        return format.date(from: key)?.formatted(.dateTime.weekday(.wide).day().month(.wide)) ?? "Today"
    }

    var body: some View {
        let resume = model.daily?.status == "play", ink = Color(hex: "#2f1c00")
        VStack(spacing: 0) {
            Spacer(minLength: 0)
            VStack(spacing: 4) {
                if model.stage == .countdown {
                    CountdownNumber(deadline: model.deadline)
                        .foregroundStyle(Color(hex: "#15141a")).frame(width: 104, height: 104).background(.white, in: .card(34))
                    Text("Get ready").font(.system(size: 22, weight: .heavy)).padding(.top, 14)
                } else {
                    Text(day).font(.system(size: 17, weight: .bold)).opacity(0.85)
                    Text("Daily Quiz").font(.system(size: 52, weight: .black)).tracking(-2).minimumScaleFactor(0.7).lineLimit(1)
                        .accessibilityAddTraits(.isHeader)
                    Button { FX.play(.tap); Task { await model.play() } } label: {
                        Text(resume ? "Continue" : "Start").font(.system(size: 22, weight: .heavy)).foregroundStyle(Color(hex: "#15141a"))
                            .frame(maxWidth: .infinity, minHeight: 62)
                            .background(.white, in: .card(26))
                            .background(Color(hex: "#1d8a5b"), in: RoundedRectangle.card(26).offset(y: 5))
                    }
                    .buttonStyle(PressScale())
                    .padding(.top, 12)
                    Text(resume ? "Your quiz is still going, and the clock kept running."
                         : "\(model.size) questions, one try. New quiz in \(DailyQuiz.remaining(until: model.daily?.ends ?? 0)).")
                        .font(.system(size: 15, weight: .semibold)).multilineTextAlignment(.center).padding(.top, 16)
                }
            }
            .frame(minHeight: 216, alignment: .top)
            .foregroundStyle(ink)
            .padding(.top, 20).padding(.bottom, Theme.m)
        }
        .environment(\.colorScheme, .light)
    }
}

struct DailyFinished: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(Router.self) private var router
    @Environment(ProfileStore.self) private var profile
    let summary: DailySummary
    let extras: Extras
    @State private var act = BirdAct(mood: "happy", move: nil)

    var body: some View {
        let good = (summary.correct ?? 0) * 2 >= summary.size
        ScrollView {
            VStack(spacing: 14) {
                BirdView(look: profile.avatar, act: act, whole: "yes", finale: good).frame(height: 230).zIndex(2).accessibilityHidden(true)
                Text("\(summary.score ?? 0) points").font(.system(size: 54, weight: .black)).tracking(-1.8).minimumScaleFactor(0.6).lineLimit(1)
                    .accessibilityAddTraits(.isHeader)
                Text("\(DailyQuiz.ordinal(summary.rank ?? 1)) of \(summary.players ?? 1) today · Next quiz in \(DailyQuiz.remaining(until: summary.ends))")
                    .font(.system(size: 16, weight: .semibold)).multilineTextAlignment(.center)
                ExtrasView(extras: extras)
                if let rounds = summary.rounds { Recap(rounds: rounds, me: 0).padding(.top, 6) }
            }
            .padding(.bottom, Theme.m)
        }
        .scrollIndicators(.hidden)
        .floatingBar {
            HStack(alignment: .top, spacing: 10) {
                #if !APPCLIP
                PrimaryButton(title: "See today’s rankings", systemImage: "trophy.fill") {
                    dismiss()
                    router.path = [.rankings("daily")]
                }
                #else
                Spacer()
                #endif
                ShareLink(item: Config.server.appending(queryItems: [URLQueryItem(name: "daily", value: "1")]),
                          message: Text("I scored \(summary.score ?? 0) in today's Quizdash Daily Quiz. Can you beat that?")) {
                    Image(systemName: "square.and.arrow.up").font(.title3.weight(.semibold)).frame(width: 56, height: 56).contentShape(.circle)
                }
                .buttonStyle(PressScale()).glassCircle().accessibilityLabel("Share score")
            }
            .padding(.bottom, Theme.xs)
        }
        .onHill(birdHeight: 230, place: .after((summary.correct ?? 0) * 5 >= summary.size * 4 ? 1 : good ? 0 : -1))
        .onAppear { act = BirdAct(turn: 1, mood: good ? "happy" : "neutral", move: good ? "wave" : nil) }
    }
}
