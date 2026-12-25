import SwiftUI

// The guess grid. The server decides every colour; this draws the rows and
// plays the reveal the model asks for (which guess is flipping, which one won,
// when the active row should shake).

private enum BoardMetrics {
    static let gap: CGFloat = 5
    static let maxTile: CGFloat = 62
    /// Gutter on both sides of a multiplayer board, so the grid stays centred.
    static let gutter: CGFloat = 30
    static let tag: CGFloat = 20

    /// One formula for every word length: the widest square that fits the
    /// columns, capped so six rows and a sliver of the next always show.
    static func tile(in size: CGSize, columns: Int, tagged: Bool) -> CGFloat {
        let columns = CGFloat(max(columns, 1))
        let across = (size.width - (tagged ? 2 * gutter : 0) - (columns - 1) * gap) / columns
        let down = (size.height - 5 * gap) / 6.2
        return max(12, min(maxTile, across, down).rounded(.down))
    }
}

struct BoardView: View {
    let game: GameModel
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        // Playground has no grid: the guesses are a tower of blocks.
        if Theme.isPlay {
            TowerView(game: game)
        } else {
            grid
        }
    }

    private var grid: some View {
        GeometryReader { geo in
            let room = game.room
            let tagged = !game.isSolo
            let side = BoardMetrics.tile(in: geo.size, columns: room.wordLength, tagged: tagged)
            // The row being typed into, or the last guess once the round is over.
            let focus = room.status == .playing ? room.guesses.count : max(0, room.guesses.count - 1)

            ScrollViewReader { proxy in
                ScrollView(.vertical) {
                    VStack(spacing: BoardMetrics.gap) {
                        ForEach(0..<game.rowCount, id: \.self) { row in
                            BoardRow(game: game, row: row, side: side, tagged: tagged)
                                .id(row)
                                .transition(reduceMotion ? .opacity : .opacity.combined(with: .offset(y: 8)))
                        }
                    }
                    .frame(maxWidth: .infinity, minHeight: geo.size.height)
                    .animation(Theme.easeOut, value: game.rowCount)
                }
                .scrollIndicators(.hidden)
                .scrollBounceBehavior(.basedOnSize)
                .onChange(of: focus, initial: true) {
                    // No anchor: the board only moves when the row is out of sight.
                    withAnimation(reduceMotion ? nil : Theme.easeOut) { proxy.scrollTo(min(focus, game.rowCount - 1)) }
                }
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Board")
    }
}

// MARK: Rows

private struct BoardRow: View {
    let game: GameModel
    let row: Int
    let side: CGFloat
    let tagged: Bool

    var body: some View {
        let room = game.room
        HStack(spacing: 0) {
            // The gutter is kept on rows with no tag too, so every row lines up.
            if tagged { Color.clear.frame(width: BoardMetrics.gutter, height: side).overlay { tag } }
            // A row changes kind in place (typed, then played), so nothing fades between them.
            Group {
                if room.guesses.indices.contains(row) {
                    let guess = room.guesses[row]
                    PlayedTiles(guess: guess, side: side,
                                isRevealing: game.revealingGuessId == guess.id,
                                isWinning: game.winningGuessId == guess.id)
                } else if row == room.guesses.count, room.status == .playing {
                    ActiveTiles(game: game, side: side)
                } else {
                    HStack(spacing: BoardMetrics.gap) {
                        ForEach(0..<room.wordLength, id: \.self) { _ in BoardTile(letter: "", face: .empty, side: side) }
                    }
                }
            }
            .transition(.identity)
            if tagged { Color.clear.frame(width: BoardMetrics.gutter, height: side) }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label)
        .accessibilityHidden(label.isEmpty)
    }

    private var label: String { BoardSpeech.row(row, in: game, tagged: tagged) }

    /// Who guessed this row, or whose turn it is on the active one.
    @ViewBuilder private var tag: some View {
        let room = game.room
        if room.guesses.indices.contains(row) {
            let guess = room.guesses[row]
            RowTag(name: guess.playerName, index: guess.playerIndex, isActive: false).id(guess.id)
        } else if row == room.guesses.count, room.status == .playing, let player = room.currentPlayer, !room.isWaitingForPlayers {
            RowTag(name: player.name, index: player.index, isActive: true).id(player.id)
        }
    }
}

/// What VoiceOver says for a row, in both looks.
enum BoardSpeech {
    static func row(_ row: Int, in game: GameModel, tagged: Bool) -> String {
        let room = game.room
        if room.guesses.indices.contains(row) {
            let guess = room.guesses[row]
            let tiles = zip(guess.letters, guess.evaluation).map { "\($0.uppercased()) \($1.rawValue)" }.joined(separator: ", ")
            return tagged ? "Guess \(row + 1), by \(guess.playerName): \(tiles)" : "Guess \(row + 1): \(tiles)"
        }
        guard row == room.guesses.count, room.status == .playing else { return "" }
        let typed = game.input.map { String($0) }
        let left = room.wordLength - typed.count
        var parts = ["Guess \(row + 1)"]
        parts.append(typed.isEmpty ? "no letters yet" : typed.joined(separator: ", "))
        parts.append(left == 0 ? "ready to enter" : left == 1 ? "1 letter to go" : "\(left) letters to go")
        let hinted = game.ghostLetters.sorted { $0.key < $1.key }.map { "letter \($0.key + 1) is \($0.value)" }
        if !hinted.isEmpty { parts.append("Hints: " + hinted.joined(separator: ", ")) }
        return parts.joined(separator: ". ")
    }
}

/// The coloured initial beside a row. The active row's one breathes.
private struct RowTag: View {
    let name: String
    let index: Int
    let isActive: Bool
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var shown = false

    var body: some View {
        badge
            .scaleEffect(shown || reduceMotion ? 1 : 0.01)
            .opacity(shown || reduceMotion ? 1 : 0)
            .onAppear { withAnimation(Theme.spring) { shown = true } }
    }

    @ViewBuilder private var badge: some View {
        let ringed = PlayerBadge(name: name, index: index, size: BoardMetrics.tag)
            .overlay(Circle().strokeBorder(.white.opacity(isActive ? 0.4 : 0), lineWidth: 2))
        if isActive, !reduceMotion {
            ringed.phaseAnimator([false, true]) { content, small in
                content.scaleEffect(small ? 0.86 : 1).brightness(small ? 0.12 : 0)
            } animation: { _ in .easeInOut(duration: 1.1) }
        } else {
            ringed
        }
    }
}

/// A guess that has been played. While it is the revealing guess its tiles
/// turn over one by one; if it solved the word they then bounce.
private struct PlayedTiles: View {
    let guess: GuessEntry
    let side: CGFloat
    let isRevealing: Bool
    let isWinning: Bool

    var body: some View {
        HStack(spacing: BoardMetrics.gap) {
            ForEach(Array(guess.letters.enumerated()), id: \.offset) { index, letter in
                RevealTile(letter: letter.uppercased(),
                           status: guess.evaluation.indices.contains(index) ? guess.evaluation[index] : .absent,
                           index: index, side: side, isRevealing: isRevealing, isWinning: isWinning)
            }
        }
    }
}

private struct Bounce {
    /// Rise as a fraction of the tile's side; negative is up.
    var lift = 0.0
    var scale = 1.0
}

private struct RevealTile: View {
    let letter: String
    let status: TileStatus
    let index: Int
    let side: CGFloat
    let isRevealing: Bool
    let isWinning: Bool

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// Whether this tile has turned far enough to show its colour.
    @State private var coloured: Bool
    @State private var angle = 0.0
    @State private var bounces = 0

    init(letter: String, status: TileStatus, index: Int, side: CGFloat, isRevealing: Bool, isWinning: Bool) {
        self.letter = letter
        self.status = status
        self.index = index
        self.side = side
        self.isRevealing = isRevealing
        self.isWinning = isWinning
        _coloured = State(initialValue: !isRevealing)
    }

    var body: some View {
        BoardTile(letter: letter, face: coloured || !isRevealing ? .revealed(status) : .typed, side: side)
            .rotation3DEffect(.degrees(angle), axis: (x: 1, y: 0, z: 0), perspective: 0)
            .keyframeAnimator(initialValue: Bounce(), trigger: bounces) { content, value in
                content.scaleEffect(value.scale).offset(y: value.lift * side)
            } keyframes: { _ in
                let wait = max(0.001, Double(index) * Timing.bounceStagger)
                let length = Timing.bounceDuration
                KeyframeTrack(\.lift) {
                    LinearKeyframe(0, duration: wait)
                    CubicKeyframe(-0.22, duration: length * 0.3)
                    CubicKeyframe(0.04, duration: length * 0.25)
                    CubicKeyframe(-0.04, duration: length * 0.2)
                    CubicKeyframe(0, duration: length * 0.25)
                }
                KeyframeTrack(\.scale) {
                    LinearKeyframe(1, duration: wait)
                    CubicKeyframe(1.04, duration: length * 0.3)
                    CubicKeyframe(0.98, duration: length * 0.25)
                    CubicKeyframe(1, duration: length * 0.45)
                }
            }
            .task(id: isRevealing) { await flip() }
            .onChange(of: isWinning) { _, winning in
                if winning, !reduceMotion { bounces += 1 }
            }
    }

    /// Turns to edge-on, swaps the colour in while nothing can be seen, turns back.
    private func flip() async {
        guard isRevealing else {
            // The model has moved on: make sure the tile rests in its final state.
            coloured = true
            if angle != 0 { withAnimation(.easeOut(duration: 0.12)) { angle = 0 } }
            return
        }
        guard !coloured else { return }
        let turn = Timing.flipDuration * Timing.flipColorAt
        try? await Task.sleep(for: .seconds(Double(index) * Timing.flipStagger))
        guard !Task.isCancelled else { return }
        if reduceMotion {
            withAnimation(.easeInOut(duration: 0.2)) { coloured = true }
            return
        }
        withAnimation(.easeIn(duration: turn)) { angle = 90 }
        try? await Task.sleep(for: .seconds(turn))
        guard !Task.isCancelled else { return }
        coloured = true
        try? await Task.sleep(for: .seconds(Timing.flipDuration - 2 * turn))
        guard !Task.isCancelled else { return }
        withAnimation(.easeOut(duration: turn)) { angle = 0 }
    }
}

/// The row being typed: the input, then hint letters in the cells still empty.
private struct ActiveTiles: View {
    let game: GameModel
    let side: CGFloat
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let typed = game.input.map { String($0) }
        let ghosts = game.ghostLetters
        HStack(spacing: BoardMetrics.gap) {
            ForEach(0..<game.room.wordLength, id: \.self) { column in
                ActiveTile(letter: typed.indices.contains(column) ? typed[column] : "", ghost: ghosts[column], side: side)
            }
        }
        .keyframeAnimator(initialValue: 0.0, trigger: reduceMotion ? 0 : game.shakes) { content, x in
            content.offset(x: x)
        } keyframes: { _ in
            let step = Timing.shakeDuration / 10
            KeyframeTrack {
                LinearKeyframe(-2.0, duration: step)
                LinearKeyframe(4.0, duration: step)
                LinearKeyframe(-7.0, duration: step)
                LinearKeyframe(7.0, duration: step)
                LinearKeyframe(-7.0, duration: step)
                LinearKeyframe(7.0, duration: step)
                LinearKeyframe(-7.0, duration: step)
                LinearKeyframe(4.0, duration: step)
                LinearKeyframe(-2.0, duration: step)
                LinearKeyframe(0.0, duration: step)
            }
        }
    }
}

