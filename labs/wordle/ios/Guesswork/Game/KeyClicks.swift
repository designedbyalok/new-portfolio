import AVFoundation

/// The mechanical keyboard of the Playground look. Presses and releases are
/// real recordings (Resources/Sounds/keys.wav: 19 key switches laid end to
/// end), cut into slices here and played through `SoundBoard`'s mixer, so a
/// key sounds the moment it is touched. A cap pulled off and a cap pressed
/// home are made from noise and damped tones, as on the web (public/keys.js).
nonisolated final class KeyClicks: @unchecked Sendable {
    static let shared = KeyClicks()

    /// The recording is CC BY 4.0: this line has to be shown somewhere in the app.
    static let credit = "Keyboard sounds from Mechvibes, CC BY 4.0, trimmed"
    static let creditLink = URL(string: "https://mechvibes.com")!
    static let licenceLink = URL(string: "https://creativecommons.org/licenses/by/4.0/")!

    enum Kind: Sendable { case down, up, big, pull, snap }

    /// One sound for the mixer: a stretch of a recording, with its speed, level and place.
    struct Click: Sendable {
        var pcm: PCM
        var from: Int
        var count: Int
        var rate: Double
        var gain: Double
        /// -1 left to 1 right; nil plays it in the middle at full level.
        var pan: Double?
        var delay: Double
    }

    /// Where each recording sits in keys.wav: start and length in seconds.
    private static let down: [(Double, Double)] = [(0, 0.0527), (0.0547, 0.06), (0.1167, 0.053), (0.1717, 0.052),
                                                   (0.2257, 0.0585), (0.2862, 0.0545), (0.3427, 0.058), (0.4027, 0.0565)]
    private static let up: [(Double, Double)] = [(0.4612, 0.0521), (0.5153, 0.0568), (0.5741, 0.0512), (0.6273, 0.0475),
                                                 (0.6768, 0.0581), (0.7369, 0.0545), (0.7934, 0.0402), (0.8356, 0.0529)]
    /// Enter and delete are longer bars: lower, with a little rattle.
    private static let big: [(Double, Double)] = [(0.8905, 0.058), (0.9505, 0.0655), (1.018, 0.0715)]

    /// Every key sound goes through this, as on the web.
    private static let bus = 0.5
    /// A key comes back up this long after it went down.
    static let release = 0.095

    private let recording: PCM?
    private let pull: PCM
    private let snap: PCM

    private init() {
        recording = Self.load()
        pull = Self.build(0.2, Self.pullLayers())
        snap = Self.build(0.26, Self.snapLayers())
    }

    /// False if keys.wav is missing from the app: typing then keeps the Paper tones.
    var loaded: Bool { recording != nil }

    private static func load() -> PCM? {
        guard let url = Bundle.main.url(forResource: "keys", withExtension: "wav"),
              let file = try? AVAudioFile(forReading: url, commonFormat: .pcmFormatInt16, interleaved: false),
              file.length > 0,
              let buffer = AVAudioPCMBuffer(pcmFormat: file.processingFormat, frameCapacity: AVAudioFrameCount(file.length)),
              (try? file.read(into: buffer)) != nil,
              let channels = buffer.int16ChannelData, buffer.frameLength > 0
        else { return nil }
        return PCM(copying: channels[0], frames: Int(buffer.frameLength), rate: file.processingFormat.sampleRate)
    }

    // MARK: Playing

    /// A key going down and coming back up. `key` is a letter, "ENTER" or
    /// "BACKSPACE"; nil is any other button. Empty if the recording is missing.
    func press(_ key: String?, gain: Double = 1) -> [Click] {
        let name = key?.uppercased()
        let wide = name == "ENTER" || name == "BACKSPACE"
        let pan = name.flatMap(Self.pan)
        return sound(wide ? .big : .down, key: name, gain: gain, pan: pan)
            + sound(.up, key: name, gain: 0.7 * gain, pan: pan, delay: Self.release)
    }

    /// One sound. Each key keeps its own recording, as it would on a real board.
    func sound(_ kind: Kind, key: String? = nil, gain: Double, pan: Double? = nil, delay: Double = 0) -> [Click] {
        let level = gain * Double.random(in: 0.88...1.08) * Self.bus
        switch kind {
        case .down, .up, .big:
            guard let recording else { return [] }
            let slices = kind == .down ? Self.down : kind == .up ? Self.up : Self.big
            let code = key?.unicodeScalars.first.map { Int($0.value) } ?? Int.random(in: 0..<8)
            let (start, length) = slices[code % slices.count]
            let from = min(recording.frames, Int((start * recording.rate).rounded()))
            let count = min(recording.frames - from, Int((length * recording.rate).rounded()))
            return [Click(pcm: recording, from: from, count: count, rate: Double.random(in: 0.98...1.02), gain: level, pan: pan, delay: delay)]
        case .pull:
            // The creak and pop, with a real key coming up under it.
            let made = Click(pcm: pull, from: 0, count: pull.frames, rate: Double.random(in: 0.96...1.04), gain: level * pull.scale, pan: pan, delay: delay)
            return [made] + sound(.up, key: key, gain: 0.8, pan: pan, delay: delay)
        case .snap:
            // A new cap seating is a firm real press with the snap underneath.
            let half = recording == nil ? 1 : 0.5
            let made = Click(pcm: snap, from: 0, count: snap.frames, rate: Double.random(in: 0.96...1.04), gain: level * half * snap.scale, pan: pan, delay: delay)
            return [made] + sound(.big, key: key, gain: 1.15, pan: pan, delay: delay)
        }
    }

    /// Where a key sits across the keyboard, as a pan: left keys sound from the left.
    static func pan(_ key: String) -> Double? {
        let rows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"]
        var x: Double?
        switch key {
        case "ENTER": x = 0.075
        case "BACKSPACE": x = 0.925
        default:
            guard let letter = key.first else { return nil }
            for (row, letters) in rows.enumerated() {
                guard let column = Array(letters).firstIndex(of: letter) else { continue }
                // The middle row sits half a key in; the bottom one starts after Enter.
                x = (Double(column) + [0.5, 1, 2][row]) / 10
            }
        }
        return x.map { min(0.6, max(-0.6, ($0 - 0.5) * 1.1)) }
    }

    // MARK: Made sounds

    private struct Layer {
        enum Hiss { case low, mid, high }
        var noise: Hiss?
        var tone = 0.0
        var bend = 0.0
        var at = 0.0
        var gain: Double
        var decay: Double
    }

    /// A cap pulled off its stem: plastic creaks, then lets go with a pop.
    private static func pullLayers() -> [Layer] {
        var layers = [0, 0.016, 0.029, 0.04, 0.049].enumerated().map { i, at in
            Layer(noise: .mid, at: at, gain: 0.12 + Double(i) * 0.05, decay: 0.004)
        }
        layers += [Layer(noise: .high, at: 0.06, gain: 0.4, decay: 0.0022),
                   Layer(tone: 690, bend: 2600, at: 0.06, gain: 0.36, decay: 0.016),
                   Layer(tone: 1260, at: 0.06, gain: 0.14, decay: 0.009)]
        return layers
    }

    /// And the new one pressed home: touches the stem, then seats.
    private static func snapLayers() -> [Layer] {
        [Layer(noise: .mid, gain: 0.26, decay: 0.004),
         Layer(noise: .high, at: 0.034, gain: 0.5, decay: 0.002),
         Layer(noise: .mid, at: 0.036, gain: 0.7, decay: 0.008),
         Layer(tone: 196, bend: -180, at: 0.036, gain: 0.72, decay: 0.034),
         Layer(tone: 468, at: 0.036, gain: 0.34, decay: 0.017),
         Layer(tone: 1180, at: 0.036, gain: 0.14, decay: 0.007),
         Layer(noise: .low, at: 0.038, gain: 0.34, decay: 0.05)]
    }

    /// Builds one sound from layers of filtered noise and damped tones.
    private static func build(_ seconds: Double, _ layers: [Layer]) -> PCM {
        let rate = 44_100.0
        var data = [Float](repeating: 0, count: Int((rate * seconds).rounded(.up)))
        var rng = Noise()
        for layer in layers {
            let start = Int(layer.at * rate)
            var low = 0.0, low2 = 0.0
            let cut: Double = switch layer.noise { case .low: 0.045; case .mid: 0.22; case .high: 0.6; case nil: 0 }
            for i in start..<data.count {
                let t = Double(i - start) / rate
                let env = min(1, t / 0.0004) * exp(-t / layer.decay)
                if env < 0.0005, t > 0.01 { break }
                var v: Double
                if let noise = layer.noise {
                    let n = Double(rng.white())
                    low += (n - low) * cut
                    low2 += (low - low2) * cut
                    v = noise == .high ? n - low : noise == .mid ? (low - low2) * 2.2 : low2 * 5
                } else {
                    v = sin(2 * Double.pi * (layer.tone * t + layer.bend * t * t))
                }
                v *= env * layer.gain
                data[i] += Float(v)
            }
        }
        return PCM(left: data, rate: rate)
    }
}
