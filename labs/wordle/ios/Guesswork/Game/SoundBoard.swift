import AVFoundation
import os

/// The game's sounds. The tones are synthesised: the same short oscillator
/// tones as the web game (`playTone` in public/app.js). The Playground look
/// adds recordings and longer pieces drawn ahead of time (`KeyClicks`,
/// `Pieces`) and its background sound (`Ambience`), all through the one mixer here.
/// Uses the ambient audio session: silent with the Ring/Silent switch, and
/// music from another app keeps playing.
/// Nonisolated: the engine is driven from its own queue so starting it never
/// stalls the main thread, and the render callback runs on the audio thread.
nonisolated final class SoundBoard: @unchecked Sendable {
    static let shared = SoundBoard()

    // MARK: Tones

    private enum Wave { case sine, triangle, square, sawtooth }

    /// One oscillator tone: starts at `gain` and decays exponentially over `length`, as on the web.
    private struct Tone {
        var hz: Double, length: Double, wave: Wave = .sine, gain: Double, delay = 0.0
    }

    /// The web gains (0.02 to 0.05) suit laptop speakers; a phone speaker needs more.
    private static let master = 3.0

    private static func tones(_ cue: Cue) -> [Tone] {
        switch cue {
        case .key:
            return [Tone(hz: 340, length: 0.03, gain: 0.02)]
        case .delete:
            return [Tone(hz: 220, length: 0.03, gain: 0.02)]
        case .flip(let index):
            return [Tone(hz: 300 + 45 * Double(min(max(index, 0), 11)), length: 0.05, gain: 0.025)]
        case .invalid:
            return [Tone(hz: 150, length: 0.11, wave: .sawtooth, gain: 0.03)]
        case .win:
            return [523.25, 659.25, 783.99, 1046.5].enumerated().map { i, hz in
                Tone(hz: hz, length: 0.22, wave: .triangle, gain: 0.05, delay: Double(i) * 0.095)
            }
        case .hint:
            return [Tone(hz: 620, length: 0.08, wave: .triangle, gain: 0.04),
                    Tone(hz: 880, length: 0.1, wave: .triangle, gain: 0.035, delay: 0.09)]
        case .tick:
            return [Tone(hz: 880, length: 0.04, wave: .square, gain: 0.018)]
        case .countdown:
            return [Tone(hz: 440, length: 0.06, wave: .triangle, gain: 0.03)]
        // The web game has no sound for these three; they stay in the same family.
        case .matched:
            return [Tone(hz: 659.25, length: 0.12, wave: .triangle, gain: 0.04),
                    Tone(hz: 987.77, length: 0.2, wave: .triangle, gain: 0.04, delay: 0.11)]
        case .yourTurn:
            return [Tone(hz: 587.33, length: 0.2, gain: 0.03)]
        case .tap:
            return [Tone(hz: 520, length: 0.02, gain: 0.01)]
        case .complete:
            return [523.25, 659.25, 783.99, 1046.5, 1318.51].enumerated().map { i, hz in
                Tone(hz: hz, length: 0.3, wave: .triangle, gain: 0.05, delay: Double(i) * 0.11)
            }
        // The Playground cues. In Paper they are these plain tones.
        case .hop(let index):
            return [Tone(hz: climb[min(max(index, 0), climb.count - 1)], length: 0.2, wave: .triangle, gain: 0.05)]
        case .blockLand:
            return [Tone(hz: 196, length: 0.07, wave: .triangle, gain: 0.03)]
        case .star(let index):
            return [Tone(hz: chime[min(max(index, 0), chime.count - 1)], length: 0.3, wave: .triangle, gain: 0.04, delay: 0.08)]
        case .xpClimb:
            return climb.prefix(6).enumerated().map { i, hz in
                Tone(hz: hz, length: 0.12, wave: .triangle, gain: 0.035, delay: Double(i) * 0.07)
            }
        case .levelUp:
            return [1046.5, 1318.51, 1567.98, 2093].enumerated().map { i, hz in
                Tone(hz: hz, length: 0.25, wave: .triangle, gain: 0.045, delay: Double(i) * 0.08)
            }
        case .hatDrop:
            return [Tone(hz: 196, length: 0.12, gain: 0.04), Tone(hz: 392, length: 0.1, wave: .triangle, gain: 0.03, delay: 0.09)]
        case .skyTurn:
            return []
        case .winGrand:
            return tones(.win)
        case .winOther:
            return tones(.matched)
        }
    }

    /// The notes the buddy climbs as it hops along a word, toward the fanfare's C.
    private static let climb = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51]
    /// The three stars.
    private static let chime = [1046.5, 1318.51, 1567.98]

    // MARK: Playground

    /// In Playground the fanfare made in the app is the win sound, in place of the
    /// recorded clip that Paper plays. Set this to false to hear the clip in both looks.
    static let playgroundFanfare = true

    /// What a cue sounds like in the Playground look: recordings and drawn
    /// pieces for the mixer, and any tones on top. Nil means it sounds as it does in Paper.
    private func playground(_ cue: Cue, key: String?) -> (clicks: [KeyClicks.Click], tones: [Tone])? {
        let keys = KeyClicks.shared
        func piece(_ which: Pieces.Piece, peak: Double, volume: Double) -> [KeyClicks.Click]? {
            guard let pcm = Pieces.shared.ready(which) else { return nil }
            return [KeyClicks.Click(pcm: pcm, from: 0, count: pcm.frames, rate: 1, gain: peak * volume / PCM.stored, pan: nil, delay: 0)]
        }
        switch cue {
        case .key:
            let clicks = keys.press(key)
            return clicks.isEmpty ? nil : (clicks, [])
        case .delete:
            let clicks = keys.press("BACKSPACE")
            return clicks.isEmpty ? nil : (clicks, [])
        case .tap:
            let clicks = keys.sound(.down, gain: 0.75) + keys.sound(.up, gain: 0.55, delay: KeyClicks.release)
            return clicks.isEmpty ? nil : (clicks, [])
        // A block landing: a soft key under the note.
        case .flip(let index), .hop(let index):
            return (keys.sound(.down, gain: 0.5), Self.tones(.hop(index)))
        case .blockLand:
            return (keys.sound(.down, gain: 0.5), Self.tones(cue))
        case .hint:
            return (keys.sound(.pull, gain: 0.9), [Tone(hz: 880, length: 0.08, wave: .triangle, gain: 0.04)])
        case .star:
            return (keys.sound(.snap, gain: 1), Self.tones(cue))
        case .hatDrop:
            return (keys.sound(.snap, gain: 1), Self.tones(cue))
        case .skyTurn(let night):
            return (piece(night ? .nightfall : .sunrise, peak: 0.8, volume: 0.5) ?? [], [])
        case .win, .winGrand, .winOther:
            // Until the fanfare has been drawn (the first seconds after launch) the clip stands in.
            guard Self.playgroundFanfare,
                  let clicks = piece(cue == .win ? .win : cue == .winGrand ? .grand : .other, peak: 0.89, volume: 0.55) else { return nil }
            return (clicks, [])
        default:
            return nil
        }
    }

    /// The three big moments have recorded clips (made with ElevenLabs, in
    /// Resources/Sounds). Everything else is synthesized, so typing stays instant.
    private static func clip(_ cue: Cue) -> String? {
        switch cue {
        case .win, .winGrand: "win"
        case .complete: "thread"
        case .matched: "matched"
        default: nil
        }
    }

    /// Loaded on first use and kept; only touched on `queue`.
    private var clips: [String: AVAudioPlayer] = [:]

    /// Plays the cue's clip. False if it has none or the file would not load.
    private func playClip(_ cue: Cue) -> Bool {
        guard let name = Self.clip(cue) else { return false }
        if clips[name] == nil, let url = Bundle.main.url(forResource: name, withExtension: "mp3") {
            let player = try? AVAudioPlayer(contentsOf: url)
            player?.volume = 0.8
            clips[name] = player
        }
        guard let player = clips[name] else { return false }
        player.currentTime = 0
        return player.play()
    }

    // MARK: Mixer state (shared with the audio thread)

    private struct Voice {
        var hz, start, length, gain: Double
        var wave: Wave
        var phase = 0.0
    }

    /// A recording being played: read straight from memory that is never freed.
    private struct Shot {
        var left, right: UnsafePointer<Int16>
        /// Where it is and where it stops, in the recording's own frames.
        var position, end: Double
        var step: Double
        var gainL, gainR: Double
        var start: Double
    }

    /// One side of the background sound: a loop with its own slow fade.
    private struct Bed {
        var left, right: UnsafePointer<Int16>?
        var frames = 0.0
        var position = 0.0
        var step = 0.0
        var scale = 0.0
        var gain = 0.0
        var target = 0.0
    }

    private struct Mix {
        var voices = ContiguousArray<Voice>()
        var shots = ContiguousArray<Shot>()
        var clock = 0.0
        var day = Bed()
        var night = Bed()
        /// The background's loudness and where it is heading, and how fast each fade moves per frame.
        var level = 0.0
        var levelTarget = 0.0
        var levelPace = 0.0
        var facePace = 0.0
    }

    /// Voices and shots never exceed these, so the arrays never grow after `init`.
    private static let maxVoices = 32
    private static let maxShots = 24
    private static let rate = 44_100.0

    /// How far a fade with time constant `seconds` moves each frame.
    private static func pace(_ seconds: Double) -> Double {
        seconds <= 0 ? 1 : 1 - exp(-1 / (seconds * rate))
    }

    private let mix: OSAllocatedUnfairLock<Mix>

    // MARK: Engine (only touched on `queue`)

    private let queue = DispatchQueue(label: "guesswork.sound", qos: .userInitiated)
    private var engine: AVAudioEngine?
    /// Counts plays so an idle check can tell whether anything has played since.
    private var plays = 0
    /// The background sound is playing: the engine stays up however quiet the game is.
    private var held = false
    private var warmed = false

    private init() {
        var state = Mix()
        state.voices.reserveCapacity(Self.maxVoices)
        state.shots.reserveCapacity(Self.maxShots)
        mix = OSAllocatedUnfairLock(uncheckedState: state)

        let center = NotificationCenter.default
        // A route or sample-rate change stops the engine but leaves it usable: start it again.
        center.addObserver(forName: .AVAudioEngineConfigurationChange, object: nil, queue: nil) { [weak self] _ in
            guard let self else { return }
            queue.async { self.restart() }
        }
        // An interruption (a call, Siri) or the media server restarting leaves the
        // engine stale. Drop it and let the next sound build a fresh one.
        center.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: nil) { [weak self] note in
            let raw = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt
            guard let self else { return }
            if raw == AVAudioSession.InterruptionType.began.rawValue {
                queue.async { self.teardown() }
            } else {
                // It is over: the background sound picks up where it was.
                queue.async { if self.held { _ = self.running() } }
            }
        }
        center.addObserver(forName: AVAudioSession.mediaServicesWereResetNotification, object: nil, queue: nil) { [weak self] _ in
            guard let self else { return }
            queue.async { self.teardown() }
        }
    }

    /// Plays a cue. `playground` picks the Playground sounds; `key` names the
    /// key that was pressed, so each one keeps its own recording and place.
    func play(_ cue: Cue, playground: Bool = false, key: String? = nil) {
        queue.async { [self] in
            guard running() else { return }
            var clicks: [KeyClicks.Click] = []
            let tones: [Tone]
            if playground, let made = self.playground(cue, key: key) {
                clicks = made.clicks
                tones = made.tones
            } else {
                tones = playClip(cue) ? [] : Self.tones(cue)
            }
            if playground { warmUp() }
            mix.withLockUnchecked { m in
                for tone in tones where m.voices.count < Self.maxVoices {
                    m.voices.append(Voice(hz: tone.hz, start: m.clock + 0.01 + tone.delay, length: tone.length,
                                          gain: tone.gain * Self.master, wave: tone.wave))
                }
                for click in clicks where m.shots.count < Self.maxShots && click.count > 2 {
                    var left = click.gain / 32_768, right = left
                    if let pan = click.pan {
                        // Equal power, as a Web Audio panner: the middle is 3 dB down on each side.
                        let x = (min(1, max(-1, pan)) + 1) * Double.pi / 4
                        left *= cos(x)
                        right *= sin(x)
                    }
                    m.shots.append(Shot(left: click.pcm.left, right: click.pcm.right,
                                        position: Double(click.from), end: Double(click.from + click.count),
                                        step: click.pcm.rate / Self.rate * click.rate,
                                        gainL: left, gainR: right, start: m.clock + click.delay))
                }
            }
            touch()
        }
    }

    /// Loads the key recordings and starts drawing the Playground pieces, so the
    /// first key and the first win are not kept waiting. Free after the first call.
    func warm() {
        queue.async { [self] in warmUp() }
    }

    private func warmUp() {
        guard !warmed else { return }
        warmed = true
        _ = KeyClicks.shared
        Pieces.shared.warm()
    }

    /// Stops the audio hardware once the game has been quiet for a while.
    private func touch() {
        plays += 1
        let stamp = plays
        queue.asyncAfter(deadline: .now() + 20) { [self] in
            if plays == stamp, !held { teardown() }
        }
    }

    // MARK: Background sound (driven by `Ambience`)

    /// Keeps the engine running while the background sound plays. Letting go
    /// with `rest` stops the hardware shortly after (the app is no longer
    /// active); without it the usual idle wait applies.
    func hold(_ on: Bool, rest: Bool = false) {
        queue.async { [self] in
            held = on
            if on {
                _ = running()
            } else if rest {
                queue.asyncAfter(deadline: .now() + 0.7) { [self] in
                    if !held { teardown() }
                }
            } else {
                touch()
            }
        }
    }

    /// Hands over one side's loop. It is silent until `face` and `ambience` bring it up.
    func bed(_ pcm: PCM, night: Bool) {
        mix.withLockUnchecked { m in
            var bed = night ? m.night : m.day
            bed.left = UnsafePointer(pcm.left)
            bed.right = UnsafePointer(pcm.right)
            bed.frames = Double(pcm.frames)
            bed.position = 0
            bed.step = pcm.rate / Self.rate
            bed.scale = pcm.scale / 32_768
            if night { m.night = bed } else { m.day = bed }
        }
    }

    /// Cross-fades to the night side or the day side, with time constant `seconds / 3` as on the web.
    func face(night: Bool, over seconds: Double) {
        mix.withLockUnchecked { m in
            m.day.target = night ? 0 : 1
            m.night.target = night ? 1 : 0
            m.facePace = Self.pace(seconds / 3)
        }
    }

    /// Moves the background's loudness toward `level`, with time constant `seconds`.
    func ambience(level: Double, over seconds: Double) {
        mix.withLockUnchecked { m in
            m.levelTarget = level
            m.levelPace = Self.pace(seconds)
        }
    }

    /// Makes sure the engine is running. False when audio cannot start (in the background, mid call).
    private func running() -> Bool {
        if let engine, engine.isRunning { return true }
        teardown()
        let session = AVAudioSession.sharedInstance()
        do {
            try session.setCategory(.ambient, mode: .default)
            try session.setActive(true)
            let engine = AVAudioEngine()
            let format = AVAudioFormat(standardFormatWithSampleRate: Self.rate, channels: 2)!
            let node = Self.source(mix: mix, format: format)
            engine.attach(node)
            engine.connect(node, to: engine.mainMixerNode, format: format)
            try engine.start()
            self.engine = engine
            return true
        } catch {
            return false
        }
    }

    private func restart() {
        guard let engine, !engine.isRunning else { return }
        do { try engine.start() } catch { teardown() }
    }

    private func teardown() {
        engine?.stop()
        engine = nil
        // Sounds queued for an engine that stopped would otherwise play late on the next one.
        mix.withLockUnchecked { m in
            m.voices.removeAll(keepingCapacity: true)
            m.shots.removeAll(keepingCapacity: true)
        }
    }

    // MARK: Render

    /// Band-limits the jump in a square or sawtooth wave so it does not alias into a harsh buzz.
    private static func blep(_ t: Double, _ dt: Double) -> Double {
        if t < dt {
            let x = t / dt
            return x + x - x * x - 1
        }
        if t > 1 - dt {
            let x = (t - 1) / dt
            return x * x + x + x + 1
        }
        return 0
    }

    /// Adds one frame of a background loop to `l` and `r`, and moves it on.
    private static func loop(_ bed: inout Bed, level: Double, pace: Double, _ l: inout Double, _ r: inout Double) {
        bed.gain += (bed.target - bed.gain) * pace
        guard bed.gain > 0.0005, bed.frames > 1, let left = bed.left, let right = bed.right else { return }
        let p = bed.position
        let n = Int(p)
        let f = p - Double(n)
        let next = Double(n + 1) >= bed.frames ? 0 : n + 1
        let g = bed.gain * level * bed.scale
        let a = Double(left[n]), b = Double(right[n])
        l += (a + (Double(left[next]) - a) * f) * g
        r += (b + (Double(right[next]) - b) * f) * g
        let moved = p + bed.step
        bed.position = moved >= bed.frames ? moved - bed.frames : moved
    }

    private static func source(mix: OSAllocatedUnfairLock<Mix>, format: AVAudioFormat) -> AVAudioSourceNode {
        let rate = Self.rate
        return AVAudioSourceNode(format: format) { _, _, frameCount, buffers in
            let output = UnsafeMutableAudioBufferListPointer(buffers)
            let frames = Int(frameCount)
            let first = output.count > 0 ? output[0].mData?.assumingMemoryBound(to: Float.self) : nil
            let second = output.count > 1 ? output[1].mData?.assumingMemoryBound(to: Float.self) : nil
            // Runs on the audio thread: no allocation, and the buffers never leave this call.
            mix.withLockUnchecked { m in
                for frame in 0..<frames {
                    let t = m.clock + Double(frame) / rate
                    var sample = 0.0
                    for i in m.voices.indices {
                        let local = t - m.voices[i].start
                        if local < 0 || local >= m.voices[i].length { continue }
                        let gain = m.voices[i].gain, length = m.voices[i].length
                        // A 2 ms rise so the tone does not click in, then the web's exponential decay to silence.
                        let attack = 0.002
                        let envelope = local < attack
                            ? gain * local / attack
                            : gain * pow(0.0001 / gain, (local - attack) / (length - attack))
                        let step = m.voices[i].hz / rate
                        let p = m.voices[i].phase
                        let wave: Double
                        switch m.voices[i].wave {
                        case .sine:
                            wave = sin(2 * Double.pi * p)
                        case .triangle:
                            let q = p + 0.25
                            wave = 1 - 4 * abs(q - q.rounded(.down) - 0.5)
                        case .square:
                            let half = p + 0.5
                            wave = (p < 0.5 ? 1 : -1) + blep(p, step) - blep(half - half.rounded(.down), step)
                        case .sawtooth:
                            wave = 2 * p - 1 - blep(p, step)
                        }
                        sample += wave * envelope
                        let next = p + step
                        m.voices[i].phase = next - next.rounded(.down)
                    }
                    var l = sample, r = sample
                    // Recordings: read between two samples, so any speed and any recording rate works.
                    for i in m.shots.indices {
                        if t < m.shots[i].start { continue }
                        let p = m.shots[i].position
                        let left = m.shots[i].end - p
                        if left <= 1 { continue }
                        let n = Int(p)
                        let f = p - Double(n)
                        // The last millisecond fades, in case a slice stops mid-wave.
                        let fade = min(1, left / 32)
                        let a = Double(m.shots[i].left[n]), b = Double(m.shots[i].right[n])
                        l += (a + (Double(m.shots[i].left[n + 1]) - a) * f) * m.shots[i].gainL * fade
                        r += (b + (Double(m.shots[i].right[n + 1]) - b) * f) * m.shots[i].gainR * fade
                        m.shots[i].position = p + m.shots[i].step
                    }
                    // The background, when it is up.
                    m.level += (m.levelTarget - m.level) * m.levelPace
                    if m.level > 0.000_02 {
                        loop(&m.day, level: m.level, pace: m.facePace, &l, &r)
                        loop(&m.night, level: m.level, pace: m.facePace, &l, &r)
                    }
                    // Soft limit: transparent at these levels, safe if several sounds stack.
                    if let second {
                        first?[frame] = Float(tanh(l))
                        second[frame] = Float(tanh(r))
                    } else {
                        first?[frame] = Float(tanh((l + r) / 2))
                    }
                }
                m.clock += Double(frames) / rate
                m.voices.removeAll { m.clock >= $0.start + $0.length }
                m.shots.removeAll { $0.end - $0.position <= 1 }
            }
            return noErr
        }
    }
}
