import SwiftUI

// The pieces above the board: who is playing and the score, the thread and
// insider strips, and the row that says whose turn it is and how long is left.

/// The turn clock in words and digits.
enum ClockText {
    /// "1:15". Rounds up, so the last second reads 0:01 and not 0:00.
    static func short(_ seconds: TimeInterval) -> String {
        let total = max(0, Int(seconds.rounded(.up)))
        let rest = total % 60
        return "\(total / 60):\(rest < 10 ? "0" : "")\(rest)"
    }

    /// "45 seconds left", for VoiceOver.
    static func spoken(_ seconds: TimeInterval) -> String {
        let total = max(0, Int(seconds.rounded(.up)))
        let minutes = total / 60
        let rest = total % 60
        var parts: [String] = []
        if minutes > 0 { parts.append("\(minutes) \(minutes == 1 ? "minute" : "minutes")") }
        if rest > 0 || minutes == 0 { parts.append("\(rest) \(rest == 1 ? "second" : "seconds")") }
        return parts.joined(separator: " ") + " left"
    }
}

extension PublicPlayer {
    /// Dropped off, or looking at something else for three seconds or more.
    var isAway: Bool { !connected || (awayMs ?? 0) >= 3000 }
    var awayLabel: String? { !connected ? "Offline" : (awayMs ?? 0) >= 3000 ? "Away" : nil }
}

extension GameModel {
    /// The player to act, once everyone is in and while the round is live.
    var activePlayer: PublicPlayer? {
        room.status == .playing && !room.isWaitingForPlayers ? room.currentPlayer : nil
    }

    /// Whether this device may rename that seat: anyone in pass and play, only yourself online.
    func canRename(_ player: PublicPlayer) -> Bool { isLocal || player.id == playerId }

    /// The name as the HUD shows it.
    func hudName(_ player: PublicPlayer) -> String {
        isOnline && player.id == playerId ? "\(player.name) (you)" : player.name
    }
}

// MARK: HUD

/// Solo: round, length and ladder. Two players: the duel capsule. More: the avatar strip.
/// While an online room is filling up, the waiting bar stands in for all of them.
struct GameHUD: View {
    let game: GameModel
    var compact = false
    var onInvite: () -> Void = {}
    var onWordLength: () -> Void = {}

    @State private var renaming: PublicPlayer?
    @State private var draft = ""

    var body: some View {
        Group {
            if game.room.isWaitingForPlayers {
                WaitingBar(game: game, onInvite: onInvite)
            } else if game.isSolo {
                // A thread shows its own five steps, so the ladder would say the same thing twice.
                // In Playground the top bar carries the level and the word length.
                if game.room.thread == nil, !Theme.isPlay { SoloHUD(game: game, onWordLength: onWordLength) }
            } else if game.room.maxPlayers == 2 {
                DuelHUD(game: game, rename: startRename)
            } else {
                RosterHUD(game: game, compact: compact, rename: startRename)
            }
        }
        .alert("Change name", isPresented: Binding(get: { renaming != nil }, set: { if !$0 { renaming = nil } })) {
            TextField("Name", text: $draft)
                .textInputAutocapitalization(.words)
                .autocorrectionDisabled()
            Button("Save") {
                if let player = renaming { game.rename(draft, playerId: game.isLocal ? player.id : nil) }
                renaming = nil
            }
            Button("Cancel", role: .cancel) { renaming = nil }
        } message: {
            Text("Up to \(Rules.maxName) characters.")
        }
    }

    private func startRename(_ player: PublicPlayer) {
        guard game.canRename(player) else { return }
        draft = player.name
        renaming = player
    }
}

/// "Waiting for 2 more…" with whoever has joined and a way to invite the rest.
private struct WaitingBar: View {
    let game: GameModel
    let onInvite: () -> Void

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var pulsing = false

    private var missing: Int { max(1, game.room.maxPlayers - game.room.players.count) }

    var body: some View {
        Group {
            if Theme.isPlay { play } else { paper }
        }
        .accessibilityElement(children: .contain)
        .onAppear {
            guard !reduceMotion else { return }
            withAnimation(.easeInOut(duration: 1.1).repeatForever(autoreverses: true)) { pulsing = true }
        }
    }

    /// Playground: the same bar as a white card on the meadow, with a small yellow button.
    private var play: some View {
        HStack(spacing: Theme.s) {
            HStack(spacing: 3) {
                ForEach(game.room.players.prefix(3)) { player in
                    PlayerBadge(name: player.name, index: player.index, size: 28)
                }
            }
            VStack(alignment: .leading, spacing: 1) {
                HStack(spacing: 6) {
                    Circle().fill(Theme.pink).frame(width: 7, height: 7)
                        .opacity(pulsing ? 0.35 : 1)
                    Text("Waiting for \(missing) more…")
                        .font(Theme.text(15, .semibold))
                        .foregroundStyle(Theme.fg)
                }
                Text("\(game.room.players.count)/\(game.room.maxPlayers) joined · Code \(game.code)")
                    .font(Theme.mono(12, relativeTo: .caption2))
                    .foregroundStyle(Theme.secondary)
            }
            .lineLimit(1)
            .minimumScaleFactor(0.75)
            Spacer(minLength: 0)
            Button("Invite", action: onInvite)
                .buttonStyle(ThickEdgeButtonStyle(fill: Theme.Play.yellow, edge: Theme.Play.yellowDark, ink: Theme.Play.yellowInk,
                                                  radius: 14, depth: 4, height: 38, expands: false, font: Theme.text(15, .semibold)))
                .frame(minHeight: Theme.tap)
                .accessibilityLabel("Share invite")
        }
        .padding(.leading, 10)
        .padding(.trailing, 8)
        .padding(.vertical, 5)
        .skyCard()
    }

