import SwiftUI

// The clues above the board: the free one the round starts with, then three
// hint cards that are turned over one at a time. The server writes the hints;
// this only decides how each one is drawn and read out.
//
// In Playground the deck is one white capsule (the free clue, then whatever
// the hints add to it) and a single light-bulb button that counts down 3 to 0.

private enum ClueMetrics {
    static let width: CGFloat = 44
    static let height: CGFloat = 56
    static let radius: CGFloat = 12
    static let gap: CGFloat = 8
}

struct ClueDeck: View {
    let game: GameModel
    /// Playground: what the bulb becomes once all three hints are out. Nil hides it then.
    var onGiveUp: (() -> Void)?

    var body: some View {
        Group {
            if game.room.status == .playing {
                if Theme.isPlay {
                    PlayClueRow(game: game, onGiveUp: onGiveUp)
                        .id(game.room.roundNumber)
                        .transition(.opacity)
                } else {
                    // A new round gets a new deck, so its cards are dealt again.
                    DealtDeck(game: game)
                        .id(game.room.roundNumber)
                        .transition(.opacity)
                }
            }
        }
        .animation(Theme.quick, value: game.room.status)
    }
}

// MARK: What the cards say

private struct ClueCard: Identifiable, Equatable {
    enum Face: Equatable {
        /// What the word is about: an icon, the category and the part of speech.
        case topic(symbol: String, title: String, note: String)
        /// The Thread's free clue: the first letter in place of the category.
        case startsWith(letter: String, note: String)
        /// A letter in its place on the board.
        case letter(String, note: String)
        /// The definition, which is written out under the deck.
        case quote
    }

    /// 0 is the free clue; 1 to 3 are the hints in order.
    let id: Int
    /// Nil while the card is face down.
    var face: Face?
    /// What VoiceOver reads.
    var say: String
    /// Face down and next in line: the one that can be turned over.
    var isNext = false

    static func deck(for room: RoomState) -> [ClueCard] {
        var cards: [ClueCard] = []
        if let clue = room.clue {
            if let letter = clue.letter?.uppercased() {
                cards.append(ClueCard(id: 0, face: .startsWith(letter: letter, note: clue.pos.lowercased()),
                                      say: "It starts with \(letter). \(clue.pos)"))
            } else {
                cards.append(topic(id: 0, category: clue.category ?? "", pos: clue.pos))
            }
        }
        for index in 0..<3 {
            guard room.hints.indices.contains(index) else {
                let next = index == room.hints.count
                cards.append(ClueCard(id: index + 1, face: nil,
                                      say: next ? "Turn over a hint: \(tierName(index, in: room))" : "Hint \(index + 1), not ready yet",
                                      isNext: next))
                continue
            }
            let hint = room.hints[index]
            if let letter = hint.letter?.uppercased() {
                // In a thread with no starting clue the first hint also carries the word type.
                let note = index == 0 && room.clue == nil
                    ? (hint.text.components(separatedBy: " · ").first ?? "").lowercased()
                    : ordinal(hint.letterIndex ?? 0, of: room.wordLength)
                cards.append(ClueCard(id: index + 1, face: .letter(letter, note: note), say: hint.text))
            } else if index == 0 {
                let parts = hint.text.components(separatedBy: " · ")
                cards.append(topic(id: 1, category: parts.first ?? "", pos: parts.count > 1 ? parts[1] : ""))
            } else {
                cards.append(ClueCard(id: index + 1, face: .quote, say: hint.text))
            }
        }
        return cards
    }

    private static func topic(id: Int, category: String, pos: String) -> ClueCard {
        // A few words are filed under "Adjective", which would say it twice.
        let plain = category == "Adjective" || category == "Adverb"
        return ClueCard(id: id,
                        face: .topic(symbol: symbol(for: category), title: plain ? "Describing" : category,
                                     note: plain ? "word" : pos.lowercased()),
                        say: plain ? "It's a describing word" : "It's to do with \(category). \(pos)")
    }

    /// The first hint builds on whatever the round started with.
    private static func tierName(_ index: Int, in room: RoomState) -> String {
        switch index {
        case 0 where room.clue != nil: room.thread != nil ? "Last letter" : "First letter"
        case 0: room.thread != nil ? "Word type" : "Category"
        case 1: "Clue"
        default: "A letter"
        }
    }

    private static func ordinal(_ index: Int, of length: Int) -> String {
        if index == length - 1 { return "last" }
        return index < 3 ? ["1st", "2nd", "3rd"][index] : "\(index + 1)th"
    }

