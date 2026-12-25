import SwiftUI

// The sheets that set up a game from Home. Each one builds a request, hands
// it to the router and closes when the game opens.

enum RoomKind: Hashable {
    case duo, group
}

/// The twist on a room. Raw copy from the web game's lobby.
private enum Twist: Hashable {
    case classic, thread, insider

    var title: String {
        switch self {
        case .classic: "Classic"
        case .thread: "The Thread"
        case .insider: "The Insider"
        }
    }

    var glyph: String {
        switch self {
        case .classic: "square.grid.3x3.fill"
        case .thread: "chart.bar.fill"
        case .insider: "eye.fill"
        }
    }

    var note: String {
        switch self {
        case .classic: "One word a round, with no guess limit."
        case .thread: "5 words, 4 to 8 letters, one hidden theme. Name it for +2."
        case .insider: "One player secretly knows the word. Spot them for points. Needs 3 or more players."
        }
    }
}

// MARK: Solo

struct SoloSetupSheet: View {
    @Environment(Router.self) private var router
    @Environment(Profile.self) private var profile

    @State private var twist = Twist.classic
    @State private var length = 5
    @State private var ladder = true
    @State private var hard = false
    /// Decided once, so the field doesn't vanish at the first letter typed.
    @State private var asksName = Profile.shared.cleanName.isEmpty

    var body: some View {
        SetupSheet(title: "Solo", cta: twist == .thread ? "Start a thread" : "Start playing", detents: [.fraction(0.75), .large]) {
            await router.start(CreateRoomRequest(mode: .solo, maxPlayers: 1, player1Name: profile.displayName,
                                                 wordLength: length, progressiveMode: ladder, hardMode: hard,
                                                 threadMode: twist == .thread, startClue: profile.startClue))
        } content: {
            if asksName { ProfileNameField(placeholder: "You") }
            WordOptions(twists: [.classic, .thread], twist: $twist, length: $length, ladder: $ladder, hard: $hard)
        }
    }
}

// MARK: Online room

struct RoomSetupSheet: View {
    let kind: RoomKind

    @Environment(Router.self) private var router
    @Environment(Profile.self) private var profile
    @Environment(HunchBrain.self) private var brain

    @State private var count = 3
    @State private var twist = Twist.classic
    @State private var length = 5
    @State private var ladder = true
    @State private var hard = false
    @State private var timer = true
    @State private var asksName = Profile.shared.cleanName.isEmpty

    private var players: Int { kind == .duo ? 2 : count }

    private var cta: String {
        switch twist {
        case .insider: "Create a \(players)-player Insider room"
        case .thread: "Create a thread room"
        case .classic: kind == .duo ? "Create a duo room" : "Create a \(players)-player room"
        }
    }

    var body: some View {
        SetupSheet(title: kind == .duo ? "Play with a friend" : "Group game", cta: cta, detents: [.large]) {
            let name = profile.cleanName
            await router.start(CreateRoomRequest(mode: .online, maxPlayers: players, player1Name: name.isEmpty ? "Player 1" : name,
                                                 wordLength: length, progressiveMode: ladder, hardMode: hard,
                                                 threadMode: twist == .thread, insiderMode: twist == .insider,
                                                 turnTimer: timer, startClue: profile.startClue))
        } content: {
            if asksName { ProfileNameField(placeholder: "e.g. Alex") }
            if kind == .group {
                VStack(alignment: .leading, spacing: Theme.s) {
                    SectionLabel(title: "Players", trailing: "\(count) players")
                    CountPicker(range: 3...8, count: $count)
                }
            }
            WordOptions(twists: kind == .group ? [.classic, .thread, .insider] : [.classic, .thread],
                        twist: $twist, length: $length, ladder: $ladder, hard: $hard)
            ToggleCard(title: "Turn timer", detail: "60s a turn at 4 letters, up to 2 min at 8", isOn: $timer)
        }
        .onChange(of: count) { old, new in
            if Theme.isPlay { brain.groupSizeChanged(more: new > old) }
        }
    }
}

// MARK: Pass and play

struct PassAndPlaySheet: View {
    @Environment(Router.self) private var router
    @Environment(Profile.self) private var profile
    @Environment(HunchBrain.self) private var brain

    @State private var count = 2
    @State private var names: [String] = [Profile.shared.cleanName] + Array(repeating: "", count: 7)
    @State private var twist = Twist.classic
    @State private var length = 5
    @State private var ladder = true
    @State private var hard = false

    private var cta: String {
        if twist == .thread { return "Start a thread" }
        return count == 2 ? "Start a duo" : "Start a \(count)-player game"
    }

