import SwiftUI
import UIKit
import CoreImage.CIFilterBuiltins

// The sheets the game screen presents over the board: give up, word length,
// invite and in-game settings. The round-end sheet is in RoundEndSheet.swift.
// Each one is the content of a `.sheet` and sets its own detents and chrome.
// In Playground the same content goes on a bottom card over the scene: there
// it sizes itself to what it holds and closes through `closeCard`.

// MARK: Shared chrome

extension View {
    /// Sheet dressing. A sheet built on `GameSheetScaffold` opens at the height
    /// of its own content in place of the medium detent, so nothing is cut off.
    func gameSheetChrome(_ detents: Set<PresentationDetent>) -> some View {
        modifier(GameSheetChrome(detents: detents))
    }
}

extension View {
    /// The ground of a system sheet: Paper's page with its glow. Playground
    /// keeps the meadow for whole screens, so a sheet there gets the lilac of
    /// its cards and no words end up on the sky.
    func sheetGround() -> some View {
        background {
            if Theme.isPlay { Theme.bg.ignoresSafeArea() } else { BrandBackground() }
        }
    }
}

/// The height a scaffolded sheet needs to show everything: content plus action bar.
private struct SheetFitKey: PreferenceKey {
    static let defaultValue: CGFloat = 0
    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) { value = max(value, nextValue()) }
}

private struct GameSheetChrome: ViewModifier {
    let detents: Set<PresentationDetent>
    @State private var fit: CGFloat = 0

    private var resolved: Set<PresentationDetent> {
        guard fit > 0 else { return detents }
        var set = detents
        set.remove(.medium)
        set.insert(.height(fit))
        return set
    }

    func body(content: Content) -> some View {
        if Theme.isPlay {
            // On a Playground card, which dresses itself: sheet dressing here would reach the cover it is shown in.
            content
        } else {
            content
                .onPreferenceChange(SheetFitKey.self) { fit = $0.rounded(.up) }
                .presentationDetents(resolved)
                .presentationDragIndicator(.visible)
                .presentationBackground(Theme.bg)
        }
    }
}

/// Written out by hand: `@Entry` warns about closures, which it cannot compare.
private nonisolated struct CloseCardKey: EnvironmentKey {
    static var defaultValue: (() -> Void)? { nil }
}

extension EnvironmentValues {
    /// Set by whatever puts a view on a Playground bottom card, so the view
    /// can close the card. Nil on a system sheet, where `dismiss` does it.
    var closeCard: (() -> Void)? {
        get { self[CloseCardKey.self] }
        set { self[CloseCardKey.self] = newValue }
    }
}

/// Closes whatever a sheet's content is shown on: the Playground card when it
/// is on one, the system sheet otherwise. Keep one as a property and call it.
///
/// A card is an overlay, not a presentation, so `dismiss` there would close
/// the screen underneath (the whole game). Hosts of a card must set `closeCard`.
struct SheetCloser: DynamicProperty {
    @Environment(\.dismiss) private var dismiss
    @Environment(\.closeCard) private var closeCard

    func callAsFunction() {
        if let closeCard { closeCard() } else { dismiss() }
    }
}

/// Scrolling content over a bar of actions pinned to the bottom of the sheet.
/// In Playground it is as tall as its content, and scrolls only when the card
/// it is on has less room than that.
struct GameSheetScaffold<Content: View, Bar: View>: View {
    var alignment: HorizontalAlignment = .leading
    @ViewBuilder let content: Content
    @ViewBuilder let bar: Bar
    @State private var contentHeight: CGFloat = 0
    @State private var barHeight: CGFloat = 0

    var body: some View {
        if Theme.isPlay { card } else { sheet }
    }

