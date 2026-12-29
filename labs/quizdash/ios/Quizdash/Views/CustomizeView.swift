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
    @Environment(CatalogStore.self) private var catalog
    @State private var section = Section.look
    /// The part of Dash being changed. Nil for the mascot itself.
    @State var part: Look.Part?
    /// Dash wearing something that isn't earned yet.
    @State private var trying: Look?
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
        .navigationTitle("Your Dash")
        .navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(.hidden, for: .navigationBar)
        .toolbarColorScheme(.dark, for: .navigationBar)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button("Randomize", systemImage: "dice.fill") {
                    var look = Look(Int.random(in: 0..<Look.mascots))
                    for part in Look.Part.allCases {
                        look[part] = Look.items(part).indices.filter { !locked(part, $0) }.randomElement() ?? 0
                    }
                    trying = nil
                    profile.avatar = look.avatar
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
            AvatarView(index: shown.avatar, size: 150)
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
                AvatarView.color(shown.avatar)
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
            ScrollView(.horizontal) {
                HStack(spacing: Theme.s) {
                    chip("Dash", nil)
                    ForEach(Look.Part.allCases) { chip($0.name, $0) }
                }
            }
            .scrollIndicators(.hidden).scrollClipDisabled()
            hint.font(.subheadline).frame(maxWidth: .infinity, minHeight: 40, alignment: .topLeading)
            if let part, part == .title {
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 10), count: 2), spacing: 10) {
                    ForEach(Look.items(part).indices, id: \.self) { titleTile($0) }
                }
            } else if let part {
                grid { ForEach(Look.items(part).indices, id: \.self) { itemTile(part, $0) } }
            } else {
                grid { ForEach(0..<Look.mascots, id: \.self) { mascotTile($0) } }
            }
        }
    }

    private func grid<Content: View>(@ViewBuilder _ content: () -> Content) -> some View {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: Theme.m, alignment: .top), count: 4), spacing: Theme.m, content: content)
    }

    private func chip(_ name: String, _ value: Look.Part?) -> some View {
        Button { part = value; trying = nil; FX.play(.tap) } label: {
            Text(name).font(.subheadline.weight(.semibold)).padding(.horizontal, 14).frame(minHeight: 44)
                .foregroundStyle(part == value ? Theme.background : Color.primary)
                .background(part == value ? Color.primary : Theme.panel, in: .capsule)
        }
        .buttonStyle(PressScale())
        .accessibilityAddTraits(part == value ? .isSelected : [])
    }

    /// What Dash shows now, including a locked item being tried on. Only earned items are saved.
    private var shown: Look { trying ?? Look(profile.avatar) }

    private func locked(_ part: Look.Part, _ i: Int) -> Bool {
        // Anything already worn stays yours, even if this device hasn't caught up with your XP.
        Look(profile.avatar)[part] != i && !profile.goal(Look.item(part, i)).done
    }

    private func choose(_ part: Look.Part, _ i: Int) {
        var look = Look(profile.avatar)
        look[part] = i
        if locked(part, i) { trying = look } else { trying = nil; profile.avatar = look.avatar }
        bump()
    }

    @ViewBuilder private var hint: some View {
        if let part {
            if let item = shown.item(part) {
                if locked(part, shown[part]) {
                    let goal = profile.goal(item)
                    Text("**\(item.name)** is locked. \(rule(item)). \(goal.have.formatted()) of \(goal.need.formatted()) so far")
                } else {
                    Text("**\(item.name)** is yours.")
                }
            } else {
                Text(part == .title ? "A title shows under your name." : "Nothing on.").foregroundStyle(.secondary)
            }
        } else {
            Text("Other players see your name, your Dash and your title.").foregroundStyle(.secondary)
        }
    }

    private func rule(_ item: Look.Item) -> String {
        guard let need = item.need else { return "Yours from the start" }
        if let days = need.days { return "Play \(days) days in a row" }
        return "Earn \((need.xp ?? 0).formatted()) XP " + (need.topic.map { "in " + catalog.title($0) } ?? need.category.map { "in " + $0 } ?? "across all topics")
    }

    private func mascotTile(_ i: Int) -> some View {
        var look = shown
        look.mascot = i
        let selected = shown.mascot == i
        return Button {
            trying = nil
            var mine = Look(profile.avatar)
            mine.mascot = i
            profile.avatar = mine.avatar
            bump()
        } label: { ringed(AvatarView(index: look.avatar, size: 64), selected) }
            .buttonStyle(PressScale())
            .accessibilityLabel("Dash \(i + 1)")
            .accessibilityAddTraits(selected ? .isSelected : [])
    }

    private func itemTile(_ part: Look.Part, _ i: Int) -> some View {
        var look = Look(shown.mascot)
        look[part] = i
        let item = Look.item(part, i), closed = locked(part, i), selected = shown[part] == i
        return Button { choose(part, i) } label: {
            VStack(spacing: 5) {
                Group {
                    if item == nil {
                        ringed(Image(systemName: "xmark").font(.title3.weight(.semibold)).foregroundStyle(Color.secondary).frame(width: 64, height: 64), selected)
                    } else {
                        ringed(AvatarView(index: look.avatar, size: 64).opacity(closed ? 0.45 : 1), selected)
                    }
                }
                .overlay(alignment: .bottomTrailing) {
                    if closed {
                        Image(systemName: "lock.fill").font(.caption2.weight(.bold)).foregroundStyle(Theme.background)
                            .frame(width: 24, height: 24).background(Color.primary, in: .circle)
                    }
                }
                Text(item?.name ?? "None").font(.caption.weight(.semibold)).multilineTextAlignment(.center)
                    .foregroundStyle(closed ? Color(uiColor: .secondaryLabel) : Color(uiColor: .label))
            }
        }
        .buttonStyle(PressScale())
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label(item, closed))
        .accessibilityAddTraits(selected ? [.isButton, .isSelected] : .isButton)
    }

    private func titleTile(_ i: Int) -> some View {
        let item = Look.item(.title, i), closed = locked(.title, i), selected = shown[.title] == i
        return Button { choose(.title, i) } label: {
            HStack(spacing: 6) {
                if closed { Image(systemName: "lock.fill").font(.caption) }
                Text(item?.name ?? "None").lineLimit(1).minimumScaleFactor(0.8)
            }
            .font(.subheadline.weight(.semibold))
            .foregroundStyle(closed ? Color(uiColor: .secondaryLabel) : Color(uiColor: .label))
            .padding(.horizontal, 10).frame(maxWidth: .infinity, minHeight: 48)
            .background(Theme.panel, in: .capsule)
            .overlay(Capsule().strokeBorder(Theme.accent, lineWidth: selected ? 3 : 0))
        }
        .buttonStyle(PressScale())
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label(item, closed))
        .accessibilityAddTraits(selected ? [.isButton, .isSelected] : .isButton)
    }

    private func label(_ item: Look.Item?, _ closed: Bool) -> String {
        guard let item else { return "None" }
        return closed ? "\(item.name). Locked. \(rule(item))" : item.name
    }

    private func ringed(_ content: some View, _ selected: Bool) -> some View {
        content.padding(5)
            .background(selected ? Theme.accent.opacity(0.18) : Theme.panel, in: .circle)
            .overlay(Circle().strokeBorder(Theme.accent, lineWidth: selected ? 3 : 0))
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

/// Items a finished quiz added to Dash's wardrobe, as "head.3". Tap one to put it on.
struct NewItems: View {
    let items: [String]
    @State private var dressing: Look.Part?

    var body: some View {
        ForEach(items, id: \.self) { key in
            let bits = key.split(separator: ".")
            if let part = Look.Part(rawValue: String(bits[0])), let i = Int(bits[1]), let item = Look.item(part, i) {
                Button { FX.play(.tap); dressing = part } label: {
                    HStack(spacing: 14) {
                        if part == .title {
                            Image(systemName: "sparkles").font(.title3.weight(.bold)).foregroundStyle(Theme.onAccent)
                                .frame(width: 52, height: 52).background(Theme.accent, in: .circle)
                        } else {
                            AvatarView(index: preview(part, i), size: 52)
                        }
                        VStack(alignment: .leading, spacing: 2) {
                            Text(part == .title ? "New title: \(item.name)" : "New for Dash: \(item.name)").font(.subheadline.weight(.bold)).fontDesign(.rounded)
                            Text(part == .title ? "Tap to use it" : "Tap to try it").font(.caption).opacity(0.8)
                        }
                        Spacer(minLength: 0)
                        Image(systemName: "chevron.right").font(.footnote.weight(.bold)).accessibilityHidden(true)
                    }
                    .padding(14).glassCard(radius: 24).contentShape(.rect)
                }
                .buttonStyle(PressScale())
            }
        }
        .sheet(item: $dressing) { part in
            NavigationStack {
                CustomizeView(part: part)
                    .toolbar { ToolbarItem(placement: .topBarLeading) { Button("Done") { dressing = nil } } }
            }
        }
    }

    private func preview(_ part: Look.Part, _ i: Int) -> Int {
        var look = Look(0)
        look[part] = i
        return look.avatar
    }
}
