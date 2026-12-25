import SwiftUI

// Levels and hats: the Hats picker, the level pill for the cover and the
// game, and the stars and XP row of the result (play.css, buddy.js).

private enum HatsPalette {
    static let sun = Color(hex: 0xFFC933)
    static let sunLight = Color(hex: 0xFFE07A)
    static let sunDark = Color(hex: 0xDC9B00)
    static let sunInk = Color(hex: 0x40260A)
    static let grape = Color(hex: 0x8B5CFF)
    static let ink = Color(red: 25 / 255, green: 20 / 255, blue: 90 / 255)
}

/// The five-point star of the level badge and the result.
struct HunchStar: Shape {
    nonisolated func path(in rect: CGRect) -> Path {
        // The web's 24-unit star.
        let points: [(CGFloat, CGFloat)] = [(12, 1.8), (15.1, 8.2), (22.1, 9.1), (17, 14), (18.3, 21), (12, 17.6), (5.7, 21), (7, 14), (1.9, 9.1), (8.9, 8.2)]
        var path = Path()
        for (index, point) in points.enumerated() {
            let spot = CGPoint(x: rect.minX + point.0 / 24 * rect.width, y: rect.minY + point.1 / 24 * rect.height)
            if index == 0 { path.move(to: spot) } else { path.addLine(to: spot) }
        }
        path.closeSubpath()
        return path
    }
}

/// The yellow XP bar. `fill` is 0 to 1; a sliver always shows.
private struct XPTrack: View {
    let fill: Double
    var track = Theme.surface2

    var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .leading) {
                Capsule().fill(track)
                Capsule()
                    .fill(LinearGradient(stops: [.init(color: HatsPalette.sunLight, location: 0), .init(color: HatsPalette.sunLight, location: 0.4),
                                                 .init(color: HatsPalette.sun, location: 0.4), .init(color: HatsPalette.sun, location: 1)],
                                         startPoint: .top, endPoint: .bottom))
                    .frame(width: max(geo.size.height, geo.size.width * min(1, max(0.04, fill))))
            }
        }
        .clipShape(Capsule())
    }
}

// MARK: Level pill

/// A star badge with your level and a short XP bar. Opens the Hats sheet:
/// wrap it in a `Button`. Sits on the scene by default; pass `onScene: false`
/// inside a card.
struct LevelPill: View {
    var onScene = true

    @Environment(\.colorScheme) private var scheme

    var body: some View {
        let progress = HunchStore.shared.progress
        HStack(spacing: -10) {
            ZStack {
                HunchStar().fill(HatsPalette.sun)
                HunchStar().stroke(HatsPalette.sunDark, style: StrokeStyle(lineWidth: 2.5, lineJoin: .round))
                Text("\(progress.level)")
                    .font(Theme.letter(14))
                    .foregroundStyle(HatsPalette.sunInk)
                    .minimumScaleFactor(0.6)
                    .lineLimit(1)
                    .padding(.top, 2)
                    .frame(width: 20)
            }
            .frame(width: 38, height: 38)
            .zIndex(1)

            XPTrack(fill: progress.fraction,
                    track: onScene ? Color.white.opacity(scheme == .dark ? 0.16 : 0.55) : Theme.fg.opacity(0.14))
                .frame(width: 104, height: 16)
                .animation(.timingCurve(0.3, 1.3, 0.5, 1, duration: 0.8), value: progress.fraction)
        }
        .frame(minHeight: Theme.tap)
        .shadow(color: onScene ? HatsPalette.ink.opacity(0.18) : .clear, radius: 0, y: 3)
        .contentShape(Rectangle())
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Level \(progress.level)")
        .accessibilityValue("\(progress.into) of \(progress.span) XP")
        .accessibilityHint("Your level and hats")
    }
}

// MARK: Stars

/// The three stars of a win that is yours. They pop in one after another.
struct StarsRow: View {
    let stars: Int

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var shown = 0

