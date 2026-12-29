import SwiftUI

/// One topic, filling the screen: its art, how you are doing, and Play in thumb reach.
struct TopicView: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    let quiz: Quiz
    @State private var size: Int
    @State private var difficulty = Difficulty.climb

    init(quiz: Quiz, initialSize: Int = 7) {
        self.quiz = quiz
        _size = State(initialValue: initialSize)
    }

    var body: some View {
        let saved = profile.saved.contains(quiz.id)
        GeometryReader { g in
            ScrollView {
                VStack(spacing: Theme.l) {
                    VStack(spacing: 18) {
                        if quiz.hasScene {
                            Spacer(minLength: g.size.height * 0.26)
                        } else {
                            Spacer(minLength: 0)
                            FloatingIcon(path: quiz.cover, size: min(230, g.size.height * 0.29))
                            Spacer(minLength: 0)
                        }
                        TopicHeading(quiz: quiz)
                        MatchOptions(size: $size, difficulty: $difficulty)
                        PlayActions(quiz: quiz, size: size, difficulty: difficulty)
                    }
                    // The next section peeks in, so it is clear there is more below.
                    .frame(minHeight: max(0, g.size.height - 40))
                    WarmUp(quiz: quiz)
                }
                .padding(.horizontal, Theme.gutter)
                .padding(.bottom, Theme.l)
                .frame(maxWidth: 560).frame(maxWidth: .infinity)
            }
            .scrollIndicators(.hidden)
        }
        .background { TopicBackdrop(quiz: quiz) }
        .foregroundStyle(.white)
        .environment(\.colorScheme, .dark)
        .toolbarColorScheme(.dark, for: .navigationBar)
        .toolbarBackground(.hidden, for: .navigationBar)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button("\(quiz.title) rankings", systemImage: "trophy") { FX.play(.tap); router.go(.rankings(quiz.id)) }.tint(.white)
            }
            ToolbarItem(placement: .topBarTrailing) {
                Button(saved ? "Remove from Saved" : "Save", systemImage: saved ? "bookmark.fill" : "bookmark") {
                    FX.play(.select)
                    if saved { profile.saved.remove(quiz.id) } else { profile.saved.insert(quiz.id) }
                }
                .contentTransition(.symbolEffect(.replace))
                .tint(.white)
            }
        }
    }
}

private struct TopicHeading: View {
    @Environment(ProfileStore.self) private var profile
    let quiz: Quiz

    var body: some View {
        let level = profile.level(quiz.id)
        VStack(spacing: 10) {
            Text(quiz.title)
                .font(.system(size: 42, weight: .black, design: quiz.format == .tile ? .rounded : .default))
                .fontWidth(quiz.format == .tile ? .standard : .condensed)
                .multilineTextAlignment(.center).lineLimit(3).minimumScaleFactor(0.6)
                .shadow(color: .black.opacity(0.45), radius: 8, y: 2)
                .accessibilityAddTraits(.isHeader)
            AdaptiveStack(spacing: 10) {
                Text("\(quiz.count.formatted()) questions")
                if quiz.spoilers { Label("Spoilers", systemImage: "eye.slash.fill") }
            }
            .font(.subheadline.weight(.semibold)).foregroundStyle(.white.opacity(0.85))
            HStack(spacing: 10) {
                Text("Lv \(level.number)")
                Capsule().fill(.white.opacity(0.22)).frame(height: 8)
                    .overlay(alignment: .leading) {
                        GeometryReader { g in Capsule().fill(.white).frame(width: max(8, g.size.width * Double(level.progress) / 100)) }
                    }
                Text("Lv \(level.number + 1)")
            }
            .font(.footnote.weight(.heavy)).fontDesign(.rounded)
            .frame(maxWidth: 280)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("Level \(level.number), \(level.progress) of 100 XP")
        }
    }
}

private struct MatchOptions: View {
    @Binding var size: Int
    @Binding var difficulty: Difficulty

    var body: some View {
        VStack(spacing: 12) {
            OptionRow(options: [5, 7, 10], selection: $size) { Text("\($0) questions") }
            Divider().overlay(.white.opacity(0.12))
            OptionRow(options: Difficulty.allCases, selection: $difficulty) { Text($0.title) }
            Text(difficulty.note)
                .font(.footnote.weight(.medium)).foregroundStyle(.white.opacity(0.85))
                .multilineTextAlignment(.center)
                .contentTransition(.opacity).animation(.snappy, value: difficulty)
        }
        .padding(12)
        .glassCard(radius: 28)
    }
}

/// Choices side by side, with a pill that slides to the one you tap.
private struct OptionRow<Value: Hashable, Label: View>: View {
    let options: [Value]
    @Binding var selection: Value
    @ViewBuilder let label: (Value) -> Label
    @Namespace private var pill