    var body: some View {
        SetupSheet(title: "Pass and play", cta: cta, detents: [.large]) {
            let cleaned = names.prefix(count).map(Profile.clean)
            // The first seat is you: keep the name for next time.
            if profile.cleanName.isEmpty, let mine = cleaned.first, !mine.isEmpty { profile.name = mine }
            let seats = cleaned.enumerated().map { $1.isEmpty ? "Player \($0 + 1)" : $1 }
            await router.start(CreateRoomRequest(mode: .local, maxPlayers: count, playerNames: seats,
                                                 wordLength: length, progressiveMode: ladder, hardMode: hard,
                                                 threadMode: twist == .thread, startClue: profile.startClue))
        } content: {
            VStack(alignment: .leading, spacing: Theme.s) {
                SectionLabel(title: "Players", trailing: "\(count) players")
                CountPicker(range: 2...8, count: $count)
                Grid(horizontalSpacing: Theme.s, verticalSpacing: Theme.s) {
                    ForEach(Array(stride(from: 0, to: count, by: 2)), id: \.self) { first in
                        GridRow {
                            seatField(first)
                            if first + 1 < count { seatField(first + 1) } else { Color.clear.frame(height: 1) }
                        }
                    }
                }
                .padding(.top, Theme.xs)
            }
            WordOptions(twists: [.classic, .thread], twist: $twist, length: $length, ladder: $ladder, hard: $hard)
        }
        .onChange(of: count) { old, new in
            if Theme.isPlay { brain.groupSizeChanged(more: new > old) }
        }
    }

    private func seatField(_ index: Int) -> some View {
        NameField(text: $names[index], placeholder: "Player \(index + 1)", seat: index)
            .accessibilityLabel("Player \(index + 1) name")
    }
}

// MARK: Join

struct JoinSheet: View {
    /// Asked for from "No code?": Home starts a random match once this sheet has closed.
    var onRandom: (() -> Void)?

    @Environment(Router.self) private var router
    @Environment(Profile.self) private var profile
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    private var dismiss = SheetCloser()

    /// What the server says about the code that's typed in.
    private enum Lookup: Equatable {
        case idle, loading
        case open(String)
        case blocked(String)
    }

    @State private var code: String
    @State private var lookup = Lookup.idle
    @State private var error: String?
    @State private var shakes = 0
    @State private var detent: PresentationDetent
    @FocusState private var codeFocused: Bool
    @FocusState private var nameFocused: Bool

    /// Room codes never use I, O, 0 or 1.
    private static let alphabet = Set("ABCDEFGHJKLMNPQRSTUVWXYZ23456789")
    private static let length = 6

    init(code: String?, onRandom: (() -> Void)? = nil) {
        let start = Self.roomCode(from: code ?? "")
        self.onRandom = onRandom
        _code = State(initialValue: start)
        // An invite only needs a tap; typing a code needs room for the keyboard.
        _detent = State(initialValue: start.count == Self.length && !Profile.shared.cleanName.isEmpty ? .medium : .large)
    }

    /// The code in whatever was typed or pasted, including a whole invite link.
    static func roomCode(from raw: String) -> String {
        var text = raw
        if let marker = raw.range(of: "room=", options: .caseInsensitive) {
            text = String(raw[marker.upperBound...].prefix { $0 != "&" && $0 != "#" })
        } else if raw.contains("://") {
            return ""
        }
        return String(text.uppercased().filter(alphabet.contains).prefix(length))
    }

    private var isComplete: Bool { code.count == Self.length }

    var body: some View {
        SetupSheet(title: "Join a room", cta: "Join room", detents: [.medium, .large], selection: $detent) {
            await submit()
        } content: {
            VStack(alignment: .leading, spacing: Theme.s) {
                SectionLabel(title: "Room code from your friend")
                codeBoxes
                status
            }
            VStack(alignment: .leading, spacing: Theme.s) {
                SectionLabel(title: "Your name")
                NameField(text: profileName, placeholder: "e.g. Maya", seat: nil, focus: $nameFocused)
                    .submitLabel(.join)
                    .onSubmit { Task { await submit() } }
            }
            if let onRandom {
                Button {
                    onRandom()
                    dismiss()
                } label: {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("No code?").font(Theme.bodyStrong).foregroundStyle(Theme.fg)
                        Text("Play someone random instead").font(Theme.caption).foregroundStyle(Theme.secondary)
                    }
                    .padding(Theme.m)
                    .frame(maxWidth: .infinity, minHeight: Theme.tap, alignment: .leading)
                    .overlay(RoundedRectangle(cornerRadius: Theme.isPlay ? Theme.radiusSmall : 14, style: .continuous)
                        .strokeBorder(Theme.border, style: StrokeStyle(lineWidth: 1.5, dash: [5, 4])))
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
            }
        }
        .onAppear {
            if !isComplete { codeFocused = true } else if profile.cleanName.isEmpty { nameFocused = true }
        }
        .onChange(of: codeFocused || nameFocused) { _, typing in
            if typing { detent = .large }
        }
        .onChange(of: code) { old, new in
            error = nil
            // Typing or pasting the last character is the go-ahead, if we know who's joining.
            if new.count == Self.length, old.count < Self.length, !profile.cleanName.isEmpty {
                Task { await submit() }
            }
        }
        .task(id: code) { await look() }
        .onDisappear { router.pendingJoin = nil }
    }

