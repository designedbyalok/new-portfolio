import SwiftUI

/// The time of day in the Playground world, shared by every `WorldScene` so
/// they turn together. 0 is day, 1 is night.
@Observable
final class SkyClock {
    static let shared = SkyClock()

    /// How long a sunset or sunrise takes (the web's `TURN_MS`).
    static let turnTime: TimeInterval = 3.6

    private(set) var from = 0.0
    private(set) var to = 0.0
    private(set) var start = Date.distantPast
    /// A turn started by the sky button whose change of appearance has not landed yet.
    private(set) var pending = false
    /// The sun or moon is being pressed, so the scene can swell it.
    var pressed = false

    @ObservationIgnored private var flip: Task<Void, Never>?

    func isTurning(at date: Date = .now) -> Bool {
        pending || date.timeIntervalSince(start) < Self.turnTime
    }

    func night(at date: Date) -> Double {
        let t = min(max(date.timeIntervalSince(start) / Self.turnTime, 0), 1)
        let eased = t * t * (3 - 2 * t)
        return from + (to - from) * (eased * 0.5 + t * 0.5)
    }

    /// The colour scheme changed by itself (system, or the Appearance setting).
    func follow(night: Bool, animated: Bool) {
        let target = night ? 1.0 : 0.0
        guard !pending, target != to else { return }
        from = animated ? self.night(at: .now) : target
        to = target
        start = animated ? .now : .distantPast
    }

    /// Sunset or sunrise. The sky starts to turn at once; the app's appearance
    /// follows part-way through and eases across, as on the web.
    func turn(toNight: Bool, animated: Bool) {
        let target = toNight ? 1.0 : 0.0
        let appearance: Appearance = toNight ? .dark : .light
        flip?.cancel()
        guard animated else {
            from = target
            to = target
            start = .distantPast
            pending = false
            Profile.shared.appearance = appearance
            return
        }
        from = night(at: .now)
        to = target
        start = .now
        pending = true
        let wait = Self.turnTime * (toNight ? 0.4 : 0.34)
        flip = Task {
            try? await Task.sleep(for: .seconds(wait))
            guard !Task.isCancelled else { return }
            withAnimation(.easeInOut(duration: 0.9)) { Profile.shared.appearance = appearance }
            pending = false
        }
    }
}

/// The tappable sun or moon. The scene draws it; this is the button over it,
/// so place it at `WorldScene.skySpot(in:)` or use `.skyButton()`.
/// Tapping turns day to night or back.
struct SkyButton: View {
    /// Called with true when night is on its way, false for day.
    var onTurn: ((Bool) -> Void)?
    var diameter: CGFloat = 68

    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    init(diameter: CGFloat = 68, onTurn: ((Bool) -> Void)? = nil) {
        self.diameter = diameter
        self.onTurn = onTurn
    }

    /// What the sky is, or is on its way to being.
    private var isNight: Bool {
        SkyClock.shared.pending ? SkyClock.shared.to > 0.5 : scheme == .dark
    }

    var body: some View {
        Button(action: turn) {
            Color.clear
                .frame(width: max(44, diameter), height: max(44, diameter))
                .contentShape(.circle)
        }
        .buttonStyle(SkyPress())
        .accessibilityLabel(isNight ? "Switch to day" : "Switch to night")
        .onDisappear { SkyClock.shared.pressed = false }
    }

    private func turn() {
        // One turn at a time: the sun is below the hills while the sky turns.
        guard !SkyClock.shared.isTurning() else { return }
        // Whatever the setting was (system included), go to the other side of what shows now.
        let toNight = scheme != .dark
        SkyClock.shared.turn(toNight: toNight, animated: !reduceMotion)
        // The nightfall or sunrise piece goes with a turn you can watch; either
        // way the background sound changes sides.
        if reduceMotion { Ambience.shared.setNight(toNight) } else { FX.play(.skyTurn(night: toNight)) }
        onTurn?(toNight)
    }
}

/// Tells the scene the sun is held down; the scene swells it in reply.
private struct SkyPress: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .onChange(of: configuration.isPressed) { _, down in SkyClock.shared.pressed = down }
    }
}

extension View {
    /// Puts the sky button exactly over the sun of the scene behind this view.
    /// Apply it to the same view as `brandBackground()`.
    func skyButton(onTurn: ((Bool) -> Void)? = nil) -> some View {
        overlay {
            GeometryReader { proxy in
                let spot = WorldScene.skySpot(in: proxy.size)
                SkyButton(diameter: spot.radius * 2.3, onTurn: onTurn)
                    .position(spot.center)
            }
            .ignoresSafeArea()
        }
    }
}

#Preview("Day") {
    @Previewable @State var said = "Tap the sun"
    Text(said)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(WorldScene())
        .skyButton { night in said = night ? "Goodnight" : "Good morning" }
        .preferredColorScheme(Profile.shared.appearance.scheme)
}

#Preview("Night") {
    Color.clear
        .background(WorldScene())
        .skyButton()
        .preferredColorScheme(.dark)
}
