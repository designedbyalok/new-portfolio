import SwiftUI

/// One topic: its picture, how you are doing, and Play. Everything else is one press away.
struct TopicPage: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(GameModel.self) private var game
    @Environment(Router.self) private var router
    let quiz: Quiz
    @State private var size: Int
    @State private var difficulty = Difficulty.climb
    @State private var options = false
    @State private var together = false

    init(quiz: Quiz, initialSize: Int = 7) {
        self.quiz = quiz
        _size = State(initialValue: initialSize)
    }

    var body: some View {
        let paint = Paint.of(quiz), level = profile.level(quiz.id)
        VStack(spacing: 0) {
            // The picture's place keeps its room even before the topic has a picture.
            Color.clear
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .overlay { LiveTile(name: quiz.id).frame(maxWidth: 300).padding(.horizontal, 36).padding(.vertical, 12) }
                .accessibilityHidden(true)
            VStack(spacing: 0) {
                Text(quiz.title.titleCased)
                    .font(.system(size: quiz.title.count > 16 ? 36 : 46, weight: .black)).tracking(-1.5)
                    .lineLimit(2).minimumScaleFactor(0.6).multilineTextAlignment(.center)
                    .accessibilityAddTraits(.isHeader)
                if quiz.spoilers {
                    Label("Contains spoilers", systemImage: "eye.slash").font(.subheadline.weight(.semibold)).padding(.top, 6)
                }
                HStack(spacing: 12) {
                    Text("Level \(level.number)")
                    LevelBar(progress: level.progress, fill: paint.ink, track: paint.ink.opacity(0.18))
                    Text(level.number + 1, format: .number)
                }
                .font(.subheadline.weight(.bold))
                .padding(.top, 22).padding(.bottom, 26)
                .accessibilityElement(children: .ignore)
                .accessibilityLabel("Level \(level.number), \(level.progress) of 100 XP")
                Button { FX.play(.begin); game.start(.random, topic: quiz.id, size: size, difficulty: difficulty.rawValue) } label: {
                    VStack(spacing: 1) {
                        Text("Play").font(.system(size: 22, weight: .heavy))
                        Text("\(size) questions · \(difficulty.title)").font(.subheadline.weight(.semibold)).opacity(0.7)
                    }
                    .foregroundStyle(Color(hex: "#15141a"))
                    .frame(maxWidth: .infinity, minHeight: 70)
                    .background(.white, in: .card(26))
                    .background(paint.c.opacity(0.9), in: .card(26).offset(y: 5))
                }
                .buttonStyle(PressScale())
                HStack(spacing: 10) {
                    Button { FX.play(.begin); game.startSolo(topic: quiz.id, size: size) } label: {
                        Label("Solo", systemImage: "person")
                            .font(.system(size: 17, weight: .bold))
                            .frame(maxWidth: .infinity, minHeight: 52)
                            .background(paint.soft, in: .card(20))
                    }
                    .buttonStyle(PressScale())
                    .accessibilityHint("Play alone. Questions get harder as you get them right")
                    Button { FX.play(.open); together = true } label: {
                        Label("With friends", systemImage: "person.2")
                            .font(.system(size: 17, weight: .bold))
                            .frame(maxWidth: .infinity, minHeight: 52)
                            .background(paint.soft, in: .card(20))
                    }
                    .buttonStyle(PressScale())
                }
                .padding(.top, 17)
                #if !APPCLIP
                LearnRow(topic: quiz.id, paint: paint).padding(.top, 10)
                #endif
            }
            .padding(.horizontal, Theme.gutter).padding(.bottom, 12)
            .frame(maxWidth: 560)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .foregroundStyle(paint.ink)
        .background { paint.bg.ignoresSafeArea() }
        .environment(\.colorScheme, paint.dark ? .dark : .light)
        .toolbarColorScheme(paint.dark ? .dark : .light, for: .navigationBar)
        .toolbarBackground(.hidden, for: .navigationBar)
        .navigationBarTitleDisplayMode(.inline)
        .tint(paint.ink)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button("Match options", systemImage: "slider.horizontal.3") { FX.play(.open); options = true }
                    .tint(paint.ink)
            }
        }
        .sheet(isPresented: $options) {
            MatchOptionsSheet(quiz: quiz, size: $size, difficulty: $difficulty)
        }
        .sheet(isPresented: $together) {
            TogetherSheet(quiz: quiz, size: size, difficulty: difficulty)
        }
    }
}

