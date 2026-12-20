import AVFoundation
import UIKit
import os

/// Synthesized sound cues, based on the web game's (public/audio.js) with more body:
/// a soft harmonic, a short echo for space, and three packs to choose from.
/// Uses the ambient audio session: silent with the Ring/Silent switch, mixes with music.
nonisolated final class SoundBoard: @unchecked Sendable {
    static let shared = SoundBoard()
    /// UserDefaults keys for the settings in Profile.
    static let settingKey = "sound"
    static let packKey = "soundPack"

    enum Cue { case tap, queue, ready, tick, go, lock, right, close, wrong, win, level, end }

    enum Pack: String, CaseIterable, Identifiable {
        case classic, arcade, soft
        var id: String { rawValue }
        var title: String {
            switch self {
            case .classic: "Classic"
            case .arcade: "Arcade"
            case .soft: "Soft"
            }
        }
        var detail: String {
            switch self {
            case .classic: "Bright chimes"
            case .arcade: "Chiptune blips"
            case .soft: "Gentle and low"
            }
        }
    }

    // Frequency in Hz, length and delay in seconds, peak volume. Same values as the web.
    private static let notes: [Cue: [(hz: Double, length: Double, delay: Double, volume: Double)]] = [
        .tap: [(430, 0.045, 0, 0.04), (680, 0.04, 0.022, 0.022)],
        .queue: [(392, 0.2, 0, 0.075), (587, 0.3, 0.09, 0.075)],
        .ready: [(440, 0.2, 0, 0.075), (659, 0.2, 0.12, 0.075), (880, 0.28, 0.24, 0.075)],
        .tick: [(620, 0.08, 0, 0.05)],
        .go: [(784, 0.12, 0, 0.075), (1175, 0.22, 0.06, 0.075)],
        .lock: [(490, 0.09, 0, 0.075), (735, 0.14, 0.045, 0.075)],
        .right: [(660, 0.18, 0, 0.075), (990, 0.26, 0.08, 0.075), (1320, 0.34, 0.15, 0.04)],
        .close: [(494, 0.16, 0, 0.075), (659, 0.25, 0.08, 0.075)],
        .wrong: [(220, 0.17, 0, 0.075), (165, 0.25, 0.085, 0.075)],
        .win: [(523, 0.25, 0, 0.075), (659, 0.25, 0.09, 0.075), (784, 0.25, 0.18, 0.075), (1047, 0.55, 0.28, 0.075), (1319, 0.6, 0.38, 0.04)],
        .level: [(659, 0.24, 0, 0.075), (880, 0.25, 0.09, 0.075), (1109, 0.25, 0.18, 0.075), (1319, 0.44, 0.27, 0.075), (1760, 0.5, 0.36, 0.035)],
        .end: [(440, 0.25, 0, 0.075), (392, 0.25, 0.14, 0.075), (523, 0.48, 0.28, 0.075)]
    ]

    private enum Wave { case warm, square, triangle, pure }
    private struct Voice { var hz, start, length, volume: Double; var wave: Wave }
    private struct Mix {
        var voices: [Voice] = []
        var clock: Double = 0
        var echo = [Float](repeating: 0, count: 4096)
        var echoIndex = 0
    }

    private let mix = OSAllocatedUnfairLock(initialState: Mix())
    private let engine = AVAudioEngine()
    private let rate: Double = 44_100

    private init() {
        let format = AVAudioFormat(standardFormatWithSampleRate: rate, channels: 1)!
        let node = AVAudioSourceNode(format: format) { [mix, rate] _, _, frameCount, buffers in
            let output = UnsafeMutableAudioBufferListPointer(buffers)
            // Runs on the audio thread; the buffer pointer never leaves this call.
            mix.withLockUnchecked { m in
                let echoDelay = Int(0.085 * rate)
                for frame in 0..<Int(frameCount) {
                    let t = m.clock + Double(frame) / rate
                    var sample = 0.0
                    for v in m.voices where t >= v.start && t < v.start + v.length {
                        let local = t - v.start, attack = 0.006
                        // Exponential attack and release keep fast sequences click-free.
                        let envelope = local < attack
                            ? 0.0001 * pow(v.volume / 0.0001, local / attack)
                            : v.volume * pow(0.0001 / v.volume, (local - attack) / max(0.001, v.length - attack))
                        let x = 2 * Double.pi * local * v.hz
                        let wave: Double = switch v.wave {
                        case .warm: sin(x) + 0.28 * sin(2 * x) + 0.08 * sin(3 * x)
                        case .square: sin(x) + 0.33 * sin(3 * x) + 0.2 * sin(5 * x) + 0.14 * sin(7 * x)
                        case .triangle: sin(x) - 0.11 * sin(3 * x) + 0.04 * sin(5 * x)
                        case .pure: sin(x)
                        }
                        sample += wave * envelope
                    }
                    // A short, quiet echo gives the cues a sense of space.
                    let read = (m.echoIndex - echoDelay + m.echo.count) % m.echo.count
                    let wet = Double(m.echo[read])
                    let out = sample + wet * 0.22
                    m.echo[m.echoIndex] = Float(sample + wet * 0.3)
                    m.echoIndex = (m.echoIndex + 1) % m.echo.count
                    for buffer in output { buffer.mData?.assumingMemoryBound(to: Float.self)[frame] = Float(tanh(out * 1.4) / 1.4) }
                }
                m.clock += Double(frameCount) / rate
                m.voices.removeAll { m.clock > $0.start + $0.length + 0.5 }
            }
            return noErr
        }
        engine.attach(node)
        engine.connect(node, to: engine.mainMixerNode, format: format)
    }

    private var pack: Pack {
        Pack(rawValue: UserDefaults.standard.string(forKey: Self.packKey) ?? "") ?? .classic
    }

    func play(_ cue: Cue) {
        guard UserDefaults.standard.object(forKey: Self.settingKey) as? Bool ?? true,
              let notes = Self.notes[cue] else { return }
        if !engine.isRunning {
            try? AVAudioSession.sharedInstance().setCategory(.ambient)
            try? AVAudioSession.sharedInstance().setActive(true)
            try? engine.start()
        }
        let pack = pack
        mix.withLock { m in
            for n in notes {
                var hz = n.hz, length = n.length, volume = n.volume
                let wave: Wave
                switch pack {
                case .classic: wave = cue == .wrong ? .triangle : .warm
                case .arcade:
                    wave = .square
                    hz *= cue == .wrong ? 1 : 2
                    length *= 0.7
                    volume *= 0.55
                case .soft:
                    wave = .pure
                    hz *= 0.75
                    length *= 1.4
                    volume *= 0.7
                }
                m.voices.append(Voice(hz: hz, start: m.clock + 0.02 + n.delay, length: length, volume: volume, wave: wave))
            }
        }
    }

    /// A tick with a light tap for the last seconds of a question.
    func countdownTick() {
        play(.tick)
        DispatchQueue.main.async { UIImpactFeedbackGenerator(style: .soft).impactOccurred(intensity: 0.6) }
    }
}
