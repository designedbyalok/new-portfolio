import Foundation
import Observation
import os

/// The quiet underneath the Playground look: a breeze, birds and soft keys by
/// day; crickets, an owl and slower, lower keys at night. Made in the app from
/// the web game's recipe (public/ambience.js), so nothing is downloaded.
///
/// Each side is drawn once, off the main thread, into a loop that joins up
/// with itself, and `SoundBoard` plays the loops. It has its own switch and
/// volume in `Profile`, is only ever heard in the Playground look, and shares
/// the ambient audio session: other apps' music carries on and the
/// Ring/Silent switch silences it.
nonisolated final class Ambience: @unchecked Sendable {
    static let shared = Ambience()

    /// How loud it is while a round is being played, and under a big sound.
    static let hushed = 0.6
    static let ducked = 0.25
    /// The web levels are tuned for the page; a phone speaker needs a little more.
    static let lift = 1.5

    // Only touched on `queue`.
    private let queue = DispatchQueue(label: "guesswork.ambience", qos: .utility)
    private var started = false
    private var paused = false
    private var round = false
    private var night = false
    /// The switch is on and the look is Playground.
    private var allowed = false
    private var volume = 0.5
    private var duckedUntil = 0
    private var isDucked = false
    private var audible = false
    private var level = 0.0
    private var faced: Bool?
    private var asked: Set<Bool> = []

    @MainActor private var following = false

    private init() {}

    // MARK: What the app calls

    /// Starts the background sound (if the player has it on) and keeps following
    /// the look, the switch and the volume in `Profile` from then on.
    @MainActor func start() {
        if !following {
            following = true
            follow()
        }
        let (allowed, volume) = Self.settings()
        queue.async { [self] in
            started = true
            self.allowed = allowed
            self.volume = volume
            apply()
        }
    }

    @MainActor func stop() {
        queue.async { [self] in
            started = false
            apply()
        }
    }

    /// While a round is being played it drops to 60%.
    @MainActor func inRound(_ active: Bool) {
        queue.async { [self] in
            round = active
            apply()
        }
    }

    /// Steps back for a moment so a big sound has the room: 3.8 s under the
    /// win fanfare, 1.8 s under someone else's win, 2.7 s under the sky turning.
    @MainActor func duck(_ seconds: Double = 3.8) {
        queue.async { [self] in
            duckedUntil += 1
            let stamp = duckedUntil
            isDucked = true
            apply()
            queue.asyncAfter(deadline: .now() + seconds) { [self] in
                guard duckedUntil == stamp else { return }
                isDucked = false
                apply()
            }
        }
    }

    /// Fades to the night side or back to day over four seconds. With `stinger`
    /// it also plays the nightfall or sunrise piece and its haptic, which is
    /// what `FX.play(.skyTurn(night:))` does.
    @MainActor func setNight(_ night: Bool, stinger: Bool = false) {
        if stinger {
            FX.play(.skyTurn(night: night))
            return
        }
        queue.async { [self] in
            self.night = night
            apply()
        }
    }

    /// The app is no longer active: fade out and let the audio hardware rest.
    @MainActor func pause() {
        queue.async { [self] in
            paused = true
            apply()
        }
    }

    @MainActor func resume() {
        refresh()
        queue.async { [self] in
            paused = false
            apply()
        }
    }

    /// Reads the switch, volume and look again. Called for you when they change.
    @MainActor func refresh() {
        let (allowed, volume) = Self.settings()
        queue.async { [self] in
            self.allowed = allowed
            self.volume = volume
            apply()
        }
    }

    // MARK: Following the settings

    @MainActor private static func settings() -> (Bool, Double) {
        let profile = Profile.shared
        if profile.look == .playground { SoundBoard.shared.warm() }
        return (profile.ambience && profile.look == .playground, min(1, max(0, profile.ambienceVolume)))
    }

    @MainActor private func follow() {
        withObservationTracking {
            _ = Self.settings()
        } onChange: { [weak self] in
            Task { @MainActor in
                self?.refresh()
                self?.follow()
            }
        }
    }

    // MARK: On the queue

    /// Slider (0 to 1) to loudness, curved so each step sounds about as big as the last.
    private static func loudness(_ volume: Double) -> Double { 1.25 * pow(volume, 1.6) }

    private func apply() {
        let want = started && !paused && allowed && volume > 0
        guard want else {
            guard audible else { return }
            audible = false
            level = 0
            SoundBoard.shared.ambience(level: 0, over: paused ? 0.15 : 0.35)
            // Once it has faded, the sound engine may stop again.
            let rest = paused
            queue.asyncAfter(deadline: .now() + (rest ? 0.7 : 1.5)) { [self] in
                if !audible { SoundBoard.shared.hold(false, rest: rest) }
            }
            return
        }
        // The side being heard is drawn first, the other one after it.
        prepare(night)
        prepare(!night)
        SoundBoard.shared.hold(true)
        if faced != night {
            SoundBoard.shared.face(night: night, over: faced == nil ? 0.1 : 4)
            faced = night
        }
        let next = Self.loudness(volume) * Self.lift * (round ? Self.hushed : 1) * (isDucked ? Self.ducked : 1)
        if next != level || !audible {
            SoundBoard.shared.ambience(level: next, over: !audible ? 1.3 : next < level ? 0.35 : 1.4)
            level = next
            audible = true
        }
    }

    private func prepare(_ night: Bool) {
        guard asked.insert(night).inserted else { return }
        Pieces.shared.prepare(night ? .night : .day) { pcm in
            SoundBoard.shared.bed(pcm, night: night)
        }
    }
}

// MARK: - Sounds drawn ahead of time