    private var profileName: Binding<String> {
        @Bindable var profile = profile
        return $profile.name
    }

    // MARK: Code

    /// Six of the game's tiles, driven by a real text field laid invisibly over
    /// them so the keyboard, paste and dictation all work as usual.
    private var codeBoxes: some View {
        let letters = Array(code)
        let active = codeFocused ? min(letters.count, Self.length - 1) : nil
        return HStack(spacing: 6) {
            ForEach(0..<Self.length, id: \.self) { index in
                let letter = index < letters.count ? String(letters[index]) : ""
                if Theme.isPlay {
                    // A typed letter is a white block on its edge; an empty place is a hollow in the board.
                    let shape = RoundedRectangle(cornerRadius: 10, style: .continuous)
                    Text(letter)
                        .font(Theme.mono(26, relativeTo: .title))
                        .minimumScaleFactor(0.6)
                        .foregroundStyle(Theme.Play.ink)
                        .frame(maxWidth: .infinity, minHeight: 56)
                        .background(shape.fill(letter.isEmpty ? Theme.Play.board : Theme.Play.typed))
                        .overlay(shape.strokeBorder(index == active ? Theme.Play.purple : .clear, lineWidth: 3))
                        .background(shape.fill(letter.isEmpty ? .clear : Theme.Play.typedEdge).offset(y: 4))
                        .padding(.bottom, 4)
                } else {
                    Text(letter)
                        .font(Theme.mono(26, relativeTo: .title))
                        .minimumScaleFactor(0.6)
                        .foregroundStyle(Theme.fg)
                        .frame(maxWidth: .infinity, minHeight: 56)
                        .background(RoundedRectangle(cornerRadius: Theme.tileRadius).fill(Theme.surface))
                        .overlay(RoundedRectangle(cornerRadius: Theme.tileRadius)
                            .strokeBorder(index == active ? AnyShapeStyle(Theme.gradient)
                                          : AnyShapeStyle(letter.isEmpty ? Theme.tileEmptyBorder : Theme.tileTypedBorder), lineWidth: 2))
                }
            }
        }
        .accessibilityHidden(true)
        .keyframeAnimator(initialValue: CGFloat.zero, trigger: reduceMotion ? 0 : shakes) { boxes, x in
            boxes.offset(x: x)
        } keyframes: { _ in
            KeyframeTrack {
                LinearKeyframe(-8, duration: 0.06)
                LinearKeyframe(8, duration: 0.08)
                LinearKeyframe(-5, duration: 0.08)
                LinearKeyframe(5, duration: 0.08)
                LinearKeyframe(0, duration: 0.06)
            }
        }
        .overlay {
            TextField("", text: Binding(get: { code }, set: { code = Self.roomCode(from: $0) }))
                .focused($codeFocused)
                .textInputAutocapitalization(.characters)
                .autocorrectionDisabled()
                .keyboardType(.asciiCapable)
                .submitLabel(.next)
                .onSubmit { nameFocused = true }
                .foregroundStyle(.clear)
                .tint(.clear)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .contentShape(Rectangle())
                .accessibilityLabel("Room code")
                .accessibilityValue(code.isEmpty ? "Empty" : code.map(String.init).joined(separator: " "))
                .accessibilityHint("Six letters and numbers")
        }
    }

    @ViewBuilder
    private var status: some View {
        Group {
            if let error {
                Text(error).foregroundStyle(Theme.danger)
            } else {
                switch lookup {
                case .idle: Text("K7M9P2, or paste the invite link").foregroundStyle(Theme.tertiary)
                case .loading: Text("Loading room details…").foregroundStyle(Theme.secondary)
                case .open(let line): Text(line).foregroundStyle(Theme.secondary)
                case .blocked(let line): Text(line).foregroundStyle(Theme.danger)
                }
            }
        }
        .font(Theme.caption)
        .fixedSize(horizontal: false, vertical: true)
        .frame(minHeight: 18, alignment: .topLeading)
    }

    /// Who is in the room, or why it can't be joined.
    private func look() async {
        guard isComplete else {
            lookup = .idle
            return
        }
        lookup = .loading
        do {
            let room = try await GameAPI.room(code, token: nil)
            lookup = describe(room)
        } catch {
            guard !Task.isCancelled else { return }
            let reason = error as? GameError ?? .network
            lookup = reason.isRoomGone ? .blocked("That room has closed. Start a new game") : .idle
        }
    }

