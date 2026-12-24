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
              let engine, let pattern = try? CHHapticPattern(events: Self.events(cue), parameters: []) else { return }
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
        case .tick(let left): return [tap(0, 0.35 + 0.2 * Double(3 - min(left, 3)), 0.85)]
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