    private var card: some View {
        VStack(spacing: 0) {
            ScrollView {
                VStack(alignment: alignment, spacing: 14) { content }
                    .frame(maxWidth: .infinity, alignment: Alignment(horizontal: alignment, vertical: .top))
                    .padding(.horizontal, 18)
                    .padding(.top, 22)
                    // Room for the last card's thick edge.
                    .padding(.bottom, Theme.m)
                    .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { contentHeight = $0 }
            }
            .scrollBounceBehavior(.basedOnSize)
            .scrollFade()
            .scrollDismissesKeyboard(.interactively)
            .frame(idealHeight: contentHeight > 0 ? contentHeight : nil, maxHeight: contentHeight > 0 ? contentHeight : nil)
            VStack(spacing: Theme.s) { bar }
                .padding(.horizontal, 18)
                .padding(.top, 10)
                .padding(.bottom, Theme.s)
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { barHeight = $0 }
        }
        // The card it is on fits this exactly when there is room.
        .playCardFit(contentHeight > 0 ? contentHeight + barHeight : 0)
    }

    private var sheet: some View {
        ScrollView {
            VStack(alignment: alignment, spacing: 14) { content }
                .frame(maxWidth: .infinity, alignment: Alignment(horizontal: alignment, vertical: .top))
                .padding(.horizontal, 20)
                .padding(.top, 30)
                .padding(.bottom, Theme.m)
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { contentHeight = $0 }
        }
        .scrollBounceBehavior(.basedOnSize)
        .safeAreaInset(edge: .bottom, spacing: 0) {
            VStack(spacing: Theme.s) { bar }
                .padding(.horizontal, 20)
                .padding(.top, 12)
                .padding(.bottom, Theme.s)
                .background(Theme.bg)
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { barHeight = $0 }
        }
        .preference(key: SheetFitKey.self, value: contentHeight > 0 ? contentHeight + barHeight : 0)
    }
}

/// Words the sheets share: counts, hint tiers and the texts people send.
enum SheetCopy {
    static func count(_ number: Int, _ one: String, _ many: String? = nil) -> String {
        "\(number) \(number == 1 ? one : many ?? one + "s")"
    }

    static func times(_ number: Int) -> String {
        switch number {
        case 1: "once"
        case 2: "twice"
        default: "\(number) times"
        }
    }

    /// "Maya", "Maya and Sam", "Maya, Sam and Jo".
    static func list(_ names: [String]) -> String {
        guard names.count > 1, let last = names.last else { return names.first ?? "" }
        return names.dropLast().joined(separator: ", ") + " and " + last
    }

    /// What hint `number` (1 to 3) gives in this room.
    static func hintTier(_ number: Int, in room: RoomState) -> (label: String, detail: String) {
        let isThread = room.thread != nil
        switch number {
        case 1 where room.clue != nil:
            return isThread ? ("Last letter", "The letter it ends with") : ("First letter", "The letter it starts with")
        case 1:
            return isThread ? ("Word type", "What sort of word, and its first letter") : ("Category", "The kind of thing it is")
        case 2:
            return ("Clue", "A short definition of the word")
        default:
            return ("A letter", "One letter placed on the board for you")
        }
    }

    /// The finished round as coloured squares, without the word.
    static func roundSummary(_ room: RoomState) -> String {
        let names = room.players.map(\.name)
        let roster = names.joined(separator: names.count == 2 ? " vs " : " · ")
        let outcome = if room.status == .won {
            "Solved by \(room.winner?.name ?? "the team") in \(count(room.guesses.count, "attempt"))"
        } else {
            "Revealed"
        }
        let rows = room.guesses.enumerated().map { index, guess in
            let squares = guess.evaluation.map { status in
                switch status {
                case .correct: "🟩"
                case .present: "🟨"
                case .absent: "⬛"
                }
            }.joined()
            return "\(index + 1). [\(guess.playerName.prefix(1).uppercased())] \(squares)"
        }
        return (["Guesswork · Round \(room.roundNumber) (\(room.wordLength) letters)", "\(roster) · \(outcome)", ""]
                + rows + [Config.publicSite.absoluteString]).joined(separator: "\n")
    }

