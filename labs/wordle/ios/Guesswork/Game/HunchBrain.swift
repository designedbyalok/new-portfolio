import Foundation
import Observation
import SwiftUI

// Hunch's brain: what he says, how he feels and how he reacts. A port of the
// web game's public/buddy.js, with every line of his copy.
//
// Two ways to drive it, and they mix safely (every game event ignores a repeat):
//  - `attach(_:)` watches a GameModel and works out the in-game events itself:
//    the resting line, typing, refused guesses, hot and cold, hints, the win,
//    the result, reactions, the last five seconds of a turn and idling.
//  - The screens call the events directly. Everything outside a game (cover,
//    setup, sheets, the sky, the name field, taps) is only ever driven this way.

/// The sheets Hunch acts out, with the word his blocks spell above each.
enum HunchSheet: String, CaseIterable, Sendable {
    case menu, rules, hats, stats, help, invite, giveUp, match, history, share, wordLength, paused

    var mood: HunchMood {
        switch self {
        case .menu, .wordLength: .idle
        case .rules, .match, .history: .think
        case .hats, .stats: .smug
        case .help, .invite: .happy
        case .giveUp: .worried
        case .share: .joy
        case .paused: .sleep
        }
    }

    /// What he says while it is open. Empty for none.
    var lines: [String] {
        switch self {
        case .menu, .paused: []
        case .rules: ["House rules?"]
        case .hats: ["How do I look?"]
        case .stats: ["Look how far we've come!", "Not bad at all."]
        case .help: ["It's easy. <b>Watch!</b>"]
        case .invite: ["The more, the merrier!"]
        case .giveUp: ["Already? <b>Really?</b>"]
        case .match: ["Who's out there…"]
        case .history: ["Ah, memories."]
        case .share: ["Show them!"]
        case .wordLength: ["How long can you go?"]
        }
    }

    /// The word on the blocks he stands on. Colours cycle purple, correct,
    /// present; Hats is purple, purple, gold; Paused is all grey.
    func word(level: Int = HunchStore.shared.level, wordLength: Int = 5) -> String {
        switch self {
        case .menu: "MENU"
        case .rules: "RULES"
        case .hats: "LV\(level)"
        case .stats: "STATS"
        case .help: "HOW?"
        case .invite: "COME!"
        case .giveUp: "HMM?"
        case .match: "WHO?"
        case .history: "PAST"
        case .share: "WOW!"
        case .wordLength: String("ABCDEFGH".prefix(max(1, min(8, wordLength))))
        case .paused: "ZZZ"
        }
    }
}

/// The setup screens he has a resting line for.
enum HunchSetup: String, CaseIterable, Sendable {
    case solo, duo, group, join
    /// Opened from an invite link.
    case invited
}

@Observable final class HunchBrain {
    /// Hunch tints by seat, 0 to 7. Player 1 is purple.
    static let tints: [Color] = [0x8B5CFF, 0xFF7A3D, 0x19B5A5, 0xFF5C8A, 0x3B8BFF, 0xF2A900, 0x7BB52C, 0xC04BD6].map { Color(hex: $0) }
    static func tint(forPlayer index: Int) -> Color { tints[((index % 8) + 8) % 8] }

    private(set) var mood = HunchMood.idle
    /// What he is saying, with `<b>` around the words the bubble shows bold. Nil when quiet.
    private(set) var line: String?
    /// His colour: his own, or in a solo round how hot the last guess was.
    private(set) var tint: Color
    /// One-shot movements for `HunchView(action:)`.
    private(set) var action = HunchCue()
    /// The hat to draw. The chosen one, except in the moment before a new hat drops.
    var hat: Hat { heldHat ?? HunchStore.shared.hat }

    /// His own colour, when no guess has heated or cooled him.
    var baseTint: Color {
        didSet { if !heated { tint = baseTint } }
    }

