import SwiftUI
import UIKit

/// Make Quizdash yours: the mascot on a big stage (BitePal-style), then a drawer with
/// the look, the app's accent color and the sound pack. Changes apply immediately.
struct CustomizeView: View {
    @Environment(ProfileStore.self) private var profile
    @Environment(Router.self) private var router
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @AppStorage(Appearance.key) private var appearance = Appearance.system
    @State private var startAccent = AccentTheme.current.rawValue
    @AppStorage(AccentTheme.key) private var accent = AccentTheme.sunshine.rawValue
    @AppStorage(SoundBoard.packKey) private var pack = SoundBoard.Pack.classic.rawValue
    @AppStorage(SoundBoard.settingKey) private var sound = true
    @AppStorage(Haptics.settingKey) private var haptics = true
    @AppStorage(Reaction.settingKey) private var reactions = true
    @State private var section = Section.look
    @State private var hop = 0

    enum Section: String, CaseIterable { case look = "Look", color = "Color", icon = "Icon", sound = "Sound" }

    var body: some View {
        @Bindable var profile = profile
        VStack(spacing: 0) {
            stage
            Picker("Customize", selection: $section) {
                ForEach(Section.allCases, id: \.self) { Text($0.rawValue).tag($0) }
            }
            .pickerStyle(.segmented)
            .padding(.horizontal, Theme.m + 4)
            .padding(.vertical, Theme.m)
            ScrollView {
                Group {
                    switch section {
                    case .look: looks
                    case .color: colors
                    case .icon: AppIconPicker()
                    case .sound: sounds
                    }
                }
                .padding(.horizontal, Theme.m + 4)
                .padding(.bottom, Theme.xl)
                .animation(.snappy, value: section)
            }
        }
        .background(Theme.background)
        .navigationTitle("Customize")
        .navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(.hidden, for: .navigationBar)
        .toolbarColorScheme(.dark, for: .navigationBar)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button("Randomize", systemImage: "dice.fill") {
                    profile.avatar = Int.random(in: 0..<AvatarView.count)
                    accent = AccentTheme.allCases.randomElement()!.rawValue
                    bump()
                }
            }
        }
        .tint(Theme.ink)
        .onDisappear { if accent != startAccent { router.themeVersion += 1 } }
    }

    /// The mascot on a stage lit in its own fur color, wearing the app's accent as a ring.
    /// Hops whenever something changes.
    private var stage: some View {
        @Bindable var profile = profile
        let ring = (AccentTheme(rawValue: accent) ?? .sunshine).palette[0]
        return VStack(spacing: Theme.m) {
            AvatarView(index: profile.avatar, size: 150)
                .overlay(Circle().inset(by: -8).stroke(ring, lineWidth: 6))
                .padding(8)
                .shadow(color: .black.opacity(0.3), radius: 18, y: 12)
                .keyframeAnimator(initialValue: 0.0, trigger: reduceMotion ? 0 : hop) { view, y in view.offset(y: y) } keyframes: { _ in
                    SpringKeyframe(-22, duration: 0.18)
                    SpringKeyframe(0, duration: 0.45, spring: .bouncy)
                }
            TextField("Your name", text: $profile.name, prompt: Text("Add your name").foregroundStyle(Color.primary.opacity(0.7)))
                .font(.title3.weight(.heavy)).fontDesign(.rounded)
                .multilineTextAlignment(.center)
                .textInputAutocapitalization(.words)
                .submitLabel(.done)
                .onChange(of: profile.name) { _, new in if new.count > 18 { profile.name = String(new.prefix(18)) } }
                .padding(.horizontal, Theme.m).frame(maxWidth: 260, minHeight: 50)
                .glassCapsule(interactive: true)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, Theme.m)
        .background(alignment: .bottom) {
            ZStack {
                AvatarView.color(profile.avatar)
                Rays().fill(.white.opacity(0.1))
            }
            .mask(LinearGradient(stops: [.init(color: .white.opacity(0.85), location: 0.35), .init(color: .clear, location: 1)], startPoint: .top, endPoint: .bottom))
            .ignoresSafeArea(edges: .top)
            .accessibilityHidden(true)
        }
        .animation(.smooth, value: profile.avatar)
    }

    private var looks: some View {
        VStack(alignment: .leading, spacing: Theme.m) {
            Text("Your mascot").font(.headline)
            Text("Opponents see this in every match.").font(.footnote).foregroundStyle(.secondary)
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: Theme.m), count: 4), spacing: Theme.m) {
                ForEach(0..<AvatarView.count, id: \.self) { i in
                    let selected = profile.avatar == i
                    Button {
                        profile.avatar = i
                        bump()
                    } label: {
                        AvatarView(index: i, size: 64)
                            .padding(5)
                            .background(selected ? Theme.accent.opacity(0.18) : Theme.panel, in: .circle)
                            .overlay(Circle().strokeBorder(Theme.accent, lineWidth: selected ? 3 : 0))
                            .scaleEffect(selected ? 1.06 : 1)
                    }
                    .buttonStyle(PressScale())
                    .accessibilityLabel("Mascot \(i + 1)")
                    .accessibilityAddTraits(selected ? .isSelected : [])
                }
            }
        }
    }

    private var colors: some View {
        VStack(alignment: .leading, spacing: Theme.m) {
            Text("Appearance").font(.headline)
            HStack(spacing: 10) {
                ForEach(Appearance.allCases, id: \.self) { mode in
                    Button { appearance = mode } label: {
                        VStack(alignment: .leading, spacing: 16) {
                            Image(systemName: mode.symbol)
                            Text(mode.rawValue.capitalized)
                        }
                        .font(.subheadline.weight(.semibold))
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(14)
                        .background(Theme.panel, in: .card(18))
                        .overlay(RoundedRectangle.card(18).strokeBorder(appearance == mode ? Theme.ink : Theme.border, lineWidth: 2))
                    }
                    .buttonStyle(PressScale())
                    .accessibilityAddTraits(appearance == mode ? .isSelected : [])
                }
            }
            Text("App color").font(.headline)
            Text("Used for buttons, highlights and the timer.").font(.footnote).foregroundStyle(.secondary)
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: Theme.m), count: 3), spacing: Theme.m) {
                ForEach(AccentTheme.allCases) { theme in
                    let selected = accent == theme.rawValue
                    Button {
                        accent = theme.rawValue
                        bump()
                    } label: {
                        VStack(spacing: Theme.s) {
                            Circle()
                                .fill(AngularGradient(colors: theme.palette + [theme.palette[0]], center: .center))
                                .frame(width: 52, height: 52)
                                .shadow(color: theme.palette[0].opacity(0.5), radius: selected ? 10 : 0)
                                .overlay { if selected { Image(systemName: "checkmark").font(.headline.weight(.bold)).foregroundStyle(.white) } }
                            Text(theme.title).font(.subheadline.weight(.semibold)).foregroundStyle(Color(uiColor: .label))
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, Theme.m)
                        .background(Theme.panel, in: .card(18))
                        .overlay(RoundedRectangle(cornerRadius: 18, style: .continuous).strokeBorder(theme.color, lineWidth: selected ? 2.5 : 0))
                    }
                    .buttonStyle(PressScale())
                    .accessibilityAddTraits(selected ? .isSelected : [])
                }
            }
        }
    }

    private var sounds: some View {
        VStack(alignment: .leading, spacing: Theme.m) {
            VStack(spacing: 0) {
                Toggle(isOn: $sound) { Label("Sounds", systemImage: "speaker.wave.2.fill").font(.headline) }
                    .padding(Theme.m)
                Divider().padding(.leading, Theme.m)
                Toggle(isOn: $haptics) { Label("Haptics", systemImage: "iphone.radiowaves.left.and.right").font(.headline) }
                    .padding(Theme.m)
                    .onChange(of: haptics) { _, on in if on { Haptics.shared.play(.right) } }
                Divider().padding(.leading, Theme.m)
                Toggle(isOn: $reactions) { Label("Reactions from opponents", systemImage: "face.smiling").font(.headline) }
                    .padding(Theme.m)
            }
            .background(Theme.panel, in: .card(18))
            Text("Sound pack").font(.headline).padding(.top, Theme.s)
            ForEach(SoundBoard.Pack.allCases) { option in
                let selected = pack == option.rawValue
                Button {
                    pack = option.rawValue
                    FX.play(.win)
                    bump()
                } label: {
                    HStack(spacing: Theme.m) {
                        Image(systemName: icon(option))
                            .font(.title3)
                            .foregroundStyle(.white)
                            .frame(width: 44, height: 44)
                            .background(Theme.accent.gradient, in: .card(12))
                        VStack(alignment: .leading, spacing: 2) {
                            Text(option.title).font(.headline).foregroundStyle(Color(uiColor: .label))
                            Text(option.detail).font(.subheadline).foregroundStyle(Color(uiColor: .secondaryLabel))
                        }
                        Spacer()
                        Image(systemName: selected ? "checkmark.circle.fill" : "play.circle")
                            .font(.title2)
                            .foregroundStyle(selected ? Theme.ink : Color(uiColor: .tertiaryLabel))
                    }
                    .padding(12)
                    .background(Theme.panel, in: .card(18))
                }
                .buttonStyle(PressScale())
                .disabled(!sound)
                .opacity(sound ? 1 : 0.5)
                .accessibilityHint("Plays a preview")
            }
            Text("Sounds stay quiet when your iPhone is set to silent. Haptics follow your iPhone's System Haptics setting.")
                .font(.footnote).foregroundStyle(.secondary)
        }
    }

    private func icon(_ pack: SoundBoard.Pack) -> String {
        switch pack {
        case .classic: "bell.fill"
        case .arcade: "gamecontroller.fill"
        case .soft: "leaf.fill"
        }
    }

    private func bump() {
        hop += 1
        FX.play(.tap)
    }
}