    private static func symbol(for category: String) -> String {
        switch category {
        case "Food": "fork.knife"
        case "Kitchen", "Drink": "cup.and.saucer.fill"
        case "Animals": "pawprint.fill"
        case "Nature": "leaf.fill"
        case "Action": "bolt.fill"
        case "Home", "Safety": "house.fill"
        case "Adjective", "Adverb", "Words": "textformat"
        case "Places": "mappin.and.ellipse"
        case "Everyday", "Light": "sun.max.fill"
        case "Tech": "cpu.fill"
        case "Science", "Numbers": "flask.fill"
        case "Music", "Sound", "Audio": "music.note"
        case "Games": "dice.fill"
        case "People", "Character", "Social": "person.2.fill"
        case "Clothing": "tshirt.fill"
        case "Sports", "Sport": "medal.fill"
        case "Culture", "Books", "History", "School", "Film": "book.fill"
        case "Arts", "Art", "Design", "Writing", "Colors", "Color": "paintbrush.pointed.fill"
        case "Weather", "Winter": "cloud.fill"
        case "Material", "Geology", "Shapes", "Tools": "shippingbox.fill"
        case "Emotion", "Mind", "Body", "Health": "heart.fill"
        case "Space", "Fantasy", "Abstract": "star.fill"
        case "Ocean": "water.waves"
        case "Time": "clock.fill"
        default: "safari.fill"
        }
    }
}

// MARK: The deck

private struct DealtDeck: View {
    let game: GameModel
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var dealt = false

    var body: some View {
        let room = game.room
        let cards = ClueCard.deck(for: room)
        // The definition needs room to be read, so it runs under the cards.
        let definition = room.hints.count > 1 ? room.hints[1].text : nil

        VStack(spacing: 6) {
            HStack(spacing: ClueMetrics.gap) {
                ForEach(Array(cards.enumerated()), id: \.element.id) { position, card in
                    ClueCardView(card: card) { game.hint() }
                        .opacity(dealt ? 1 : 0)
                        .offset(x: dealt || reduceMotion ? 0 : 60, y: dealt || reduceMotion ? 0 : -14)
                        .rotationEffect(.degrees(dealt || reduceMotion ? 0 : 12))
                        .animation(.timingCurve(0.16, 1, 0.3, 1, duration: 0.5).delay(Double(position) * 0.07), value: dealt)
                }
            }
            if let definition {
                Text(definition)
                    .font(Theme.display(15, relativeTo: .subheadline))
                    .foregroundStyle(Theme.fg)
                    .multilineTextAlignment(.center)
                    .lineLimit(2)
                    .minimumScaleFactor(0.8)
                    .fixedSize(horizontal: false, vertical: true)
                    .padding(.horizontal, Theme.s)
                    .transition(reduceMotion ? .opacity : .opacity.combined(with: .offset(y: 6)))
                    // The quote card already reads this out.
                    .accessibilityHidden(true)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 2)
        .animation(.easeOut(duration: 0.5).delay(0.3), value: definition)
        // The cards are a fixed size, so their text stops growing before it would clip.
        .dynamicTypeSize(...DynamicTypeSize.xLarge)
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Clues")
        .onAppear {
            dealt = true
            if let free = cards.first, free.id == 0 { announce(free.say) }
        }
        .onChange(of: room.hints.count) { old, new in
            // Say what was just turned over.
            guard new > old, let card = cards.first(where: { $0.id == new }) else { return }
            announce(card.say)
        }
    }

    private func announce(_ text: String) {
        AccessibilityNotification.Announcement(text).post()
    }
}

// MARK: Playground: the clue capsule and the bulb

/// What the capsule says: an icon or a letter in the purple circle, a title
/// and a smaller note.
private struct ClueTag: Equatable {
    var symbol: String?
    var letter: String?
    var title: String
    var note: String

    init?(_ room: RoomState, cards: [ClueCard]) {
        // The free clue if there is one, else the first hint.
        guard let face = cards.first(where: { $0.id <= 1 && $0.face != nil })?.face else { return nil }
        switch face {
        case .topic(let symbol, let title, let note):
            self.init(symbol: symbol, letter: nil, title: title, note: note)
        case .startsWith(let letter, let note):
            self.init(symbol: nil, letter: letter, title: "Starts with \(letter)", note: note)
        case .letter(let letter, let note):
            // A thread with no starting clue: the first hint is the word type and its first letter.
            guard room.clue == nil else { return nil }
            self.init(symbol: nil, letter: letter, title: "Starts with \(letter)", note: note)
        case .quote:
            return nil
        }
    }

