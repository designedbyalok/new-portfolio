import SwiftUI

/// What a new player said they like, as category names. Home suggests these first.
enum Likes {
    static let key = "likedCategories"
    static var all: [String] { UserDefaults.standard.stringArray(forKey: key) ?? [] }
}

extension Look {
    /// Where the bird's kind sits in an avatar number: after the mascot, head, eyes, back and title. See public/looks.js.
    static let kindBase = 12 * 32 * 16 * 32 * 128
    /// 0 for Dash, 1 for Zip.
    static func kind(of avatar: Int) -> Int { (max(0, avatar) / kindBase) % 8 }
}

/// The first run: your bird says hello, shows what you can do, learns your name and what you like,
/// and offers to save your progress. One thing per screen, with one button at the bottom.
/// Invites skip this and go directly to the requested game.
struct OnboardingView: View {
    static let key = "openedQuizdash"
    @AppStorage(OnboardingView.key) private var entered = false
    @Environment(GameModel.self) private var game
    @Environment(AccountStore.self) private var account
    @Environment(ProfileStore.self) private var profile
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var step = 0
    /// How much of the screen the words take, so the hills meet the bird's feet.
    @State private var floor: CGFloat = 320
    @State private var act = BirdAct()
    @State private var name = ""
    @State private var likes: Set<String> = []
    @State private var signIn: SignInSheet.Start?
    /// How tall the screen is.
    @State private var tall: CGFloat = 0
    @FocusState private var typing: Bool

    private static let steps = 5
    /// The colours each step turns the screen.
    private static let paints = ["Daily", "Science", "Music", "World", "Mixed"]
    /// How the bird takes each step.
    private static let acts: [(String, String?)] = [("happy", "wave"), ("proud", "clap"), ("wink", nil), ("wow", "jump"), ("happy", "dance")]