    private var paper: some View {
        HStack(spacing: Theme.s) {
            HStack(spacing: -8) {
                ForEach(game.room.players.prefix(4)) { player in
                    PlayerBadge(name: player.name, index: player.index, size: 28)
                        .overlay(Circle().strokeBorder(Theme.bg, lineWidth: 2))
                }
            }
            VStack(alignment: .leading, spacing: 1) {
                HStack(spacing: 6) {
                    Circle().fill(Theme.pink).frame(width: 7, height: 7)
                        .opacity(pulsing ? 0.35 : 1)
                    Text("Waiting for \(missing) more…")
                        .font(Theme.text(14, .semibold))
                        .foregroundStyle(Theme.fg)
                }
                Text("\(game.room.players.count)/\(game.room.maxPlayers) joined · Code \(game.code)")
                    .font(Theme.mono(11, relativeTo: .caption2))
                    .foregroundStyle(Theme.secondary)
            }
            .lineLimit(1)
            .minimumScaleFactor(0.8)
            Spacer(minLength: 0)
            Button("Share invite", action: onInvite)
                .buttonStyle(.outlineCompact)
        }
        .padding(.leading, 10)
        .padding(.trailing, 6)
        .padding(.vertical, 6)
        .card(radius: 26)
    }
}

/// Round, word length, and the 4 to 8 ladder with the current length raised.
private struct SoloHUD: View {
    let game: GameModel
    let onWordLength: () -> Void

    private var solved: Int { game.room.history.filter { $0.status == "won" }.count }

    var body: some View {
        HStack(spacing: 10) {
            Text("Round \(game.room.roundNumber)")
                .font(Theme.captionStrong)
                .foregroundStyle(Theme.fg)
            Button(action: onWordLength) {
                Text("\(game.room.wordLength)L")
                    .font(Theme.mono(12, relativeTo: .caption))
                    .foregroundStyle(Theme.fg)
                    .padding(.horizontal, 10)
                    .frame(minHeight: 26)
                    .chip(interactive: true)
                    .frame(minHeight: Theme.tap)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Word length, \(game.room.wordLength) letters")
            Spacer(minLength: 0)
            if game.room.progressiveMode {
                LadderBar(current: game.room.wordLength)
            } else {
                Text("\(solved) solved")
                    .font(Theme.caption)
                    .foregroundStyle(Theme.secondary)
            }
        }
        .frame(minHeight: Theme.tap)
    }
}

/// Five segments, 4 · 5 · 6 · 7 · 8. Climbed lengths are filled, the current one stands taller.
private struct LadderBar: View {
    let current: Int

    var body: some View {
        HStack(alignment: .center, spacing: 4) {
            ForEach(Rules.lengths, id: \.self) { length in
                let isCurrent = length == current
                let climbed = length < current
                Text("\(length)")
                    .font(Theme.letter(isCurrent ? 12 : 10))
                    .foregroundStyle(isCurrent ? AnyShapeStyle(.white) : AnyShapeStyle(climbed ? Theme.fg : Theme.tertiary))
                    .frame(width: isCurrent ? 34 : 26, height: isCurrent ? 24 : 16)
                    .background {
                        let shape = RoundedRectangle(cornerRadius: isCurrent ? 8 : 5, style: .continuous)
                        if isCurrent {
                            shape.fill(Theme.gradient).shadow(color: Theme.pink.opacity(0.3), radius: 6, y: 3)
                        } else if climbed {
                            shape.fill(Theme.fg.opacity(0.14))
                        } else {
                            shape.strokeBorder(Theme.border, lineWidth: 1)
                        }
                    }
            }
        }
        .animation(Theme.spring, value: current)
        .accessibilityElement()
        .accessibilityLabel("Ladder")
        .accessibilityValue("\(current) letters, on the way from 4 to 8")
    }
}

/// Both players in one capsule: the side to move is raised, the clock sits between them.
private struct DuelHUD: View {
    let game: GameModel
    let rename: (PublicPlayer) -> Void

    var body: some View {
        HStack(spacing: 4) {
            if Theme.isPlay {
                playSide(seat: 0, mirrored: false)
                centre
                playSide(seat: 1, mirrored: true)
            } else {
                side(seat: 0, mirrored: false)
                centre
                side(seat: 1, mirrored: true)
            }
        }
        .padding(4)
        .modifier(DuelPlate())
        .animation(Theme.easeOut, value: game.activePlayer?.id)
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Scoreboard")
    }

    @ViewBuilder
    private var centre: some View {
        if game.room.clock != nil, game.room.status == .playing {
            TurnClock(game: game, stacked: true)
                .frame(minWidth: 44)
        } else {
            Text("vs")
                .font(Theme.display(13, relativeTo: .caption))
                .foregroundStyle(Theme.tertiary)
                .frame(minWidth: 28)
                .accessibilityHidden(true)
        }
    }