    private init(symbol: String?, letter: String?, title: String, note: String) {
        self.symbol = symbol
        self.letter = letter
        self.title = title
        self.note = note
    }
}

private struct PlayClueRow: View {
    let game: GameModel
    let onGiveUp: (() -> Void)?

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var nudges = 0

    private var room: RoomState { game.room }
    private var left: Int { max(0, 3 - room.hints.count) }

    /// Letters the hints have placed, for the capsule: the board shows them faintly in their spots.
    private var placed: [RevealedHint] {
        room.hints.enumerated().compactMap { index, hint in
            guard hint.letter != nil else { return nil }
            // The first hint of a thread with no clue is already the capsule's title.
            return index == 0 && room.clue == nil ? nil : hint
        }
    }

    var body: some View {
        let cards = ClueCard.deck(for: room)
        let tag = ClueTag(room, cards: cards)
        let definition = room.hints.count > 1 ? room.hints[1].text : nil

        HStack(alignment: .center, spacing: Theme.s) {
            if !game.isSolo { TurnButtons(game: game) }
            Group {
                if let tag {
                    capsule(tag, definition: definition)
                        .phaseAnimator([0, 1, 0], trigger: room.hints.count) { view, phase in
                            // The web's tagBoing when a hint lands on it.
                            view.scaleEffect(reduceMotion ? 1 : 1 + 0.12 * phase)
                                .rotationEffect(.degrees(reduceMotion ? 0 : -1.5 * phase))
                        } animation: { _ in .spring(response: 0.28, dampingFraction: 0.5) }
                } else if let definition {
                    capsule(nil, definition: definition)
                }
            }
            .frame(maxWidth: .infinity)
            bulb
        }
        .frame(maxWidth: .infinity, minHeight: 53)
        // The capsule is one line and a note: very large type would push the tower off screen.
        .dynamicTypeSize(...DynamicTypeSize.xLarge)
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Clues")
        .onAppear {
            if let free = cards.first, free.id == 0 { announce(free.say) }
        }
        .onChange(of: room.hints.count) { old, new in
            guard new > old, let card = cards.first(where: { $0.id == new }) else { return }
            announce(card.say)
        }
        .task(id: left > 0 && !reduceMotion) {
            // The bulb wiggles now and then while there is a hint to take.
            guard left > 0, !reduceMotion else { return }
            try? await Task.sleep(for: .seconds(5))
            while !Task.isCancelled {
                nudges += 1
                try? await Task.sleep(for: .seconds(7))
            }
        }
    }