private struct ActiveTile: View {
    let letter: String
    let ghost: String?
    let side: CGFloat
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var scale = 1.0

    private var face: BoardTile.Face { !letter.isEmpty ? .typed : ghost != nil ? .ghost : .empty }

    var body: some View {
        BoardTile(letter: letter.isEmpty ? ghost ?? "" : letter, face: face, side: side)
            .animation(.easeInOut(duration: 0.15), value: face)
            .scaleEffect(scale)
            .onChange(of: letter) { _, new in
                guard !new.isEmpty, !reduceMotion else { return }
                withAnimation(.easeOut(duration: 0.07)) { scale = 1.1 } completion: {
                    withAnimation(.easeOut(duration: 0.07)) { scale = 1 }
                }
            }
            .onChange(of: ghost) { old, new in
                // A hint letter landing on the board.
                guard old == nil, new != nil, letter.isEmpty, !reduceMotion else { return }
                scale = 0.6
                withAnimation(Theme.spring) { scale = 1 }
            }
    }
}

// MARK: Tile

/// One square of the board, exactly as the web game draws it.
private struct BoardTile: View {
    enum Face: Equatable {
        case empty, typed, ghost
        case revealed(TileStatus)
    }

    let letter: String
    let face: Face
    let side: CGFloat

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: Theme.tileRadius(for: side))
        Text(letter)
            .font(Theme.letter(side * 0.5))
            .foregroundStyle(ink)
            .frame(width: side, height: side)
            .background(shape.fill(fill))
            .overlay(shape.strokeBorder(border, style: StrokeStyle(lineWidth: 2, dash: face == .ghost ? [4, 3] : [])))
    }

    private var fill: Color {
        if case .revealed(let status) = face { return Theme.tile(status) }
        return .clear
    }

    private var border: Color {
        switch face {
        case .empty: Theme.tileEmptyBorder
        case .typed: Theme.tileTypedBorder
        case .ghost: Theme.tileGhostBorder
        case .revealed: .clear
        }
    }

    private var ink: Color {
        switch face {
        case .revealed(let status): Theme.tileInk(status)
        case .ghost: Theme.tertiary
        case .empty, .typed: Theme.fg
        }
    }
}