    var body: some View {
        let paint = Paint.of(Self.paints[step])
        VStack(spacing: 0) {
            if step > 0 { ProgressTop(step: step, of: Self.steps - 1, paint: paint) { move(to: step - 1) } }
            BirdView(look: profile.avatar, act: act, whole: "yes")
                .frame(maxWidth: .infinity)
                .frame(maxHeight: step == 0 ? .infinity : 230)
                // On the first screen Dash is part of the picture. This one gets ready meanwhile.
                .opacity(step == 0 ? 0 : 1)
                .accessibilityHidden(true)
            Group {
                switch step {
                case 0: hello
                case 1: tour
                case 2: who
                case 3: taste
                default: keep
                }
            }
            .transition(reduceMotion ? .opacity : .asymmetric(insertion: .move(edge: .trailing).combined(with: .opacity), removal: .opacity))
            .frame(maxWidth: 520)
            .padding(.horizontal, Theme.gutter)
            .padding(.bottom, 12)
            .onGeometryChange(for: CGFloat.self) { $0.size.height + $0.safeAreaInsets.bottom } action: { floor = $0 }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .foregroundStyle(step == 0 ? Color(hex: "#fff6e2") : paint.ink)
        .background { ZStack { paint.bg; Hills(colour: paint.bg, back: floor + 60, front: floor + 24); scenery }.ignoresSafeArea().onGeometryChange(for: CGFloat.self) { $0.size.height + $0.safeAreaInsets.top + $0.safeAreaInsets.bottom } action: { tall = $0 } }
        .environment(\.colorScheme, paint.dark ? .dark : .light)
        .animation(reduceMotion ? .easeInOut(duration: 0.2) : .spring(duration: 0.45, bounce: 0.15), value: step)
        .sheet(item: $signIn) { SignInSheet(start: $0) }
        .onAppear { name = profile.name }
        .onChange(of: account.signedIn) { _, signedIn in if signedIn { finish() } }
        .onChange(of: game.isPresented) { _, active in if active { entered = true } }
    }

    /// The first screen is where the splash ended: same hill, same Dash.
    @ViewBuilder private var scenery: some View {
        if step == 0 {
            GeometryReader { g in DashWorld(up: true, ground: g.size.height * SplashView.ground, dash: true, flowers: false) }
                .transition(.opacity)
        }
    }

    // MARK: Steps

    private var hello: some View {
        VStack(spacing: 12) {
            Text("Welcome to Quizdash").font(.subheadline.weight(.semibold)).opacity(0.85)
            Text("Quick quizzes,\nreal rivals")
                .font(.system(size: 42, weight: .black)).tracking(-1.5)
                .multilineTextAlignment(.center).minimumScaleFactor(0.7)
                .accessibilityAddTraits(.isHeader)
            Spacer(minLength: 0)
            Button("Get started") { move(to: 1) }.buttonStyle(ChunkyStyle(edge: Color(hex: "#d9760c"), height: 62))
            Button("I have an account") { FX.play(.tap); signIn = .back }
                .font(.system(size: 17, weight: .bold)).frame(minHeight: 44)
        }
        // Starts below the top of the hill.
        .frame(height: max(272, tall * (1 - SplashView.ground) - 88))
    }

    private var tour: some View {
        VStack(spacing: 18) {
            Bubble(text: "Here’s what we can do", paint: paint(1))
            VStack(alignment: .leading, spacing: 10) {
                Point(art: "ui-matches", title: "Play anyone, live", note: "Seven questions, about two minutes. Quicker right answers score more.", paint: paint(1))
                Point(art: "ui-party", title: "Go solo or bring friends", note: "Play alone, send a challenge, or fill a party of up to eight.", paint: paint(1))
                Point(art: "ui-streak", title: "Keep a streak, win awards", note: "Play each day, earn medals, and unlock things for your bird to wear.", paint: paint(1))
            }
            Spacer(minLength: 0)
            BigButton(title: "Continue", paint: paint(1)) { move(to: 2) }
        }
    }

    private var who: some View {
        VStack(spacing: 18) {
            Bubble(text: "What should I call you?", paint: paint(2))
            TextField("Your name", text: $name)
                .font(.system(size: 20, weight: .bold))
                .textInputAutocapitalization(.words).autocorrectionDisabled()
                .submitLabel(.done).focused($typing)
                .onChange(of: name) { _, value in if value.count > 18 { name = String(value.prefix(18)) } }
                .padding(.horizontal, 18).frame(minHeight: 58)
                .foregroundStyle(Color(hex: "#15141a"))
                .background(.white, in: .card(20))
            VStack(alignment: .leading, spacing: 8) {
                Text("Pick your bird").font(.system(size: 17, weight: .bold))
                HStack(spacing: 10) {
                    kind(0, "Dash", "Quick off the mark")
                    kind(1, "Zip", "Cool under pressure")
                }
            }
            Spacer(minLength: 0)
            BigButton(title: "Continue", paint: paint(2)) {
                typing = false
                profile.name = name.trimmingCharacters(in: .whitespaces)
                move(to: 3)
            }
        }
    }

    private var taste: some View {
        let names = TopicGroup.all(catalog.quizzes).map(\.title)
        return VStack(spacing: 14) {
            Bubble(text: "What do you like? Pick a few", paint: paint(3))
            ScrollView {
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 100), spacing: 10)], spacing: 10) {
                    ForEach(names, id: \.self) { title in
                        let on = likes.contains(title), own = Paint.of(title)
                        Button {
                            FX.play(.select)
                            if on { likes.remove(title) } else { likes.insert(title) }
                        } label: {
                            VStack(spacing: 2) {
                                TileArt(name: "category-" + title.lowercased().replacingOccurrences(of: " ", with: "-")).frame(width: 58, height: 58)
                                    .scaleEffect(on ? 1.12 : 1).rotationEffect(.degrees(on ? -6 : 0))
                                Text(title.titleCased).font(.system(size: 15, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.8)
                            }
                            .frame(maxWidth: .infinity, minHeight: 98)
                            .foregroundStyle(own.ink)
                            .background(own.bg, in: .card(22))
                            .overlay { RoundedRectangle(cornerRadius: 22, style: .continuous).strokeBorder(.white.opacity(on ? 1 : 0.28), lineWidth: on ? 4 : 1.5) }
                            .overlay(alignment: .topTrailing) {
                                if on {
                                    Image(systemName: "checkmark").font(.system(size: 12, weight: .black)).foregroundStyle(Color(hex: "#15141a"))
                                        .frame(width: 26, height: 26).background(.white, in: .circle).padding(5).transition(.scale)
                                }
                            }
                            .animation(reduceMotion ? nil : .spring(duration: 0.3, bounce: 0.45), value: on)
                        }
                        .buttonStyle(PressScale())
                        .accessibilityAddTraits(on ? .isSelected : [])
                    }
                }
            }
            .scrollIndicators(.hidden)
            .mask { VStack(spacing: 0) { Color.black; LinearGradient(colors: [.black, .clear], startPoint: .top, endPoint: .bottom).frame(height: 22) } }
            BigButton(title: likes.isEmpty ? "Skip" : "Continue", paint: paint(3)) {
                UserDefaults.standard.set(Array(likes), forKey: Likes.key)
                move(to: 4)
            }
        }
    }

    private var keep: some View {
        VStack(spacing: 16) {
            Bubble(text: "Want to keep your progress?", paint: paint(4))
            Text("Sign in to keep your XP, awards and friends on every device, and on the web. You can also do this later.")
                .font(.body).multilineTextAlignment(.center).opacity(0.9)
            Spacer(minLength: 0)
            SignInButtons { signIn = .email }
                .environment(\.colorScheme, .light)
            Button("Not now") { FX.play(.tap); finish() }
                .font(.system(size: 17, weight: .bold)).frame(minHeight: 44)
        }
    }

    // MARK: Pieces

    private func paint(_ step: Int) -> Paint { .of(Self.paints[step]) }

    private func kind(_ index: Int, _ title: String, _ note: String) -> some View {
        let on = Look.kind(of: profile.avatar) == index
        return Button {
            FX.play(.select)
            profile.avatar = Look.kindBase * index + profile.avatar % Look.kindBase
            act = BirdAct(turn: act.turn + 1, mood: "happy", move: reduceMotion ? nil : "jump")
        } label: {
            VStack(spacing: 2) {
                if let bird = BirdPortrait.standing(Look.kindBase * index + profile.avatar % Look.kindBase) {
                    Image(uiImage: bird).resizable().scaledToFit().frame(height: 96)
                        .scaleEffect(on ? 1.06 : 0.94, anchor: .bottom).accessibilityHidden(true)
                }
                Text(title).font(.system(size: 20, weight: .heavy))
                Text(note).font(.footnote.weight(.semibold)).opacity(0.8)
            }
            .padding(.vertical, 12)
            .frame(maxWidth: .infinity)
            .foregroundStyle(on ? Color(hex: "#15141a") : paint(2).ink)
            .background(on ? AnyShapeStyle(.white) : AnyShapeStyle(paint(2).soft), in: .card(20))
        }
        .buttonStyle(PressScale())
        .accessibilityAddTraits(on ? .isSelected : [])
    }

    private func move(to next: Int) {
        FX.play(next > step ? .open : .back)
        typing = false
        step = next
        let (mood, move) = Self.acts[next]
        act = BirdAct(turn: act.turn + 1, mood: mood, move: reduceMotion ? nil : move)
    }

    private func finish() {
        UserDefaults.standard.set(Array(likes), forKey: Likes.key)
        FX.play(.found)
        withAnimation(reduceMotion ? nil : .smooth) { entered = true }
    }
}