    private func capsule(_ tag: ClueTag?, definition: String?) -> some View {
        // The word type and the definition share the second line.
        let second = [tag?.note ?? "", definition ?? ""].filter { !$0.isEmpty }.joined(separator: " · ")
        let said = [tag.map { $0.note.isEmpty ? $0.title : "\($0.title), \($0.note)" }, definition].compactMap(\.self).joined(separator: ". ")
        return HStack(spacing: 10) {
            Group {
                if let letter = tag?.letter {
                    Text(letter).font(Theme.letter(20))
                } else {
                    Image(systemName: tag?.symbol ?? "quote.opening").font(.system(size: 18, weight: .bold))
                }
            }
            .foregroundStyle(.white)
            .frame(width: 38, height: 38)
            .background(Circle().fill(Theme.Play.purple))
            .accessibilityHidden(true)

            VStack(alignment: .leading, spacing: 0) {
                if let tag {
                    Text(tag.title)
                        .font(Theme.text(18, .semibold))
                        .foregroundStyle(Theme.fg)
                        .lineLimit(1)
                        .minimumScaleFactor(0.7)
                }
                if !second.isEmpty {
                    Text(second)
                        .font(Theme.text(14, relativeTo: .subheadline))
                        .foregroundStyle(tag == nil ? Theme.fg : Theme.secondary)
                        .lineLimit(2)
                        .minimumScaleFactor(0.8)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(said)

            ForEach(placed, id: \.tier) { hint in
                BlockFace(letter: hint.letter ?? "", kind: .correct, side: 28)
                    .accessibilityElement()
                    .accessibilityLabel(hint.text)
            }
        }
        .padding(.leading, 6)
        .padding(.trailing, 16)
        .padding(.vertical, 6)
        .frame(minHeight: 50)
        .background(RoundedRectangle(cornerRadius: 25, style: .continuous).fill(Theme.surface))
        .background(RoundedRectangle(cornerRadius: 25, style: .continuous).fill(Theme.Play.lift).offset(y: 3))
        .padding(.bottom, 3)
    }

    @ViewBuilder private var bulb: some View {
        if left > 0 {
            let tier = SheetCopy.hintTier(room.hints.count + 1, in: room)
            Button { game.hint() } label: {
                ZStack {
                    Image(systemName: "lightbulb.fill").foregroundStyle(Theme.Play.yellow)
                    Image(systemName: "lightbulb").foregroundStyle(Theme.Play.yellowInk)
                }
                .font(.system(size: 22, weight: .semibold))
            }
            .buttonStyle(ThickEdgeButtonStyle(fill: Theme.surface, edge: Theme.Play.lift, radius: 24, depth: 4, height: 48, width: 48))
            .overlay(alignment: .topTrailing) {
                Text("\(left)")
                    .font(Theme.letter(14))
                    .foregroundStyle(.white)
                    .frame(minWidth: 23, minHeight: 23)
                    .background(Capsule().fill(Theme.Play.purple))
                    .offset(x: 4, y: -4)
                    .contentTransition(.numericText(countsDown: true))
                    .animation(Theme.spring, value: left)
                    .accessibilityHidden(true)
            }
            .keyframeAnimator(initialValue: 0.0, trigger: nudges) { view, angle in
                view.rotationEffect(.degrees(angle))
            } keyframes: { _ in
                CubicKeyframe(-9, duration: 0.2)
                CubicKeyframe(8, duration: 0.2)
                CubicKeyframe(-4, duration: 0.2)
                CubicKeyframe(0, duration: 0.2)
            }
            .disabled(game.isBusy)
            .accessibilityLabel("Hint: \(tier.label)")
            .accessibilityValue("\(left) of 3 left")
            .accessibilityHint(tier.detail)
        } else if let onGiveUp {
            Button(action: onGiveUp) {
                Image(systemName: "flag.fill").font(.system(size: 19, weight: .bold))
            }
            .buttonStyle(ThickEdgeButtonStyle(fill: Theme.surface, edge: Theme.Play.lift, radius: 24, depth: 4, height: 48, width: 48))
            .accessibilityLabel("Give up")
            .accessibilityHint("No hints left")
        }
    }

    private func announce(_ text: String) {
        AccessibilityNotification.Announcement(text).post()
    }
}

// MARK: One card

private struct ClueCardView: View {
    let card: ClueCard
    let turnOver: () -> Void
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let up = card.face != nil
        Group {
            if card.id == 0 {
                front
            } else if reduceMotion {
                ZStack {
                    if up { front.transition(.opacity) } else { back.transition(.opacity) }
                }
            } else {
                Turnover(angle: up ? 0 : 180, front: front, back: back)
            }
        }
        .animation(reduceMotion ? .easeInOut(duration: 0.25) : .timingCurve(0.16, 1, 0.3, 1, duration: 0.65), value: up)
    }

    @ViewBuilder private var front: some View {
        if let face = card.face {
            ClueFace(face: face)
                .accessibilityElement(children: .ignore)
                .accessibilityLabel(card.say)
                .accessibilityAddTraits(.isImage)
        }
    }

    private var back: some View {
        Button(action: turnOver) {
            VStack(spacing: 2) {
                Image(systemName: "lightbulb")
                    .font(.system(size: 15, weight: .medium))
                if card.isNext {
                    Text("Hint").font(Theme.text(11, .semibold, relativeTo: .caption2))
                }
            }
            .foregroundStyle(card.isNext ? Theme.fg : Theme.tertiary.opacity(0.55))
            .frame(width: ClueMetrics.width, height: ClueMetrics.height)
            .background(cardShape.fill(Theme.surface))
            .overlay {
                if card.isNext {
                    cardShape.strokeBorder(Theme.gradient, lineWidth: 1.5)
                } else {
                    cardShape.strokeBorder(Theme.tileEmptyBorder, style: StrokeStyle(lineWidth: 1.5, dash: [4, 3]))
                }
            }
            .contentShape(cardShape)
        }
        .buttonStyle(CardPressStyle())
        .disabled(!card.isNext)
        // The waiting cards sit slightly fanned, like a hand.
        .rotationEffect(.degrees(Double(card.id - 2) * 2))
        .accessibilityLabel(card.say)
    }
}

private var cardShape: RoundedRectangle {
    RoundedRectangle(cornerRadius: ClueMetrics.radius, style: .continuous)
}

private struct CardPressStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.94 : 1)
            .animation(.easeOut(duration: 0.1), value: configuration.isPressed)
    }
}