    private var base: (line: String, mood: HunchMood) = ("", .idle)
    /// A timed line is showing.
    private var speaking = false
    /// An untimed line is showing: it stays until something else is said or the resting line changes.
    private var held = false
    private var heated = false
    private var heldHat: Hat?
    private var sheet: HunchSheet?
    /// The line a sheet interrupted, put back when it closes.
    private var interrupted: (line: String?, mood: HunchMood)?
    private var waved = false

    private var sayTask: Task<Void, Never>?
    private var moodTask: Task<Void, Never>?
    private var idleTask: Task<Void, Never>?
    private var hatTask: Task<Void, Never>?
    private var clockTask: Task<Void, Never>?

    // What the game events have already reacted to.
    private var inRound = false
    private var playerId = ""
    private var lastGuessId: String?
    private var lastTyped = 0
    /// The highest hint tier (1 to 3) already reacted to this round.
    private var lastHints = 0
    private var lastEnd: String?
    private var lastWin: String?
    private var lastHurry = -1

    private weak var game: GameModel?
    private var snapshot: Snapshot?
    private var watching = 0

    init(tint: Color = HunchBrain.tints[0]) {
        baseTint = tint
        self.tint = tint
    }

    // MARK: Talking

    private func pick(_ lines: [String]) -> String { lines.randomElement() ?? "" }

    /// Say something for a moment, then go back to the resting line. Nil seconds holds the line.
    private func say(_ text: String, mood: HunchMood = .happy, seconds: Double? = 2.8, quiet: Bool = false) {
        sayTask?.cancel()
        moodTask?.cancel()
        line = text.isEmpty ? nil : text
        self.mood = mood
        if !quiet, !text.isEmpty { action.send(.talk(min(1.4, Double(HunchLine.plain(text).count) * 0.035))) }
        speaking = seconds != nil
        held = seconds == nil
        guard let seconds else { return }
        sayTask = Task { [weak self] in
            try? await Task.sleep(for: .seconds(seconds))
            guard !Task.isCancelled else { return }
            self?.rest()
        }
    }

    /// Back to the resting line and mood.
    func rest() {
        sayTask?.cancel()
        moodTask?.cancel()
        speaking = false
        held = false
        line = base.line.isEmpty ? nil : base.line
        mood = base.mood
    }

    /// The line he falls back to. Does not interrupt what he is saying.
    private func setBase(_ text: String, _ mood: HunchMood = .idle) {
        let same = base.line == text && base.mood == mood
        base = (text, mood)
        guard sheet == nil else { return }
        if same {
            if !speaking, !held, line != (text.isEmpty ? nil : text) { line = text.isEmpty ? nil : text }
            return
        }
        if !speaking { rest() }
    }

    /// A face for a moment, with no line.
    private func flash(_ mood: HunchMood, seconds: Double) {
        moodTask?.cancel()
        self.mood = mood
        moodTask = Task { [weak self] in
            try? await Task.sleep(for: .seconds(seconds))
            guard !Task.isCancelled, let self, !speaking, !held else { return }
            self.mood = sheet?.mood ?? base.mood
        }
    }

    private func cool() {
        heated = false
        tint = baseTint
    }

    private func heat(_ amount: Double) {
        heated = true
        tint = Self.heatColor(amount)
    }

    // MARK: Out of a game

    /// The cover (Home) came on screen.
    func onCover() {
        inRound = false
        idleTask?.cancel()
        cool()
        base = (pick(["I know a word. <b>Guess it!</b>", "Psst. Tap me!", "Bring a friend. I dare you.", "Four letters? Eight? <b>You pick.</b>"]), .idle)
        rest()
        if !waved {
            waved = true
            action.send(.wave(2))
        }
    }

    /// A setup screen or tab came on screen.
    func onSetup(tab: HunchSetup) {
        inRound = false
        idleTask?.cancel()
        cool()
        let text = switch tab {
        case .solo: "Just you and me, then."
        case .duo: "Two brains, <b>one board.</b>"
        case .group: "Ooh, a <b>party!</b>"
        case .join: "Got a code? Pop it in!"
        case .invited: "Your friend's <b>waiting!</b>"
        }
        base = (text, tab == .group || tab == .invited ? .happy : .idle)
        rest()
        if tab == .group { action.send(.wave(1.4)) }
    }