/// Sound held in memory, ready for the mixer: 16-bit, one or two channels.
/// The memory is never given back, because the audio thread reads it without
/// asking; every one of these lives as long as the app does.
nonisolated final class PCM: @unchecked Sendable {
    let left: UnsafeMutablePointer<Int16>
    let right: UnsafeMutablePointer<Int16>
    let frames: Int
    let rate: Double
    /// Multiply by this to get back the level the sound was drawn at
    /// (drawn sounds are stored as loud as 16 bits allow).
    let scale: Double

    /// The peak of every drawn sound once stored.
    static let stored = 0.9

    init(left: [Float], right: [Float]? = nil, rate: Double) {
        var top: Float = 0
        for v in left { top = max(top, abs(v)) }
        for v in right ?? [] { top = max(top, abs(v)) }
        let k = top > 0 ? Float(Self.stored) / top : 1
        frames = left.count
        self.rate = rate
        scale = Double(1 / k)
        self.left = Self.store(left, k)
        self.right = right.map { Self.store($0, k) } ?? self.left
    }

    /// A copy of a recording that is already 16-bit.
    init(copying samples: UnsafePointer<Int16>, frames: Int, rate: Double) {
        left = .allocate(capacity: max(frames, 1))
        left.update(from: samples, count: frames)
        right = left
        self.frames = frames
        self.rate = rate
        scale = 1
    }

    private static func store(_ samples: [Float], _ k: Float) -> UnsafeMutablePointer<Int16> {
        let memory = UnsafeMutablePointer<Int16>.allocate(capacity: max(samples.count, 1))
        for (i, v) in samples.enumerated() {
            memory[i] = Int16(max(-32767, min(32767, (v * k * 32767).rounded())))
        }
        return memory
    }
}

/// The longer pieces, each drawn once on a background queue and kept.
nonisolated final class Pieces: @unchecked Sendable {
    static let shared = Pieces()

    enum Piece: Hashable, Sendable { case day, night, sunrise, nightfall, win, grand, other }

    private struct Shelf {
        var ready: [Piece: PCM] = [:]
        var asked: Set<Piece> = []
    }

    private let queue = DispatchQueue(label: "guesswork.pieces", qos: .utility)
    private let shelf = OSAllocatedUnfairLock(initialState: Shelf())

    private init() {}

    /// The piece if it has been drawn. Never waits.
    func ready(_ piece: Piece) -> PCM? {
        shelf.withLock { $0.ready[piece] }
    }

    /// Draws the piece if nobody has asked yet. `then` gets it once, when it is ready.
    func prepare(_ piece: Piece, then: (@Sendable (PCM) -> Void)? = nil) {
        let first = shelf.withLock { $0.asked.insert(piece).inserted }
        queue.async { [self] in
            // Serial, so by now an earlier request for the same piece has finished.
            if let made = ready(piece) {
                then?(made)
                return
            }
            guard first else { return }
            let made = Score.draw(piece)
            shelf.withLock { $0.ready[piece] = made }
            then?(made)
        }
    }

    /// Everything the Playground look plays besides the background, most urgent first.
    func warm() {
        for piece in [Piece.sunrise, .nightfall, .win, .other, .grand] { prepare(piece) }
    }
}

// MARK: - Drawing sound

/// Fast random numbers for noise and for the small choices in the music.
nonisolated struct Noise {
    private var state: UInt64

    init(seed: UInt64 = .random(in: 1...UInt64.max)) { state = seed | 1 }

    private mutating func bits() -> UInt64 {
        state ^= state << 13
        state ^= state >> 7
        state ^= state << 17
        return state
    }

    /// 0 up to 1.
    mutating func unit() -> Double { Double(bits() >> 11) / 9_007_199_254_740_992 }
    /// -1 to 1.
    mutating func white() -> Float { Float(unit() * 2 - 1) }
    mutating func range(_ a: Double, _ b: Double) -> Double { a + unit() * (b - a) }
    mutating func pick<T>(_ list: [T]) -> T { list[min(list.count - 1, Int(unit() * Double(list.count)))] }
}

/// A level that changes over a note: straight lines, falls, and a slow settle.
nonisolated struct Env {
    enum Step {
        /// A straight line to `value`, arriving at `at`.
        case line(Double, Double)
        /// An exponential curve to `value`, arriving at `at`.
        case fall(Double, Double)
        /// From `at`, settle toward `value` with time constant `tc`. Always last.
        case settle(Double, at: Double, tc: Double)
    }

    var from: Double
    var steps: [Step]

    init(from: Double, _ steps: [Step]) {
        self.from = from
        self.steps = steps
    }

    static let flat = Env(from: 1, [])

    /// Up in `attack`, held, then an exponential fall: the web fanfare's envelope.
    static func hit(_ attack: Double, _ peak: Double, _ hold: Double, _ release: Double) -> Env {
        Env(from: 0.0001, [.line(peak, attack), .line(peak, attack + hold), .fall(0.0001, attack + hold + release)])
    }

    func value(_ t: Double) -> Double {
        var v = from, t0 = 0.0
        for step in steps {
            switch step {
            case .line(let x, let at):
                if t < at { return v + (x - v) * (t - t0) / (at - t0) }
                v = x; t0 = at
            case .fall(let x, let at):
                if t < at { return v * pow(x / v, (t - t0) / (at - t0)) }
                v = x; t0 = at
            case .settle(let x, let at, let tc):
                return t < at ? v : x + (v - x) * exp(-(t - at) / tc)
            }
        }
        return v
    }
}

/// A slow or fast waver in pitch, in cents, that can grow in between `from` and `to` seconds.
nonisolated struct Wobble {
    var hz: Double
    var cents: Double
    var from = 0.0
    var to = 0.0
    /// Where the note starts on the shared clock, so notes waver together.
    var clock = 0.0
}

/// A two-pole filter with the Web Audio formulas, so cut-offs mean the same as on the web.
nonisolated struct Biquad {
    enum Kind { case lowpass, highpass, bandpass }

    private var b0 = 1.0, b1 = 0.0, b2 = 0.0, a1 = 0.0, a2 = 0.0
    private var z1 = 0.0, z2 = 0.0

    mutating func set(_ kind: Kind, hz: Double, q: Double, rate: Double) {
        let w = 2 * Double.pi * min(max(hz, 10), rate * 0.45) / rate
        let cosw = cos(w), sinw = sin(w)
        // Web Audio reads Q in decibels for low-pass and high-pass.
        let alpha = kind == .bandpass ? sinw / (2 * max(q, 0.01)) : sinw / (2 * pow(10, q / 20))
        let a0 = 1 + alpha
        switch kind {
        case .lowpass:
            b0 = (1 - cosw) / 2 / a0; b1 = (1 - cosw) / a0; b2 = b0
        case .highpass:
            b0 = (1 + cosw) / 2 / a0; b1 = -(1 + cosw) / a0; b2 = b0
        case .bandpass:
            b0 = alpha / a0; b1 = 0; b2 = -alpha / a0
        }
        a1 = -2 * cosw / a0
        a2 = (1 - alpha) / a0
    }

    mutating func run(_ x: Double) -> Double {
        let y = b0 * x + z1
        z1 = b1 * x - a1 * y + z2
        z2 = b2 * x - a2 * y
        return y
    }
}

