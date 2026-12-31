import CoreHaptics
import Foundation

/// Core Haptics patterns designed with the sounds: the same rhythm and the same rise or
/// fall, so a correct answer feels like a bright double tap and a wrong one like a thud.
/// Respects the Haptics setting and the phone's own System Haptics switch.
/// Nonisolated: Core Haptics calls the reset and stopped handlers on its own queue.
nonisolated final class Haptics: @unchecked Sendable {
    static let shared = Haptics()
    static let settingKey = "haptics"

    private var engine: CHHapticEngine?
    private let supported = CHHapticEngine.capabilitiesForHardware().supportsHaptics

    private init() { start() }

    private func start() {
        guard supported else { return }
        engine = try? CHHapticEngine()
        engine?.playsHapticsOnly = true
        engine?.isAutoShutdownEnabled = true
        engine?.resetHandler = { [weak self] in try? self?.engine?.start() }
        engine?.stoppedHandler = { _ in }
        try? engine?.start()
    }

    func play(_ cue: Cue) {
        guard supported, UserDefaults.standard.object(forKey: Self.settingKey) as? Bool ?? true,
              let engine, let pattern = try? CHHapticPattern(events: SoundBoard.isClip(cue) ? Self.clipEvents(cue) : Self.events(cue), parameters: []) else { return }
        try? engine.start()
        try? engine.makePlayer(with: pattern).start(atTime: CHHapticTimeImmediate)
    }

    // MARK: Patterns

    private static func tap(_ time: Double, _ intensity: Double, _ sharpness: Double) -> CHHapticEvent {
        CHHapticEvent(eventType: .hapticTransient, parameters: [
            CHHapticEventParameter(parameterID: .hapticIntensity, value: Float(intensity)),
            CHHapticEventParameter(parameterID: .hapticSharpness, value: Float(sharpness))
        ], relativeTime: time)
    }

    private static func hum(_ time: Double, _ duration: Double, _ intensity: Double, _ sharpness: Double) -> CHHapticEvent {
        CHHapticEvent(eventType: .hapticContinuous, parameters: [
            CHHapticEventParameter(parameterID: .hapticIntensity, value: Float(intensity)),
            CHHapticEventParameter(parameterID: .hapticSharpness, value: Float(sharpness))
        ], relativeTime: time, duration: duration)
    }

    /// For the recorded clips, timed to their own peaks. A new clip needs new times here.
    private static func clipEvents(_ cue: Cue) -> [CHHapticEvent] {
        switch cue {
        case .ready: return [tap(0.03, 0.7, 0.5), tap(0.19, 0.85, 0.7)]
        case .win: return [tap(0, 0.6, 0.6), tap(0.23, 1.0, 0.9), hum(0.23, 0.5, 0.45, 0.6)]
        case .right: return [tap(0.01, 0.55, 0.8), tap(0.18, 0.8, 0.9), tap(0.23, 1.0, 1.0), hum(0.23, 0.12, 0.25, 0.8)]
        case .wrong: return [tap(0.01, 0.9, 0.1), tap(0.165, 0.6, 0.05)]
        // The swoosh builds, then the glove lands: with the rival's arrival, and with both birds' swing.
        case .bolt: return [hum(0, 0.23, 0.35, 0.2), tap(0.24, 1.0, 0.4), hum(0.24, 0.18, 0.5, 0.1)]
        case .strike: return [hum(0, 0.11, 0.3, 0.4), tap(0.12, 1.0, 0.45), hum(0.12, 0.2, 0.6, 0.1)]
        case .level: return [tap(0.02, 0.55, 0.9), tap(0.09, 1.0, 1.0), hum(0.09, 0.35, 0.4, 0.9)]
        case .launch: return [tap(0.02, 1.0, 0.4), tap(0.14, 0.5, 0.7), tap(0.2, 0.6, 0.75), tap(0.24, 0.8, 0.85), hum(0.24, 0.3, 0.25, 0.6)]
        // The drop leaves, then lands.
        case .tab: return [tap(0.01, 0.6, 0.5), tap(0.06, 0.9, 0.8)]
        case .group: return [tap(0.01, 0.4, 0.9), tap(0.15, 0.45, 0.9), tap(0.23, 0.8, 0.5)]
        case .topic: return [tap(0, 0.5, 0.4), tap(0.09, 0.6, 0.6), tap(0.18, 0.8, 0.8), hum(0.18, 0.2, 0.22, 0.6)]
        case .begin: return [tap(0, 0.9, 0.4), hum(0.02, 0.22, 0.4, 0.5), tap(0.25, 0.9, 0.8)]
        case .chirp: return [tap(0.01, 0.5, 0.95), tap(0.25, 0.65, 1.0)]
        case .profile: return [tap(0, 0.65, 0.35), hum(0.01, 0.15, 0.3, 0.2), tap(0.2, 0.4, 0.95), tap(0.45, 0.45, 1.0)]
        case .wardrobe: return [tap(0.01, 0.45, 0.9), hum(0.02, 0.1, 0.25, 0.8), tap(0.14, 0.8, 0.7)]
        case .awards: return [tap(0.01, 0.6, 1.0), hum(0.02, 0.2, 0.2, 1.0), tap(0.47, 0.5, 1.0)]
        case .award(true): return [tap(0, 1.0, 0.6), hum(0.01, 0.4, 0.35, 0.8)]
        case .award(false): return [tap(0.01, 0.5, 0.4), tap(0.11, 0.4, 0.5)]
        case .daily: return [hum(0, 0.3, 0.2, 0.3), tap(0.1, 0.45, 0.5), tap(0.23, 0.55, 0.6), tap(0.35, 0.8, 0.8), tap(0.46, 1.0, 0.9)]
        case .course: return [hum(0, 0.05, 0.25, 0.7), tap(0.05, 0.65, 0.7)]
        case .lesson: return [hum(0, 0.05, 0.25, 0.7), tap(0.05, 0.65, 0.7), tap(0.13, 0.5, 0.5), tap(0.21, 0.4, 0.6)]
        case .rankings: return [tap(0, 0.6, 0.6), tap(0.13, 0.95, 0.65), hum(0.13, 0.22, 0.3, 0.5)]
        case .flame: return [hum(0, 0.3, 0.3, 0.5), tap(0.01, 0.6, 0.9), tap(0.15, 0.45, 1.0), tap(0.2, 0.5, 1.0), tap(0.29, 0.4, 1.0)]
        case .open: return [tap(0.05, 0.65, 0.65)]
        case .back: return [tap(0.07, 0.45, 0.4)]
        default: return events(cue)
        }
    }

    private static func events(_ cue: Cue) -> [CHHapticEvent] {
        switch cue {
        case .tap: return [tap(0, 0.45, 0.7)]
        case .select: return [tap(0, 0.4, 0.9)]
        case .open: return [tap(0, 0.35, 0.5), tap(0.09, 0.7, 0.7)]
        case .back: return [tap(0, 0.4, 0.4)]
        case .drawer: return [tap(0, 0.4, 0.5), tap(0.05, 0.3, 0.3)]
        case .lock: return [tap(0, 0.85, 0.95), tap(0.035, 0.4, 0.6)]
        case .right: return [tap(0, 0.6, 0.8), tap(0.07, 0.8, 0.9), tap(0.14, 1.0, 1.0), hum(0.14, 0.12, 0.25, 0.8)]
        case .close: return [tap(0, 0.55, 0.6), tap(0.08, 0.5, 0.7)]
        case .wrong: return [tap(0, 0.9, 0.1), tap(0.11, 0.6, 0.05)]
        case .timeout: return [hum(0, 0.35, 0.45, 0.1)]
        case .tick(let left):
            // A heartbeat that gets stronger and tighter, with a second beat in the last second.
            let near = Double(3 - min(max(left, 1), 3)), strong = 0.45 + 0.2 * near, gap = 0.18 - 0.03 * near
            let beat = [tap(0, strong, 0.4), tap(gap, strong * 0.6, 0.2)]
            return left == 1 ? beat + [tap(0.5, strong, 0.4), tap(0.5 + gap, strong * 0.6, 0.2)] : beat
        case .count(let left): return [tap(0, 0.5 + 0.17 * Double(3 - min(max(left, 1), 3)), 0.45)]
        case .strike: return [hum(0, 0.11, 0.3, 0.4), tap(0.12, 1.0, 0.35), hum(0.12, 0.2, 0.6, 0.1)]
        case .double: return [tap(0, 0.6, 0.7), tap(0.09, 0.8, 0.8), tap(0.18, 1.0, 1.0), hum(0.18, 0.2, 0.4, 0.8)]
        case .medal: return [tap(0, 1.0, 0.3), hum(0.01, 0.16, 0.4, 0.1), tap(0.22, 0.3, 0.6)]
        // A pop, a ripple for the letters of the name, and the bell.
        case .launch: return [tap(0, 0.85, 0.35)] + (0..<8).map { i in tap(0.24 + Double(i) * 0.045, 0.3 + 0.04 * Double(i), 0.7) } + [tap(0.66, 1.0, 0.7), hum(0.66, 0.3, 0.35, 0.5)]
        // The drop leaves, then settles.
        case .tab: return [tap(0, 0.75, 0.55), tap(0.09, 0.4, 0.85)]
        case .group: return [tap(0, 0.4, 0.8), tap(0.035, 0.45, 0.8), tap(0.07, 0.65, 0.7)]
        case .topic: return [tap(0, 0.5, 0.4), tap(0.085, 0.6, 0.6), tap(0.18, 0.8, 0.8), hum(0.18, 0.16, 0.22, 0.6)]
        case .begin: return [tap(0, 0.9, 0.3), hum(0.01, 0.1, 0.4, 0.4), tap(0.11, 0.9, 0.8)]
        case .profile: return [tap(0, 0.6, 0.35), hum(0.01, 0.12, 0.25, 0.2), tap(0.17, 0.4, 0.95), tap(0.27, 0.5, 1.0)]
        case .chirp: return [tap(0, 0.5, 0.95), tap(0.1, 0.65, 1.0)]
        case .wardrobe: return [hum(0, 0.07, 0.3, 0.7), hum(0.09, 0.07, 0.35, 0.8), tap(0.17, 0.75, 0.6)]
        case .awards: return (0..<4).map { i in tap(Double(i) * 0.065, 0.35 + 0.1 * Double(i), 0.95) }
        case .award(let mine): return mine ? [tap(0, 1.0, 0.45), hum(0.01, 0.4, 0.35, 0.8), tap(0.14, 0.5, 1.0)] : [tap(0, 0.45, 0.4), tap(0.11, 0.35, 0.4)]
        case .daily: return [hum(0, 0.36, 0.3, 0.3), tap(0.15, 0.45, 0.5), tap(0.22, 0.6, 0.6), tap(0.29, 0.75, 0.7), tap(0.38, 1.0, 0.8)]
        case .course: return [hum(0, 0.09, 0.25, 0.7), tap(0.09, 0.6, 0.5)]
        case .lesson: return [hum(0, 0.09, 0.25, 0.7), tap(0.09, 0.45, 0.5), tap(0.18, 0.55, 0.6), tap(0.27, 0.7, 0.7)]
        case .rankings: return [tap(0, 0.55, 0.6), tap(0.1, 0.5, 0.6), tap(0.18, 0.9, 0.6), hum(0.18, 0.2, 0.3, 0.5)]
        case .flame: return [hum(0, 0.26, 0.35, 0.5), tap(0.06, 0.4, 1.0), tap(0.12, 0.45, 1.0), tap(0.15, 0.4, 1.0), tap(0.24, 0.6, 0.9)]
        case .notch: return [tap(0, 0.35, 0.8)]
        case .place: return [tap(0, 0.55, 0.6)]
        case .armed: return [tap(0, 0.8, 0.9)]
        case .disarmed: return [tap(0, 0.35, 0.4)]
        // Quick light ticks that slow down, as the XP bar fills.
        case .tally: return (0..<9).map { i in tap(0.6 * pow(Double(i) / 8, 1.5), 0.3 + 0.03 * Double(i), 0.8) }
        case .go: return [tap(0, 1.0, 0.6), hum(0.01, 0.12, 0.35, 0.5)]
        case .ready: return [tap(0, 0.5, 0.5), tap(0.11, 0.6, 0.6), tap(0.22, 0.75, 0.7)]
        case .queue: return [tap(0, 0.3, 0.4), tap(0.1, 0.35, 0.5)]
        case .found: return [tap(0, 0.6, 0.7), tap(0.08, 0.9, 0.9)]
        case .bolt: return [hum(0, 0.26, 0.35, 0.2), tap(0.24, 1.0, 0.3), hum(0.24, 0.18, 0.5, 0.1)]
        case .whoosh: return [hum(0, 0.12, 0.2, 0.6)]
        case .point: return [tap(0, 0.8, 0.9), tap(0.06, 1.0, 1.0)]
        case .streak(let n): return (0..<min(max(n, 2), 6)).map { i in tap(Double(i) * 0.05, 0.5 + 0.08 * Double(i), 0.9) }
        case .opponentLocked: return [tap(0, 0.25, 0.3)]
        case .win:
            return [tap(0, 0.5, 0.6), tap(0.1, 0.65, 0.7), tap(0.2, 0.8, 0.8), tap(0.32, 1.0, 0.9),
                    hum(0.32, 0.55, 0.45, 0.6)]
        case .lose: return [tap(0, 0.6, 0.2), tap(0.16, 0.45, 0.15), tap(0.32, 0.3, 0.1)]
        case .draw: return [tap(0, 0.6, 0.5), tap(0.14, 0.6, 0.5)]
        case .level: return (0..<5).map { i in tap(Double(i) * 0.07, 0.5 + 0.12 * Double(i), 1.0) } + [hum(0.3, 0.3, 0.3, 0.9)]
        }
    }
}