    @ViewBuilder
    private func side(seat: Int, mirrored: Bool) -> some View {
        let player = game.room.players.first { $0.index == seat }
        let active = player != nil && game.activePlayer?.id == player?.id
        let away = game.isOnline && player?.isAway == true
        HStack(spacing: Theme.s) {
            if !mirrored { badge(player, seat: seat, away: away) } else { score(player, seat: seat) }
            VStack(alignment: mirrored ? .trailing : .leading, spacing: 0) {
                Text(player.map(game.hudName) ?? "Waiting…")
                    .font(Theme.text(13, .semibold, relativeTo: .caption))
                    .foregroundStyle(Theme.fg)
                    .lineLimit(1)
                    .truncationMode(.tail)
                if away, let label = player?.awayLabel {
                    Text(label)
                        .font(Theme.text(11, relativeTo: .caption2))
                        .foregroundStyle(Theme.secondary)
                }
            }
            .frame(maxWidth: .infinity, alignment: mirrored ? .trailing : .leading)
            if !mirrored { score(player, seat: seat) } else { badge(player, seat: seat, away: away) }
        }
        .padding(.horizontal, 6)
        .frame(minHeight: Theme.tap)
        .background {
            if active {
                Capsule().fill(Theme.surface)
                    .shadow(color: .black.opacity(0.14), radius: 6, y: 2)
                    .overlay(Capsule().strokeBorder(Theme.player(seat).opacity(0.55), lineWidth: 1.5))
            }
        }
        .opacity(active || game.room.status != .playing ? 1 : 0.55)
        .contentShape(Capsule())
        .onTapGesture { if let player { rename(player) } }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(player.map { label(for: $0, active: active) } ?? "Empty seat, invite pending")
        .accessibilityHint(player.map(game.canRename) == true ? "Double tap to change the name" : "")
    }

    /// Playground: a block, the name and a big score. The side to move sits
    /// on a purple wash and its block bobs; nothing glows.
    @ViewBuilder
    private func playSide(seat: Int, mirrored: Bool) -> some View {
        let player = game.room.players.first { $0.index == seat }
        let active = player != nil && game.activePlayer?.id == player?.id
        let away = game.isOnline && player?.isAway == true
        let shape = RoundedRectangle(cornerRadius: 14, style: .continuous)
        HStack(spacing: 6) {
            if !mirrored { badge(player, seat: seat, away: away).yourGo(active) } else { playScore(player, seat: seat) }
            VStack(alignment: mirrored ? .trailing : .leading, spacing: 0) {
                Text(player.map(game.hudName) ?? "Waiting…")
                    .font(Theme.text(14, .semibold, relativeTo: .caption))
                    .foregroundStyle(Theme.fg)
                    .lineLimit(1)
                    .truncationMode(.tail)
                if away, let label = player?.awayLabel {
                    Text(label)
                        .font(Theme.text(12, relativeTo: .caption2))
                        .foregroundStyle(Theme.secondary)
                }
            }
            .frame(maxWidth: .infinity, alignment: mirrored ? .trailing : .leading)
            if !mirrored { playScore(player, seat: seat) } else { badge(player, seat: seat, away: away).yourGo(active) }
        }
        .padding(.horizontal, 6)
        .frame(minHeight: Theme.tap)
        .background {
            if active {
                shape.fill(Theme.Play.selectedBottom)
                shape.strokeBorder(Theme.Play.purple, lineWidth: 2)
            }
        }
        .opacity(active || game.room.status != .playing ? 1 : 0.6)
        .contentShape(shape)
        .onTapGesture { if let player { rename(player) } }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(player.map { label(for: $0, active: active) } ?? "Empty seat, invite pending")
        .accessibilityHint(player.map(game.canRename) == true ? "Double tap to change the name" : "")
    }

    private func playScore(_ player: PublicPlayer?, seat: Int) -> some View {
        Text("\(player?.score ?? 0)")
            .font(Theme.letter(24))
            .monospacedDigit()
            .foregroundStyle(Theme.fg)
            .contentTransition(.numericText())
            .animation(Theme.spring, value: player?.score)
            .frame(minWidth: 24)
    }

    private func badge(_ player: PublicPlayer?, seat: Int, away: Bool) -> some View {
        PlayerBadge(name: player?.name ?? "?", index: seat, size: 32)
            .saturation(away ? 0.4 : 1)
            .opacity(away || player == nil ? 0.45 : 1)
    }

    private func score(_ player: PublicPlayer?, seat: Int) -> some View {
        Text("\(player?.score ?? 0)")
            .font(Theme.text(20, .semibold, relativeTo: .title3))
            .monospacedDigit()
            .foregroundStyle(Theme.player(seat))
            .contentTransition(.numericText())
            .animation(Theme.spring, value: player?.score)
            .frame(minWidth: 22)
    }

    private func label(for player: PublicPlayer, active: Bool) -> String {
        var parts = [game.hudName(player), "\(player.score) \(player.score == 1 ? "point" : "points")"]
        if active { parts.append(game.isOnline && player.id == game.playerId ? "your turn" : "their turn") }
        if game.isOnline, let away = player.awayLabel { parts.append(away) }
        return parts.joined(separator: ", ")
    }
}

/// The scoreboard's ground: a glass capsule in Paper, a white card on the meadow in Playground.
private struct DuelPlate: ViewModifier {
    func body(content: Content) -> some View {
        if Theme.isPlay { content.skyCard() } else { content.chip() }
    }
}

/// Three to eight players: a scrolling strip of avatars with the score under each.
private struct RosterHUD: View {
    let game: GameModel
    let compact: Bool
    let rename: (PublicPlayer) -> Void

    private var badgeSize: CGFloat { compact ? 30 : 36 }

