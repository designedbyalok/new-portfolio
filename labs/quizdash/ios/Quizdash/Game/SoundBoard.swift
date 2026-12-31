import AVFoundation
import UIKit
import os

/// Every game moment, heard and felt. `FX.play` fires the sound and the matching haptic
/// pattern together so they always line up.
nonisolated enum Cue: Equatable {
    case tap, select, open, back, drawer, lock, right, close, wrong, timeout, go, ready, queue, found, bolt, whoosh, point
    case tick(Int)      // seconds left: 3, 2, 1
    case streak(Int)    // correct answers in a row
    case opponentLocked, win, lose, draw, level
    case count(Int)     // before a game: 3, 2, 1
    case strike         // both birds swing
    case double         // the last question, worth twice
    case medal          // a course medal reaches the end of its cord
    // Felt, not heard: use `FX.feel`.
    case notch, place, armed, disarmed, tally
}

enum FX {
    static func play(_ cue: Cue) {
        SoundBoard.shared.play(cue)
        Haptics.shared.play(cue)
    }
    /// The haptic alone, for things under your finger that would be noisy with a sound.
    static func feel(_ cue: Cue) { Haptics.shared.play(cue) }
}

/// Synthesized stereo sound design, built from the web game's cues (public/audio.js):
/// notes from one pentatonic family so cues sit well together, percussive clicks and
/// filtered-noise swooshes, and a quiet ping-pong echo for space.
/// Uses the ambient audio session: silent with the Ring/Silent switch, mixes with music.
nonisolated final class SoundBoard: @unchecked Sendable {
    static let shared = SoundBoard()
    /// UserDefaults keys for the settings in Customize.
    static let settingKey = "sound"
    static let packKey = "soundPack"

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

    // MARK: Notes

    /// A note or a noise burst. `hz2` bends the pitch (or sweeps the noise filter) over the note.
    private struct Note {
        var hz: Double, length: Double, delay = 0.0, volume = 0.07
        var hz2: Double? = nil, pan = 0.0, noise = false
    }

    private static func notes(_ cue: Cue) -> [Note] {
        switch cue {
        case .tap:
            return [Note(hz: 5200, length: 0.018, volume: 0.05, noise: true), Note(hz: 1320, length: 0.035, volume: 0.025)]
        // Navigation: airy and quiet, rising as you go in and falling as you come out.
        case .select:
            return [Note(hz: 5600, length: 0.014, volume: 0.04, noise: true), Note(hz: 1047, length: 0.05, volume: 0.03, hz2: 1319)]
        case .open:
            return [Note(hz: 700, length: 0.24, volume: 0.03, hz2: 5200, noise: true),
                    Note(hz: 523, length: 0.1, volume: 0.045, hz2: 784, pan: -0.2), Note(hz: 1047, length: 0.2, delay: 0.09, volume: 0.035, pan: 0.2)]
        case .back:
            return [Note(hz: 3600, length: 0.16, volume: 0.022, hz2: 700, noise: true), Note(hz: 659, length: 0.1, volume: 0.03, hz2: 494)]
        case .drawer:
            return [Note(hz: 500, length: 0.2, volume: 0.028, hz2: 3200, pan: -0.5, noise: true), Note(hz: 587, length: 0.12, delay: 0.05, volume: 0.03, pan: -0.3)]
        case .lock:
            return [Note(hz: 6000, length: 0.02, volume: 0.05, noise: true),
                    Note(hz: 740, length: 0.07), Note(hz: 1109, length: 0.11, delay: 0.035)]
        case .right:
            return [Note(hz: 1047, length: 0.14, pan: -0.3), Note(hz: 1319, length: 0.16, delay: 0.07),
                    Note(hz: 1568, length: 0.3, delay: 0.14, pan: 0.3), Note(hz: 2093, length: 0.35, delay: 0.2, volume: 0.025, pan: 0.6)]
        case .close:
            return [Note(hz: 880, length: 0.14, volume: 0.055), Note(hz: 1047, length: 0.24, delay: 0.08, volume: 0.055)]
        case .wrong:
            return [Note(hz: 330, length: 0.16, hz2: 300), Note(hz: 247, length: 0.3, delay: 0.1, hz2: 196)]
        case .timeout:
            return [Note(hz: 392, length: 0.38, volume: 0.06, hz2: 180), Note(hz: 900, length: 0.25, volume: 0.03, hz2: 200, noise: true)]
        case .tick(let left):
            let hz = [1, 2, 3].contains(left) ? [1, 1760, 1568, 1397][left] : 1397
            return [Note(hz: 4000, length: 0.012, volume: 0.04, noise: true), Note(hz: Double(hz), length: 0.06, volume: 0.045 + 0.01 * Double(3 - min(left, 3)))]
        case .go:
            return [Note(hz: 1200, length: 0.22, volume: 0.035, hz2: 7000, noise: true),
                    Note(hz: 784, length: 0.18, pan: -0.25), Note(hz: 988, length: 0.18), Note(hz: 1175, length: 0.26, delay: 0.04, pan: 0.25)]
        case .ready:
            return [Note(hz: 523, length: 0.16), Note(hz: 659, length: 0.16, delay: 0.11), Note(hz: 784, length: 0.26, delay: 0.22)]
        case .queue:
            return [Note(hz: 392, length: 0.2, volume: 0.05), Note(hz: 587, length: 0.3, delay: 0.1, volume: 0.05)]
        case .found:
            return [Note(hz: 659, length: 0.12, pan: -0.4), Note(hz: 988, length: 0.32, delay: 0.08, pan: 0.4),
                    Note(hz: 3000, length: 0.25, delay: 0.05, volume: 0.02, hz2: 9000, noise: true)]
        case .bolt:
            return [Note(hz: 400, length: 0.3, volume: 0.05, hz2: 8000, noise: true),
                    Note(hz: 90, length: 0.32, delay: 0.24, volume: 0.12, hz2: 45), Note(hz: 2200, length: 0.05, delay: 0.25, volume: 0.05, noise: true)]
        case .whoosh:
            return [Note(hz: 600, length: 0.2, volume: 0.025, hz2: 4000, noise: true)]
        case .point:
            return [Note(hz: 988, length: 0.07, pan: -0.2), Note(hz: 1319, length: 0.22, delay: 0.06, pan: 0.2)]
        case .streak(let n):
            let scale = [1047.0, 1175, 1319, 1568, 1760, 2093]
            return (0..<min(max(n, 2), 6)).map { i in Note(hz: scale[i], length: 0.09, delay: Double(i) * 0.05, volume: 0.045, pan: -0.5 + Double(i) * 0.2) }
        case .opponentLocked:
            return [Note(hz: 3000, length: 0.015, volume: 0.025, noise: true), Note(hz: 587, length: 0.05, volume: 0.022)]
        case .win:
            return [Note(hz: 523, length: 0.16), Note(hz: 659, length: 0.16, delay: 0.1), Note(hz: 784, length: 0.16, delay: 0.2),
                    Note(hz: 1047, length: 0.7, delay: 0.32, pan: -0.3), Note(hz: 1319, length: 0.7, delay: 0.32, volume: 0.05),
                    Note(hz: 1568, length: 0.8, delay: 0.32, volume: 0.045, pan: 0.3), Note(hz: 2000, length: 0.6, delay: 0.3, volume: 0.025, hz2: 9000, noise: true)]
        case .lose:
            return [Note(hz: 440, length: 0.22, volume: 0.05), Note(hz: 392, length: 0.22, delay: 0.16, volume: 0.05), Note(hz: 349, length: 0.5, delay: 0.32, volume: 0.05, hz2: 330)]
        case .draw:
            return [Note(hz: 523, length: 0.18), Note(hz: 659, length: 0.18, delay: 0.14), Note(hz: 523, length: 0.4, delay: 0.28)]
        case .count(let left):
            let hz = [1, 2, 3].contains(left) ? [1, 784.0, 659, 523][left] : 523
            return [Note(hz: 2600, length: 0.014, volume: 0.045, noise: true), Note(hz: hz, length: 0.14, volume: 0.065), Note(hz: hz / 2, length: 0.18, volume: 0.05)]
        case .strike:
            // The swing takes about an eighth of a second to land.
            return [Note(hz: 700, length: 0.13, volume: 0.05, hz2: 6500, noise: true),
                    Note(hz: 120, length: 0.3, delay: 0.12, volume: 0.13, hz2: 48), Note(hz: 1900, length: 0.06, delay: 0.12, volume: 0.06, noise: true)]
        case .double:
            return [Note(hz: 900, length: 0.28, volume: 0.03, hz2: 8000, noise: true),
                    Note(hz: 784, length: 0.1, pan: -0.3), Note(hz: 1175, length: 0.1, delay: 0.09), Note(hz: 1568, length: 0.34, delay: 0.18, pan: 0.3)]
        case .medal:
            return [Note(hz: 140, length: 0.22, volume: 0.1, hz2: 70), Note(hz: 2637, length: 0.5, volume: 0.022, pan: -0.2), Note(hz: 3520, length: 0.4, delay: 0.03, volume: 0.014, pan: 0.2)]
        case .notch, .place, .armed, .disarmed, .tally:
            return []
        case .level:
            return [1319.0, 1568, 1760, 2093, 2637].enumerated().map { i, hz in
                Note(hz: hz, length: 0.22, delay: Double(i) * 0.07, volume: 0.05, pan: -0.6 + Double(i) * 0.3)
            } + [Note(hz: 4000, length: 0.5, delay: 0.1, volume: 0.02, hz2: 10000, noise: true)]
        }
    }

    // MARK: Engine

    private enum Wave { case warm, square, triangle, pure }
    private struct Voice {
        var hz, hz2, start, length, volume, pan: Double
        var wave: Wave, noise: Bool
        var phase = 0.0, low = 0.0, seed: UInt32
    }
    private struct Mix {
        var voices: [Voice] = []
        var clock: Double = 0
        var echoL = [Float](repeating: 0, count: 8192), echoR = [Float](repeating: 0, count: 8192)
        var echoIndex = 0
    }

    private let mix = OSAllocatedUnfairLock(initialState: Mix())
    private let engine = AVAudioEngine()
    private let rate: Double = 44_100

    private init() {
        let format = AVAudioFormat(standardFormatWithSampleRate: rate, channels: 2)!
        let node = AVAudioSourceNode(format: format) { [mix, rate] _, _, frameCount, buffers in
            let output = UnsafeMutableAudioBufferListPointer(buffers)
            // Runs on the audio thread; the buffer pointers never leave this call.
            mix.withLockUnchecked { m in
                let delay = Int(0.11 * rate), size = m.echoL.count
                for frame in 0..<Int(frameCount) {
                    let t = m.clock + Double(frame) / rate
                    var left = 0.0, right = 0.0
                    for i in m.voices.indices where t >= m.voices[i].start && t < m.voices[i].start + m.voices[i].length {
                        var v = m.voices[i]
                        let local = t - v.start, progress = local / v.length
                        let attack = v.noise ? 0.002 : 0.005
                        // Exponential attack and release keep fast sequences click-free.
                        let envelope = local < attack
                            ? 0.0001 * pow(v.volume / 0.0001, local / attack)
                            : v.volume * pow(0.0001 / v.volume, (local - attack) / max(0.001, v.length - attack))
                        let hz = v.hz * pow(v.hz2 / v.hz, progress)
                        var sample: Double
                        if v.noise {
                            // White noise through a one-pole low-pass that sweeps with hz.
                            v.seed = v.seed &* 1_664_525 &+ 1_013_904_223
                            let white = Double(v.seed) / Double(UInt32.max) * 2 - 1
                            let k = 1 - exp(-2 * Double.pi * hz / rate)
                            v.low += k * (white - v.low)
                            sample = v.low * 1.6
                        } else {
                            v.phase += hz / rate
                            if v.phase >= 1 { v.phase -= 1 }
                            let x = 2 * Double.pi * v.phase
                            sample = switch v.wave {
                            case .warm: sin(x) + 0.22 * sin(2 * x) + 0.06 * sin(3 * x)
                            case .square: sin(x) + 0.33 * sin(3 * x) + 0.2 * sin(5 * x) + 0.14 * sin(7 * x)
                            case .triangle: sin(x) - 0.11 * sin(3 * x) + 0.04 * sin(5 * x)
                            case .pure: sin(x)
                            }
                        }
                        sample *= envelope
                        // Equal-power pan.
                        let angle = (v.pan + 1) * Double.pi / 4
                        left += sample * cos(angle)
                        right += sample * sin(angle)
                        m.voices[i] = v
                    }
                    // Ping-pong echo: each side feeds the other, quietly.
                    let read = (m.echoIndex - delay + size) % size
                    let wetL = Double(m.echoL[read]), wetR = Double(m.echoR[read])
                    m.echoL[m.echoIndex] = Float(left + wetR * 0.32)
                    m.echoR[m.echoIndex] = Float(right + wetL * 0.32)
                    m.echoIndex = (m.echoIndex + 1) % size
                    let outL = Float(tanh((left + wetL * 0.2) * 1.3) / 1.3)
                    let outR = Float(tanh((right + wetR * 0.2) * 1.3) / 1.3)
                    if output.count > 1 {
                        output[0].mData?.assumingMemoryBound(to: Float.self)[frame] = outL
                        output[1].mData?.assumingMemoryBound(to: Float.self)[frame] = outR
                    } else {
                        output[0].mData?.assumingMemoryBound(to: Float.self)[frame] = (outL + outR) / 2
                    }
                }
                m.clock += Double(frameCount) / rate
                m.voices.removeAll { m.clock > $0.start + $0.length }
            }
            return noErr
        }
        engine.attach(node)
        engine.connect(node, to: engine.mainMixerNode, format: format)
        engine.mainMixerNode.outputVolume = 0.9
    }

    private let samples = OSAllocatedUnfairLock(uncheckedState: [String: AVAudioPlayer]())

    private static func clip(_ cue: Cue) -> String? {
        switch cue {
        case .win: "win"
        case .level: "level"
        case .ready: "ready"
        default: nil
        }
    }
    /// Whether this cue is a recorded clip in the pack that is on. Its haptic follows the clip, not the notes.
    static func isClip(_ cue: Cue) -> Bool { clip(cue) != nil && pack == .classic }

    private func sample(_ cue: Cue) -> Bool {
        guard let name = Self.clip(cue) else { return false }
        return samples.withLockUnchecked { clips in
            if clips[name] == nil, let url = Bundle.main.url(forResource: name, withExtension: "mp3") {
                clips[name] = try? AVAudioPlayer(contentsOf: url)
            }
            guard let player = clips[name] else { return false }
            player.currentTime = 0
            player.volume = name == "ready" ? 0.24 : 0.44
            return player.play()
        }
    }

    private static var pack: Pack { Pack(rawValue: UserDefaults.standard.string(forKey: packKey) ?? "") ?? .classic }

    func play(_ cue: Cue) {
        guard UserDefaults.standard.object(forKey: Self.settingKey) as? Bool ?? true else { return }
        if !engine.isRunning {
            try? AVAudioSession.sharedInstance().setCategory(.ambient)
            try? AVAudioSession.sharedInstance().setActive(true)
            try? engine.start()
        }
        let pack = Self.pack
        if pack == .classic && sample(cue) { return }
        let notes = Self.notes(cue)
        mix.withLock { m in
            for n in notes {
                var hz = n.hz, hz2 = n.hz2 ?? n.hz, length = n.length, volume = n.volume
                var wave: Wave = .warm
                if !n.noise {
                    switch pack {
                    case .classic: wave = cue == .wrong || cue == .lose ? .triangle : .warm
                    case .arcade:
                        wave = .square
                        if cue != .wrong && cue != .lose && hz < 1200 { hz *= 2; hz2 *= 2 }
                        length *= 0.75
                        volume *= 0.5
                    case .soft:
                        wave = .pure
                        hz *= 0.75; hz2 *= 0.75
                        length *= 1.35
                        volume *= 0.7
                    }
                } else if pack == .soft {
                    volume *= 0.5
                }
                m.voices.append(Voice(hz: hz, hz2: hz2, start: m.clock + 0.015 + n.delay, length: length,
                                      volume: volume, pan: n.pan, wave: wave, noise: n.noise, seed: UInt32.random(in: 1...UInt32.max)))
            }
        }
    }
}