    /// The first two lines of an invite: who is asking, and the pitch.
    static func invitePitch(_ room: RoomState, from name: String?) -> String {
        let host = name.flatMap { $0.isEmpty ? nil : $0 } ?? "A friend"
        var what = room.maxPlayers == 2 ? "a duo" : "a \(room.maxPlayers)-player game"
        var pitch = "We take turns on one board, no guess limit. Think you can crack it first?"
        if room.insiderMode {
            what += " of The Insider"
            pitch = "One of us secretly knows the word. Can you spot who?"
        } else if room.thread != nil {
            what += " of The Thread"
            pitch = "Five words, one hidden theme. Can you name it first?"
        }
        return "\(host) invited you to \(what) on Guesswork 🟩🟨⬛\n\(pitch)"
    }

    /// The whole invite, with the link and the code, for copying.
    static func inviteMessage(_ room: RoomState, from name: String?) -> String {
        [invitePitch(room, from: name), "Join: \(Config.inviteURL(code: room.code).absoluteString)",
         "Room code: \(room.code)"].joined(separator: "\n")
    }
}

// MARK: Give up

/// Before the word is revealed: offers the next hint first.
struct GiveUpSheet: View {
    let game: GameModel
    private var dismiss = SheetCloser()

    init(game: GameModel) {
        self.game = game
    }

    private var room: RoomState { game.room }
    private var hintsLeft: Int { max(0, 3 - room.hintsRevealed) }

    private var explanation: String {
        var text = hintsLeft > 0
            ? "You still have \(SheetCopy.count(hintsLeft, "hint")). One might be all it takes."
            : "You've used all three hints. Revealing the word ends this round."
        if game.isOnline, room.players.count > 1 { text += " This ends the round for everyone in the room." }
        return text
    }

    var body: some View {
        GameSheetScaffold(alignment: .center) {
            TileWord(word: String(repeating: " ", count: room.wordLength), status: nil, size: 30)
                .accessibilityHidden(true)
            Text("Give up on this word?")
                .font(Theme.display(28))
                .foregroundStyle(Theme.fg)
                .multilineTextAlignment(.center)
            Text(explanation)
                .font(Theme.body)
                .foregroundStyle(Theme.secondary)
                .multilineTextAlignment(.center)
            if hintsLeft > 0 { nextHint }
        } bar: {
            if hintsLeft > 0 {
                Button(hintsLeft == 1 ? "Use my last hint" : "Use a hint instead") {
                    game.hint()
                    dismiss()
                }
                .buttonStyle(.primaryLarge)
                Button(action: reveal) {
                    Text("Give up and reveal").foregroundStyle(Theme.danger)
                }
                .buttonStyle(.outline)
            } else {
                Button("Reveal the word", action: reveal).buttonStyle(.primaryLarge)
            }
            Button("Keep guessing") { dismiss() }.buttonStyle(.ghost)
        }
        .disabled(game.isBusy)
        .gameSheetChrome([.medium, .large])
        // Someone else ended the round while this was open.
        .onChange(of: room.status) { _, status in
            if status != .playing { dismiss() }
        }
    }

    private var nextHint: some View {
        let number = room.hintsRevealed + 1
        let tier = SheetCopy.hintTier(number, in: room)
        return HStack(spacing: 12) {
            Text("\(number)")
                .font(Theme.letter(15))
                .foregroundStyle(Theme.fg)
                .frame(width: 32, height: 32)
                .background(Circle().fill(Theme.surface2))
            VStack(alignment: .leading, spacing: 2) {
                Text("Next: \(tier.label)").font(Theme.bodyStrong).foregroundStyle(Theme.fg)
                Text(tier.detail).font(Theme.caption).foregroundStyle(Theme.secondary)
            }
            Spacer(minLength: 0)
            Image(systemName: "lock.fill").font(.footnote).foregroundStyle(Theme.tertiary)
        }
        .padding(12)
        .surfaceCard(radius: Theme.radiusSmall)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Hint \(number), \(tier.label). \(tier.detail)")
    }

    private func reveal() {
        game.giveUp()
        dismiss()
    }
}

// MARK: Word length

/// Four to eight letters. Switches the round before its first guess, or
/// starts the next round at the picked length once this one is over.
struct WordLengthSheet: View {
    let game: GameModel
    private var dismiss = SheetCloser()

    init(game: GameModel) {
        self.game = game
    }

