import SwiftUI

/// Everything that slides past while the bird walks: a turning sun, clouds, two rows of hills and the lawn. Decoration only.
struct DailyWorld: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 30, paused: reduceMotion)) { context in
            let t = reduceMotion ? 0 : context.date.timeIntervalSinceReferenceDate
            let rows: [(Path, CGFloat, Color, Double)] = [
                (Path(svg: "M0 200V120C90 40 170 40 260 110S420 150 500 80 700 50 800 120V200z"), 200, Color(hex: "#ffa53d"), 120),
                (Path(svg: "M0 200V130C70 90 130 80 210 130S360 170 440 120 610 70 690 110 770 130 800 130V200z"), 118, Color(hex: "#ff7d4d"), 48)]
            Canvas { g, size in
                let w = size.width, h = size.height, floor = h * 0.62
                g.fill(Path(CGRect(origin: .zero, size: size)), with: .color(Color(hex: "#ffc02e")))
                // The sun, with rays that turn slowly.
                let sun = CGPoint(x: w / 2, y: floor - 150)
                for i in 0..<12 {
                    var ray = g
                    ray.translateBy(x: sun.x, y: sun.y)
                    ray.rotate(by: .degrees(Double(i) * 30 + t * 4.5))
                    ray.fill(Path(roundedRect: CGRect(x: -11, y: -168, width: 22, height: 62), cornerRadius: 11), with: .color(Color(hex: "#ffd766")))
                }
                g.fill(Path(ellipseIn: CGRect(x: sun.x - 84, y: sun.y - 84, width: 168, height: 168)), with: .color(Color(hex: "#ffe38f")))
                // Clouds drift from right to left, each at its own pace.
                for (top, width, seconds, start) in [(0.10, 150.0, 46.0, 9.0), (0.27, 98.0, 62.0, 38.0), (0.03, 112.0, 54.0, 22.0)] {
                    let part = ((t + start) / seconds).truncatingRemainder(dividingBy: 1), x = w - part * (w + width)
                    let k = width / 160
                    var cloud = Path()
                    for (cx, cy, r) in [(30.0, 36.0, 24.0), (62.0, 26.0, 34.0), (104.0, 30.0, 26.0), (132.0, 42.0, 18.0)] {
                        cloud.addEllipse(in: CGRect(x: x + (cx - r) * k, y: h * top + (cy - r) * k, width: 2 * r * k, height: 2 * r * k))
                    }
                    cloud.addRect(CGRect(x: x + 28 * k, y: h * top + 36 * k, width: 106 * k, height: 24 * k))
                    g.fill(cloud, with: .color(.white.opacity(0.92)))
                }
                // Hills roll by: the far row slowly, the near row faster.
                for (shape, tall, colour, seconds) in rows {
                    let width = max(w, 760), shift = (t / seconds).truncatingRemainder(dividingBy: 1) * width
                    for copy in 0..<2 {
                        let path = shape.applying(CGAffineTransform(scaleX: width / 800, y: tall / 200))
                            .offsetBy(dx: CGFloat(copy) * width - shift, dy: floor - tall + 26)
                        g.fill(path, with: .color(colour))
                    }
                }
                g.fill(Path(CGRect(x: 0, y: floor, width: w, height: h - floor)), with: .color(Color(hex: "#43c78c")))
                // Tufts on the verge pass at walking pace.
                let step = 150.0, shift = (t * 70).truncatingRemainder(dividingBy: step)
                var x = -shift
                while x < w + step {
                    g.fill(Path(ellipseIn: CGRect(x: x, y: floor + 34, width: 44, height: 9)), with: .color(Color(hex: "#2fae7a")))
                    g.fill(Path(ellipseIn: CGRect(x: x + 84, y: floor + 74, width: 30, height: 7)), with: .color(Color(hex: "#2fae7a")))
                    x += step
                }
            }
        }
        .ignoresSafeArea()
        .accessibilityHidden(true)
    }
}

/// The start of the Daily Quiz: your bird out for a walk.
struct DailyIntro: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let model: ChallengeModel
    @State private var act = BirdAct(mood: "cool", move: nil)

    private var day: String {
        guard let key = model.daily?.day else { return "Today" }
        let format = DateFormatter()
        format.locale = Locale(identifier: "en_US_POSIX"); format.timeZone = .gmt; format.dateFormat = "yyyy-MM-dd"
        return format.date(from: key)?.formatted(.dateTime.weekday(.wide).day().month(.wide)) ?? "Today"
    }

    var body: some View {
        let resume = model.daily?.status == "play", ink = Color(hex: "#2f1c00")
        VStack(spacing: 0) {
            GeometryReader { g in
                BirdView(look: profile.avatar, act: act, whole: "tall", walk: !reduceMotion) {
                    FX.play(.tap)
                    act = BirdAct(turn: act.turn + 1, mood: "cool", move: "wave")
                }
                // Its shoes land on the lawn, which starts at 62% of the screen.
                .frame(height: min(g.size.height, 330))
                .frame(maxHeight: .infinity, alignment: .bottom)
                .accessibilityLabel("Say hi to your bird")
            }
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
        .onChange(of: model.stage) { if model.stage == .countdown { act = BirdAct(turn: act.turn + 1, mood: "happy", move: nil) } }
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
                BirdView(look: profile.avatar, act: act, whole: "yes").frame(height: 230).accessibilityHidden(true)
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
                ShareLink(item: Config.publicSite.appending(queryItems: [URLQueryItem(name: "daily", value: "1")]),
                          message: Text("I scored \(summary.score ?? 0) in today's Quizdash Daily Quiz. Can you beat that?")) {
                    Image(systemName: "square.and.arrow.up").font(.title3.weight(.semibold)).frame(width: 56, height: 56).contentShape(.circle)
                }
                .buttonStyle(PressScale()).glassCircle().accessibilityLabel("Share score")
            }
            .padding(.bottom, Theme.xs)
        }
        .onAppear { act = BirdAct(turn: 1, mood: good ? "happy" : "neutral", move: good ? "wave" : nil) }
    }
}