    var body: some View {
        ScrollViewReader { scroller in
            ScrollView(.horizontal) {
                HStack(alignment: .top, spacing: Theme.isPlay ? 6 : compact ? 10 : 14) {
                    ForEach(0..<game.room.maxPlayers, id: \.self) { seat in
                        if let player = game.room.players.first(where: { $0.index == seat }) {
                            if Theme.isPlay { playChip(player).id(player.id) } else { chip(player).id(player.id) }
                        } else if Theme.isPlay {
                            playEmptySeat(seat)
                        } else {
                            emptySeat(seat)
                        }
                    }
                }
                .padding(.horizontal, Theme.isPlay ? 8 : 2)
                .padding(.top, Theme.isPlay ? 5 : 4)
                .padding(.bottom, Theme.isPlay ? 4 : 0)
            }
            .scrollIndicators(.hidden)
            .scrollBounceBehavior(.basedOnSize, axes: .horizontal)
            .onChange(of: game.activePlayer?.id, initial: true) { _, id in
                guard let id else { return }
                withAnimation(Theme.easeOut) { scroller.scrollTo(id, anchor: .center) }
            }
        }
        .modifier(RosterPlate())
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Scoreboard")
    }

    /// Playground: a block with the score on its corner and the name under
    /// it. The player to move has a purple ring and bobs.
    private func playChip(_ player: PublicPlayer) -> some View {
        let active = game.activePlayer?.id == player.id
        let away = game.isOnline && player.isAway
        return VStack(spacing: 1) {
            PlayerBadge(name: player.name, index: player.index, size: 30)
                .saturation(away ? 0.4 : 1)
                .opacity(away ? 0.45 : 1)
                .yourGo(active)
                .overlay(alignment: .bottomTrailing) {
                    Text("\(player.score)")
                        .font(Theme.letter(11))
                        .monospacedDigit()
                        .foregroundStyle(Theme.bg)
                        .padding(.horizontal, 4)
                        .frame(minWidth: 17, minHeight: 17)
                        .background(Capsule().fill(Theme.fg))
                        .offset(x: 8, y: 2)
                        .contentTransition(.numericText())
                        .animation(Theme.spring, value: player.score)
                }
                .padding(.horizontal, 7)
                .padding(.vertical, 3)
            Text(away ? (player.awayLabel ?? player.name) : player.name)
                .font(Theme.text(12, active ? .semibold : .regular, relativeTo: .caption2))
                .foregroundStyle(away ? Theme.tertiary : Theme.fg)
                .lineLimit(1)
                .truncationMode(.tail)
                .frame(maxWidth: 60)
        }
        .padding(.horizontal, 2)
        .padding(.bottom, 2)
        .frame(minWidth: Theme.tap, minHeight: Theme.tap)
        .background {
            if active {
                let shape = RoundedRectangle(cornerRadius: 12, style: .continuous)
                shape.fill(Theme.Play.selectedBottom)
                shape.strokeBorder(Theme.Play.purple, lineWidth: 2)
            }
        }
        .opacity(active || game.room.status != .playing ? 1 : 0.75)
        .animation(Theme.easeOut, value: active)
        .contentShape(Rectangle())
        .onTapGesture { rename(player) }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label(for: player, active: active, away: away))
        .accessibilityHint(game.canRename(player) ? "Double tap to change the name" : "")
    }

    private func playEmptySeat(_ seat: Int) -> some View {
        VStack(spacing: 1) {
            Text("?")
                .font(Theme.letter(14))
                .foregroundStyle(Theme.tertiary)
                .frame(width: 30, height: 30)
                .background(RoundedRectangle(cornerRadius: Theme.tileRadius(for: 30), style: .continuous).fill(Theme.surface2))
                .padding(.horizontal, 7)
                .padding(.vertical, 3)
            Text("P\(seat + 1)")
                .font(Theme.text(12, relativeTo: .caption2))
                .foregroundStyle(Theme.tertiary)
        }
        .padding(.horizontal, 2)
        .padding(.bottom, 2)
        .frame(minWidth: Theme.tap, minHeight: Theme.tap)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Player \(seat + 1), empty seat")
    }

    private func chip(_ player: PublicPlayer) -> some View {
        let active = game.activePlayer?.id == player.id
        let away = game.isOnline && player.isAway
        return VStack(spacing: 2) {
            PlayerBadge(name: player.name, index: player.index, size: badgeSize)
                .saturation(away ? 0.4 : 1)
                .opacity(away ? 0.45 : 1)
                .padding(4)
                .overlay {
                    if active { Circle().strokeBorder(Theme.player(player.index), lineWidth: 2.5) }
                }
            Text(away ? (player.awayLabel ?? player.name) : player.name)
                .font(Theme.text(11, active ? .semibold : .regular, relativeTo: .caption2))
                .foregroundStyle(away ? Theme.tertiary : Theme.fg)
                .lineLimit(1)
                .truncationMode(.tail)
                .frame(maxWidth: 64)
            Text("\(player.score)")
                .font(Theme.text(12, .semibold, relativeTo: .caption))
                .monospacedDigit()
                .foregroundStyle(Theme.secondary)
                .contentTransition(.numericText())
                .animation(Theme.spring, value: player.score)
        }
        .frame(minWidth: Theme.tap)
        .opacity(active || game.room.status != .playing ? 1 : 0.72)
        .animation(Theme.easeOut, value: active)
        .contentShape(Rectangle())
        .onTapGesture { rename(player) }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label(for: player, active: active, away: away))
        .accessibilityHint(game.canRename(player) ? "Double tap to change the name" : "")
    }

    private func emptySeat(_ seat: Int) -> some View {
        VStack(spacing: 2) {
            Text("?")
                .font(Theme.letter(badgeSize * 0.42))
                .foregroundStyle(Theme.tertiary)
                .frame(width: badgeSize, height: badgeSize)
                .overlay(Circle().strokeBorder(Theme.border, style: StrokeStyle(lineWidth: 1.5, dash: [4, 3])))
                .padding(4)
            Text("P\(seat + 1)")
                .font(Theme.text(11, relativeTo: .caption2))
                .foregroundStyle(Theme.tertiary)
            Text("-")
                .font(Theme.text(12, .semibold, relativeTo: .caption))
                .foregroundStyle(Theme.tertiary)
        }
        .frame(minWidth: Theme.tap)
        .opacity(0.6)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Player \(seat + 1), empty seat")
    }

    private func label(for player: PublicPlayer, active: Bool, away: Bool) -> String {
        var parts = [game.hudName(player), "\(player.score) \(player.score == 1 ? "point" : "points")"]
        if active { parts.append(game.isOnline && player.id == game.playerId ? "your turn" : "their turn") }
        if away, let label = player.awayLabel { parts.append(label) }
        return parts.joined(separator: ", ")
    }
}