    private var room: RoomState { game.room }

    private enum Mode { case thread, voting, open, locked, next }

    private var mode: Mode {
        if room.thread != nil { return .thread }
        if room.status != .playing { return room.insider?.phase == "vote" ? .voting : .next }
        return room.guesses.isEmpty ? .open : .locked
    }

    private var explanation: String {
        switch mode {
        case .thread: "A thread sets its own lengths: five words, from 4 letters up to 8."
        case .voting: "Vote for the Insider first, then pick the next length."
        case .open: "Pick a length for this round."
        case .locked: "Locked after the first guess. You can pick the next length when the round ends."
        case .next: "Pick a length and the next round starts with it."
        }
    }

    var body: some View {
        // Playground centres a card's title, as the web does.
        GameSheetScaffold(alignment: Theme.isPlay ? .center : .leading) {
            Text("Word length").font(Theme.display(28)).foregroundStyle(Theme.fg)
                .accessibilityAddTraits(.isHeader)
            Text(explanation).font(Theme.body).foregroundStyle(Theme.secondary)
                .multilineTextAlignment(Theme.isPlay ? .center : .leading)
            VStack(spacing: Theme.s) {
                ForEach(Rules.lengths, id: \.self) { length in
                    row(length)
                }
            }
        } bar: {
            EmptyView()
        }
        .gameSheetChrome([.medium, .large])
    }

    private func row(_ length: Int) -> some View {
        let isCurrent = length == room.wordLength
        let canPick = (mode == .open && !isCurrent || mode == .next) && room.availableLengths.contains(length) && !game.isBusy
        return Button {
            FX.play(.tap)
            if mode == .next { game.next(wordLength: length) } else { game.update(RoomSettings(wordLength: length)) }
            dismiss()
        } label: {
            HStack(spacing: 12) {
                if Theme.isPlay {
                    BlockFace(letter: "\(length)", kind: isCurrent ? .purple : .typed, side: 36)
                } else {
                    Text("\(length)")
                        .font(Theme.letter(17))
                        .foregroundStyle(isCurrent ? Theme.bg : Theme.fg)
                        .frame(width: 36, height: 36)
                        .background(RoundedRectangle(cornerRadius: 10, style: .continuous).fill(isCurrent ? Theme.fg : Theme.surface2))
                }
                VStack(alignment: .leading, spacing: 1) {
                    Text(Rules.lengthNames[length] ?? "\(length) letters").font(Theme.bodyStrong).foregroundStyle(Theme.fg)
                    Text("\(length) letters").font(Theme.caption).foregroundStyle(Theme.secondary)
                }
                Spacer(minLength: 0)
                if isCurrent {
                    Image(systemName: "checkmark").font(.body.weight(.semibold))
                        .foregroundStyle(Theme.isPlay ? Theme.Play.purple : Theme.fg)
                }
            }
            .padding(.horizontal, 12)
            .frame(minHeight: 56)
            .surfaceCard(radius: Theme.radiusSmall, selected: isCurrent)
            .opacity(canPick || isCurrent ? 1 : 0.4)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .disabled(!canPick)
        .accessibilityLabel("\(length) letters, \(Rules.lengthNames[length] ?? "")")
        .accessibilityAddTraits(isCurrent ? .isSelected : [])
    }
}

// MARK: Invite

/// The room code in the game's own tiles, a link to send, and a code to scan.
struct InviteSheet: View {
    let game: GameModel
    @State private var copied = false
    @State private var toast: Toast?
    @State private var qr: CGImage?

    private var room: RoomState { game.room }
    private var link: URL { Config.inviteURL(code: room.code) }
    private var myName: String? { room.player(game.playerId)?.name }