    private func describe(_ room: RoomState) -> Lookup {
        // A seat saved on this device gets back in whatever the room looks like.
        if RoomSessions.seat(room.code) == nil {
            switch room.mode {
            case .solo: return .blocked("That code is for a solo game")
            case .local: return .blocked("That code is for a local Pass & Play match")
            case .online: break
            }
            if room.players.count >= room.maxPlayers {
                return .blocked("Room \(room.code) is full (\(room.maxPlayers) players)")
            }
        }
        let names = room.players.map(\.name)
        let seats = "\(room.players.count)/\(room.maxPlayers)"
        switch names.count {
        case 0: return .open("Room \(room.code) · \(seats)")
        case 1: return .open("\(names[0]) is waiting · \(seats)")
        default: return .open("\(names.formatted(.list(type: .and))) are playing · \(seats)")
        }
    }

    private func submit() async {
        guard !router.isBusy else { return }
        guard isComplete else {
            fail("Enter the 6-character room code")
            codeFocused = true
            return
        }
        let name = profile.cleanName
        guard await router.join(code: code, name: name.isEmpty ? "Player 2" : name) else {
            // The router reports failures as a toast; here it belongs under the code.
            let text = router.notice?.text ?? "Couldn't open that room"
            router.notice = nil
            fail(text)
            return
        }
    }

    private func fail(_ text: String) {
        error = text
        shakes += 1
        FX.play(.invalid)
    }
}

// MARK: Quick match

/// Looks for a random opponent. Takes over the screen until one turns up or you cancel.
struct QuickMatchView: View {
    enum Alternative { case invite, solo }

    /// Chosen when nobody turns up: Home opens that setup once this has closed.
    var onAlternative: ((Alternative) -> Void)?

    @Environment(Router.self) private var router
    @Environment(Profile.self) private var profile
    @Environment(HunchBrain.self) private var brain
    @Environment(\.dismiss) private var dismiss
    @Environment(\.scenePhase) private var phase
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    @State private var ticket: String?
    @State private var online: Int?
    @State private var opponent: String?
    @State private var isSlow = false
    @State private var started = Date.now

    private static let poll = Duration.seconds(2)
    /// After this long the screen offers something else to do while it keeps looking.
    private static let slowAfter: TimeInterval = 25

    init(onAlternative: ((Alternative) -> Void)? = nil) {
        self.onAlternative = onAlternative
    }

    private var isLive: Bool { phase != .background }