private struct RosterPlate: ViewModifier {
    func body(content: Content) -> some View {
        if Theme.isPlay { content.skyCard() } else { content }
    }
}

// MARK: Thread strip

/// The thread's five words, shortest to longest: solved ones filled in, the
/// current one outlined, the rest as dots. On short screens it folds to one line.
struct ThreadStrip: View {
    let game: GameModel
    let thread: PublicThread
    var compact = false

    private var roundOver: Bool { game.room.status != .playing }

    private var label: String {
        switch thread.phase {
        case "theme": return "Name the theme"
        case "done": return thread.theme.map { "Theme: \($0)" } ?? "Thread complete"
        default:
            let word = "Word \(min(thread.step + 1, thread.total)) of \(thread.total)"
            if Theme.isPlay { return "\(word) · one theme" }
            if compact { return word }
            let daily = game.room.daily.map { "Daily #\($0.number) · " } ?? ""
            return "\(daily)\(word) · all share a theme"
        }
    }

    var body: some View {
        Group {
            if Theme.isPlay {
                // One line on a white card: the tower needs the height.
                HStack(spacing: Theme.s) {
                    labelView
                    Spacer(minLength: 0)
                    HStack(spacing: 4) {
                        ForEach(thread.lengths.indices, id: \.self) { playPip($0) }
                    }
                    .accessibilityHidden(true)
                }
                .padding(.horizontal, 12)
                .frame(minHeight: 34)
                .skyCard(radius: 14, depth: 3)
            } else if compact {
                HStack(spacing: Theme.s) {
                    labelView
                    Spacer(minLength: 0)
                    HStack(spacing: 4) {
                        ForEach(thread.lengths.indices, id: \.self) { pip($0) }
                    }
                    .accessibilityHidden(true)
                }
                .frame(minHeight: 20)
            } else {
                VStack(alignment: .leading, spacing: 4) {
                    labelView
                    HStack(spacing: 4) {
                        ForEach(thread.lengths.indices, id: \.self) { slot($0) }
                    }
                }
            }
        }
        .animation(Theme.spring, value: thread.step)
        .contentShape(Rectangle())
        // Once the round is over the strip is a way back to the result.
        .onTapGesture { if roundOver { game.showRoundEnd = true } }
        .accessibilityElement(children: .contain)
        .accessibilityLabel("The Thread")
    }

    private var labelView: some View {
        HStack(spacing: 4) {
            Text(label)
                .font(Theme.text(Theme.isPlay ? 14 : 12, thread.phase == "words" ? .regular : .semibold, relativeTo: .caption))
                .foregroundStyle(thread.phase == "words" ? Theme.secondary : Theme.fg)
                .lineLimit(1)
                .minimumScaleFactor(0.8)
            if thread.phase == "theme" {
                Image(systemName: "arrow.right")
                    .font(.system(size: 10, weight: .semibold))
                    .foregroundStyle(Theme.fg)
                    .accessibilityHidden(true)
            }
        }
        .accessibilityAddTraits(roundOver ? .isButton : [])
        .accessibilityAction { if roundOver { game.showRoundEnd = true } }
    }

    private func filled(_ index: Int) -> ThreadSlot? {
        thread.slots.indices.contains(index) ? thread.slots[index] : nil
    }

    private func isCurrent(_ index: Int) -> Bool { thread.phase == "words" && index == thread.step && filled(index) == nil }

    private func fill(_ slot: ThreadSlot) -> Color { Theme.tile(slot.status == "won" ? .correct : .absent) }

    private func slot(_ index: Int) -> some View {
        let length = thread.lengths[index]
        let done = filled(index)
        let current = isCurrent(index)
        let shape = RoundedRectangle(cornerRadius: 5, style: .continuous)
        return ZStack {
            if let done {
                shape.fill(fill(done))
                Text(done.word.uppercased())
                    .font(Theme.letter(10))
                    .tracking(0.4)
                    .foregroundStyle(Theme.tileInk(done.status == "won" ? .correct : .absent))
                    .lineLimit(1)
                    .minimumScaleFactor(0.6)
                    .padding(.horizontal, 3)
            } else {
                shape.fill(current ? Theme.surface : .clear)
                shape.strokeBorder(current ? AnyShapeStyle(Theme.gradient) : AnyShapeStyle(Theme.tileEmptyBorder), lineWidth: 1.5)
                HStack(spacing: 2.5) {
                    ForEach(0..<length, id: \.self) { _ in
                        Circle().fill(current ? Theme.fg : Theme.tertiary).frame(width: 3, height: 3)
                    }
                }
            }
        }
        .frame(maxWidth: .infinity)
        .frame(height: 26)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(done.map { "\(length)-letter word: \($0.word.uppercased())" } ?? "\(length)-letter word")
        .accessibilityValue(done.map { $0.status == "won" ? "solved" : "revealed" } ?? (current ? "current" : "to come"))
    }