    var body: some View {
        GameSheetScaffold(alignment: .center) {
            Text("Invite your players")
                .font(Theme.display(28))
                .foregroundStyle(Theme.fg)
                .multilineTextAlignment(.center)
                .accessibilityAddTraits(.isHeader)
            Text("Send it anywhere. They join with their own name, and turns go round live.")
                .font(Theme.body)
                .foregroundStyle(Theme.secondary)
                .multilineTextAlignment(.center)
            codeButton
            if let qr { scanCard(qr) }
            players
        } bar: {
            ShareLink(item: link, subject: Text("Play Guesswork with me"),
                      message: Text(SheetCopy.invitePitch(room, from: myName) + "\nRoom code: \(room.code)")) {
                Label("Share invite", systemImage: "square.and.arrow.up")
            }
            .buttonStyle(.primaryLarge)
            Button {
                UIPasteboard.general.string = SheetCopy.inviteMessage(room, from: myName)
                FX.play(.tap)
                toast = Toast(text: "Invite copied")
            } label: {
                Label("Copy invite", systemImage: "doc.on.doc")
            }
            .buttonStyle(.outline)
        }
        .toast($toast)
        .gameSheetChrome([.medium, .large])
        .task { qr = Self.qrCode(link.absoluteString) }
        .task(id: copied) {
            guard copied else { return }
            try? await Task.sleep(for: .seconds(1.8))
            if !Task.isCancelled { copied = false }
        }
    }