/// One voice being drawn: a short stretch of sound with no place in the stereo picture yet.
nonisolated struct Mono {
    enum Wave { case sine, triangle, saw }

    var s: [Float]
    let rate: Double

    init(_ seconds: Double, rate: Double) {
        s = [Float](repeating: 0, count: max(1, Int((seconds * rate).rounded(.up))))
        self.rate = rate
    }

    /// Smooths the jump in a sawtooth so it does not alias.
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

    /// Adds an oscillator. `to` slides the pitch there over `glide` seconds (the
    /// whole note if not given); `pitch` draws any other pitch curve.
    mutating func osc(_ wave: Wave, hz: Double, to end: Double? = nil, glide: Double? = nil, linear: Bool = false,
                      at: Double = 0, length: Double, env: Env, gain: Double = 1,
                      wobble: Wobble? = nil, pitch: ((Double) -> Double)? = nil) {
        let first = Int(at * rate)
        let count = min(Int(length * rate), s.count - first)
        guard count > 0 else { return }
        let slide = max(glide ?? length, 0.0001)
        let rate = rate
        func frequency(_ t: Double) -> Double {
            var f = hz
            if let pitch {
                f = pitch(t)
            } else if let end {
                let u = min(1, t / slide)
                f = linear ? hz + (end - hz) * u : hz * pow(end / hz, u)
            }
            if let wobble {
                let grown = wobble.to > wobble.from ? min(1, max(0, (t - wobble.from) / (wobble.to - wobble.from))) : 1
                // A cent is a factor of 2^(1/1200); for a few cents the straight line is exact enough.
                f *= 1 + 0.000_577_79 * wobble.cents * grown * sin(2 * Double.pi * wobble.hz * (wobble.clock + t))
            }
            return f / rate
        }
        // Level and pitch are worked out every eighth sample (a third of a
        // millisecond) and joined by straight lines: far quicker, and the same to the ear.
        let block = 8
        var phase = 0.0
        var level = 0.0, nextLevel = env.value(0) * gain
        var step = 0.0, nextStep = frequency(0)
        s.withUnsafeMutableBufferPointer { out in
            for i in 0..<count {
                let k = i % block
                if k == 0 {
                    let ahead = Double(i + block) / rate
                    level = nextLevel
                    step = nextStep
                    nextLevel = env.value(ahead) * gain
                    nextStep = frequency(ahead)
                }
                let u = Double(k) / Double(block)
                let now = step + (nextStep - step) * u
                let v: Double
                switch wave {
                case .sine:
                    v = sin(2 * Double.pi * phase)
                case .triangle:
                    let q = phase + 0.25
                    v = 1 - 4 * abs(q - q.rounded(.down) - 0.5)
                case .saw:
                    v = 2 * phase - 1 - Self.blep(phase, now)
                }
                out[first + i] += Float(v * (level + (nextLevel - level) * u))
                phase += now
                phase -= phase.rounded(.down)
            }
        }
    }

    mutating func noise(_ rng: inout Noise) {
        // White noise at half the rate packs twice the power into each hertz: level it to the web's 44.1 kHz.
        let k = Float((rate / 44_100).squareRoot())
        for i in s.indices { s[i] = rng.white() * k }
    }

    mutating func filter(_ kind: Biquad.Kind, hz: Double, q: Double) {
        var f = Biquad()
        f.set(kind, hz: hz, q: q, rate: rate)
        for i in s.indices { s[i] = Float(f.run(Double(s[i]))) }
    }

    /// A filter whose cut-off moves: `hz` gives it for each moment of the voice.
    mutating func filter(_ kind: Biquad.Kind, q: Double, hz: (Double) -> Double) {
        var f = Biquad()
        for i in s.indices {
            if i % 16 == 0 { f.set(kind, hz: hz(Double(i) / rate), q: q, rate: rate) }
            s[i] = Float(f.run(Double(s[i])))
        }
    }

    mutating func shape(_ env: Env) {
        for i in s.indices { s[i] *= Float(env.value(Double(i) / rate)) }
    }

    mutating func add(_ other: Mono, gain: Double) {
        for i in 0..<min(s.count, other.s.count) { s[i] += other.s[i] * Float(gain) }
    }
}