    var body: some View {
        Group {
            if Theme.isPlay { meadow } else { page }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .brandBackground()
        // Hunch and his bubble stand in the upper sky: clear the sun and the clouds out of it.
        .worldQuiet(true)
        .animation(reduceMotion ? nil : Theme.easeOut, value: opponent)
        .animation(reduceMotion ? nil : Theme.easeOut, value: isSlow)
        .task(id: isLive) {
            guard isLive else { return }
            await search()
        }
        // A ticket goes stale after 10 seconds unpolled; give it back straight away instead.
        .onChange(of: isLive) { _, live in
            if !live { stop() }
        }
        .onAppear {
            if Theme.isPlay { brain.sheetOpened(.match) }
        }
        .onDisappear {
            stop()
            if Theme.isPlay { brain.sheetClosed() }
        }
    }

    /// Playground: Hunch on WHO? in the sky, the words on a card, the buttons
    /// along the bottom. The top scrolls if the screen is too short for it all.
    private var meadow: some View {
        ScrollView {
            VStack(spacing: Theme.m) {
                HunchStage(rows: HunchStage.word("WHO?"), label: "Who?", brain: brain, block: 40, hunch: 52, headroom: 72)
                    .accessibilityHidden(opponent != nil)
                VStack(spacing: Theme.s) {
                    if opponent == nil {
                        ProgressView()
                            .tint(Theme.Play.purple)
                            .accessibilityHidden(true)
                    }
                    Text(title)
                        .font(Theme.display(26, relativeTo: .title))
                        .foregroundStyle(Theme.fg)
                        .multilineTextAlignment(.center)
                        .accessibilityAddTraits(.isHeader)
                    Text(detail)
                        .font(Theme.body)
                        .foregroundStyle(Theme.secondary)
                        .multilineTextAlignment(.center)
                        .fixedSize(horizontal: false, vertical: true)
                    if opponent == nil {
                        HStack(spacing: 6) {
                            Circle().fill(Theme.tile(.correct)).frame(width: 7, height: 7)
                            Text(onlineText).font(Theme.captionStrong).foregroundStyle(Theme.secondary)
                        }
                        .padding(.top, Theme.xs)
                        .accessibilityElement(children: .combine)
                    }
                }
                .padding(Theme.m)
                .frame(maxWidth: .infinity)
                .card()
            }
            .padding(.horizontal, Theme.l)
            .padding(.vertical, Theme.m)
        }
        .scrollBounceBehavior(.basedOnSize)
        .defaultScrollAnchor(.center, for: .alignment)
        .safeAreaInset(edge: .bottom, spacing: 0) {
            VStack(spacing: Theme.s) {
                if isSlow, opponent == nil, let onAlternative {
                    HStack(spacing: Theme.s) {
                        Button("Invite a friend") { leave(for: .invite, onAlternative) }.buttonStyle(.outline)
                        Button("Play solo") { leave(for: .solo, onAlternative) }.buttonStyle(.outline)
                    }
                }
                // One slot that never moves: the way out, then the game it found.
                if opponent == nil {
                    Button("Cancel") {
                        stop()
                        dismiss()
                    }
                    .buttonStyle(.outlineLarge)
                } else {
                    Button {} label: {
                        HStack(spacing: Theme.s) {
                            ProgressView().tint(Theme.Play.yellowInk)
                            Text("Starting your game")
                        }
                    }
                    .buttonStyle(.primaryLarge)
                    .allowsHitTesting(false)
                }
            }
            .padding(.horizontal, Theme.l)
            .padding(.top, Theme.s)
            .padding(.bottom, Theme.s)
        }
    }

    private var page: some View {
        VStack(spacing: Theme.l) {
            Spacer()
            SearchingTiles(found: opponent != nil, animated: !reduceMotion)
            VStack(spacing: Theme.s) {
                Text(title)
                    .font(Theme.display(30, relativeTo: .largeTitle))
                    .foregroundStyle(Theme.fg)
                    .multilineTextAlignment(.center)
                    .accessibilityAddTraits(.isHeader)
                Text(detail)
                    .font(Theme.body)
                    .foregroundStyle(Theme.secondary)
                    .multilineTextAlignment(.center)
                    .fixedSize(horizontal: false, vertical: true)
            }
            if opponent == nil {
                HStack(spacing: 6) {
                    Circle().fill(Theme.tile(.correct)).frame(width: 7, height: 7)
                    Text(onlineText).font(Theme.caption).foregroundStyle(Theme.secondary)
                }
                .padding(.horizontal, 12)
                .padding(.vertical, 6)
                .chip()
                .accessibilityElement(children: .combine)
            }
            Spacer()
            if isSlow, opponent == nil, let onAlternative {
                HStack(spacing: Theme.s) {
                    Button("Invite a friend") { leave(for: .invite, onAlternative) }.buttonStyle(.outline)
                    Button("Play solo") { leave(for: .solo, onAlternative) }.buttonStyle(.outline)
                }
            }
            // One slot that never moves: the search, then the game it found.
            if opponent == nil {
                Button {} label: {
                    HStack(spacing: Theme.s) {
                        ProgressView()
                        Text("Looking")
                    }
                }
                .buttonStyle(.outlineLarge)
                .disabled(true)
                .accessibilityHidden(true)
            } else {
                Button {} label: {
                    HStack(spacing: Theme.s) {
                        ProgressView().tint(Theme.bg)
                        Text("Starting your game")
                    }
                }
                .buttonStyle(.primaryLarge)
                .allowsHitTesting(false)
            }
            Button("Cancel") {
                stop()
                dismiss()
            }
            .buttonStyle(.ghost)
            .opacity(opponent == nil ? 1 : 0)
            .disabled(opponent != nil)
        }
        .padding(Theme.l)
    }

    private var title: String {
        if let opponent { return "You're playing \(opponent)" }
        return isSlow ? "No one's free just yet" : "Finding you an opponent…"
    }

    private var detail: String {
        if opponent != nil { return "A duo, turn by turn." }
        return isSlow ? "Still looking. Or invite a friend, or play solo while you wait."
                      : "You'll be paired with the next person who's looking. A duo, turn by turn."
    }

    private var onlineText: String {
        guard let online else { return "Checking who's online" }
        let others = online - 1
        if others <= 0 { return "Just you right now" }
        return "\(others) \(others == 1 ? "other" : "others") online"
    }

    private func search() async {
        let name = profile.cleanName.isEmpty ? "Player" : profile.cleanName
        var misses = 0
        started = .now
        while !Task.isCancelled, opponent == nil {
            do {
                let reply = try await GameAPI.match(name: name, ticket: ticket)
                misses = 0
                if let count = reply.online { online = count }
                if reply.status == "matched", let code = reply.code, let token = reply.playerToken {
                    ticket = nil
                    found(reply.opponent ?? "a new player", code: code, token: token)
                    return
                }
                ticket = reply.ticket
            } catch {
                if Task.isCancelled { return }
                misses += 1
                if misses >= 3 {
                    router.notice = Toast(text: "Couldn't reach matchmaking")
                    dismiss()
                    return
                }
            }
            if Date.now.timeIntervalSince(started) >= Self.slowAfter { isSlow = true }
            try? await Task.sleep(for: Self.poll)
        }
    }

    /// The server hands a match over once, so this runs on its own task: nothing
    /// that happens to the view can drop it half way.
    private func found(_ name: String, code: String, token: String) {
        opponent = name
        FX.play(.matched)
        Task {
            try? await Task.sleep(for: .seconds(1.2))
            await router.enter(code: code, token: token)
            dismiss()
        }
    }

    private func leave(for choice: Alternative, _ handler: (Alternative) -> Void) {
        handler(choice)
        stop()
        dismiss()
    }

    private func stop() {
        guard let waiting = ticket else { return }
        ticket = nil
        Task { await GameAPI.cancelMatch(ticket: waiting) }
    }
}

/// The wordmark's first five tiles, turning over one after another while the search runs.
private struct SearchingTiles: View {
    let found: Bool
    let animated: Bool