    private var codeButton: some View {
        Button {
            UIPasteboard.general.string = room.code
            FX.play(.tap)
            copied = true
        } label: {
            VStack(spacing: Theme.s) {
                HStack(spacing: 5) {
                    ForEach(Array(room.code.enumerated()), id: \.offset) { index, letter in
                        MiniTile(letter: String(letter), status: [.correct, .present, .absent][index % 3], size: 44)
                    }
                }
                Label(copied ? "Copied" : "Tap to copy", systemImage: copied ? "checkmark" : "doc.on.doc")
                    .font(Theme.captionStrong)
                    .foregroundStyle(copied ? Theme.fg : Theme.secondary)
                    .contentTransition(.opacity)
            }
            .padding(.vertical, Theme.s)
            .frame(maxWidth: .infinity)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .animation(Theme.quick, value: copied)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Room code \(room.code.map(String.init).joined(separator: " "))")
        .accessibilityValue(copied ? "Copied" : "")
        .accessibilityHint("Copies the code")
        .accessibilityAddTraits(.isButton)
    }

    /// Always ink on paper, in dark mode too, so any camera reads it.
    private func scanCard(_ image: CGImage) -> some View {
        HStack(spacing: Theme.m) {
            Image(decorative: image, scale: 1)
                .renderingMode(.template)
                .interpolation(.none)
                .resizable()
                .scaledToFit()
                .foregroundStyle(Theme.fg)
                .frame(width: 112, height: 112)
                .padding(10)
                .background(RoundedRectangle(cornerRadius: Theme.radiusSmall, style: .continuous).fill(Theme.bg))
                .environment(\.colorScheme, .light)
                .accessibilityHidden(true)
            VStack(alignment: .leading, spacing: Theme.xs) {
                Text("In the same room?").font(Theme.bodyStrong).foregroundStyle(Theme.fg)
                Text("Point a camera at this to join.").font(Theme.caption).foregroundStyle(Theme.secondary)
            }
            Spacer(minLength: 0)
        }
        .padding(12)
        .surfaceCard(radius: Theme.radius)
        .accessibilityElement(children: .combine)
    }

    private var players: some View {
        VStack(alignment: .leading, spacing: Theme.s) {
            Text("Players \(room.players.count)/\(room.maxPlayers)").eyebrow()
            ForEach(room.players) { player in
                HStack(spacing: 10) {
                    PlayerBadge(name: player.name, index: player.index, size: 32)
                    Text(player.name).font(Theme.bodyStrong).foregroundStyle(Theme.fg).lineLimit(1)
                    if player.index == 0 {
                        Text("Host")
                            .font(Theme.eyebrow)
                            .foregroundStyle(.white)
                            .padding(.horizontal, 8)
                            .padding(.vertical, 2)
                            .background(Capsule().fill(Theme.gradient))
                    }
                    Spacer(minLength: 0)
                    Text(player.connected ? "Here" : "Away").font(Theme.caption).foregroundStyle(Theme.secondary)
                }
                .padding(.horizontal, 12)
                .frame(minHeight: 52)
                .surfaceCard(radius: Theme.radiusSmall, selected: player.id == game.playerId)
                .accessibilityElement(children: .combine)
            }
            ForEach(0..<max(0, room.maxPlayers - room.players.count), id: \.self) { _ in
                HStack(spacing: 10) {
                    Image(systemName: "person.fill")
                        .font(.footnote)
                        .foregroundStyle(Theme.tertiary)
                        .frame(width: 32, height: 32)
                        .background(Circle().fill(Theme.surface2))
                    Text("Waiting for a player").font(Theme.body).foregroundStyle(Theme.tertiary)
                    Spacer(minLength: 0)
                }
                .padding(.horizontal, 12)
                .frame(minHeight: 52)
                .overlay(RoundedRectangle(cornerRadius: Theme.radiusSmall, style: .continuous)
                    .strokeBorder(Theme.border, style: StrokeStyle(lineWidth: 1.5, dash: [5, 4])))
                .accessibilityElement(children: .combine)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.top, Theme.s)
    }

    /// The link as a QR code with a clear background, one pixel per module.
    private static func qrCode(_ text: String) -> CGImage? {
        let code = CIFilter.qrCodeGenerator()
        code.message = Data(text.utf8)
        code.correctionLevel = "M"
        let mask = CIFilter.falseColor()
        mask.inputImage = code.outputImage
        mask.color0 = .black
        mask.color1 = .clear
        guard let image = mask.outputImage else { return nil }
        return CIContext().createCGImage(image, from: image.extent)
    }
}

// MARK: Settings

/// Settings while a game is on: the room's rules, this device, and names.
struct GameSettingsSheet: View {
    let game: GameModel
    private var dismiss = SheetCloser()
    @Bindable private var profile = Profile.shared

    init(game: GameModel) {
        self.game = game
    }

    private var room: RoomState { game.room }
    /// Hard mode can come off at any time but only go on before a guess.
    private var hardModeLocked: Bool { !room.hardMode && room.status == .playing && !room.guesses.isEmpty }
    private var hardModeNote: String {
        hardModeLocked ? "Letters you've found must be used again. It can only be switched on before the first guess."
                       : "Letters you've found must be used again."
    }
    /// Whose names can be changed here: everyone's on a shared phone, yours otherwise.
    private var named: [PublicPlayer] { room.players.filter { game.isLocal || $0.id == game.playerId } }

    var body: some View {
        if Theme.isPlay { menu } else { form }
    }

    /// Playground's Menu: the same settings as thick cards on the lilac card,
    /// under the two looks.
    private var menu: some View {
        GameSheetScaffold(alignment: .center) {
            Text("Menu")
                .font(Theme.display(26, relativeTo: .title2))
                .foregroundStyle(Theme.fg)
                .accessibilityAddTraits(.isHeader)
            LookPicker()
            group("This room") {
                if room.thread == nil {
                    ToggleCard(title: "Ladder up", detail: "Each round adds a letter, up to 8.",
                               isOn: setting(\.progressiveMode) { RoomSettings(progressiveMode: $0) })
                }
                ToggleCard(title: "Hard mode", detail: hardModeNote, isOn: setting(\.hardMode) { RoomSettings(hardMode: $0) })
                    .disabled(hardModeLocked)
                    .opacity(hardModeLocked ? 0.55 : 1)
                if game.isOnline {
                    ToggleCard(title: "Turn timer", detail: "60s a turn at 4 letters, up to 2 min at 8",
                               isOn: setting(\.turnTimer) { RoomSettings(turnTimer: $0) })
                }
                if room.daily == nil {
                    ToggleCard(title: "Starting clue", detail: "A free clue as each round begins. Mid-round, this starts from the next round.",
                               isOn: setting(\.startClue) { RoomSettings(startClue: $0) })
                }
            }
            .disabled(game.isBusy)
            group("This device") {
                ToggleCard(title: "High contrast", detail: "Orange and blue tiles in place of green and yellow.", isOn: $profile.highContrast)
                ToggleCard(title: "Sound", detail: nil, isOn: $profile.sound)
                ToggleCard(title: "Haptics", detail: nil, isOn: $profile.haptics)
                AmbienceControl()
                    .padding(.horizontal, 14)
                    .padding(.vertical, 12)
                    .surfaceCard(radius: 14)
            }
            group(game.isLocal ? "Names" : "Your name") {
                ForEach(named) { player in
                    PlayerNameField(game: game, player: player)
                        .padding(.horizontal, 12)
                        .padding(.vertical, 4)
                        .surfaceCard(radius: Theme.radiusSmall)
                }
            }
        } bar: {
            EmptyView()
        }
        .gameSheetChrome([.medium, .large])
    }

    private func group(_ title: String, @ViewBuilder rows: () -> some View) -> some View {
        VStack(alignment: .leading, spacing: Theme.s) {
            Text(title).eyebrow().accessibilityAddTraits(.isHeader)
            rows()
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.top, Theme.xs)
    }

    private var form: some View {
        NavigationStack {
            Form {
                Section("Look") {
                    LookPicker()
                        .listRowInsets(EdgeInsets())
                        .listRowBackground(Color.clear)
                }

                Section("This room") {
                    if room.thread == nil {
                        toggle("Ladder up", "Each round adds a letter, up to 8.",
                               isOn: setting(\.progressiveMode) { RoomSettings(progressiveMode: $0) })
                    }
                    toggle("Hard mode", hardModeNote, isOn: setting(\.hardMode) { RoomSettings(hardMode: $0) })
                        .disabled(hardModeLocked)
                    if game.isOnline {
                        toggle("Turn timer", "60s a turn at 4 letters, up to 2 min at 8",
                               isOn: setting(\.turnTimer) { RoomSettings(turnTimer: $0) })
                    }
                    if room.daily == nil {
                        toggle("Starting clue", "A free clue as each round begins. Mid-round, this starts from the next round.",
                               isOn: setting(\.startClue) { RoomSettings(startClue: $0) })
                    }
                }
                .disabled(game.isBusy)

                Section("This device") {
                    toggle("High contrast", "Orange and blue tiles in place of green and yellow.", isOn: $profile.highContrast)
                    toggle("Sound", nil, isOn: $profile.sound)
                    toggle("Haptics", nil, isOn: $profile.haptics)
                }

                Section(game.isLocal ? "Names" : "Your name") {
                    ForEach(named) { player in
                        PlayerNameField(game: game, player: player)
                    }
                }
            }
            .scrollContentBackground(.hidden)
            .background(Theme.bg)
            .navigationTitle("Settings")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { dismiss() }
                }
            }
        }
        .gameSheetChrome([.medium, .large])
    }