    /// The group size stepper moved.
    func groupSizeChanged(more: Bool) {
        say(more ? "Room for one more!" : "Cosy!", mood: .happy, seconds: 1.4)
    }

    /// The name field took focus. Pass what is in it.
    func nameFieldFocused(name: String = Profile.shared.name) {
        let name = HunchLine.safe(name.trimmingCharacters(in: .whitespaces))
        say(name.isEmpty ? "What do I <b>call you?</b>" : "Still <b>\(name)</b>?", mood: .happy, seconds: nil)
    }

    /// A keystroke in the name field.
    func nameTyped() {
        action.send(.tick, .look(x: 0, y: -0.9))
    }

    /// The name field lost focus. Pass what was entered.
    func nameEntered(_ name: String) {
        let name = HunchLine.safe(name.trimmingCharacters(in: .whitespaces))
        action.send(.lookAhead)
        guard !name.isEmpty else { return rest() }
        say("Hi, <b>\(name)!</b>", mood: .joy, seconds: 2.6)
        action.send(.wave(1))
    }

    /// A bottom card opened over the scene.
    func sheetOpened(_ sheet: HunchSheet) {
        guard self.sheet != sheet else { return }
        if self.sheet == nil { interrupted = held ? (line, mood) : nil }
        self.sheet = sheet
        sayTask?.cancel()
        moodTask?.cancel()
        speaking = false
        held = false
        let text = pick(sheet.lines)
        line = text.isEmpty ? nil : text
        mood = sheet.mood
        if !text.isEmpty { action.send(.talk(min(1.4, Double(HunchLine.plain(text).count) * 0.035))) }
    }

    /// The same, by name: "menu", "rules", "hats", "stats", "help", "invite",
    /// "giveUp", "match", "history", "share", "wordLength" or "paused".
    func sheetOpened(_ name: String) {
        if let sheet = HunchSheet(rawValue: name) { sheetOpened(sheet) }
    }

    func sheetClosed() {
        guard sheet != nil else { return }
        sheet = nil
        if let interrupted {
            line = interrupted.line
            mood = interrupted.mood
            held = true
        } else {
            rest()
        }
        interrupted = nil
        wake()
    }

    /// The sun or the moon was tapped and the sky is turning.
    func skyTurned(night: Bool) {
        say(night ? pick(["Night night, <b>sun!</b>", "Ooh, <b>stars!</b>", "Listen… <b>crickets.</b>"])
                  : pick(["Morning, <b>sunshine!</b>", "Rise and <b>shine!</b>", "Five more minutes…"]),
            mood: night ? .happy : .joy, seconds: 3.6 + 0.5, quiet: true)
    }

    /// He was tapped. `HunchView` plays the movement itself; this is the line and the tap.
    func poked() {
        say(pick(["Hehe, that tickles!", "Nice try. I'm not telling!", "Boop!", "I know the word. You don't!", "Again! Again!"]), mood: .happy, seconds: 1.9)
        FX.play(.tap)
        wake()
    }

    /// A hat was chosen in the Hats sheet.
    func hatChosen() {
        hatTask?.cancel()
        heldHat = nil
        action.send(.spin(1))
        flash(.joy, seconds: 1.4)
    }

    // MARK: In a game

    /// What he says when nothing else is happening. Often, nothing.
    private func stageLine(_ room: RoomState) -> (String, HunchMood) {
        guard room.status == .playing else { return ("", .idle) }
        if room.insiderMode, room.insider == nil { return ("Waiting for everyone…", .think) }
        guard room.mode != .solo, let active = room.currentPlayer else {
            return (room.guesses.isEmpty ? "I'm thinking of a word…" : "", .idle)
        }
        if room.mode == .online, room.players.count < 2 { return ("Nobody here yet. <b>Send the link!</b>", .think) }
        if room.mode == .online { return active.id == playerId ? ("<b>Your turn!</b>", .happy) : ("Hmm…", .think) }
        return ("<b>\(HunchLine.safe(active.name)),</b> you're up!", .happy)
    }