    private static let tiles: [(String, TileStatus)] = [("G", .correct), ("U", .absent), ("E", .present), ("S", .correct), ("S", .correct)]
    private static let step = 0.42

    var body: some View {
        Group {
            if found || !animated {
                row(lit: found ? Self.tiles.count : 0, allCorrect: found)
            } else {
                TimelineView(.periodic(from: .now, by: Self.step)) { context in
                    // Lights one more tile each beat, holds a beat when full, then starts over.
                    let beat = Int(context.date.timeIntervalSinceReferenceDate / Self.step) % (Self.tiles.count + 2)
                    row(lit: min(beat, Self.tiles.count), allCorrect: false)
                }
            }
        }
        .accessibilityHidden(true)
    }

    private func row(lit: Int, allCorrect: Bool) -> some View {
        HStack(spacing: 6) {
            ForEach(Array(Self.tiles.enumerated()), id: \.offset) { index, tile in
                MiniTile(letter: tile.0, status: index < lit ? (allCorrect ? .correct : tile.1) : nil, size: 52)
                    .scaleEffect(animated && index == lit - 1 && !allCorrect ? 1.08 : 1)
                    .animation(animated ? Theme.spring : nil, value: lit)
            }
        }
    }
}

// MARK: Shared pieces

/// The frame every setup sheet shares: a title, scrolling options, and one
/// button pinned to the bottom. Closes itself when the game opens.
private struct SetupSheet<Content: View>: View {
    let title: String
    let cta: String
    let detents: Set<PresentationDetent>
    var selection: Binding<PresentationDetent>?
    let action: () async -> Void
    @ViewBuilder let content: Content

    @Environment(Router.self) private var router
    private var dismiss = SheetCloser()

    init(title: String, cta: String, detents: Set<PresentationDetent>, selection: Binding<PresentationDetent>? = nil,
         action: @escaping () async -> Void, @ViewBuilder content: () -> Content) {
        self.title = title
        self.cta = cta
        self.detents = detents
        self.selection = selection
        self.action = action
        self.content = content()
    }

    var body: some View {
        let inGame = router.game != nil
        Group {
            if Theme.isPlay { card } else { sheet }
        }
        .modifier(Detents(detents: detents, selection: selection))
        .onChange(of: inGame) { _, open in
            if open { dismiss() }
        }
    }
}

extension SetupSheet {
    /// Playground: the insides of a bottom card. The title is centred, clear of
    /// the card's own close button, and the card is only as tall as its options.
    private var card: some View {
        GameSheetScaffold {
            Text(title)
                .font(Theme.display(26, relativeTo: .title2))
                .foregroundStyle(Theme.fg)
                .multilineTextAlignment(.center)
                .frame(maxWidth: .infinity)
                .padding(.horizontal, 44)
                .accessibilityAddTraits(.isHeader)
            VStack(alignment: .leading, spacing: Theme.l) { content }
                .padding(.top, Theme.xs)
        } bar: {
            Button {
                Task { await action() }
            } label: {
                if router.isBusy {
                    ProgressView().tint(Theme.Play.yellowInk)
                } else {
                    Text(cta)
                }
            }
            .buttonStyle(.primaryLarge)
            .disabled(router.isBusy)
        }
    }

    private var sheet: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Theme.l) {
                HStack {
                    Text(title)
                        .font(Theme.heading)
                        .foregroundStyle(Theme.fg)
                        .accessibilityAddTraits(.isHeader)
                    Spacer()
                    CircleButton(systemImage: "xmark", label: "Close") { dismiss() }
                }
                content
            }
            .padding(.horizontal, Theme.m)
            .padding(.top, Theme.l)
            .padding(.bottom, Theme.m)
        }
        .scrollDismissesKeyboard(.interactively)
        .safeAreaInset(edge: .bottom, spacing: 0) {
            Button {
                Task { await action() }
            } label: {
                if router.isBusy {
                    ProgressView().tint(Theme.bg)
                } else {
                    Text(cta)
                }
            }
            .buttonStyle(.primaryLarge)
            .disabled(router.isBusy)
            .padding(.horizontal, Theme.m)
            .padding(.top, 10)
            .padding(.bottom, Theme.s)
            .background(Theme.bg)
        }
    }
}

/// A system sheet's detents, grabber and ground. Paper only.
private struct Detents: ViewModifier {
    let detents: Set<PresentationDetent>
    let selection: Binding<PresentationDetent>?

    func body(content: Content) -> some View {
        if Theme.isPlay {
            // On a Playground card, which dresses itself: sheet dressing here would reach the cover it is shown in.
            content
        } else if let selection {
            content.presentationDetents(detents, selection: selection)
                .presentationDragIndicator(.visible)
                .presentationBackground(Theme.bg)
        } else {
            content.presentationDetents(detents)
                .presentationDragIndicator(.visible)
                .presentationBackground(Theme.bg)
        }
    }
}