/// The stereo picture a piece is drawn onto. A looping one wraps round: a
/// note that rings past the end carries on at the start, so the loop has no seam.
nonisolated struct Stage {
    let rate: Double
    let frames: Int
    let loops: Bool
    var l: [Float]
    var r: [Float]

    init(_ seconds: Double, rate: Double, loops: Bool) {
        self.rate = rate
        self.loops = loops
        frames = Int(seconds * rate)
        l = [Float](repeating: 0, count: frames)
        r = l
    }

    /// Places a voice. With a `pan` (-1 left to 1 right) it keeps equal power,
    /// as a Web Audio panner does; without one it goes to both sides in full.
    mutating func mix(_ voice: Mono, at: Double, pan: Double? = nil, gain: Double = 1) {
        var gl = Float(gain), gr = Float(gain)
        if let pan {
            let x = (min(1, max(-1, pan)) + 1) * Double.pi / 4
            gl = Float(gain * cos(x))
            gr = Float(gain * sin(x))
        }
        var index = Int(at * rate)
        if loops { index %= frames }
        let frames = frames, loops = loops
        voice.s.withUnsafeBufferPointer { src in
            l.withUnsafeMutableBufferPointer { left in
                r.withUnsafeMutableBufferPointer { right in
                    for i in 0..<src.count {
                        if index >= frames {
                            if loops { index = 0 } else { break }
                        }
                        left[index] += src[i] * gl
                        right[index] += src[i] * gr
                        index += 1
                    }
                }
            }
        }
    }

    mutating func add(_ other: Stage, gain: Double) {
        let g = Float(gain)
        for i in 0..<min(frames, other.frames) {
            l[i] += other.l[i] * g
            r[i] += other.r[i] * g
        }
    }

    /// A looping stage runs the end of the loop through each filter first, so
    /// the start already hears the end and the join cannot be heard.
    private func lead(_ seconds: Double) -> Int { loops ? min(frames, Int(seconds * rate)) : 0 }

    private mutating func channel(_ side: Int, _ body: (UnsafeMutableBufferPointer<Float>) -> Void) {
        if side == 0 {
            l.withUnsafeMutableBufferPointer { body($0) }
        } else {
            r.withUnsafeMutableBufferPointer { body($0) }
        }
    }

    mutating func lowpass(hz: Double, q: Double) {
        let frames = frames, lead = lead(1)
        for side in 0..<2 {
            var f = Biquad()
            f.set(.lowpass, hz: hz, q: q, rate: rate)
            channel(side) { out in
                for step in -lead..<frames {
                    let i = step < 0 ? frames + step : step
                    let y = f.run(Double(out[i]))
                    if step >= 0 { out[i] = Float(y) }
                }
            }
        }
    }

    /// Adds the echo of `dry`, as a small room would: four ringing delays and
    /// two smearing ones on each side, a little of each side fed to the other.
    mutating func reverb(of dry: Stage, gain: Double, seconds: Double) {
        let scale = rate / 22_050
        let combs: [[Double]] = [[557, 617, 683, 743], [571, 631, 701, 761]]
        let smears: [[Double]] = [[113, 37], [127, 41]]
        let frames = min(frames, dry.frames), lead = min(frames, lead(seconds * 2.5))
        let wet = Float(gain * 0.25)
        for side in 0..<2 {
            let lengths = (combs[side] + smears[side]).map { max(2, Int($0 * scale)) }
            // All six delay lines in one stretch of memory, each starting at its offset.
            var offsets = [0]
            for length in lengths { offsets.append(offsets[offsets.count - 1] + length) }
            var memory = [Float](repeating: 0, count: offsets[6])
            var heads = [Int](repeating: 0, count: 6)
            var damped = [Float](repeating: 0, count: 4)
            let feedback = lengths.prefix(4).map { Float(pow(10, -3 * Double($0) / (rate * seconds))) }
            dry.l.withUnsafeBufferPointer { dryL in
                dry.r.withUnsafeBufferPointer { dryR in
                    memory.withUnsafeMutableBufferPointer { lines in
                        channel(side) { out in
                            let own = side == 0 ? dryL : dryR, other = side == 0 ? dryR : dryL
                            for step in -lead..<frames {
                                let i = step < 0 ? frames + step : step
                                let x = own[i] * 0.7 + other[i] * 0.3
                                var sum: Float = 0
                                for c in 0..<4 {
                                    let at = offsets[c] + heads[c]
                                    let heard = lines[at]
                                    // The echoes lose their top as they go round, like a soft room.
                                    damped[c] += (heard - damped[c]) * 0.55
                                    lines[at] = x + damped[c] * feedback[c]
                                    heads[c] = heads[c] + 1 == lengths[c] ? 0 : heads[c] + 1
                                    sum += heard
                                }
                                for a in 4..<6 {
                                    let at = offsets[a] + heads[a]
                                    let held = lines[at]
                                    let heard = held - sum * 0.5
                                    lines[at] = sum + held * 0.5
                                    heads[a] = heads[a] + 1 == lengths[a] ? 0 : heads[a] + 1
                                    sum = heard
                                }
                                if step >= 0 { out[i] += sum * wet }
                            }
                        }
                    }
                }
            }
        }
    }

    /// Wind: noise through a band that opens and closes with the gusts.
    mutating func wind(hz: Double, q: Double, level: Double, gusts: [(at: Double, strength: Double, length: Double)], seed: UInt64) {
        let frames = frames, rate = rate, lead = lead(8)
        for side in 0..<2 {
            var rng = Noise(seed: seed &+ UInt64(side) &* 7919)
            var hiss = [Float](repeating: 0, count: frames)
            let k = Float((rate / 44_100).squareRoot())
            for i in 0..<frames { hiss[i] = rng.white() * k }
            var f = Biquad()
            var strength = 0.7, gust = -1, pace = 0.0
            channel(side) { out in
                hiss.withUnsafeBufferPointer { hiss in
                    for step in -lead..<frames {
                        let i = step < 0 ? frames + step : step
                        if step == 0 { gust = -1 }
                        let t = Double(i) / rate
                        while gust + 1 < gusts.count, gusts[gust + 1].at <= t {
                            gust += 1
                            pace = 1 - exp(-1 / (gusts[gust].length / 2.5 * rate))
                        }
                        strength += (gusts[max(gust, 0)].strength - strength) * pace
                        if i % 64 == 0 { f.set(.bandpass, hz: hz * (0.75 + strength * 0.5), q: q, rate: rate) }
                        let y = f.run(Double(hiss[i])) * level * strength
                        if step >= 0 { out[i] += Float(y) }
                    }
                }
            }
        }
    }

    /// Holds the loud moments back so the quiet ones can be heard beside them:
    /// above `threshold` (in decibels) the level only rises by one part in `ratio`.
    mutating func compress(threshold: Double, ratio: Double, attack: Double, release: Double) {
        let up = 1 - exp(-1 / (attack * rate)), down = 1 - exp(-1 / (release * rate))
        var heard = 0.0
        for i in 0..<frames {
            let peak = Double(max(abs(l[i]), abs(r[i])))
            heard += (peak - heard) * (peak > heard ? up : down)
            let level = 20 * log10(max(heard, 0.000_001))
            guard level > threshold else { continue }
            let k = Float(pow(10, (threshold - level) * (1 - 1 / ratio) / 20))
            l[i] *= k
            r[i] *= k
        }
    }

    /// A straight fade to nothing over the last `seconds`.
    mutating func fade(last seconds: Double) {
        let count = min(frames, Int(seconds * rate))
        for i in 0..<count {
            let k = Float(count - i) / Float(count)
            l[frames - count + i] *= k
            r[frames - count + i] *= k
        }
    }

    func pcm() -> PCM { PCM(left: l, right: r, rate: rate) }
}

// MARK: - The pieces

