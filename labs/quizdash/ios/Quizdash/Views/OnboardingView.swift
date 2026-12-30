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
    @State private var act = BirdAct()
    @State private var name = ""
    @State private var likes: Set<String> = []
    @State private var signIn = false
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
            BirdView(look: profile.avatar, act: act, whole: step == 0 ? "tall" : "yes")
                .frame(maxWidth: .infinity)
                .frame(maxHeight: step == 0 ? .infinity : 230)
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
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .foregroundStyle(paint.ink)
        .background { paint.bg.ignoresSafeArea() }
        .environment(\.colorScheme, paint.dark ? .dark : .light)
        .animation(reduceMotion ? .easeInOut(duration: 0.2) : .spring(duration: 0.45, bounce: 0.15), value: step)
        .sheet(isPresented: $signIn) { SignInSheet() }
        .onAppear { name = profile.name }
        .onChange(of: account.signedIn) { _, signedIn in if signedIn { finish() } }
        .onChange(of: game.isPresented) { _, active in if active { entered = true } }
    }

    // MARK: Steps

    private var hello: some View {
        VStack(spacing: 14) {
            Text("Welcome to Quizdash").font(.subheadline.weight(.semibold)).opacity(0.85)
            Text("Quick quizzes,\nreal rivals")
                .font(.system(size: 42, weight: .black)).tracking(-1.5)
                .multilineTextAlignment(.center).minimumScaleFactor(0.7)
                .accessibilityAddTraits(.isHeader)
            BigButton(title: "Get started", paint: paint(0)) { move(to: 1) }
            Button("I have an account") { FX.play(.tap); signIn = true }
                .font(.system(size: 17, weight: .bold)).frame(minHeight: 44)
        }
    }

    private var tour: some View {
        VStack(spacing: 18) {
            Bubble(text: "Here’s what we can do", paint: paint(1))
            VStack(alignment: .leading, spacing: 16) {
                Point(symbol: "bolt.fill", title: "Play anyone, live", note: "Seven questions, about two minutes. Quicker right answers score more.", paint: paint(1))
                Point(symbol: "person.2.fill", title: "Go solo or bring friends", note: "Play alone, send a challenge, or fill a party of up to eight.", paint: paint(1))
                Point(symbol: "flame.fill", title: "Keep a streak, win awards", note: "Play each day, earn medals, and unlock things for your bird to wear.", paint: paint(1))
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
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 104), spacing: 8)], spacing: 8) {
                    ForEach(names, id: \.self) { title in
                        let on = likes.contains(title)
                        Button {
                            FX.play(.select)
                            if on { likes.remove(title) } else { likes.insert(title) }
                        } label: {
                            HStack(spacing: 6) {
                                if on { Image(systemName: "checkmark").font(.system(size: 13, weight: .heavy)) }
                                Text(title.titleCased).font(.system(size: 16, weight: .bold)).lineLimit(1).minimumScaleFactor(0.8)
                            }
                            .frame(maxWidth: .infinity, minHeight: 50)
                            .foregroundStyle(on ? Color(hex: "#15141a") : paint(3).ink)
                            .background(on ? AnyShapeStyle(.white) : AnyShapeStyle(paint(3).soft), in: .card(18))
                        }
                        .buttonStyle(PressScale())
                        .accessibilityAddTraits(on ? .isSelected : [])
                    }
                }
            }
            .scrollIndicators(.hidden)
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
            // On their own white card, so all three read the same on any colour.
            SignInButtons { signIn = true }
                .foregroundStyle(Color(hex: "#15141a"))
                .padding(12)
                .background(.white, in: .card(30))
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
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.system(size: 19, weight: .heavy))
                Text(note).font(.footnote.weight(.semibold)).opacity(0.8)
            }
            .frame(maxWidth: .infinity, minHeight: 62, alignment: .leading)
            .padding(.horizontal, 14)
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
    let symbol: String
    let title: LocalizedStringKey
    let note: LocalizedStringKey
    let paint: Paint

    var body: some View {
        HStack(alignment: .top, spacing: 14) {
            Image(systemName: symbol).font(.system(size: 20, weight: .bold))
                .frame(width: 48, height: 48).background(paint.soft, in: .circle)
                .accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.system(size: 19, weight: .heavy))
                Text(note).font(.subheadline).opacity(0.88)
            }
        }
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