    var body: some View {
        HStack(alignment: .bottom, spacing: 4) {
            ForEach(0..<3, id: \.self) { index in
                let side: CGFloat = index == 1 ? 56 : 44
                let on = index < stars
                let lit = on && index < shown
                ZStack {
                    HunchStar().fill(Theme.surface2)
                    HunchStar().stroke(Theme.border, style: StrokeStyle(lineWidth: 2.5, lineJoin: .round))
                    ZStack {
                        HunchStar().fill(HatsPalette.sun)
                        HunchStar().stroke(HatsPalette.sunDark, style: StrokeStyle(lineWidth: 2.5, lineJoin: .round))
                    }
                    .scaleEffect(lit ? 1 : 0.01)
                    .rotationEffect(.degrees(lit ? 0 : -120))
                    .opacity(lit ? 1 : 0)
                }
                .frame(width: side, height: side)
                .padding(.bottom, index == 1 ? 8 : 0)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(stars == 1 ? "1 star out of 3" : "\(stars) stars out of 3")
        .task(id: stars) {
            guard !reduceMotion else {
                shown = stars
                return
            }
            shown = 0
            try? await Task.sleep(for: .seconds(0.35))
            for index in 0..<max(0, min(3, stars)) {
                guard !Task.isCancelled else { return }
                withAnimation(.spring(response: 0.42, dampingFraction: 0.5)) { shown = index + 1 }
                FX.play(.star(index))
                try? await Task.sleep(for: .seconds(0.16))
            }
        }
    }
}

// MARK: XP row

/// "Level 1 ▬▬▬ +27 XP" for the result. The bar fills to the new total; on
/// a level-up the label becomes "Level 2!" and the bar starts again. The
/// round portrait at the end of the bar is the next hat to earn.
struct XPRow: View {
    let award: HunchAward

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.colorScheme) private var scheme
    @State private var fill = 0.0
    @State private var leveled = false

    private var next: Hat? { Hat.allCases.first { $0.level > award.after.level } }

    var body: some View {
        HStack(spacing: 10) {
            Text(leveled ? "Level \(award.after.level)!" : "Level \(award.before.level)")
                .font(Theme.text(14, .semibold, relativeTo: .subheadline))
                .foregroundStyle(Theme.fg)
                .contentTransition(.numericText())

            XPTrack(fill: fill)
                .frame(height: 18)
                .padding(.trailing, next == nil ? 0 : 30)
                .overlay(alignment: .trailing) {
                    if let next {
                        HunchView(mood: .happy, tint: HatsPalette.grape, hat: next, size: 20, still: true)
                            .frame(width: 46, height: 46, alignment: .bottom)
                            .padding(.bottom, 3)
                            .background(Theme.surface2, in: Circle())
                            .clipShape(Circle())
                            .overlay(Circle().stroke(Theme.surface, lineWidth: 4))
                            .offset(x: 8)
                            .accessibilityHidden(true)
                    }
                }

            Text("+\(award.xp) XP")
                .font(Theme.text(17, .bold, relativeTo: .headline))
                .foregroundStyle(scheme == .dark ? HatsPalette.sun : HatsPalette.sunDark)
        }
        .lineLimit(1)
        .padding(.horizontal, 14)
        .padding(.vertical, 14)
        .background(Theme.surface, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label)
        .task(id: award) { await play() }
    }

    private var label: String {
        var parts = ["Plus \(award.xp) XP", "Level \(award.after.level), \(award.after.into) of \(award.after.span) XP"]
        if let level = award.newLevel { parts.insert("Level up: level \(level)", at: 1) }
        if let hat = award.newHat { parts.append("New hat: \(hat.name)") } else if let next { parts.append("\(next.name) at level \(next.level)") }
        return parts.joined(separator: ". ")
    }

    private func play() async {
        let bar = Animation.timingCurve(0.3, 1.3, 0.5, 1, duration: 0.8)
        guard !reduceMotion else {
            leveled = award.leveledUp
            fill = award.after.fraction
            return
        }
        leveled = false
        fill = award.before.fraction
        try? await Task.sleep(for: .seconds(0.65))
        guard !Task.isCancelled else { return }
        withAnimation(bar) { fill = award.leveledUp ? 1 : award.after.fraction }
        if award.after != award.before { FX.play(.xpClimb) }
        guard award.leveledUp else { return }
        try? await Task.sleep(for: .seconds(1))
        guard !Task.isCancelled else { return }
        // The level-up: the label changes and the bar starts again from empty.
        withAnimation(.snappy) { leveled = true }
        fill = 0
        FX.play(.levelUp)
        try? await Task.sleep(for: .seconds(0.05))
        withAnimation(bar) { fill = award.after.fraction }
        guard award.newHat != nil else { return }
        // The new hat lands on Hunch about half a second after it starts to fall.
        try? await Task.sleep(for: .seconds(0.5))
        if !Task.isCancelled { FX.play(.hatDrop) }
    }
}

// MARK: Hats sheet

/// The Hats picker: your level, the XP bar, and every hat on a small Hunch.
/// Locked hats are dimmed and say the level that unlocks them. This is the
/// card's content; the host supplies the card. `onPick` runs after a hat is
/// put on, so the Hunch above the sheet can show it off (`HunchBrain.hatChosen()`).
struct HatsSheet: View {
    var onPick: ((Hat) -> Void)?

    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.colorScheme) private var scheme
    @State private var width: CGFloat = 343