    var body: some View {
        AdaptiveStack(spacing: 2) {
            ForEach(options, id: \.self) { option in
                let on = option == selection
                Button {
                    FX.play(.select)
                    withAnimation(.spring(duration: 0.3, bounce: 0.25)) { selection = option }
                } label: {
                    label(option)
                        .font(.subheadline.weight(.bold)).fontDesign(.rounded)
                        .lineLimit(1).minimumScaleFactor(0.7)
                        .foregroundStyle(on ? .black : .white)
                        .padding(.horizontal, 4)
                        .frame(maxWidth: .infinity, minHeight: 44)
                        .background { if on { Capsule().fill(.white).matchedGeometryEffect(id: "pill", in: pill) } }
                        .contentShape(.capsule)
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(on ? .isSelected : [])
            }
        }
    }
}

private struct PlayActions: View {
    #if !APPCLIP
    @Environment(FriendStore.self) private var friends
    @State private var choosing = false
    #endif
    @Environment(GameModel.self) private var game
    @Environment(Router.self) private var router
    let quiz: Quiz
    let size: Int
    let difficulty: Difficulty

    var body: some View {
        VStack(spacing: 14) {
            PrimaryButton(title: "Play", systemImage: "play.fill") {
                game.start(.random, topic: quiz.id, size: size, difficulty: difficulty.rawValue)
            }
            GlassGroup {
                AdaptiveStack {
                    way("Friend", "person.badge.plus", hint: "Play live with a room code") {
                        game.start(.private, topic: quiz.id, size: size, difficulty: difficulty.rawValue)
                    }
                    way("Party", "person.3.fill", hint: "2 to 8 friends, or 2 against 2") {
                        game.start(.party, topic: quiz.id, size: size, difficulty: difficulty.rawValue)
                    }
                    way("Challenge", "paperplane.fill", hint: "They play the same questions later") {
                        #if APPCLIP
                        challenge(nil)
                        #else
                        if friends.list?.friends.isEmpty == false { choosing = true } else { challenge(nil) }
                        #endif
                    }
                    way("Practice", "sparkles", hint: "Play Dash, a bot") {
                        game.start(.bot, topic: quiz.id, size: size, difficulty: difficulty.rawValue)
                    }
                }
            }
        }
        #if !APPCLIP
        .sheet(isPresented: $choosing) { ChallengeWhoSheet { challenge($0?.pid) } }
        #endif
    }

    private func challenge(_ pid: String?) {
        router.show(.create(mode: "friend", topic: quiz.id, size: size, difficulty: difficulty.rawValue, to: pid))
    }

    private func way(_ title: LocalizedStringKey, _ symbol: String, hint: LocalizedStringKey, action: @escaping () -> Void) -> some View {
        Button { FX.play(.tap); action() } label: {
            Label(title, systemImage: symbol)
                .font(.subheadline.weight(.bold)).fontDesign(.rounded)
                .labelStyle(CompactLabel())
                .lineLimit(1).minimumScaleFactor(0.7)
                .frame(maxWidth: .infinity, minHeight: 50)
                .contentShape(.capsule)
        }
        .buttonStyle(PressScale())
        .glassCapsule(interactive: true)
        .accessibilityHint(Text(hint))
    }
}

private struct CompactLabel: LabelStyle {
    func makeBody(configuration: Configuration) -> some View {
        ViewThatFits(in: .horizontal) {
            HStack(spacing: 6) { configuration.icon; configuration.title }
            configuration.title
        }
    }
}

/// Sample questions as cards. Tap one to turn it over.
private struct WarmUp: View {
    let quiz: Quiz

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("Warm up").font(.system(.title2, design: .rounded, weight: .heavy))
                .accessibilityAddTraits(.isHeader)
            ForEach(quiz.examples, id: \.self) { pair in
                if pair.count > 1 { FlipCard(question: pair[0], answer: pair[1], tone: Tone(quiz.color)) }
            }
            Text(quiz.intro).font(.body).foregroundStyle(.white.opacity(0.85)).padding(.top, 6)
            Text("Ten seconds a question. Quicker correct answers score more, and the last question counts double." + (quiz.spoilers ? " This topic contains spoilers and never appears in mixed matches." : ""))
                .font(.footnote).foregroundStyle(.white.opacity(0.75))
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

private struct FlipCard: View {
    let question: String
    let answer: String
    let tone: Tone
    @State private var flipped = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        Button {
            FX.play(.open)
            withAnimation(reduceMotion ? .easeInOut(duration: 0.2) : .spring(duration: 0.5, bounce: 0.25)) { flipped.toggle() }
        } label: {
            VStack(alignment: .leading, spacing: 6) {
                Text(flipped ? answer : question)
                    .font(flipped ? .title3.weight(.heavy) : .headline).fontDesign(.rounded)
                    .multilineTextAlignment(.leading)
                Text(flipped ? "Tap to see the question" : "Tap to see the answer").font(.footnote.weight(.medium)).opacity(0.8)
            }
            .foregroundStyle(flipped ? tone.night : .white)
            .frame(maxWidth: .infinity, minHeight: 64, alignment: .leading)
            .rotation3DEffect(.degrees(flipped && !reduceMotion ? 180 : 0), axis: (1, 0, 0))
            .padding(18)
            .background(flipped ? AnyShapeStyle(tone.base) : AnyShapeStyle(.white.opacity(0.12)), in: .card(24))
            .rotation3DEffect(.degrees(flipped && !reduceMotion ? 180 : 0), axis: (1, 0, 0), perspective: 0.4)
        }
        .buttonStyle(.plain)
    }
}