    /// The room changed: refresh the resting line. `attach` does this itself.
    func roomChanged(_ room: RoomState, playerId: String) {
        self.playerId = playerId
        let line = stageLine(room)
        setBase(line.0, line.1)
        if room.status == .playing, !inRound {
            // A new round: back to his own colour, and start waiting.
            inRound = true
            lastEnd = nil
            lastWin = nil
            lastTyped = 0
            lastHints = room.hints.map(\.tier).max() ?? 0
            hatTask?.cancel()
            heldHat = nil
            cool()
            wake()
        }
    }

    /// A letter was typed: `count` letters are now on a row of `length`.
    func typed(count: Int, of length: Int) {
        guard count != lastTyped else { return }
        let more = count > lastTyped
        lastTyped = count
        wake()
        guard more else {
            if count == 0, !speaking, !held { mood = base.mood }
            return
        }
        action.send(.tick, .look(x: (Double(count) / Double(max(1, length)) - 0.5) * 1.4, y: -0.9))
        if count == length {
            mood = .wow
        } else if !speaking, !held, count == 1 {
            mood = .think
        }
    }

    /// A key was pressed out of turn. Nil name: nobody has joined yet.
    func notYourTurn(name: String?) {
        say(name.map { "Hang on, it's <b>\(HunchLine.safe($0))</b>'s turn." } ?? "Waiting for someone to join…", mood: .smug, seconds: 1.8)
    }

    /// The guess was refused, with the reason given.
    func invalid(_ message: String) {
        action.send(.shake, .lookAhead)
        let unknown = message.range(of: "word list", options: .caseInsensitive) != nil
        say(unknown ? pick(["I don't know <b>that</b> word.", "Is that… a word?", "Not in my dictionary!"]) : HunchLine.safe(message), mood: .oops, seconds: 2.2)
    }

    private static func heat(of guess: GuessEntry) -> Double {
        guard !guess.evaluation.isEmpty else { return 0 }
        let points = guess.evaluation.reduce(0) { $0 + ($1 == .correct ? 2 : $1 == .present ? 1 : 0) }
        return Double(points) / Double(guess.evaluation.count * 2)
    }

    private static let heights = [5: "Ooh, <b>clouds!</b>", 8: "Don't look <b>down!</b>", 12: "Is that… <b>space?</b>",
                                  18: "Hello, <b>planet!</b>", 22: "We've reached the <b>moon!</b>"]

    /// A guess has finished its reveal: hot or cold? Call once the colours are
    /// showing. Says nothing for the guess that ends the round.
    func guessLanded(_ guess: GuessEntry, room: RoomState) {
        guard guess.id != lastGuessId else { return }
        lastGuessId = guess.id
        lastTyped = 0
        action.send(.lookAhead)
        guard room.status == .playing else { return }
        let earlier = room.guesses.prefix { $0.id != guess.id }
        let now = Self.heat(of: guess)
        let best = earlier.map(Self.heat).max() ?? 0
        let mine = room.mode == .solo || guess.playerId == playerId
        if room.mode == .solo { heat(now) }

        let text: String
        var mood: HunchMood
        if now == 0 {
            text = pick(["Brrr. <b>Ice cold.</b>", "Nothing! But now we know.", "Not one letter. Impressive!", "<b>Freezing.</b> Try new letters."])
            mood = .oops
            action.send(.shake)
        } else if now >= 0.65 {
            text = pick(["<b>Hot!</b> You're so close!", "Ooh ooh ooh! <b>Nearly!</b>", "I can't look. <b>So close!</b>"])
            mood = .wow
            action.send(.hop(1.2))
        } else if !earlier.isEmpty, now > best {
            text = pick(["<b>Warmer!</b>", "Yes! That way!", "<b>Warmer.</b> Keep going!"])
            mood = .happy
            action.send(.hop(0.9))
        } else if !earlier.isEmpty, now < best - 0.15 {
            text = pick(["Hmm, <b>colder.</b>", "Other way, other way!", "You were warmer before."])
            mood = .oops
        } else if now >= 0.35 {
            text = pick(["Ooh, <b>getting warm!</b>", "Now we're talking!", "I like where this is going."])
            mood = .happy
        } else {
            text = pick(["Mmm, <b>a little warm.</b>", "Something's in there…", "It's a start!"])
            mood = .think
        }

        // Milestones on the way up, by number of guesses, unless he is too excited.
        if let height = Self.heights[earlier.count + 1], now < 0.65 {
            say(height, mood: .wow, seconds: 3)
        } else {
            let who = mine || room.mode == .local ? "" : "\(HunchLine.safe(guess.playerName)): "
            say(who + text, mood: mood, seconds: 3)
        }
        wake()
    }