// MARK: Previews

#if DEBUG
extension RoomState {
    /// An online game for two, two guesses in, one hint taken. The word is OLIVE.
    static let preview = decodePreview(mode: "online")
    /// The same round played alone: no row tags.
    static let previewSolo = decodePreview(mode: "solo")

    /// Eight guesses in: taller than the screen in Playground. The word is OLIVE.
    static let previewTall = decodePreview(mode: "solo", guesses: [
        ("CRANE", "aaaac"), ("TIGER", "apapa"), ("MOUSE", "apaac"), ("WHILE", "aappc"),
        ("OXIDE", "capac"), ("OLDIE", "ccapc"), ("OGIVE", "caccc"), ("ALIVE", "acccc"),
    ])
    /// Eight letters, the narrowest blocks. The word is SANDWICH.
    static let previewLong = decodePreview(mode: "online", wordLength: 8, guesses: [
        ("MOUNTAIN", "aaappppa"), ("DISTANCE", "pppaapca"), ("SANDWORM", "cccccaaa"),
    ])

    /// `guesses` are a word and its colours, one letter each: c(orrect), p(resent), a(bsent).
    private static func decodePreview(mode: String, wordLength: Int = 5, guesses: [(String, String)]? = nil) -> RoomState {
        let played = guesses ?? [("CRANE", "aaaac"), ("TIGER", "apapa")]
        var keys: [String: String] = [:]
        let rows = played.enumerated().map { index, guess in
            let colours = guess.1.map { $0 == "c" ? "correct" : $0 == "p" ? "present" : "absent" }
            for (letter, colour) in zip(guess.0, colours) where keys[String(letter)] != "correct" {
                if colour != "absent" || keys[String(letter)] == nil { keys[String(letter)] = colour }
            }
            let seat = index % 2
            return """
            {"id": "g\(index + 1)", "word": "\(guess.0)", "evaluation": [\(colours.map { "\"\($0)\"" }.joined(separator: ", "))],
             "playerId": "p\(seat + 1)", "playerName": "\(seat == 0 ? "Alok" : "Maya")", "playerIndex": \(seat),
             "attemptNumber": \(index + 1), "timestamp": 0}
            """
        }
        let keyboard = keys.sorted { $0.key < $1.key }.map { "\"\($0.key)\": \"\($0.value)\"" }.joined(separator: ", ")
        let json = #"""
        {
          "code": "PREVIEW", "mode": "MODE", "maxPlayers": 2, "wordLength": LENGTH,
          "progressiveMode": true, "hardMode": false, "roundNumber": 2, "status": "playing",
          "players": [
            {"id": "p1", "name": "Alok", "index": 0, "score": 3, "roundsWon": 1, "guessesCount": 1, "connected": true},
            {"id": "p2", "name": "Maya", "index": 1, "score": 1, "roundsWon": 0, "guessesCount": 1, "connected": true}
          ],
          "currentTurnIndex": 0,
          "guesses": [GUESSES],
          "hintsRevealed": 1,
          "hints": [{"tier": 1, "label": "First letter", "text": "It starts with \"FIRST\"", "letterIndex": 0, "letter": "FIRST"}],
          "history": [],
          "keyboardState": {KEYS},
          "availableLengths": [4, 5, 6, 7, 8],
          "turnTimer": false, "insiderMode": false, "startClue": true,
          "clue": {"category": "Food", "pos": "Noun"}
        }
        """#
            .replacingOccurrences(of: "MODE", with: mode)
            .replacingOccurrences(of: "LENGTH", with: String(wordLength))
            .replacingOccurrences(of: "GUESSES", with: rows.joined(separator: ",\n"))
            .replacingOccurrences(of: "KEYS", with: keyboard)
            .replacingOccurrences(of: "FIRST", with: wordLength == 8 ? "S" : "O")
        // The fixture is written by hand right here, so a failure is a typo to fix.
        return try! JSONDecoder().decode(RoomState.self, from: Data(json.utf8))
    }
}

extension GameModel {
    /// A game that never talks to a server, for previews. It is not started,
    /// so nothing is saved and the keyboard reads as "not your turn".
    static var preview: GameModel { preview(.preview) }

    static func preview(_ room: RoomState) -> GameModel {
        GameModel(seat: SeatResponse(room: room, playerToken: "preview", playerId: "p1"))
    }
}

#Preview("Online") {
    BoardView(game: .preview)
        .padding(12)
        .brandBackground()
        .environment(HunchBrain())
}

#Preview("Solo, dark") {
    BoardView(game: .preview(.previewSolo))
        .padding(12)
        .brandBackground()
        .environment(HunchBrain())
        .preferredColorScheme(.dark)
}
#endif