    /// A switch that shows the room's value and asks the server to change it.
    /// If the server says no, the room doesn't change and the switch falls back.
    private func setting(_ value: KeyPath<RoomState, Bool>, _ change: @escaping (Bool) -> RoomSettings) -> Binding<Bool> {
        Binding { room[keyPath: value] } set: { game.update(change($0)) }
    }

    private func toggle(_ title: String, _ detail: String?, isOn: Binding<Bool>) -> some View {
        Toggle(isOn: isOn) {
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(Theme.body).foregroundStyle(Theme.fg)
                if let detail {
                    Text(detail).font(Theme.caption).foregroundStyle(Theme.secondary)
                }
            }
        }
        .tint(Theme.tile(.correct))
        .listRowBackground(Theme.surface)
    }
}

/// One player's name, saved to the room on return.
private struct PlayerNameField: View {
    let game: GameModel
    let player: PublicPlayer
    @State private var name = ""
    @FocusState private var focused: Bool

    private var cleaned: String { Profile.clean(name) }
    private var changed: Bool { !cleaned.isEmpty && cleaned != player.name }

    var body: some View {
        HStack(spacing: 10) {
            PlayerBadge(name: name.isEmpty ? player.name : name, index: player.index)
            TextField(game.isLocal ? "Player \(player.index + 1)" : "Your name", text: $name)
                .font(Theme.body)
                .foregroundStyle(Theme.fg)
                .textInputAutocapitalization(.words)
                .autocorrectionDisabled()
                .submitLabel(.done)
                .focused($focused)
                .onSubmit(save)
                .accessibilityLabel(game.isLocal ? "Player \(player.index + 1)'s name" : "Your name")
            if changed {
                Button("Save", action: save)
                    .font(Theme.bodyStrong)
                    .disabled(game.isBusy)
            }
        }
        .frame(minHeight: Theme.tap)
        .listRowBackground(Theme.surface)
        .onAppear { name = player.name }
        .onChange(of: player.name) { _, new in
            if !focused { name = new }
        }
        .onChange(of: name) { _, new in
            if new.count > Rules.maxName { name = String(new.prefix(Rules.maxName)) }
        }
    }