/// Turns a card about its vertical axis and swaps faces as it passes edge-on.
private struct Turnover<Front: View, Back: View>: View, Animatable {
    /// 180 is face down, 0 is face up.
    var angle: Double
    let front: Front
    let back: Back

    var animatableData: Double {
        get { angle }
        set { angle = newValue }
    }

    var body: some View {
        // The back turns away to edge-on, then the front turns in from there,
        // so a card at rest is never rotated (or mirrored) at all.
        let showsBack = angle > 90
        ZStack {
            if showsBack {
                back.transition(.identity)
            } else {
                front.transition(.identity)
            }
        }
        .rotation3DEffect(.degrees(showsBack ? angle - 180 : angle), axis: (x: 0, y: 1, z: 0), perspective: 0.4)
        // A small lift at the middle of the turn.
        .scaleEffect(1 + 0.12 * sin(angle * .pi / 180))
    }
}

/// The face of a card that has been turned over.
private struct ClueFace: View {
    let face: ClueCard.Face

    var body: some View {
        switch face {
        case .topic(let symbol, let title, let note):
            wide(title: title, note: note) {
                Image(systemName: symbol).font(.system(size: 17, weight: .semibold))
            }
        case .startsWith(let letter, let note):
            wide(title: "Starts with \(letter)", note: note) {
                Text(letter).font(Theme.letter(19))
            }
        case .letter(let letter, let note):
            // Green keeps its board meaning: this letter, this spot.
            VStack(spacing: 0) {
                Text(letter).font(Theme.letter(21))
                Text(note)
                    .font(Theme.text(11, .medium, relativeTo: .caption2))
                    .lineLimit(1)
                    .minimumScaleFactor(0.7)
                    .opacity(0.92)
            }
            .foregroundStyle(.white)
            .padding(.horizontal, 5)
            .frame(minWidth: ClueMetrics.width, minHeight: ClueMetrics.height)
            .frame(maxWidth: 76)
            .fixedSize()
            .background(cardShape.fill(Theme.tile(.correct)))
        case .quote:
            Image(systemName: "quote.opening")
                .font(.system(size: 17, weight: .bold))
                .foregroundStyle(.white)
                .frame(width: ClueMetrics.width, height: ClueMetrics.height)
                .background(cardShape.fill(Theme.gradient))
        }
    }

    private func wide(title: String, note: String, @ViewBuilder icon: () -> some View) -> some View {
        HStack(spacing: 10) {
            icon()
                .foregroundStyle(.white)
                .frame(width: 38, height: 38)
                .background(RoundedRectangle(cornerRadius: 9, style: .continuous).fill(Theme.gradient))
                .rotationEffect(.degrees(-5))
            VStack(alignment: .leading, spacing: 1) {
                Text(title)
                    .font(Theme.text(16, .semibold))
                    .foregroundStyle(Theme.fg)
                    .lineLimit(1)
                    .minimumScaleFactor(0.75)
                if !note.isEmpty {
                    Text(note)
                        .font(Theme.text(12, relativeTo: .caption))
                        .foregroundStyle(Theme.secondary)
                        .lineLimit(1)
                }
            }
        }
        .padding(.leading, 9)
        .padding(.trailing, Theme.m)
        .frame(height: ClueMetrics.height)
        .background(cardShape.fill(Theme.surface))
        .overlay(cardShape.strokeBorder(Theme.border, lineWidth: 1))
    }
}

#if DEBUG
#Preview("Playground clue and bulb") {
    VStack(spacing: Theme.l) {
        ClueDeck(game: .preview) {}
        ClueDeck(game: .preview(.previewSolo)) {}
    }
    .padding(12)
    .frame(maxHeight: .infinity)
    .brandBackground()
}

#Preview("Clues") {
    VStack(spacing: Theme.l) {
        ClueDeck(game: .preview)
        ClueDeck(game: .preview(.previewSolo))
            .environment(\.colorScheme, .dark)
    }
    .padding(12)
    .frame(maxHeight: .infinity)
    .brandBackground()
}
#endif