    /// A hint was revealed. A letter hint he reads out; any other he points at.
    func hintTaken(_ hint: RevealedHint) {
        guard hint.tier > lastHints else { return }
        lastHints = max(lastHints, hint.tier)
        action.send(.spin(1))
        let text = hint.letter != nil ? HunchLine.safe(hint.text.replacingOccurrences(of: "\"", with: ""))
                                      : pick(["Here, <b>a clue!</b>", "I wrote it <b>up there.</b>"])
        say(text, mood: .happy, seconds: 3.2)
        wake()
    }

    /// A hint was revealed, when only its number (1, 2, 3…) is to hand.
    func hintTaken(_ tier: Int) {
        guard tier > lastHints else { return }
        lastHints = max(lastHints, tier)
        action.send(.spin(1))
        say(pick(["Here, <b>a clue!</b>", "I wrote it <b>up there.</b>"]), mood: .happy, seconds: 3.2)
        wake()
    }

    /// The round was just won: the party, before the result shows.
    func won(room: RoomState) {
        let key = HunchStore.roundKey(room)
        guard room.status == .won, key != lastWin else { return }
        lastWin = key
        idleTask?.cancel()
        let mine = HunchStore.isMine(room, playerId: playerId)
        if room.mode == .solo { heat(1) }
        if mine {
            action.send(.dance)
            say(pick(["<b>YES!</b> You got it!", "<b>THAT'S IT!</b>", "<b>Genius!</b>"]), mood: .joy, seconds: nil, quiet: true)
        } else {
            action.send(.hop(1))
            say("<b>\(HunchLine.safe(room.winner?.name ?? "They"))</b> got it!", mood: .smug, seconds: nil, quiet: true)
        }
    }

    /// The result is on screen. Pass what `HunchStore.shared.award` returned
    /// for this round (nil if it was already counted).
    func roundEnded(room: RoomState, award: HunchAward?) {
        let key = HunchStore.roundKey(room)
        guard room.status != .playing, key != lastEnd else { return }
        lastEnd = key
        inRound = false
        idleTask?.cancel()
        action.send(.stop, .lookAhead)

        if HunchStore.isMine(room, playerId: playerId) {
            let stars = award?.stars ?? HunchStore.stars(for: room, playerId: playerId)
            let text = switch stars {
            case 3: pick(["<b>Three stars!</b> Show-off.", "<b>Perfect!</b> How did you do that?"])
            case 2: pick(["<b>Nailed it!</b>", "Lovely work!"])
            default: pick(["<b>Phew!</b> Got there.", "Never in doubt!"])
            }
            say(text, mood: .joy, seconds: nil)
        } else if room.status == .won {
            say("<b>\(HunchLine.safe(room.winner?.name ?? "They"))</b> got this one. Rematch?", mood: .smug, seconds: nil)
            cool()
        } else {
            say(pick(["I hid that one <b>too well.</b>", "Ahh, that was a tricky one.", "We'll get the next one!"]), mood: .sad, seconds: nil)
            cool()
        }

        guard let award, let new = award.newHat else { return }
        // The new hat waits for the level-up on the XP bar, then drops onto his head.
        heldHat = Hat.allCases.last { $0.level <= award.before.level } ?? .bare
        hatTask?.cancel()
        hatTask = Task { [weak self] in
            try? await Task.sleep(for: .seconds(1.65))
            guard !Task.isCancelled, let self else { return }
            heldHat = nil
            action.send(.dropHat)
            say("New hat! <b>\(new.name)</b>, all mine.", mood: .joy, seconds: nil)
        }
    }