    private func save() {
        focused = false
        guard changed else {
            name = player.name
            return
        }
        game.rename(cleaned, playerId: game.isLocal ? player.id : nil)
        // Your own name follows you into the next room.
        if !game.isLocal { Profile.shared.name = cleaned }
    }
}

// MARK: Previews

#if DEBUG
extension GameModel {
    /// A finished solo round, for previews. `edit` can rewrite the JSON first.
    static func sheetSample(_ edit: (String) -> String = { $0 }) -> GameModel {
        let json = """
        {"room":{"code":"PPHDN6","mode":"solo","maxPlayers":1,"wordLength":5,"progressiveMode":true,"hardMode":false,\
        "roundNumber":2,"status":"won","players":[{"id":"p1","name":"Sam","index":0,"score":2,"roundsWon":2,\
        "guessesCount":7,"connected":true,"awayMs":null,"stepAways":0}],"currentTurnIndex":0,"turnTimer":false,\
        "roundEndReason":null,"clock":null,"guesses":[{"id":"g1","word":"CRANE","evaluation":["absent","present",\
        "correct","absent","absent"],"playerId":"p1","playerName":"Sam","playerIndex":0,"attemptNumber":1,"timestamp":1},\
        {"id":"g2","word":"BOARD","evaluation":["correct","correct","correct","correct","correct"],"playerId":"p1",\
        "playerName":"Sam","playerIndex":0,"attemptNumber":2,"timestamp":2}],"hintsRevealed":1,"hints":[],\
        "winnerId":"p1","targetWord":"BOARD","puzzleMeta":{"category":"Home","pos":"Noun","hint":"A flat piece of wood."},\
        "history":[],"keyboardState":{},"availableLengths":[4,5,6,7,8],"thread":null,"daily":null,"insider":null,\
        "insiderMode":false,"startClue":true,"clue":null},"playerToken":"token","playerId":"p1"}
        """
        // The sample is fixed, so a failure here is a typo in this file.
        return GameModel(seat: try! JSONDecoder().decode(SeatResponse.self, from: Data(edit(json).utf8)))
    }

    static var sheetSamplePlaying: GameModel {
        sheetSample { $0.replacingOccurrences(of: "\"status\":\"won\"", with: "\"status\":\"playing\"")
            .replacingOccurrences(of: "\"mode\":\"solo\",\"maxPlayers\":1", with: "\"mode\":\"online\",\"maxPlayers\":4") }
    }
}

#Preview("Give up") {
    Color.clear.brandBackground().playCard(isPresented: .constant(true), sheet: .giveUp) { GiveUpSheet(game: .sheetSamplePlaying) }
        .environment(HunchBrain())
}

#Preview("Word length") {
    Color.clear.brandBackground().playCard(isPresented: .constant(true), sheet: .wordLength) { WordLengthSheet(game: .sheetSamplePlaying) }
        .environment(HunchBrain())
}

#Preview("Invite") {
    Color.clear.brandBackground().playCard(isPresented: .constant(true), sheet: .invite) { InviteSheet(game: .sheetSamplePlaying) }
        .environment(HunchBrain())
}

#Preview("Settings") {
    Color.clear.brandBackground().playCard(isPresented: .constant(true), sheet: .menu) { GameSettingsSheet(game: .sheetSamplePlaying) }
        .environment(HunchBrain())
}
#endif
