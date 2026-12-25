import Foundation

/// Every sound and haptic in the game. Call sites only use `FX`.
nonisolated enum Cue: Sendable, Equatable {
    /// A letter typed. Prefer `FX.typed`, which knows which key it was.
    case key
    case delete
    /// Tile `index` of a guess starts to flip.
    case flip(Int)
    /// A guess was refused: the row shakes.
    case invalid
    case win
    case hint
    /// One of the last five seconds of your turn.
    case tick
    /// A beat of the 3-2-1 after a pause.
    case countdown
    /// A random match found an opponent.
    case matched
    /// It just became your turn.
    case yourTurn
    /// A light tap for buttons and selections.
    case tap
    /// A whole thread finished and its theme named.
    case complete

    // Playground. Each still makes a plain tone in Paper, so a stray call is harmless.

    /// The buddy lands on letter `index` of a guess: the notes climb as it goes along.
    case hop(Int)
    /// A block drops into place with no note of its own (a letter that is not in the word).
    case blockLand
    /// Star `index` (0, 1, 2) pops on the result card.
    case star(Int)
    /// The XP bar fills: six quick rising notes.
    case xpClimb
    /// The bar reached a new level.
    case levelUp
    /// A new hat lands on the buddy.
    case hatDrop
    /// The sun or moon was tapped: the nightfall or sunrise piece, and the background follows.
    case skyTurn(night: Bool)
    /// Your win in four guesses or fewer with no hints: the fanfare with a flourish.
    case winGrand
    /// Somebody else won the round: a shorter, warmer fanfare.
    case winOther
}

enum FX {
    /// Fires the sound and its matching haptic together. The two settings are
    /// independent; the work itself happens off the main thread.
    static func play(_ cue: Cue) {
        fire(cue, key: nil)
    }

    /// A letter key was pressed. In Playground it is that key's own switch,
    /// heard from where the key sits; in Paper the usual tone.
    static func typed(_ letter: String) {
        fire(.key, key: letter)
    }

    /// The delete key: the long bar in Playground, the usual tone in Paper.
    static func erased() {
        fire(.delete, key: nil)
    }

    /// The Enter key. Playground only: Paper has no sound for it.
    static func entered() {
        let profile = Profile.shared
        guard profile.look == .playground else { return }
        if profile.sound { SoundBoard.shared.play(.key, playground: true, key: "ENTER") }
        haptic(.key, playground: true)
    }

    private static func fire(_ cue: Cue, key: String?) {
        let profile = Profile.shared
        let playground = profile.look == .playground
        if profile.sound {
            SoundBoard.shared.play(cue, playground: playground, key: key)
            if playground {
                // The background steps back while a big sound has the room.
                switch cue {
                case .win, .winGrand: Ambience.shared.duck(3.8)
                case .winOther: Ambience.shared.duck(1.8)
                case .skyTurn: Ambience.shared.duck(2.7)
                default: break
                }
            }
        }
        if case .skyTurn(let night) = cue {
            Ambience.shared.setNight(night)
        }
        haptic(cue, playground: playground)
    }

    private static func haptic(_ cue: Cue, playground: Bool) {
        guard Profile.shared.haptics else { return }
        if Haptics.shared.supported {
            Haptics.shared.play(cue, playground: playground)
        } else {
            FallbackHaptics.play(cue)
        }
    }
}