    /// The thread's theme is out: did we get it?
    func themeNamed(right: Bool, theme: String) {
        cool()
        let theme = HunchLine.safe(theme)
        if right {
            action.send(.dance)
            say("<b>\(theme)!</b> You saw right through me.", mood: .joy, seconds: nil)
        } else {
            say("<b>\(theme)!</b> Sneaky, wasn't it?", mood: .smug, seconds: nil)
        }
    }

    /// Five seconds left on your turn.
    func hurry() {
        say(pick(["<b>Quick, quick!</b>", "Tick tock!", "Any word! <b>Go!</b>"]), mood: .worried, seconds: 2.5)
        action.send(.hop(0.6))
    }

    /// A reaction emoji arrived.
    func reaction(_ emoji: String) {
        action.send(.hop(1))
        let mood: HunchMood = switch emoji {
        case "🔥", "💡": .wow
        case "🎉": .joy
        case "😅": .worried
        case "🤔": .think
        default: .happy
        }
        if !speaking, !held { flash(mood, seconds: 1.5) }
    }

    // MARK: Idling

    /// Something happened: restart the wait. Left alone in a round for 28
    /// seconds he nudges you, and 40 seconds after that he nods off.
    func wake() {
        idleTask?.cancel()
        if mood == .sleep, sheet != .paused { mood = base.mood }
        guard inRound else { return }
        idleTask = Task { [weak self] in
            try? await Task.sleep(for: .seconds(28))
            guard !Task.isCancelled, let self, inRound else { return }
            if sheet == nil {
                let stuck = (game?.room.hintsRevealed ?? lastHints) < 3
                say(stuck ? pick(["Psst. <b>Tap the bulb</b> if you're stuck.", "Take your time. I'm a block.", "Want a hint? <b>Tap the bulb.</b>"])
                          : "You've got this.", mood: .think, seconds: 4.5)
            }
            try? await Task.sleep(for: .seconds(40))
            guard !Task.isCancelled, inRound, !speaking, !held, sheet == nil else { return }
            mood = .sleep
        }
    }

    // MARK: Watching a game

    /// The parts of a GameModel he reacts to.
    private struct Snapshot: Equatable {
        var room: RoomState
        var input: Int
        var shakes: Int
        var revealing: String?
        var celebrations: Int
        var reaction: UUID?
        var toast: UUID?
        var ended: Bool

        init(_ game: GameModel) {
            room = game.room
            input = game.input.count
            shakes = game.shakes
            revealing = game.revealingGuessId
            celebrations = game.celebrations
            reaction = game.reactions.last?.id
            toast = game.toast?.id
            ended = game.showRoundEnd
        }
    }

    /// Follow this game until `detach()` or another `attach`. Call when the
    /// game screen appears. Uses `withObservationTracking`, so the model
    /// needs no hooks.
    func attach(_ game: GameModel) {
        detach()
        self.game = game
        playerId = game.playerId
        lastGuessId = game.room.guesses.last?.id
        lastTyped = game.input.count
        lastHints = game.room.hints.map(\.tier).max() ?? 0
        inRound = false
        let seat = game.isOnline ? game.room.player(game.playerId)?.index ?? 0 : 0
        baseTint = Self.tint(forPlayer: seat)
        cool()
        snapshot = Snapshot(game)
        roomChanged(game.room, playerId: game.playerId)
        if game.showRoundEnd {
            roundEnded(room: game.room, award: HunchStore.shared.award(for: game.room, playerId: game.playerId))
        }
        watch()
        runClock()
    }