    /// Playground: a little block per word, as long as the word is; the current one is ringed.
    private func playPip(_ index: Int) -> some View {
        let done = filled(index)
        let current = isCurrent(index)
        let shape = RoundedRectangle(cornerRadius: 5, style: .continuous)
        return shape
            .fill(done.map { fill($0) } ?? (current ? Theme.Play.selectedBottom : Theme.surface2))
            .overlay { if current { shape.strokeBorder(Theme.Play.purple, lineWidth: 2) } }
            .frame(width: CGFloat(10 + 3 * thread.lengths[index]), height: 16)
    }

    private func pip(_ index: Int) -> some View {
        let done = filled(index)
        let current = isCurrent(index)
        return Capsule()
            .fill(done.map { AnyShapeStyle(fill($0)) } ?? (current ? AnyShapeStyle(Theme.gradient) : AnyShapeStyle(Theme.tileEmptyBorder)))
            .frame(width: current ? 26 : 18, height: 8)
    }
}

// MARK: Insider strip

/// Tells the Insider they are it (and lets them peek at the word), and tells
/// everyone else that someone knows.
struct InsiderStrip: View {
    let game: GameModel
    let insider: PublicInsider

    @State private var peeking = false

    private var left: Int { max(0, insider.limit - game.room.guesses.count) }

    var body: some View {
        HStack(spacing: Theme.s) {
            if game.room.isWaitingForPlayers {
                Text("The Insider is picked once all \(game.room.maxPlayers) players join.")
                    .lineLimit(2)
            } else if insider.phase != "words" {
                Text("Who was the Insider? Vote in the round summary.")
                    .lineLimit(2)
            } else {
                if insider.youAreInsider {
                    Image(systemName: "eye.fill")
                        .font(.system(size: 12, weight: .semibold))
                        .brandGradient()
                        .accessibilityHidden(true)
                    Text("You're the Insider")
                        .font(Theme.captionStrong)
                        .foregroundStyle(Theme.fg)
                        .lineLimit(1)
                        .layoutPriority(1)
                    if let word = insider.word { peek(word) }
                } else {
                    Text("Someone here knows the word.")
                        .lineLimit(1)
                }
                Spacer(minLength: 0)
                Text("\(left) left")
                    .font(Theme.text(12, .semibold, relativeTo: .caption))
                    .monospacedDigit()
                    .foregroundStyle(left <= 2 ? Theme.danger : Theme.fg)
                    .accessibilityLabel("\(left) \(left == 1 ? "guess" : "guesses") left")
            }
        }
        .font(Theme.caption)
        .foregroundStyle(Theme.secondary)
        .minimumScaleFactor(0.85)
        .padding(.horizontal, 10)
        .frame(maxWidth: .infinity, minHeight: 36, alignment: .leading)
        .modifier(InsiderPlate(lit: insider.youAreInsider && insider.phase == "words", waiting: game.room.isWaitingForPlayers))
    }

    /// The secret word, blurred until it is held down so a neighbour can't read it.
    private func peek(_ word: String) -> some View {
        let radius: CGFloat = Theme.isPlay ? Theme.tileRadius(for: 26) : 6
        return Text(peeking ? word.uppercased() : "hold to see")
            .font(peeking ? Theme.letter(13) : Theme.text(Theme.isPlay ? 12 : 11, .medium, relativeTo: .caption2))
            .tracking(peeking && !Theme.isPlay ? 2.2 : 0)
            .foregroundStyle(peeking ? Theme.fg : Theme.secondary)
            .lineLimit(1)
            .padding(.horizontal, 8)
            .frame(minWidth: 84, minHeight: 26)
            .background(RoundedRectangle(cornerRadius: radius).fill(Theme.surface2))
            .overlay {
                if !Theme.isPlay {
                    RoundedRectangle(cornerRadius: radius).strokeBorder(Theme.border, style: StrokeStyle(lineWidth: 1, dash: [3, 3]))
                }
            }
            .frame(minHeight: 36)
            .contentShape(Rectangle())
            // A long press with no minimum ends the moment it begins, so the word
            // only flashed. A zero-distance drag stays down for as long as the finger does.
            .gesture(DragGesture(minimumDistance: 0)
                .onChanged { _ in if !peeking { peeking = true } }
                .onEnded { _ in peeking = false })
            .animation(Theme.quick, value: peeking)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("Press and hold to see the word")
            .accessibilityAddTraits(.isButton)
            // Holding is awkward with VoiceOver, so a double tap reads the word out instead.
            .accessibilityAction { AccessibilityNotification.Announcement("The word is \(word)").post() }
    }
}

/// The strip's ground: a bordered surface in Paper, a white card on the
/// meadow in Playground (ringed purple when you are the Insider).
private struct InsiderPlate: ViewModifier {
    let lit: Bool
    let waiting: Bool