/// Alternate home screen icons, after Luma's picker. Sunshine is the default.
private struct AppIconPicker: View {
    private static let icons: [(name: String, file: String, alternate: String?)] = [
        ("Dash", "icon-sunshine.png", nil), ("Violet", "icon-violet.png", "AppIcon-Violet"),
        ("Midnight", "icon-midnight.png", "AppIcon-Midnight"), ("Candy", "icon-candy.png", "AppIcon-Candy"),
        ("Mint", "icon-mint.png", "AppIcon-Mint"), ("Mono", "icon-mono.png", "AppIcon-Mono")
    ]
    @State private var current = UIApplication.shared.alternateIconName

    var body: some View {
        VStack(alignment: .leading, spacing: Theme.m) {
            Text("App icon").font(.headline)
            Text("Pick how Quizdash looks on your Home Screen.").font(.footnote).foregroundStyle(.secondary)
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: Theme.m), count: 3), spacing: Theme.l) {
                ForEach(Self.icons, id: \.name) { icon in
                    let selected = current == icon.alternate
                    Button {
                        guard !selected, UIApplication.shared.supportsAlternateIcons else { return }
                        Task {
                            // Async form keeps the update on the main actor.
                            if (try? await UIApplication.shared.setAlternateIconName(icon.alternate)) != nil {
                                current = icon.alternate
                            }
                        }
                        FX.play(.tap)
                    } label: {
                        VStack(spacing: Theme.s) {
                            Group {
                                if let image = Bundled.image(named: icon.file) {
                                    Image(uiImage: image).resizable()
                                } else {
                                    Theme.raised
                                }
                            }
                            .frame(width: 84, height: 84)
                            .clipShape(.card(19))
                            .shadow(color: .black.opacity(0.18), radius: 8, y: 4)
                            .scaleEffect(selected ? 1.05 : 1)
                            Text(icon.name).font(.subheadline.weight(.semibold)).foregroundStyle(Color(uiColor: .label))
                            Image(systemName: selected ? "checkmark.circle.fill" : "circle")
                                .foregroundStyle(selected ? Theme.ink : Color(uiColor: .tertiaryLabel))
                                .font(.title3)
                        }
                    }
                    .buttonStyle(PressScale())
                    .accessibilityLabel("\(icon.name) icon")
                    .accessibilityAddTraits(selected ? .isSelected : [])
                }
            }
            .animation(.spring(duration: 0.35, bounce: 0.4), value: current)
        }
    }
}