#if !APPCLIP
/// The way to this topic's course, for the few topics that have one.
private struct LearnRow: View {
    @Environment(LearnStore.self) private var learn
    @Environment(Router.self) private var router
    let topic: String
    let paint: Paint

    var body: some View {
        if let (route, note) = target {
            Button { FX.play(.course); router.go(route) } label: {
                HStack(spacing: 14) {
                    Image(systemName: "graduationcap").font(.system(size: 20, weight: .semibold)).accessibilityHidden(true)
                    VStack(alignment: .leading, spacing: 1) {
                        Text("Learn").font(.system(size: 17, weight: .bold))
                        Text(note).font(.subheadline.weight(.semibold)).opacity(0.75)
                    }
                    Spacer(minLength: 0)
                    Image(systemName: "chevron.right").font(.system(size: 15, weight: .bold)).opacity(0.6).accessibilityHidden(true)
                }
                .multilineTextAlignment(.leading)
                .padding(.horizontal, 18).frame(maxWidth: .infinity, minHeight: 64)
                .background(paint.soft, in: .card(20))
            }
            .buttonStyle(PressScale())
        }
    }

    private var target: (Route, String)? {
        guard let parts = learn.overview.topics[topic]?.split(separator: ":").map(String.init), parts.count == 2 else { return nil }
        if parts[0] == "subject" { return learn.index.subject(parts[1]).map { (.subject($0.id), "\($0.courses.count) courses") } }
        return learn.index.path(parts[1]).map { (.course($0.id), learn.progress.line($0)) }
    }
}
#endif

/// How hard and how long, then the rest of what a topic offers.
private struct MatchOptionsSheet: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(GameModel.self) private var game
    @Environment(Router.self) private var router
    @Environment(\.dismiss) private var dismiss
    let quiz: Quiz
    @Binding var size: Int
    @Binding var difficulty: Difficulty
    @AppStorage(SoloStore.clockKey) private var soloClock = true

    var body: some View {
        let saved = profile.saved.contains(quiz.id)
        VStack(spacing: 0) {
            SheetHead(title: "Match Options").padding(.bottom, 16)
                VStack(alignment: .leading, spacing: 18) {
                    LazyVGrid(columns: [GridItem(.flexible(), spacing: 10), GridItem(.flexible())], spacing: 10) {
                        ForEach(Difficulty.allCases) { level in
                            choice(on: level == difficulty) { difficulty = level } label: {
                                VStack(alignment: .leading, spacing: 3) {
                                    TileArt(name: "ui-\(level.rawValue)") { Image(systemName: level.symbol).font(.system(size: 20, weight: .bold)) }
                                        .frame(width: 44, height: 44).accessibilityHidden(true)
                                    Text(level.title).font(.system(size: 19, weight: .heavy))
                                    Text(level.note).font(.footnote).opacity(0.8).lineLimit(2, reservesSpace: true).multilineTextAlignment(.leading)
                                }
                                .frame(maxWidth: .infinity, minHeight: 86, alignment: .leading)
                            }
                        }
                    }
                    Text("Questions").font(.system(size: 17, weight: .bold))
                    HStack(spacing: 10) {
                        ForEach([(5, "Quick"), (7, "Classic"), (10, "Long")], id: \.0) { n, name in
                            choice(on: n == size) { size = n } label: {
                                VStack(spacing: 0) {
                                    Text(n, format: .number).font(.system(size: 28, weight: .black))
                                    Text(name).font(.footnote.weight(.semibold)).opacity(0.8)
                                }
                                .frame(maxWidth: .infinity, minHeight: 60)
                            }
                            .accessibilityLabel("\(n) questions, \(name)")
                        }
                    }
                    Toggle(isOn: $soloClock) {
                        VStack(alignment: .leading, spacing: 1) {
                            Text("Clock in solo").font(.system(size: 17, weight: .bold))
                            Text("Off means no time limit").font(.footnote).foregroundStyle(.secondary)
                        }
                    }
                    .tint(Color(hex: "#17976b"))
                    .padding(.horizontal, 14).padding(.vertical, 10).background(Theme.fill, in: .card(20))
                    HStack(spacing: 10) {
                        extra("Practice", "sparkles") { dismiss(); game.start(.bot, topic: quiz.id, size: size, difficulty: difficulty.rawValue) }
                        extra("Rankings", "trophy") { dismiss(); router.go(.rankings(quiz.id)) }
                        extra(saved ? "Saved" : "Save", saved ? "bookmark.fill" : "bookmark") {
                            if saved { profile.saved.remove(quiz.id) } else { profile.saved.insert(quiz.id) }
                        }
                    }
                }
        }
        .padding(20)
        .fittedSheet(640)
    }

    private func choice<Label: View>(on: Bool, pick: @escaping () -> Void, @ViewBuilder label: () -> Label) -> some View {
        Button { FX.play(.select); withAnimation(.snappy) { pick() } } label: {
            label()
                .padding(12)
                .foregroundStyle(on ? Color(.systemBackground) : .primary)
                .background(on ? AnyShapeStyle(.primary) : AnyShapeStyle(Theme.fill), in: .card(20))
        }
        .buttonStyle(PressScale())
        .accessibilityAddTraits(on ? .isSelected : [])
    }

    private func extra(_ title: LocalizedStringKey, _ symbol: String, action: @escaping () -> Void) -> some View {
        Button { FX.play(.tap); action() } label: {
            VStack(spacing: 6) {
                Image(systemName: symbol).font(.system(size: 20, weight: .semibold))
                    .frame(width: 48, height: 48).background(.primary.opacity(0.07), in: .circle)
                Text(title).font(.footnote.weight(.bold))
            }
            .frame(maxWidth: .infinity)
        }
        .buttonStyle(PressScale())
    }
}