    func body(content: Content) -> some View {
        if Theme.isPlay {
            content.skyCard(radius: 14, depth: 3, selected: lit)
        } else {
            let shape = RoundedRectangle(cornerRadius: 10, style: .continuous)
            content
                .background(shape.fill(Theme.surface))
                .overlay {
                    if lit {
                        shape.strokeBorder(Theme.gradient, lineWidth: 1.5)
                    } else if waiting {
                        shape.strokeBorder(Theme.border, style: StrokeStyle(lineWidth: 1, dash: [4, 3]))
                    } else {
                        shape.strokeBorder(Theme.border, lineWidth: 1)
                    }
                }
        }
    }
}

// MARK: Turn row

/// Whose turn it is, how long they have, and the pause and reaction buttons.
struct TurnRow: View {
    let game: GameModel
    /// The duel capsule already carries the clock, so the row leaves it out there.
    var showsClock = true

    @State private var showReactions = false

    private var room: RoomState { game.room }
    private var guessNumber: Int { room.guesses.count + 1 }
    private var clockRunning: Bool { room.status == .playing && room.clock?.deadline != nil && !game.isPaused }

    /// Someone else typing on their turn.
    private var typing: (name: String, count: Int)? {
        guard game.isOnline, room.status == .playing, !game.isMyTurn, let typing = game.typing, typing.count > 0 else { return nil }
        return typing
    }

    private var banner: String {
        switch room.status {
        case .won:
            let count = room.guesses.count
            if game.isSolo { return "Solved in \(count)" }
            return "\(room.winner?.name ?? "Someone") got it in \(count)"
        case .revealed:
            return room.targetWord.map { "The word was \($0.uppercased())" } ?? "Word revealed"
        case .playing:
            if room.isWaitingForPlayers { return "Waiting for players…" }
            if game.isSolo {
                if let thread = room.thread { return "Word \(min(thread.step + 1, thread.total)) of \(thread.total) · Guess \(guessNumber)" }
                return "Guess \(guessNumber)"
            }
            guard let player = room.currentPlayer else { return "Waiting for players…" }
            if let typing { return "\(typing.name) is typing" }
            if game.isLocal { return "\(player.name), you're up" }
            let turn = player.id == game.playerId ? "Your turn" : "\(player.name)'s turn"
            guard room.players.count > 2 else { return turn }
            let next = room.players[(room.currentTurnIndex + 1) % room.players.count]
            return "\(turn) · \(next.id == game.playerId ? "you're" : next.name) next"
        }
    }

    private var dotColor: Color {
        if room.status == .won { return Theme.tile(.correct) }
        if room.status == .revealed { return Theme.tertiary }
        return Theme.player(room.currentPlayer?.index ?? 0)
    }

    var body: some View {
        if Theme.isPlay { play } else { paper }
    }

    /// Playground: whose turn it is on a white chip, the clock on another.
    /// The pause and reaction buttons are `TurnButtons`, beside the clue.
    private var play: some View {
        HStack(spacing: Theme.s) {
            HStack(spacing: 7) {
                Circle().fill(dotColor).frame(width: 9, height: 9)
                    .accessibilityHidden(true)
                Text(banner)
                    .font(Theme.text(15, .medium, relativeTo: .subheadline))
                    .foregroundStyle(Theme.fg)
                    .lineLimit(1)
                    .minimumScaleFactor(0.75)
                    .contentTransition(.opacity)
                    .animation(Theme.easeOut, value: banner)
                if let typing { TypingDots(count: min(8, typing.count)) }
            }
            .padding(.horizontal, 12)
            .frame(minHeight: 32)
            .skyChip()
            .accessibilityElement(children: .combine)
            Spacer(minLength: 0)
            if showsClock, room.clock != nil, room.status == .playing, (game.turnLength ?? 0) > 0 {
                TurnClock(game: game)
                    .padding(.horizontal, 10)
                    .frame(minHeight: 32)
                    .skyChip()
            }
        }
    }

    private var paper: some View {
        HStack(spacing: Theme.s) {
            HStack(spacing: 7) {
                Circle().fill(dotColor).frame(width: 8, height: 8)
                    .overlay(Circle().stroke(dotColor.opacity(0.2), lineWidth: 3))
                    .accessibilityHidden(true)
                Text(banner)
                    .font(Theme.text(14, .medium, relativeTo: .subheadline))
                    .foregroundStyle(Theme.fg)
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
                    .contentTransition(.opacity)
                    .animation(Theme.easeOut, value: banner)
                if let typing { TypingDots(count: min(8, typing.count)) }
            }
            .accessibilityElement(children: .combine)
            Spacer(minLength: 0)
            if !game.isSolo, room.status == .playing, !room.isWaitingForPlayers {
                Text("R\(room.roundNumber) · Guess \(guessNumber)")
                    .font(Theme.text(12, relativeTo: .caption))
                    .foregroundStyle(Theme.tertiary)
                    .lineLimit(1)
                    .fixedSize()
                    .accessibilityLabel("Round \(room.roundNumber), guess \(guessNumber)")
            }
            if showsClock { TurnClock(game: game) }
            if clockRunning { pauseButton }
            if game.isOnline { reactionButton }
        }
        .frame(minHeight: Theme.tap)
    }

    private var pauseButton: some View {
        Button { game.pause() } label: {
            smallCircle("pause.fill")
        }
        .buttonStyle(.plain)
        .disabled(game.isBusy)
        .accessibilityLabel("Pause the game")
    }

