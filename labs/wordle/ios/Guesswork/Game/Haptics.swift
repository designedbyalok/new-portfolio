import CoreHaptics
import UIKit

/// Core Haptics patterns shaped like the sounds they go with: the same rhythm,
/// and a sharper tap where the tone is higher. The phone's own System Haptics
/// switch still applies.
/// Nonisolated: the engine lives on its own queue, so starting it never stalls
/// the main thread, and Core Haptics calls its handlers on a queue of its own.
nonisolated final class Haptics: @unchecked Sendable {
    static let shared = Haptics()

    /// False on hardware without a Taptic Engine and in the simulator; `FX` then uses UIKit feedback.
    let supported = CHHapticEngine.capabilitiesForHardware().supportsHaptics

    // Only touched on `queue`.
    private let queue = DispatchQueue(label: "guesswork.haptics", qos: .userInitiated)
    private var engine: CHHapticEngine?

    private init() {}

    /// `playground` picks the pattern that goes with the Playground sound where the two looks differ.
    func play(_ cue: Cue, playground: Bool = false) {
        guard supported else { return }
        queue.async { [self] in
            // A second try on a fresh engine covers one that died without telling us.
            if !fire(cue, playground) {
                engine = nil
                _ = fire(cue, playground)
            }
        }
    }

    private func fire(_ cue: Cue, _ playground: Bool) -> Bool {
        do {
            let engine = try ready()
            // Starting a running engine is free; one that idled off or was interrupted wakes up here.
            try engine.start()
            let pattern = try CHHapticPattern(events: Self.events(cue, playground), parameters: [])
            try engine.makePlayer(with: pattern).start(atTime: CHHapticTimeImmediate)
            return true
        } catch {
            return false
        }
    }

    private func ready() throws -> CHHapticEngine {
        if let engine { return engine }
        let made = try CHHapticEngine()
        made.playsHapticsOnly = true
        made.isAutoShutdownEnabled = true
        // After a reset (the haptic server restarted) the old engine is unusable: build a new one next time.
        made.resetHandler = { [weak self] in
            guard let self else { return }
            queue.async { self.engine = nil }
        }
        // Stopped for an interruption or going to the background: `fire` restarts it.
        made.stoppedHandler = { _ in }
        engine = made
        return made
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

    private static func events(_ cue: Cue, _ playground: Bool) -> [CHHapticEvent] {
        if playground {
            switch cue {
            // The fanfare's rhythm: ta-ta, ta, ta, daaa.
            case .win, .winGrand:
                return [tap(0, 0.5, 0.5), tap(0.28, 0.6, 0.6), tap(0.44, 0.6, 0.6), tap(0.62, 0.75, 0.55), tap(0.88, 0.85, 0.6),
                        tap(1.15, 1.0, 0.7), hum(1.15, 0.09, 0.8, 0.6)]
            // A block landing under the buddy: firmer than a flip.
            case .flip(let index): return events(.hop(index), false)
            default: break
            }
        }
        switch cue {
        case .key: return [tap(0, 0.45, 0.6)]
        case .delete: return [tap(0, 0.4, 0.35)]
        case .tap: return [tap(0, 0.35, 0.5)]
        // Soft, and crisper with each tile, like the rising flip tone.
        case .flip(let index): return [tap(0, 0.4, min(1, 0.2 + 0.13 * Double(max(index, 0))))]
        case .invalid: return [tap(0, 0.9, 0.1), tap(0.11, 0.65, 0.05)]
        // Three rising beats on the first notes of the chord, then the top note rings.
        case .win, .complete: return [tap(0, 0.55, 0.5), tap(0.095, 0.75, 0.7), tap(0.19, 1.0, 0.9), hum(0.285, 0.18, 0.35, 0.8)]
        case .hint: return [tap(0, 0.65, 0.5)]
        case .tick: return [tap(0, 0.4, 1.0)]
        case .countdown: return [tap(0, 0.65, 0.45)]
        case .matched: return [tap(0, 0.6, 0.6), tap(0.11, 0.85, 0.85)]
        case .yourTurn: return [tap(0, 0.5, 0.5), tap(0.06, 0.7, 0.6)]
        // Firm, and crisper with each letter, like the climbing notes.
        case .hop(let index): return [tap(0, 0.6, min(1, 0.3 + 0.08 * Double(max(index, 0))))]
        case .blockLand: return [tap(0, 0.35, 0.2)]
        case .star(let index): return [tap(0, 0.55, min(1, 0.6 + 0.15 * Double(max(index, 0))))]
        case .xpClimb: return (0..<6).map { tap(Double($0) * 0.07, 0.3, 0.4 + 0.1 * Double($0)) }
        case .levelUp: return [hum(0, 0.02, 0.7, 0.6), hum(0.06, 0.03, 0.95, 0.8)]
        case .hatDrop: return [tap(0, 0.8, 0.3), tap(0.09, 0.4, 0.5)]
        case .skyTurn: return [tap(0, 0.4, 0.4), tap(0.07, 0.55, 0.5)]
        case .winGrand: return events(.win, false)
        case .winOther: return [tap(0.02, 0.45, 0.4), tap(0.26, 0.7, 0.6)]
        }
    }
}

/// Stand-in for devices without Core Haptics: the nearest UIKit feedback for each cue.
enum FallbackHaptics {
    static func play(_ cue: Cue) {
        switch cue {
        case .key, .delete, .tap, .blockLand, .xpClimb:
            UIImpactFeedbackGenerator(style: .light).impactOccurred(intensity: 0.6)
        case .hop, .star:
            UIImpactFeedbackGenerator(style: .rigid).impactOccurred(intensity: 0.7)
        case .hatDrop, .skyTurn:
            UIImpactFeedbackGenerator(style: .medium).impactOccurred()
        case .flip:
            UIImpactFeedbackGenerator(style: .soft).impactOccurred(intensity: 0.6)
        case .tick:
            UIImpactFeedbackGenerator(style: .rigid).impactOccurred(intensity: 0.5)
        case .invalid:
            UINotificationFeedbackGenerator().notificationOccurred(.error)
        case .win, .matched, .complete, .levelUp, .winGrand, .winOther:
            UINotificationFeedbackGenerator().notificationOccurred(.success)
        case .hint, .countdown:
            UIImpactFeedbackGenerator(style: .medium).impactOccurred()
        case .yourTurn:
            UINotificationFeedbackGenerator().notificationOccurred(.warning)
        }
    }
}