/// Every way to play this topic with people you know.
private struct TogetherSheet: View {
    #if !APPCLIP
    @Environment(FriendStore.self) private var friends
    @State private var choosing = false
    #endif
    @Environment(GameModel.self) private var game
    @Environment(Router.self) private var router
    @Environment(\.dismiss) private var dismiss
    let quiz: Quiz
    let size: Int
    let difficulty: Difficulty

    var body: some View {
        VStack(spacing: 4) {
                SheetHead(title: "Play with Friends").padding(.bottom, 6)
                way("Play a friend now", "Send a link or a room code", "person.badge.plus") {
                    dismiss(); game.start(.private, topic: quiz.id, size: size, difficulty: difficulty.rawValue)
                }
                way("Send a challenge", "They play the same questions later", "paperplane") {
                    #if APPCLIP
                    challenge(nil)
                    #else
                    if friends.list?.friends.isEmpty == false { choosing = true } else { challenge(nil) }
                    #endif
                }
                way("Start a party", "2 to 8 friends, or 2 against 2", "person.3") {
                    dismiss(); game.start(.party, topic: quiz.id, size: size, difficulty: difficulty.rawValue)
                }
                Spacer(minLength: 0)
        }
        .padding(20)
        .fittedSheet(330)
        #if !APPCLIP
        .sheet(isPresented: $choosing) { ChallengeWhoSheet { challenge($0?.pid) } }
        #endif
    }

    private func challenge(_ pid: String?) {
        dismiss()
        router.show(.create(mode: "friend", topic: quiz.id, size: size, difficulty: difficulty.rawValue, to: pid))
    }

    private func way(_ name: LocalizedStringKey, _ note: LocalizedStringKey, _ symbol: String, action: @escaping () -> Void) -> some View {
        Button { FX.play(.tap); action() } label: {
            HStack(spacing: 14) {
                Image(systemName: symbol).font(.system(size: 19, weight: .semibold))
                    .frame(width: 46, height: 46).background(.primary.opacity(0.07), in: .circle)
                VStack(alignment: .leading, spacing: 1) {
                    Text(name).font(.system(size: 17, weight: .bold))
                    Text(note).font(.subheadline).foregroundStyle(.secondary)
                }
                Spacer(minLength: 0)
                Image(systemName: "chevron.right").font(.system(size: 15, weight: .semibold)).foregroundStyle(.tertiary)
            }
            .padding(.vertical, 10)
            .contentShape(.rect)
        }
        .buttonStyle(PressScale(depth: 0.98))
    }
}