    private var reactionButton: some View {
        Button { showReactions = true } label: {
            smallCircle("face.smiling")
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Send a reaction")
        .popover(isPresented: $showReactions, arrowEdge: .top) {
            HStack(spacing: 2) {
                ForEach(Rules.reactions, id: \.self) { emoji in
                    Button {
                        game.react(emoji)
                        FX.play(.tap)
                        showReactions = false
                    } label: {
                        Text(emoji).font(.system(size: 26)).frame(width: Theme.tap, height: Theme.tap)
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("React with \(emoji)")
                }
            }
            .padding(.horizontal, Theme.s)
            .padding(.vertical, Theme.xs)
            .presentationCompactAdaptation(.popover)
        }
    }

    /// A 34-point circle inside a 44-point target, so the row stays slim.
    private func smallCircle(_ systemImage: String) -> some View {
        Image(systemName: systemImage)
            .font(.system(size: 13, weight: .semibold))
            .foregroundStyle(Theme.fg)
            .frame(width: 34, height: 34)
            .chip(interactive: true)
            .frame(width: 38, height: Theme.tap)
            .contentShape(Rectangle())
    }
}

/// Playground: the pause and reaction buttons as small white squares. They
/// sit beside the clue capsule, so the turn row stays one slim line.
struct TurnButtons: View {
    let game: GameModel

    @State private var showReactions = false

    private var room: RoomState { game.room }
    private var clockRunning: Bool { room.status == .playing && room.clock?.deadline != nil && !game.isPaused }

    var body: some View {
        HStack(spacing: 6) {
            if clockRunning {
                Button { game.pause() } label: {
                    Image(systemName: "pause.fill").font(.system(size: 14, weight: .bold))
                }
                .buttonStyle(.skySmall)
                .frame(minWidth: 40, minHeight: Theme.tap)
                .disabled(game.isBusy)
                .accessibilityLabel("Pause the game")
            }
            if game.isOnline {
                Button { showReactions = true } label: {
                    Image(systemName: "face.smiling").font(.system(size: 16, weight: .bold))
                }
                .buttonStyle(.skySmall)
                .frame(minWidth: 40, minHeight: Theme.tap)
                .accessibilityLabel("Send a reaction")
                .popover(isPresented: $showReactions, arrowEdge: .top) {
                    HStack(spacing: 2) {
                        ForEach(Rules.reactions, id: \.self) { emoji in
                            Button {
                                game.react(emoji)
                                FX.play(.tap)
                                showReactions = false
                            } label: {
                                Text(emoji).font(.system(size: 26)).frame(width: Theme.tap, height: Theme.tap)
                            }
                            .buttonStyle(.plain)
                            .accessibilityLabel("React with \(emoji)")
                        }
                    }
                    .padding(.horizontal, Theme.s)
                    .padding(.vertical, Theme.xs)
                    .presentationCompactAdaptation(.popover)
                }
            }
        }
    }
}

/// One bouncing dot per letter the other player has typed, up to eight.
struct TypingDots: View {
    let count: Int

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var up = false

    var body: some View {
        HStack(spacing: 3) {
            ForEach(0..<max(1, count), id: \.self) { index in
                Circle().fill(Theme.secondary).frame(width: 5, height: 5)
                    .offset(y: up ? -3 : 0)
                    .animation(reduceMotion ? nil : .easeInOut(duration: 0.5).repeatForever(autoreverses: true).delay(Double(index) * 0.12), value: up)
            }
        }
        .onAppear { up = true }
        .accessibilityHidden(true)
    }
}

// MARK: Turn clock

/// A ring that drains over the turn, in the current player's colour, with m:ss.
/// The server keeps the time; this only draws it.
struct TurnClock: View {
    let game: GameModel
    /// Ring over digits, for the middle of the duel capsule.
    var stacked = false

    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        if game.room.clock != nil, game.room.status == .playing, let length = game.turnLength, length > 0 {
            TimelineView(.periodic(from: .now, by: 0.2)) { context in
                if let left = game.turnLeft(at: context.date) {
                    face(left: left, length: length)
                }
            }
        }
    }

    private func face(left: TimeInterval, length: TimeInterval) -> some View {
        let paused = game.isPaused
        let danger = left <= 5 && !paused
        let warn = left <= 15 && !paused
        let tint = danger ? Theme.danger : warn ? Theme.orange : Theme.player(game.room.currentPlayer?.index ?? 0)
        // Two beats a second through the last five.
        let beat = danger && !reduceMotion && Int(left * 2) % 2 == 0
        let ring = ZStack {
            Circle().stroke(Theme.border, lineWidth: 2.6)
            Circle().trim(from: 0, to: min(1, max(0, left / length)))
                .stroke(tint, style: StrokeStyle(lineWidth: 2.6, lineCap: .round))
                .rotationEffect(.degrees(-90))
                .animation(.linear(duration: 0.2), value: left)
        }
        .frame(width: stacked ? 18 : 22, height: stacked ? 18 : 22)
        let digits = Text(ClockText.short(left))
            .font(Theme.mono(stacked ? 11 : 13, relativeTo: .caption))
            .monospacedDigit()
            .foregroundStyle(warn ? tint : Theme.fg)
            .fixedSize()
        return Group {
            if stacked {
                VStack(spacing: 2) { ring; digits }
            } else {
                HStack(spacing: 6) { ring; digits }
            }
        }
        .scaleEffect(beat ? 1.06 : 1)
        .animation(.easeInOut(duration: 0.5), value: beat)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(ClockText.spoken(left))
        .accessibilityAddTraits(.updatesFrequently)
    }
}
