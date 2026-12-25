import SwiftUI

/// The Profile tab: who you are, your account, and how you like the game.
struct ProfileView: View {
    @Environment(Profile.self) private var profile
    @Environment(HunchBrain.self) private var brain
    @State private var showHelp = false
    @State private var showHats = false

    private static let credit = URL(string: "https://designedbyalok.com")!

    var body: some View {
        NavigationStack {
            List {
                Section {
                    VStack(spacing: Theme.s) {
                        if Theme.isPlay {
                            // In Playground you are Hunch, in whatever he is wearing.
                            HunchView(mood: .happy, tint: Theme.Play.purple, hat: HunchStore.shared.hat, size: 60, still: true)
                        } else {
                            PlayerBadge(name: profile.displayName, index: 0, size: 76)
                        }
                        ProfileNameEntry(prompt: "Your name")
                            .font(Theme.heading)
                            .multilineTextAlignment(.center)
                        Text("The name other players see")
                            .font(Theme.caption)
                            .foregroundStyle(Theme.secondary)
                    }
                    .frame(maxWidth: .infinity)
                    .listRowBackground(Color.clear)
                    .listRowInsets(EdgeInsets())
                }

                Section {
                    LookPicker()
                        .listRowInsets(EdgeInsets())
                        .listRowBackground(Color.clear)
                } header: {
                    Text("Look")
                }

                AccountSection()
                SettingsSection()
                if Theme.isPlay { playgroundSection }

                Section {
                    Button {
                        showHelp = true
                    } label: {
                        SettingLabel(title: "How to play", detail: "Rules, hints and the ladder", symbol: "questionmark.circle", trailing: "chevron.right")
                    }
                    Link(destination: Config.publicSite) {
                        SettingLabel(title: "Play on the web", detail: Config.publicSite.host() ?? "", symbol: "globe", trailing: "arrow.up.right")
                    }
                    // The key recordings ship in the app whichever look is on, and their licence asks for this.
                    Link(destination: KeyClicks.creditLink) {
                        SettingLabel(title: "Keyboard sounds", detail: KeyClicks.credit, symbol: "keyboard", trailing: "arrow.up.right")
                    }
                    Link(destination: KeyClicks.licenceLink) {
                        SettingLabel(title: "Sound licence", detail: "Creative Commons Attribution 4.0", symbol: "doc.text", trailing: "arrow.up.right")
                    }
                } header: {
                    // Paper keeps this group bare, as it always was.
                    if Theme.isPlay { Text("About") }
                } footer: {
                    VStack(spacing: Theme.xs) {
                        Link("Designed and built by Alok Kumar", destination: Self.credit)
                            .font(Theme.captionStrong)
                            .foregroundStyle(Theme.secondary)
                        Text(version)
                            .font(Theme.caption)
                            .foregroundStyle(Theme.tertiary)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.top, Theme.m)
                }
                .buttonStyle(.plain)
                .listRowBackground(Theme.surface)
            }
            .listStyle(.insetGrouped)
            .scrollContentBackground(.hidden)
            .scrollDismissesKeyboard(.interactively)
            // A list's rows and headers would sit straight on the sky: Playground gives it the lilac ground.
            .background {
                if Theme.isPlay { Theme.bg.ignoresSafeArea() } else { BrandBackground() }
            }
            .navigationTitle("Profile")
            // A system sheet in Paper, a bottom card in Playground. Neither names a
            // scene: there is no meadow behind this list for Hunch to act one out on.
            .playCard(isPresented: $showHelp) { HelpSheet() }
            .playCard(isPresented: $showHats) {
                HatsSheet { _ in brain.hatChosen() }
            }
        }
    }

    /// What only Playground has: the meadow's sound, and Hunch's hats.
    private var playgroundSection: some View {
        Section {
            AmbienceControl()
            Button {
                FX.play(.tap)
                showHats = true
            } label: {
                HStack(spacing: Theme.s) {
                    SettingLabel(title: "Hats", detail: "Wearing: \(HunchStore.shared.hat.name)", symbol: "graduationcap")
                    LevelPill(onScene: false)
                }
                .accessibilityElement(children: .combine)
                .accessibilityHint("Opens Hunch's hats")
            }
        } header: {
            Text("Playground")
        }
        .buttonStyle(.plain)
        .listRowBackground(Theme.surface)
    }