private struct SectionLabel: View {
    let title: String
    var trailing: String?

    var body: some View {
        HStack(alignment: .firstTextBaseline) {
            Text(title).eyebrow()
            Spacer()
            if let trailing {
                Text(trailing).font(Theme.caption).foregroundStyle(Theme.secondary)
            }
        }
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isHeader)
    }
}

/// Twist, word length, Ladder up and Hard mode: the options every new game shares.
private struct WordOptions: View {
    let twists: [Twist]
    @Binding var twist: Twist
    @Binding var length: Int
    @Binding var ladder: Bool
    @Binding var hard: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: Theme.s) {
            SectionLabel(title: "Twist")
            HStack(spacing: Theme.s) {
                ForEach(twists, id: \.self) { option in
                    OptionCard(isSelected: twist == option, label: option.title) {
                        twist = option
                    } content: {
                        VStack(spacing: 6) {
                            Image(systemName: option.glyph).font(.system(size: 16, weight: .semibold))
                            Text(option.title).font(Theme.text(14, .semibold)).lineLimit(1).minimumScaleFactor(0.8)
                        }
                        .padding(.vertical, 12)
                    }
                }
            }
            Text(twist.note)
                .font(Theme.caption)
                .foregroundStyle(Theme.secondary)
                .fixedSize(horizontal: false, vertical: true)
        }
        // The Thread sets its own lengths, 4 to 8.
        if twist != .thread {
            VStack(alignment: .leading, spacing: Theme.s) {
                SectionLabel(title: "Word length", trailing: "\(length) letters · \(Rules.lengthNames[length] ?? "")")
                HStack(spacing: 6) {
                    ForEach(Rules.lengths, id: \.self) { option in
                        OptionCard(isSelected: length == option, label: "\(option) letters, \(Rules.lengthNames[option] ?? "")") {
                            length = option
                        } content: {
                            VStack(spacing: 2) {
                                Text("\(option)").font(Theme.text(17, .semibold))
                                Text(Rules.lengthNames[option] ?? "")
                                    .font(Theme.text(11, relativeTo: .caption2))
                                    .foregroundStyle(Theme.secondary)
                                    .lineLimit(1)
                                    .minimumScaleFactor(0.7)
                            }
                            .padding(.vertical, 8)
                            .padding(.horizontal, 2)
                        }
                    }
                }
            }
            ToggleCard(title: "Ladder up", detail: "Add a letter every round, 4 → 8", isOn: $ladder)
        }
        ToggleCard(title: "Hard mode", detail: "Revealed letters must be reused", isOn: $hard)
    }
}

/// Player count, one pill a number.
private struct CountPicker: View {
    let range: ClosedRange<Int>
    @Binding var count: Int

    var body: some View {
        HStack(spacing: 6) {
            ForEach(Array(range), id: \.self) { option in
                OptionCard(isSelected: count == option, label: "\(option) players") {
                    count = option
                } content: {
                    Text("\(option)").font(Theme.text(16, .semibold))
                }
            }
        }
    }
}

/// A choice among a few: the chosen one wears the brand gradient as its border.
private struct OptionCard<Content: View>: View {
    let isSelected: Bool
    let label: String
    let action: () -> Void
    @ViewBuilder let content: Content

    var body: some View {
        Button {
            guard !isSelected else { return }
            FX.play(.tap)
            action()
        } label: {
            content
                .foregroundStyle(Theme.fg)
                .frame(maxWidth: .infinity, minHeight: Theme.tap)
                .surfaceCard(radius: Theme.radiusSmall, selected: isSelected)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
        .accessibilityAddTraits(isSelected ? .isSelected : [])
    }
}

/// A setting with a line about it and the game's own switch.
struct ToggleCard: View {
    let title: String
    let detail: String?
    @Binding var isOn: Bool
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        Button {
            FX.play(.tap)
            isOn.toggle()
        } label: {
            HStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(title).font(Theme.text(15, .medium)).foregroundStyle(Theme.fg)
                    if let detail {
                        Text(detail)
                            .font(Theme.caption)
                            .foregroundStyle(Theme.secondary)
                            .multilineTextAlignment(.leading)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                }
                Spacer(minLength: Theme.s)
                if Theme.isPlay {
                    PlaySwitch(isOn: isOn, width: 46, height: 28)
                } else {
                    Capsule()
                        .fill(isOn ? Theme.fg : Theme.surface2)
                        .overlay(Capsule().strokeBorder(isOn ? .clear : Theme.border, lineWidth: 1))
                        .frame(width: 44, height: 26)
                        .overlay(alignment: isOn ? .trailing : .leading) {
                            Circle()
                                .fill(isOn ? Theme.bg : .white)
                                .frame(width: 20, height: 20)
                                .shadow(color: .black.opacity(0.2), radius: 1.5, y: 1)
                                .padding(3)
                        }
                        .animation(reduceMotion ? nil : Theme.spring, value: isOn)
                }
            }
            .padding(.horizontal, 14)
            .padding(.vertical, 12)
            .frame(maxWidth: .infinity, minHeight: Theme.tap, alignment: .leading)
            .surfaceCard(radius: 14)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(title)
        .accessibilityHint(detail ?? "")
        .accessibilityValue(isOn ? "On" : "Off")
        .accessibilityAddTraits(.isToggle)
    }
}