    init(onPick: ((Hat) -> Void)? = nil) {
        self.onPick = onPick
    }

    var body: some View {
        let store = HunchStore.shared
        let progress = store.progress
        VStack(spacing: Theme.m) {
            Text("Level \(progress.level)")
                .font(Theme.display(26, relativeTo: .title2))
                .foregroundStyle(Theme.fg)
                .accessibilityAddTraits(.isHeader)

            HStack(spacing: 10) {
                Text("XP")
                XPTrack(fill: progress.fraction).frame(height: 18)
                Text(progress.text)
            }
            .font(Theme.text(14, .semibold, relativeTo: .subheadline))
            .foregroundStyle(Theme.secondary)
            .lineLimit(1)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("\(progress.into) of \(progress.span) XP")

            // Four across, three on a narrow screen or with large type.
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: width < 330 || typeSize.isAccessibilitySize ? 3 : 4), spacing: 8) {
                ForEach(Hat.allCases) { hat in
                    tile(hat, open: store.isUnlocked(hat), on: store.hat == hat)
                }
            }
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
        .padding(.horizontal, Theme.m)
        .padding(.vertical, Theme.m)
    }

    private func tile(_ hat: Hat, open: Bool, on: Bool) -> some View {
        Button {
            guard !on else { return }
            HunchStore.shared.wear(hat)
            FX.play(.tap)
            onPick?(hat)
        } label: {
            VStack(spacing: 2) {
                GeometryReader { geo in
                    // The tallest hat still fits the square.
                    HunchView(mood: .happy, tint: HatsPalette.grape, hat: hat, size: min(geo.size.width, geo.size.height) * 0.52, still: true)
                        .colorMultiply(open ? .white : .black)
                        .opacity(open ? 1 : (scheme == .dark ? 0.45 : 0.18))
                        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom)
                }
                .aspectRatio(1, contentMode: .fit)

                Text(open ? hat.name : "Level \(hat.level)")
                    .font(Theme.text(12, .medium, relativeTo: .caption))
                    .foregroundStyle(open ? Theme.fg : Theme.tertiary)
                    .lineLimit(2, reservesSpace: true)
                    .minimumScaleFactor(0.8)
                    .multilineTextAlignment(.center)
            }
            .padding(.horizontal, 4)
            .padding(.top, 6)
            .padding(.bottom, 9)
            .frame(maxWidth: .infinity)
            .background(Theme.surface2, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
            .overlay {
                if on { RoundedRectangle(cornerRadius: 18, style: .continuous).strokeBorder(HatsPalette.grape, lineWidth: 3) }
            }
            .contentShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
        }
        .buttonStyle(HatTileStyle())
        .disabled(!open)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(hat.name)
        .accessibilityValue(on ? "Wearing" : open ? "" : "Unlocks at level \(hat.level)")
        .accessibilityAddTraits(on ? [.isButton, .isSelected] : .isButton)
    }
}

/// A hat tile dips a little when pressed.
private struct HatTileStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.94 : 1)
            .animation(.easeOut(duration: 0.12), value: configuration.isPressed)
    }
}

// MARK: Previews

#Preview("Hats sheet") {
    VStack {
        Spacer()
        HatsSheet()
            .background(Theme.bg, in: RoundedRectangle(cornerRadius: 32, style: .continuous))
    }
    .background(Color(hex: 0x4DB5FF))
}

#Preview("Level, stars, XP") {
    let before = HunchStore.standing(forXP: 12)
    let after = HunchStore.standing(forXP: 39)
    VStack(spacing: 24) {
        LevelPill()
        StarsRow(stars: 2)
        XPRow(award: HunchAward(xp: 27, stars: 3, mine: true, before: before, after: after, newLevel: 2, newHat: .party))
        XPRow(award: HunchAward(xp: 6, stars: 0, mine: false, before: before, after: HunchStore.standing(forXP: 18), newLevel: nil, newHat: nil))
    }
    .padding()
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(Color(hex: 0x4DB5FF))
}