/// The recipes, ported from the web game: public/ambience.js (the two
/// background loops), public/nature.js (sunrise and nightfall) and
/// public/fanfare.js (the win).
nonisolated enum Score {
    /// Half the usual rate: nothing here reaches past 10 kHz, and it halves the memory.
    static let rate = 22_050.0

    static func draw(_ piece: Pieces.Piece) -> PCM {
        switch piece {
        case .day: bed(night: false)
        case .night: bed(night: true)
        case .sunrise: sunrise()
        case .nightfall: nightfall()
        case .win: fanfare(mine: true, grand: false)
        case .grand: fanfare(mine: true, grand: true)
        case .other: fanfare(mine: false, grand: false)
        }
    }

    /// From a MIDI note number.
    static func midi(_ note: Int) -> Double { 440 * pow(2, Double(note - 69) / 12) }

    /// From a name such as "C4" or "Ab3".
    static func hz(_ name: String) -> Double {
        let steps: [Character: Int] = ["C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11]
        var characters = Array(name)
        let octave = Int(String(characters.removeLast())) ?? 4
        let semitone = (steps[characters[0]] ?? 0) - (characters.count > 1 ? 1 : 0)
        return 440 * pow(2, Double(semitone + (octave - 4) * 12 - 9) / 12)
    }

    // MARK: Background

    private struct Music {
        var bar: Double
        var chords: [[Int]]
        var tune: [Int]
        var attack, ring, level, hold: Double
    }

    private static let dayMusic = Music(bar: 8, chords: [[48, 55, 59, 62, 64], [45, 55, 59, 60, 64], [53, 57, 60, 64, 67], [55, 60, 62, 64, 69]],
                                        tune: [72, 74, 76, 79, 81, 84], attack: 0.02, ring: 4.2, level: 0.046, hold: 0.011)
    private static let nightMusic = Music(bar: 11.5, chords: [[53, 60, 64, 67], [45, 55, 60, 64], [48, 55, 59, 64], [52, 59, 62, 67]],
                                          tune: [67, 69, 72, 74, 76], attack: 0.07, ring: 6.5, level: 0.046, hold: 0.014)

    /// How each bird sings: start, length, and from and to as multiples of its own pitch.
    private static let songs: [[(Double, Double, Double, Double)]] = [
        [(0, 0.09, 1, 1.35), (0.14, 0.1, 1.35, 1.1), (0.3, 0.16, 1.2, 1.5)],
        [(0, 0.07, 1.25, 1), (0.12, 0.07, 1.25, 1), (0.24, 0.07, 1.25, 1), (0.36, 0.07, 1.25, 1)],
        [(0, 0.28, 1, 0.94), (0.36, 0.34, 0.84, 0.8)],
        [(0, 0.06, 1, 1.2), (0.09, 0.06, 1.1, 1.3), (0.18, 0.06, 1.2, 1.4), (0.28, 0.2, 1.45, 1.1)]
    ]

    /// One note of the music box: a sine, a little triangle and a quick octave on top.
    private static func key(_ stage: inout Stage, _ note: Int, at: Double, level: Double, ring: Double, attack: Double, rng: inout Noise) {
        let f = midi(note) * pow(2, rng.range(-3, 3) / 1200)
        let length = ring * 1.3
        let wobble = Wobble(hz: 0.42, cents: 5, clock: at)
        let body = Env(from: 0.0001, [.line(level, attack), .settle(0.0001, at: attack, tc: ring / 4)])
        // The octave dies away on its own, quicker than the note under it.
        let top = Env(from: 0.0001, [.line(level * exp(-attack / 0.35), attack), .settle(0, at: attack, tc: 1 / (4 / ring + 1 / 0.35))])
        var voice = Mono(length, rate: rate)
        voice.osc(.sine, hz: f, length: length, env: body, gain: 0.8, wobble: wobble)
        voice.osc(.triangle, hz: f, length: length, env: body, gain: 0.2, wobble: wobble)
        voice.osc(.sine, hz: f * 2, length: min(length, 2.5), env: top, gain: 0.12, wobble: wobble)
        stage.mix(voice, at: at)
    }

    /// A held chord that breathes in and out beneath the keys, overlapping the next one.
    private static func hold(_ stage: inout Stage, _ notes: [Int], at: Double, length: Double, level: Double) {
        let total = length * 1.4
        let env = Env(from: 0, [.line(level, length * 0.4), .line(level, length * 0.75), .line(0, total)])
        let wobble = Wobble(hz: 0.42, cents: 5, clock: at)
        var voice = Mono(total, rate: rate)
        for note in notes {
            for cents in [-5.0, 5] {
                voice.osc(.triangle, hz: midi(note) * pow(2, cents / 1200), length: total, env: env, wobble: wobble)
            }
        }
        stage.mix(voice, at: at)
    }

    /// One bird's song. Returns when it ends.
    private static func bird(_ stage: inout Stage, at: Double, level: Double, rng: inout Noise) -> Double {
        let pan = rng.range(-0.85, 0.85)
        let song = rng.pick(songs)
        let f = song.count == 2 ? rng.range(1500, 1900) : rng.range(2300, 3300)
        let far = rng.range(0.35, 1) * level
        let times = song.count == 2 ? 1 : rng.pick([1, 1, 2, 3])
        var end = at
        for round in 0..<times {
            for (start, length, a, b) in song {
                let s = at + Double(round) * rng.range(0.62, 0.7) + start
                var voice = Mono(length, rate: rate)
                voice.osc(.sine, hz: f * a, to: f * b, length: length,
                          env: Env(from: 0.0001, [.line(far, length * 0.35), .line(0.0001, length)]))
                stage.mix(voice, at: s, pan: pan)
                end = max(end, s + length)
            }
        }
        return end
    }

    /// One chirp: a few quick pulses of a very high note, each a little louder.
    private static func cricket(_ stage: inout Stage, hz: Double, pan: Double, pulses: Int, level: Double, at: Double) {
        let spacing = 0.042
        for i in 0..<pulses {
            let peak = level * (0.6 + Double(i) * 0.13)
            var voice = Mono(spacing, rate: rate)
            voice.osc(.sine, hz: hz, length: spacing, env: Env(from: 0, [.line(peak, 0.012), .line(0, 0.034), .line(0, spacing)]))
            stage.mix(voice, at: at + Double(i) * spacing, pan: pan)
        }
    }

    private static func owl(_ stage: inout Stage, at: Double, rng: inout Noise) {
        let pan = rng.range(-0.7, 0.7)
        for (start, length, v) in [(0.0, 0.28, 0.6), (0.5, 0.2, 0.45), (0.78, 0.75, 1.0)] {
            var voice = Mono(length, rate: rate)
            voice.osc(.sine, hz: 375, to: 350, linear: true, length: length,
                      env: Env(from: 0.0001, [.line(0.055 * v, length * 0.3), .line(0.0001, length)]))
            stage.mix(voice, at: at + start, pan: pan)
        }
    }

    /// One side of the background: four bars that join back onto themselves.
    /// The web plays it live and never repeats; here the same half minute
    /// comes round again, which is the price of drawing it once.
    static func bed(night: Bool) -> PCM {
        let music = night ? nightMusic : dayMusic
        let seconds = music.bar * 4
        var rng = Noise()

        // The music box and the pad under it, through "old tape": no sharp edges.
        var out = Stage(seconds, rate: rate, loops: true)
        var last = 2
        for step in 0..<4 {
            let bar = Double(step) * music.bar + 0.4
            let chord = music.chords[step]
            for (i, note) in chord.enumerated() {
                key(&out, note, at: bar + Double(i) * rng.range(0.05, 0.11), level: music.level * (i == 0 ? 0.85 : 0.62) * rng.range(0.85, 1),
                    ring: music.ring * 1.25, attack: music.attack, rng: &rng)
            }
            hold(&out, Array(chord.dropFirst()), at: bar, length: music.bar, level: music.hold)
            // A few notes wander up and down by small steps, and sometimes none do.
            let notes = rng.pick(night ? [0, 1, 2, 2] : [1, 2, 3, 4])
            var when = bar + music.bar / 8 * rng.pick([2.0, 3])
            for _ in 0..<notes {
                last = max(0, min(music.tune.count - 1, last + rng.pick([-2, -1, -1, 1, 1, 2])))
                key(&out, music.tune[last], at: when, level: music.level * rng.range(0.5, 0.75), ring: music.ring * 0.75, attack: music.attack, rng: &rng)
                when += music.bar / 8 * rng.pick([1, 1, 1.5, 2])
            }
        }
        out.lowpass(hz: night ? 1500 : 2300, q: 0.3)
        var room = Stage(seconds, rate: rate, loops: true)
        room.add(out, gain: 0.5)

        // Birds by day; crickets and an owl at night. Further off: more echo than voice.
        var wild = Stage(seconds, rate: rate, loops: true)
        if night {
            let crickets: [(hz: Double, pan: Double, pulses: Int, level: Double, gap: Double)] =
                [(3900, -0.6, 4, 1, 0.62), (4180, 0.65, 3, 0.7, 0.78), (3620, 0.1, 5, 0.45, 1.05)]
            for c in crickets {
                var at = rng.range(0.3, 2)
                var left = 6
                while at < seconds - 0.3 {
                    cricket(&wild, hz: c.hz, pan: c.pan, pulses: c.pulses, level: 0.05 * c.level, at: at)
                    left -= 1
                    at += c.gap * rng.range(0.96, 1.05)
                    if left <= 0 {
                        left = Int(rng.range(4, 10).rounded())
                        at += rng.range(0.8, 2.6)
                    }
                }
            }
            owl(&wild, at: rng.range(9, 16), rng: &rng)
        } else {
            var at = rng.range(0.8, 2)
            while at < seconds - 1.5 {
                at = bird(&wild, at: at, level: 0.085, rng: &rng) + rng.range(1.4, 5)
            }
        }
        out.add(wild, gain: 0.45)
        room.add(wild, gain: 0.9)
        wild = Stage(0, rate: rate, loops: false)

        // A breeze that gusts every few seconds.
        var gusts: [(at: Double, strength: Double, length: Double)] = []
        var at = 0.0
        while at < seconds {
            let length = rng.range(2.5, 5.5)
            gusts.append((at, rng.range(0.45, 1), length))
            at += length
        }
        let seed = UInt64.random(in: 1...UInt64.max / 2)
        out.wind(hz: night ? 300 : 480, q: night ? 0.55 : 0.5, level: 0.085, gusts: gusts, seed: seed)
        out.wind(hz: night ? 2000 : 2800, q: 0.4, level: night ? 0.006 : 0.016, gusts: gusts, seed: seed &+ 31)

        // A soft, roomy echo puts everything a little way off.
        out.reverb(of: room, gain: 0.6, seconds: 1.8)
        return out.pcm()
    }

    // MARK: Sunrise and nightfall

    private static let turn = 4.0

    private static func note(_ stage: inout Stage, _ f: Double, at: Double, length: Double, gain: Double,
                             wave: Mono.Wave = .sine, attack: Double = 0.01, bend: Double = 1, pan: Double = 0) {
        var voice = Mono(length, rate: rate)
        voice.osc(wave, hz: f, to: bend == 1 ? nil : f * bend, length: length,
                  env: Env(from: 0.0001, [.line(gain, attack), .fall(0.0001, length)]))
        stage.mix(voice, at: at, pan: pan)
    }

    /// A soft held chord whose brightness sweeps from one cut-off to another.
    private static func pad(_ stage: inout Stage, _ notes: [Double], length: Double, gain: Double, sweep: (Double, Double), peak: Double) {
        var voice = Mono(length, rate: rate)
        for f in notes {
            for cents in [-7.0, 6] {
                voice.osc(.saw, hz: f * pow(2, cents / 1200), length: length, env: .flat, gain: 1 / Double(notes.count))
            }
        }
        voice.filter(.lowpass, q: 0.6) { t in sweep.0 * pow(sweep.1 / sweep.0, min(1, t / (length * 0.75))) }
        voice.shape(Env(from: 0, [.line(gain, length * peak), .line(0, length)]))
        stage.mix(voice, at: 0)
    }

    private static func strum(_ stage: inout Stage, _ f: Double, at: Double, gain: Double, pan: Double) {
        note(&stage, f, at: at, length: 1.5, gain: gain, wave: .triangle, attack: 0.004, pan: pan)
        note(&stage, f * 2, at: at, length: 0.8, gain: gain * 0.35, attack: 0.004, pan: pan)
    }

    static func sunrise() -> PCM {
        var out = Stage(turn, rate: rate, loops: false)
        pad(&out, [130.8, 196, 261.6, 329.6, 392], length: turn, gain: 0.34, sweep: (260, 3200), peak: 0.68)
        for (i, f) in [261.6, 329.6, 392, 493.9, 587.3, 659.3, 784, 1046.5].enumerated() {
            let n = Double(i)
            strum(&out, f, at: 0.35 + n * 0.2 + n * n * 0.006, gain: 0.07 + n * 0.011, pan: i % 2 == 1 ? 0.35 : -0.35)
        }
        for (i, f) in [1046.5, 1318.5, 1568].enumerated() {
            strum(&out, f, at: 2.5 + Double(i) * 0.05, gain: 0.09, pan: Double(i - 1) * 0.4)
        }
        // Two birds wake up: one whistles, the other answers.
        typealias Step = (Double, Double, Double, Double)
        let call: [Step] = [(0, 1, 1.5, 0.08), (0.11, 1.5, 1.1, 0.09), (0.24, 1.1, 1.6, 0.07), (0.34, 1.6, 1.25, 0.12)]
        let reply: [Step] = [(0, 1.3, 1, 0.07), (0.09, 1.3, 1, 0.07), (0.18, 1.3, 1, 0.07), (0.29, 0.95, 1.45, 0.14)]
        let tweets: [(Double, Double, [Step], Double, Double)] = [
            (0.95, 2500, call, -0.55, 0.1), (1.55, 3050, reply, 0.6, 0.085), (2.15, 2600, call, -0.5, 0.1),
            (2.75, 3150, reply, 0.65, 0.08), (3.1, 2500, Array(call.prefix(2)), -0.5, 0.06)
        ]
        for (at, f, steps, pan, gain) in tweets {
            for (delay, from, to, length) in steps {
                note(&out, f * from, at: at + delay, length: length, gain: gain, attack: length * 0.25, bend: to / from, pan: pan)
            }
        }
        out.fade(last: 0.5)
        return out.pcm()
    }

    static func nightfall() -> PCM {
        var out = Stage(turn, rate: rate, loops: false)
        pad(&out, [110, 164.8, 220, 261.6, 329.6], length: turn * 0.7, gain: 0.16, sweep: (1500, 240), peak: 0.22)
        for (i, f) in [784, 659.3, 523.3, 440, 392, 329.6].enumerated() {
            strum(&out, f, at: 0.1 + Double(i) * 0.24, gain: 0.06 - Double(i) * 0.006, pan: i % 2 == 1 ? 0.3 : -0.3)
        }
        // Crickets fade in as the light goes.
        for (f, from, gap, pulses, pan, k) in [(4350.0, 0.55, 0.43, 4, -0.5, 0.2), (4720, 1.0, 0.52, 3, 0.6, 0.15), (3980, 1.7, 0.61, 5, 0.1, 0.1)] {
            var t = from
            while t < turn - 0.35 {
                let fade = min(1, (t - from) / 0.7 + 0.25) * min(1, (turn - 0.2 - t) / 0.8)
                // Each chirp is a few quick pulses of one very high note, with a trace of the octave.
                for i in 0..<pulses {
                    let at = t + Double(i) * 0.034
                    note(&out, f, at: at, length: 0.028, gain: k * fade * (0.6 + Double(i) * 0.12), attack: 0.008, pan: pan)
                    note(&out, f * 2.01, at: at, length: 0.022, gain: k * fade * 0.1, attack: 0.006, pan: pan)
                }
                t += gap
            }
        }
        out.fade(last: 0.5)
        return out.pcm()
    }

    // MARK: The win

    /// The players in the fanfare. Each sound goes to the front and, by its
    /// `send`, to the hall behind.
    private struct Band {
        var out: Stage
        var hall: Stage
        var rng = Noise()

        init(_ seconds: Double) {
            out = Stage(seconds, rate: Score.rate, loops: false)
            hall = out
        }

        mutating func put(_ voice: Mono, at: Double, pan: Double, send: Double) {
            out.mix(voice, at: at, pan: pan)
            if send > 0 { hall.mix(voice, at: at, pan: pan, gain: send) }
        }

        /// Trumpets and horns: three slightly different saws, brightening as they speak.
        mutating func brass(_ name: String, _ t: Double, _ length: Double, _ volume: Double, pan: Double = 0) {
            let f = Score.hz(name)
            let hold = max(0.02, length - 0.05), release = length > 0.6 ? 0.7 : 0.11
            let total = 0.018 + hold + release
            var voice = Mono(total, rate: Score.rate)
            for cents in [-7.0, 0, 6] {
                let pitch = f * pow(2, cents / 1200)
                voice.osc(.saw, hz: pitch * pow(2, -40.0 / 1200), to: pitch, glide: 0.03, linear: true, length: total, env: .flat, gain: 0.33,
                          wobble: length > 0.6 ? Wobble(hz: 5.4, cents: 9, from: 0.3, to: 0.7) : nil)
            }
            let low = f * 1.4, top = min(9000, f * 6.5), rest = f * 3.2, open = max(0.12, length)
            voice.filter(.lowpass, q: 0.8) { time in
                time < 0.05 ? low + (top - low) * time / 0.05 : top * pow(rest / top, min(1, (time - 0.05) / (open - 0.05)))
            }
            voice.shape(.hit(0.018, volume, hold, release))
            put(voice, at: t, pan: pan, send: 1)
        }

        mutating func chord(_ names: [String], _ t: Double, _ length: Double, _ volume: Double) {
            for (i, name) in names.enumerated() {
                brass(name, t, length, volume / Double(names.count).squareRoot(), pan: (Double(i) / Double(names.count - 1) - 0.5) * 0.9)
            }
        }

        /// Glockenspiel: a pure tone with the ringing overtones of struck metal.
        mutating func bell(_ name: String, _ t: Double, _ volume: Double, pan: Double = 0, ring: Double = 1.3) {
            let f = Score.hz(name)
            for (k, v, d) in [(1.0, 1.0, 1.0), (2.76, 0.36, 0.42), (5.4, 0.16, 0.2)] where f * k < Score.rate * 0.45 {
                let length = 0.002 + ring * d
                var voice = Mono(length, rate: Score.rate)
                voice.osc(.sine, hz: f * k, length: length, env: .hit(0.002, volume * v, 0, ring * d))
                put(voice, at: t, pan: pan, send: 1.2)
            }
        }

        mutating func bass(_ name: String, _ t: Double, _ length: Double, _ volume: Double) {
            let f = Score.hz(name)
            let env = Env.hit(0.008, volume, length * 0.7, 0.25)
            let total = 0.008 + length * 0.7 + 0.25
            var voice = Mono(total, rate: Score.rate)
            voice.osc(.triangle, hz: f, length: total, env: env)
            voice.osc(.sine, hz: f / 2, length: total, env: env, gain: 0.5)
            put(voice, at: t, pan: 0, send: 0.2)
        }

        mutating func timpani(_ name: String, _ t: Double, _ volume: Double) {
            let f = Score.hz(name)
            var voice = Mono(0.78, rate: Score.rate)
            voice.osc(.sine, hz: f * 1.7, to: f, glide: 0.07, length: 0.78, env: .hit(0.003, volume, 0.02, 0.75))
            put(voice, at: t, pan: 0, send: 0.7)
            hiss(t, 0.05, volume * 0.35, .lowpass, 900)
        }

        /// Filtered noise: cymbals, the swish before a chord, and each hand-clap.
        mutating func hiss(_ t: Double, _ length: Double, _ volume: Double, _ kind: Biquad.Kind, _ f: Double, to: Double? = nil,
                           q: Double = 0.7, attack: Double = 0.002, pan: Double = 0, send: Double = 0.5) {
            var voice = Mono(length, rate: Score.rate)
            voice.noise(&rng)
            if let to {
                voice.filter(kind, q: q) { time in f * pow(to / f, min(1, time / length)) }
            } else {
                voice.filter(kind, hz: f, q: q)
            }
            voice.shape(.hit(attack, volume, 0, max(0.02, length - attack)))
            put(voice, at: t, pan: pan, send: send)
        }

        /// Applause: hundreds of separate claps, thick at first, then thinning out.
        mutating func applause(_ t: Double, _ length: Double, _ volume: Double) {
            for _ in 0..<230 {
                let u = pow(rng.unit(), 1.5)
                hiss(t + u * length, 0.02 + rng.unit() * 0.018, volume * (1 - u * 0.75) * (0.5 + rng.unit() * 0.6), .bandpass,
                     900 + rng.unit() * 1500, q: 1.3, pan: rng.range(-0.8, 0.8), send: 0.8)
            }
        }

        /// Hunch: "yaaay!" A buzzy little voice whose mouth opens and then smiles.
        mutating func yay(_ t: Double, _ pitch: Double, _ volume: Double, pan: Double) {
            var buzz = Mono(0.8, rate: Score.rate)
            buzz.osc(.saw, hz: pitch, length: 0.8, env: .flat) { time in
                time < 0.16 ? pitch * 0.8 * pow(1.22 / 0.8, time / 0.16) : pitch * 1.22 * pow(0.92 / 1.22, min(1, (time - 0.16) / 0.52))
            }
            var voice = Mono(0.8, rate: Score.rate)
            for (a, b, c, v) in [(420.0, 780.0, 480.0, 1.0), (2300, 1750, 2500, 0.65), (3100, 2900, 3300, 0.28)] {
                var mouth = buzz
                mouth.filter(.bandpass, q: 7) { time in
                    time < 0.13 ? a + (b - a) * time / 0.13 : b + (c - b) * min(1, (time - 0.13) / 0.37)
                }
                voice.add(mouth, gain: v * 2.4)
            }
            voice.shape(.hit(0.05, volume, 0.34, 0.3))
            put(voice, at: t, pan: pan, send: 0.5)
        }
    }

    /// The winning sound: a short fanfare in C major. `mine` is your own win
    /// (4.2 s); otherwise a warmer, shorter one (2 s). `grand` adds a flourish.
    static func fanfare(mine: Bool, grand: Bool) -> PCM {
        let seconds = mine ? 4.2 : 2.0
        var band = Band(seconds)
        if !mine {
            // Someone else got it: warm and friendly, without stealing their moment.
            band.chord(["G3", "D4", "G4", "B4"], 0.02, 0.16, 0.2); band.bass("G2", 0.02, 0.18, 0.26)
            band.chord(["C4", "E4", "G4", "C5"], 0.26, 0.7, 0.22); band.bass("C2", 0.26, 0.6, 0.32)
            for (i, n) in ["C6", "E6", "G6"].enumerated() { band.bell(n, 0.3 + Double(i) * 0.085, 0.1, pan: Double(i) * 0.3 - 0.3) }
            band.applause(0.34, 1.2, 0.6)
        } else {
            // Up the stairs…
            for (i, n) in ["G4", "C5", "E5", "G5"].enumerated() {
                band.bell(n, Double(i) * 0.062, 0.1, pan: -0.3 + Double(i) * 0.2, ring: 0.5)
                band.brass(n, Double(i) * 0.062, 0.06, 0.12)
            }
            band.hiss(0, 0.3, 0.1, .highpass, 1800, to: 6500, attack: 0.26)
            // …ta-ta, TA, TA…
            band.chord(["C4", "G4", "C5", "E5"], 0.28, 0.1, 0.3); band.bass("C2", 0.28, 0.11, 0.42); band.timpani("C2", 0.28, 0.34)
            band.chord(["C4", "G4", "C5", "E5"], 0.44, 0.1, 0.3); band.bass("C2", 0.44, 0.11, 0.4)
            band.chord(["Ab3", "Eb4", "Ab4", "C5", "Eb5"], 0.62, 0.2, 0.36); band.bass("Ab1", 0.62, 0.22, 0.46); band.timpani("Ab2", 0.62, 0.36)
            band.chord(["Bb3", "F4", "Bb4", "D5", "F5"], 0.88, 0.2, 0.39); band.bass("Bb1", 0.88, 0.22, 0.48); band.timpani("Bb2", 0.88, 0.4)
            band.hiss(0.86, 0.3, 0.12, .highpass, 2500, to: 8000, attack: 0.27)
            // …DAAAA!
            let t = 1.15
            band.chord(["C4", "E4", "G4", "C5", "E5", "G5"], t, 1.25, 0.46); band.brass("C6", t, 1.2, 0.1, pan: 0.1)
            band.bass("C2", t, 1.2, 0.55); band.timpani("C2", t, 0.62); band.timpani("C2", t + 0.2, 0.3); band.timpani("C2", t + 0.36, 0.36)
            band.hiss(t, 1.9, 0.2, .highpass, 4200, send: 0.9); band.hiss(t, 0.7, 0.1, .bandpass, 7800, q: 0.5)
            for (i, n) in ["C6", "E6", "G6", "C7", "G6", "C7", "E7"].enumerated() {
                band.bell(n, t + 0.1 + Double(i) * 0.075, 0.12 - Double(i) * 0.008, pan: sin(Double(i) * 1.7) * 0.6)
            }
            if grand {
                for (i, n) in ["G6", "A6", "B6", "C7", "D7", "E7", "G7"].enumerated() {
                    band.bell(n, t + 0.78 + Double(i) * 0.05, 0.075, pan: Double(i) / 3 - 1, ring: 0.9)
                }
            }
            band.yay(t + 0.07, 430, 0.17, pan: 0); band.yay(t + 0.12, 560, 0.09, pan: -0.5); band.yay(t + 0.1, 350, 0.09, pan: 0.5)
            band.applause(t + 0.05, grand ? 2.6 : 2.1, 1.15)
        }
        // A small hall, so it sounds like an event and not a phone.
        band.out.reverb(of: band.hall, gain: 0.2, seconds: 1.1)
        band.out.compress(threshold: -14, ratio: 3.2, attack: 0.004, release: 0.16)
        band.out.fade(last: 0.4)
        return band.out.pcm()
    }
}