    private var version: String {
        let info = Bundle.main.infoDictionary
        let short = info?["CFBundleShortVersionString"] as? String ?? "1.0"
        let build = info?["CFBundleVersion"] as? String ?? "1"
        return "Guesswork \(short) (\(build))"
    }
}

/// The settings every screen shares: how the game looks, sounds and starts.
/// A group of sections, for any `List` or `Form`.
struct SettingsSection: View {
    @Environment(Profile.self) private var profile

    var body: some View {
        @Bindable var profile = profile
        Group {
            Section {
                Picker("Appearance", selection: $profile.appearance) {
                    ForEach(Appearance.allCases) { Text($0.title).tag($0) }
                }
                .pickerStyle(.segmented)
                .listRowInsets(EdgeInsets(top: Theme.s, leading: Theme.s, bottom: Theme.s, trailing: Theme.s))
            } header: {
                Text("Appearance")
            }

            Section {
                Toggle(isOn: $profile.highContrast) {
                    VStack(alignment: .leading, spacing: Theme.s) {
                        SettingLabel(title: "High contrast", detail: "Orange and blue tiles in place of green and yellow")
                        // Follows the switch as it moves, so the change is seen before a game.
                        TileRow(word: "TILES", statuses: [.correct, .present, .absent, .correct, .present], size: 26,
                                label: profile.highContrast ? "Tiles shown in orange and blue" : "Tiles shown in green and yellow")
                    }
                }
                Toggle(isOn: $profile.sound) {
                    SettingLabel(title: "Sound", detail: Theme.isPlay ? "Key switches, landing notes and fanfares" : "Soft clicks on flips and a chord on wins")
                }
                Toggle(isOn: $profile.haptics) {
                    SettingLabel(title: "Haptics", detail: "A tap under your thumb for keys, flips and wins")
                }
                Toggle(isOn: $profile.startClue) {
                    SettingLabel(title: "Starting clue", detail: "Begin each round with a free clue")
                }
            } header: {
                Text("Game")
            }
            .toggleStyle(InkToggleStyle())
        }
        .listRowBackground(Theme.surface)
    }
}

/// A row's title over a line of detail, with an optional leading glyph and trailing mark.
struct SettingLabel: View {
    let title: String
    var detail: String?
    var symbol: String?
    var trailing: String?

    var body: some View {
        HStack(spacing: Theme.m) {
            if let symbol {
                Image(systemName: symbol)
                    .font(.system(size: 17, weight: .medium))
                    .foregroundStyle(Theme.secondary)
                    .frame(width: 24)
                    .accessibilityHidden(true)
            }
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(Theme.text(16, .medium))
                    .foregroundStyle(Theme.fg)
                if let detail, !detail.isEmpty {
                    Text(detail)
                        .font(Theme.caption)
                        .foregroundStyle(Theme.secondary)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            if let trailing {
                Image(systemName: trailing)
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(Theme.tertiary)
                    .accessibilityHidden(true)
            }
        }
        .contentShape(Rectangle())
    }
}

/// The web game's switch: an ink track when on, with the knob in the page colour.
struct InkToggleStyle: ToggleStyle {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func makeBody(configuration: Configuration) -> some View {
        Button {
            configuration.isOn.toggle()
            FX.play(.tap)
        } label: {
            HStack(spacing: Theme.m) {
                configuration.label
                    .frame(maxWidth: .infinity, alignment: .leading)
                if Theme.isPlay {
                    PlaySwitch(isOn: configuration.isOn)
                } else {
                    Capsule()
                        .fill(configuration.isOn ? Theme.fg : Theme.surface2)
                        .overlay(Capsule().strokeBorder(Theme.border, lineWidth: configuration.isOn ? 0 : 1))
                        .frame(width: 51, height: 31)
                        .overlay(alignment: configuration.isOn ? .trailing : .leading) {
                            Circle()
                                .fill(configuration.isOn ? Theme.bg : Color.white)
                                .shadow(color: .black.opacity(0.2), radius: 1.5, y: 1)
                                .padding(3)
                        }
                        .animation(reduceMotion ? nil : Theme.spring, value: configuration.isOn)
                }
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isToggle)
        .accessibilityValue(configuration.isOn ? "On" : "Off")
    }
}

// MARK: Playground controls

/// Playground's switch: a square cap on a short edge that slides along a
/// track. On, the track is purple and the cap yellow.
struct PlaySwitch: View {
    let isOn: Bool
    var width: CGFloat = 51
    var height: CGFloat = 31
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let track = RoundedRectangle(cornerRadius: height * 0.36, style: .continuous)
        let side = height - 10
        let cap = RoundedRectangle(cornerRadius: side * 0.34, style: .continuous)
        track
            .fill(isOn ? Theme.Play.purple : Theme.Play.edgeColor)
            .frame(width: width, height: height)
            .overlay(alignment: isOn ? .trailing : .leading) {
                cap.fill(isOn ? Theme.Play.yellow : Theme.Play.cap)
                    .frame(width: side, height: side)
                    .background(cap.fill(isOn ? Theme.Play.yellowDark : Theme.Play.capDark).offset(y: 2))
                    .offset(y: -1)
                    .padding(.horizontal, 5)
            }
            .animation(reduceMotion ? nil : Theme.spring, value: isOn)
    }
}

/// Playground's slider: a purple track and a yellow square thumb on its
/// edge. `value` runs 0 to 1 in steps.
struct PlaySlider: View {
    @Binding var value: Double
    let label: String
    var step = 0.05

