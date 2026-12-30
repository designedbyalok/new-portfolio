import SwiftUI

/// A reaction beside the player who sent it, for a moment.
struct FlashBubble: View {
    let flash: Flash?
    var trailing = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        ZStack {
            if let flash {
                HStack(spacing: 5) {
                    if flash.reaction.text == nil { ReactionFace(reaction: flash.reaction, avatar: flash.avatar, size: 54) }
                    if let text = flash.reaction.text { Text(text).font(.callout.weight(.bold)) }
                }
                .foregroundStyle(Color(hex: "#251A14"))
                .padding(.horizontal, 13).padding(.vertical, flash.reaction.text == nil ? 3 : 8)
                .background(.white, in: .rect(cornerRadii: .init(topLeading: trailing ? 18 : 5, bottomLeading: 18, bottomTrailing: 18, topTrailing: trailing ? 5 : 18), style: .continuous))
                .shadow(color: .black.opacity(0.35), radius: 10, y: 5)
                .fixedSize()
                .id(flash.key)
                .transition(reduceMotion ? .opacity : .scale(scale: 0.4, anchor: trailing ? .topTrailing : .topLeading).combined(with: .opacity))
                .accessibilityLabel(flash.reaction.label)
            }
        }
        .animation(.spring(duration: 0.35, bounce: 0.45), value: flash)
        .allowsHitTesting(false)
    }
}

/// The sender's own bird pulling the face.
struct ReactionFace: View {
    let reaction: Reaction
    let avatar: Int
    let size: CGFloat

    var body: some View {
        if let image = Bundled.image(named: "react-\(Look.kind(of: avatar) == 0 ? "dash-" : "")\(reaction.rawValue).webp") {
            Image(uiImage: image).resizable().scaledToFit().frame(width: size, height: size).accessibilityHidden(true)
        }
    }
}

private struct ReactionButton: View {
    @Environment(GameModel.self) private var game
    @Environment(ProfileStore.self) private var profile
    let reaction: Reaction
    var wide = false
    var sent: () -> Void = {}

    var body: some View {
        Button { game.react(reaction); sent() } label: {
            HStack(spacing: 6) {
                if reaction.text == nil { ReactionFace(reaction: reaction, avatar: profile.avatar, size: 36) }
                if let text = reaction.text { Text(text).font(.subheadline.weight(.semibold)).lineLimit(1) }
            }
            .padding(.horizontal, 13)
            .frame(maxWidth: wide ? .infinity : nil, minHeight: 44)
            .background(.arena.opacity(0.16), in: .capsule)
            .contentShape(.capsule)
        }
        .buttonStyle(PressScale())
        .accessibilityLabel(reaction.label)
    }
}

/// All the reactions, over the answers once you have locked yours in.
struct ReactionTray: View {
    @AppStorage(Reaction.settingKey) private var shown = true
    let close: () -> Void

    var body: some View {
        VStack(spacing: 8) {
            ForEach([0, 2], id: \.self) { row in
                HStack(spacing: 8) { ForEach(Reaction.phrases[row..<row + 2]) { ReactionButton(reaction: $0, wide: true, sent: close) } }
            }
            HStack(spacing: 8) { ForEach(Reaction.faces) { ReactionButton(reaction: $0, wide: true, sent: close) } }
            Button { shown.toggle() } label: {
                Label(shown ? "Mute theirs" : "Show theirs", systemImage: shown ? "bell.slash.fill" : "bell.fill")
                    .font(.footnote.weight(.semibold)).frame(maxWidth: .infinity, minHeight: 40).contentShape(.rect)
            }
            .buttonStyle(PressScale())
        }
        .foregroundStyle(.white)
        .padding(11)
        .frame(maxWidth: 380)
        .background(Color(hex: "#2B2036"), in: .card(24))
        .shadow(color: .black.opacity(0.4), radius: 18, y: 8)
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Send a reaction")
    }
}

/// One slim row under the final score.
struct ReactionRow: View {
    var body: some View {
        ScrollView(.horizontal) {
            HStack(spacing: 8) { ForEach(Reaction.allCases) { ReactionButton(reaction: $0) } }
                .foregroundStyle(.arena)
                .padding(.horizontal, Theme.m + 4)
                // Named here: a label on the scroll view itself hides the buttons from VoiceOver.
                .accessibilityElement(children: .contain)
                .accessibilityLabel("Send a reaction")
        }
        .scrollIndicators(.hidden)
        .padding(.horizontal, -(Theme.m + 4))
    }
}

/// The run of days, and what it does to XP.
struct DailyRun: View {
    let days: Int
    var played = true

    private var detail: String {
        if !played { return "Play today for \(Daily.times(days + 1)) XP" }
        var parts: [String] = []
        if days > 1 { parts.append("\(Daily.times(days)) XP") }
        if Daily.tenths(days + 1) > Daily.tenths(days) { parts.append("\(Daily.times(days + 1)) tomorrow") }
        return parts.joined(separator: " · ")
    }

    var body: some View {
        ViewThatFits {
            HStack(spacing: 7) { title; Text(detail).foregroundStyle(.primary.opacity(0.75)) }
            VStack(spacing: 2) { title; Text(detail).foregroundStyle(.primary.opacity(0.75)) }
        }
        .font(.subheadline.weight(.medium))
        .accessibilityElement(children: .combine)
    }

    private var title: some View {
        Label { Text(days == 1 ? "Day 1" : "\(days) days in a row").fontWeight(.bold) } icon: {
            Image(systemName: "flame.fill")
        }
    }
}