/// Back, and how far through you are.
private struct ProgressTop: View {
    let step: Int
    let of: Int
    let paint: Paint
    let back: () -> Void

    var body: some View {
        HStack(spacing: 14) {
            Button("Back", systemImage: "chevron.left", action: back)
                .labelStyle(.iconOnly).font(.system(size: 19, weight: .bold))
                .frame(width: 46, height: 46).background(paint.soft, in: .circle)
            LevelBar(progress: step * 100 / of, fill: paint.ink, track: paint.ink.opacity(0.18))
                .accessibilityHidden(false)
                .accessibilityLabel("Step \(step) of \(of)")
        }
        .padding(.horizontal, Theme.gutter).padding(.top, 6)
    }
}

/// What the bird is saying.
private struct Bubble: View {
    let text: LocalizedStringKey
    let paint: Paint

    var body: some View {
        Text(text)
            .font(.system(size: 24, weight: .heavy)).tracking(-0.5)
            .multilineTextAlignment(.center)
            .foregroundStyle(Color(hex: "#15141a"))
            .padding(.horizontal, 20).padding(.vertical, 14)
            .background(.white, in: .card(24))
            .overlay(alignment: .top) {
                Image(systemName: "triangle.fill").font(.system(size: 16)).foregroundStyle(.white).offset(y: -11)
                    .accessibilityHidden(true)
            }
            .accessibilityAddTraits(.isHeader)
    }
}

/// One thing you can do in the app.
private struct Point: View {
    /// The illustration: see TileArt.
    let art: String
    let title: LocalizedStringKey
    let note: LocalizedStringKey
    let paint: Paint

    var body: some View {
        HStack(spacing: 14) {
            TileArt(name: art).frame(width: 66, height: 66).accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.system(size: 19, weight: .heavy))
                Text(note).font(.subheadline).opacity(0.88)
            }
            Spacer(minLength: 0)
        }
        .padding(12)
        .background(paint.soft, in: .card(24))
    }
}

/// The one button at the bottom of a step.
private struct BigButton: View {
    let title: LocalizedStringKey
    let paint: Paint
    let action: () -> Void

    var body: some View {
        Button { action() } label: {
            Text(title)
                .font(.system(size: 21, weight: .heavy))
                .foregroundStyle(Color(hex: "#15141a"))
                .frame(maxWidth: .infinity, minHeight: 62)
                .background(.white, in: .card(24))
                .background(paint.c.opacity(0.9), in: .card(24).offset(y: 5))
        }
        .buttonStyle(PressScale())
    }
}