    private static let thumb: CGFloat = 28

    var body: some View {
        GeometryReader { proxy in
            let run = max(1, proxy.size.width - Self.thumb)
            let x = run * min(max(value, 0), 1)
            let knob = RoundedRectangle(cornerRadius: 11, style: .continuous)
            ZStack(alignment: .leading) {
                Capsule().fill(Theme.Play.edgeColor).frame(height: 14)
                Capsule().fill(Theme.Play.purple).frame(width: x + Self.thumb / 2, height: 14)
                knob.fill(Theme.Play.yellow)
                    .frame(width: Self.thumb, height: Self.thumb)
                    .background(knob.fill(Theme.Play.yellowDark).offset(y: 4))
                    .offset(x: x, y: -2)
            }
            .frame(maxHeight: .infinity)
            .contentShape(Rectangle())
            .gesture(DragGesture(minimumDistance: 2).onChanged { drag in
                set((drag.location.x - Self.thumb / 2) / run)
            })
        }
        .frame(height: Theme.tap)
        .accessibilityElement()
        .accessibilityLabel(label)
        .accessibilityValue("\(Int((value * 100).rounded())) percent")
        .accessibilityAdjustableAction { direction in
            switch direction {
            case .increment: set(value + step)
            case .decrement: set(value - step)
            @unknown default: break
            }
        }
    }

    private func set(_ raw: Double) {
        let snapped = min(max((raw / step).rounded() * step, 0), 1)
        if abs(snapped - value) > 0.0001 { value = snapped }
    }
}

/// Playground's background sound: on or off, and how loud. The sound itself
/// follows the profile.
struct AmbienceControl: View {
    @Bindable private var profile = Profile.shared

    var body: some View {
        VStack(alignment: .leading, spacing: Theme.xs) {
            Toggle(isOn: $profile.ambience) {
                SettingLabel(title: "Background sound",
                             detail: profile.ambience ? "Birds by day, crickets at night. \(Int((profile.ambienceVolume * 100).rounded()))%" : "Off")
            }
            .toggleStyle(InkToggleStyle())
            if profile.ambience {
                PlaySlider(value: $profile.ambienceVolume, label: "Background sound volume")
            }
        }
    }
}

/// The player's name, kept to 20 characters and tidied when they finish typing.
struct ProfileNameEntry: View {
    let prompt: String

    @Environment(Profile.self) private var profile
    @FocusState private var focused: Bool

    var body: some View {
        TextField(prompt, text: Binding(get: { profile.name },
                                        set: { profile.name = String($0.prefix(Rules.maxName)) }))
            .foregroundStyle(Theme.fg)
            .textInputAutocapitalization(.words)
            .autocorrectionDisabled()
            .textContentType(.nickname)
            .submitLabel(.done)
            .focused($focused)
            // Cleaning on every key would eat the space between two words.
            .onChange(of: focused) { _, isFocused in
                if !isFocused { tidy() }
            }
            .onDisappear(perform: tidy)
            .accessibilityLabel("Your name")
    }

    private func tidy() {
        let clean = Profile.clean(profile.name)
        if clean != profile.name { profile.name = clean }
    }
}

#Preview("Profile") {
    ProfileView()
        .environment(Profile.shared)
        .environment(AccountStore.shared)
        .environment(HunchBrain())
        .lookFold()
}