/// A name, kept to the server's 20 characters. `seat` adds that player's colour dot.
private struct NameField: View {
    @Binding var text: String
    let placeholder: String
    let seat: Int?
    /// Set when the sheet needs to move the cursor here itself.
    var focus: FocusState<Bool>.Binding?
    @FocusState private var ownFocus: Bool
    @Environment(HunchBrain.self) private var brain

    private var isFocused: Bool { focus?.wrappedValue ?? ownFocus }

    var body: some View {
        if Theme.isPlay { block } else { field }
    }

    /// Playground: a white piece on its edge, with the Hunch whose name it is.
    private var block: some View {
        HStack(spacing: Theme.s) {
            HunchView(mood: isFocused ? .happy : .idle, tint: HunchBrain.tint(forPlayer: seat ?? 0), hat: .bare, size: 20, still: true)
            TextField(placeholder, text: $text)
                .font(Theme.body)
                .foregroundStyle(Theme.fg)
                .textInputAutocapitalization(.words)
                .autocorrectionDisabled()
                .textContentType(.givenName)
                .focused(focus ?? $ownFocus)
        }
        .padding(.horizontal, 12)
        .frame(minHeight: 50)
        .thickCard(radius: Theme.radiusSmall, selected: isFocused)
        .onChange(of: text) { _, new in
            if new.count > Rules.maxName { text = String(new.prefix(Rules.maxName)) }
            if isFocused { brain.nameTyped() }
        }
        // Hunch asks who you are, and says hello when you have told him.
        .onChange(of: isFocused) { _, focused in
            if focused { brain.nameFieldFocused(name: text) } else { brain.nameEntered(text) }
        }
    }

    private var field: some View {
        HStack(spacing: Theme.s) {
            if let seat {
                Circle().fill(Theme.player(seat)).frame(width: 10, height: 10).accessibilityHidden(true)
            }
            TextField(placeholder, text: $text)
                .font(Theme.body)
                .foregroundStyle(Theme.fg)
                .textInputAutocapitalization(.words)
                .autocorrectionDisabled()
                .textContentType(.givenName)
                .focused(focus ?? $ownFocus)
        }
        .padding(.horizontal, 14)
        .frame(minHeight: 48)
        .background(RoundedRectangle(cornerRadius: Theme.radiusSmall, style: .continuous).fill(Theme.surface))
        .overlay(RoundedRectangle(cornerRadius: Theme.radiusSmall, style: .continuous)
            .strokeBorder(isFocused ? Theme.purple.opacity(0.7) : Theme.border, lineWidth: isFocused ? 2 : 1))
        .onChange(of: text) { _, new in
            if new.count > Rules.maxName { text = String(new.prefix(Rules.maxName)) }
        }
    }
}

/// Asks who is playing, in the sheets that open before a name was ever saved.
private struct ProfileNameField: View {
    let placeholder: String
    @Environment(Profile.self) private var profile

    var body: some View {
        @Bindable var profile = profile
        VStack(alignment: .leading, spacing: Theme.s) {
            SectionLabel(title: "Your name")
            NameField(text: $profile.name, placeholder: placeholder, seat: nil)
        }
    }
}

// MARK: Previews

#Preview("Solo") {
    Color.clear.brandBackground().playCard(isPresented: .constant(true)) { SoloSetupSheet() }
        .environment(Router()).environment(Profile.shared).environment(StatsStore.shared).environment(HunchBrain())
}

#Preview("Group room") {
    Color.clear.brandBackground().playCard(isPresented: .constant(true)) { RoomSetupSheet(kind: .group) }
        .environment(Router()).environment(Profile.shared).environment(StatsStore.shared).environment(HunchBrain())
}

#Preview("Pass and play") {
    Color.clear.brandBackground().playCard(isPresented: .constant(true)) { PassAndPlaySheet() }
        .environment(Router()).environment(Profile.shared).environment(StatsStore.shared).environment(HunchBrain())
}

#Preview("Join") {
    Color.clear.brandBackground().playCard(isPresented: .constant(true)) { JoinSheet(code: nil) }
        .environment(Router()).environment(Profile.shared).environment(StatsStore.shared).environment(HunchBrain())
}

#Preview("Quick match") {
    QuickMatchView()
        .environment(Router()).environment(Profile.shared).environment(StatsStore.shared).environment(HunchBrain())
}