    func detach() {
        watching += 1
        game = nil
        snapshot = nil
        inRound = false
        idleTask?.cancel()
        clockTask?.cancel()
        hatTask?.cancel()
        heldHat = nil
    }

    private func watch() {
        guard let game else { return }
        let turn = watching
        withObservationTracking {
            _ = Snapshot(game)
        } onChange: { [weak self] in
            // Fires before the value changes; look once the change has landed.
            Task { @MainActor in
                guard let self, turn == self.watching else { return }
                self.changed()
                self.watch()
            }
        }
    }

    private func changed() {
        guard let game, let old = snapshot else { return }
        let new = Snapshot(game)
        guard new != old else { return }
        snapshot = new
        let room = new.room

        if room.roundNumber != old.room.roundNumber || (room.status == .playing && old.room.status != .playing) { inRound = false }
        if room != old.room { roomChanged(room, playerId: game.playerId) }

        if new.input != old.input { typed(count: new.input, of: room.wordLength) }
        if new.shakes > old.shakes {
            invalid(game.toast?.text ?? "")
        } else if new.toast != old.toast, let text = game.toast?.text {
            if text.hasPrefix("Hang on, it's") {
                notYourTurn(name: room.currentPlayer?.name)
            } else if text.hasPrefix("Waiting for players") {
                notYourTurn(name: nil)
            }
        }
        if let id = old.revealing, new.revealing != id, let guess = room.guesses.first(where: { $0.id == id }) {
            guessLanded(guess, room: room)
        }
        if room.roundNumber == old.room.roundNumber, room.hints.count > old.room.hints.count, let hint = room.hints.last {
            hintTaken(hint)
        }
        if new.celebrations > old.celebrations, room.status == .won, room.thread?.phase != "done" || old.room.thread?.phase == "done" {
            won(room: room)
        }
        if old.room.thread?.phase == "theme", room.thread?.phase == "done", let theme = room.thread?.theme {
            themeNamed(right: room.thread?.picks?[game.playerId] == theme, theme: theme)
        }
        if new.ended, !old.ended {
            roundEnded(room: room, award: HunchStore.shared.award(for: room, playerId: game.playerId))
        }
        if let id = new.reaction, id != old.reaction, let emoji = game.reactions.last?.emoji { reaction(emoji) }
    }

    /// Watches the turn clock for the five-second mark.
    private func runClock() {
        clockTask?.cancel()
        guard let game, game.isOnline else { return }
        clockTask = Task { [weak self] in
            while !Task.isCancelled {
                try? await Task.sleep(for: .milliseconds(250))
                guard let self, let game = self.game else { return }
                guard game.room.status == .playing, !game.isPaused, game.isMyTurn, game.room.clock?.deadline != nil, let left = game.turnLeft(), left > 0 else {
                    lastHurry = -1
                    continue
                }
                let second = Int(left.rounded(.up))
                if second != lastHurry {
                    lastHurry = second
                    if second == 5 { hurry() }
                }
            }
        }
    }

    // MARK: Heat

    /// Cold to hot: how close the last guess was, 0 to 1.
    static func heatColor(_ amount: Double) -> Color {
        let ramp: [SIMD3<Double>] = [[0x4C, 0x9D, 0xFF], [0x8B, 0x5C, 0xFF], [0xFF, 0x9F, 0x2E], [0xFF, 0x5A, 0x4D]]
        let f = max(0, min(0.999, amount)) * 3
        let i = Int(f)
        let c = (ramp[i] + (ramp[i + 1] - ramp[i]) * (f - Double(i))) / 255
        return Color(red: c.x, green: c.y, blue: c.z)
    }
}
