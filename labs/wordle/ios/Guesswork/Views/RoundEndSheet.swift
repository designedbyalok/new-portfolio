import SwiftUI

/// The results screen: what the word was and who got it, then whatever the
/// room needs next (name the thread's theme, vote for the Insider, next round).
/// Everything is read from `game.room`, so it follows the server live.
///
/// In Playground it is the content of a bottom card under the tower: stars,
/// the answer in blocks, the XP the round earned, then the same actions.
struct RoundEndSheet: View {
    let game: GameModel

    @Environment(\.dismiss) private var dismiss
    @Environment(Router.self) private var router
    /// A length picked here for the next round. Nil leaves it to the ladder.
    @State private var chosenLength: Int?
    @State private var pickingLength = false
    @State private var showStats = false
    @State private var suspectId: String?
    /// Playground: what this round earned Hunch. Nil hides the XP row.
    @State private var award: HunchAward?
    /// Rounds whose XP has already climbed on screen: opened again, the bar just shows where it stands.
    private static var climbed: Set<String> = []

    private enum Stage { case playing, result, themePick, threadDone, vote, insiderDone }

    private var room: RoomState { game.room }

    private var stage: Stage {
        guard room.status != .playing else { return .playing }
        switch room.thread?.phase {
        case "theme": return .themePick
        case "done": return .threadDone
        default: break
        }
        switch room.insider?.phase {
        case "vote": return .vote
        case "done": return .insiderDone
        default: return .result
        }
    }

    var body: some View {
        Group {
            switch stage {
            case .playing:
                // Not this sheet's business: a new round has begun.
                Color.clear.onAppear { dismiss() }
            case .result:
                scaffold(centered: true) {
                    if Theme.isPlay { playResult } else { result }
                } bar: { roundActions }
            case .themePick:
                scaffold { themePick } bar: { EmptyView() }
            case .threadDone:
                scaffold(centered: true) { threadDone } bar: {
                    if room.daily != nil { dailyActions } else { roundActions }
                }
            case .vote:
                scaffold { vote } bar: { voteActions }
            case .insiderDone:
                scaffold(centered: true) { insiderDone } bar: { roundActions }
            }
        }
        .modifier(RoundEndChrome())
        .sheet(isPresented: $showStats) { StatsView() }
        .onChange(of: room.roundNumber) {
            chosenLength = nil
            pickingLength = false
            suspectId = nil
        }
        .task(id: awardKey) {
            // Asking twice gives the same award, so this and Hunch agree.
            award = Theme.isPlay ? HunchStore.shared.award(for: room, playerId: game.playerId) : nil
        }
    }

    private var awardKey: String { "\(HunchStore.roundKey(room)):\(room.status.rawValue):\(Theme.isPlay)" }

    /// A system sheet's scaffold in Paper, a bottom card's in Playground.
    @ViewBuilder
    private func scaffold(centered: Bool = false, @ViewBuilder content: () -> some View, @ViewBuilder bar: () -> some View) -> some View {
        if Theme.isPlay {
            PlayCardScaffold(alignment: centered ? .center : .leading, content: content, bar: bar)
        } else {
            GameSheetScaffold(alignment: centered ? .center : .leading, content: content, bar: bar)
        }
    }

    // MARK: Who

    private func isYou(_ player: PublicPlayer) -> Bool { !game.isLocal && player.id == game.playerId }
    private func name(_ id: String?) -> String { room.player(id)?.name ?? "Someone" }

    /// "Away", and how often they left on their own turn this round.
    private func presence(_ player: PublicPlayer) -> String? {
        guard game.isOnline else { return nil }
        var notes: [String] = []
        if !player.connected || (player.awayMs ?? 0) >= 3000 { notes.append("Away") }
        if let count = player.stepAways, count > 0 { notes.append("Stepped away \(SheetCopy.times(count))") }
        return notes.isEmpty ? nil : notes.joined(separator: " · ")
    }

    // MARK: Solved or revealed

    private var won: Bool { room.status == .won }
    private var timedOut: Bool { room.roundEndReason == "timeout" }

    private var roundLabel: String {
        if let thread = room.thread { return "Word \(min(thread.step + 1, thread.total)) of \(thread.total)" }
        return "Round \(room.roundNumber)"
    }

    private var badge: String {
        if won { return "\(roundLabel) · Solved in \(room.guesses.count)" }
        return "\(roundLabel) · \(timedOut ? "Out of time" : "Revealed")"
    }

    private var headline: String {
        if won {
            guard let winner = room.winner else { return "Team cracked it" }
            return game.isSolo || isYou(winner) ? "You cracked it" : "\(winner.name) cracked it"
        }
        return timedOut ? "Out of time" : "This one got away"
    }

    @ViewBuilder
    private var result: some View {
        header(badge, headline, lit: won)
        if let word = room.targetWord {
            VStack(spacing: Theme.s) {
                if !won { Text("The word was").font(Theme.caption).foregroundStyle(Theme.secondary) }
                TileWord(word: word, status: won ? .correct : .absent, size: 36)
            }
        }
        facts
        if let thread = room.thread {
            threadProgress(thread)
        } else if game.isSolo {
            soloRun
        }
        if room.players.count > 1 {
            scoreboard { $0.id == room.winnerId ? 1 : 0 }
        }
    }

    // MARK: Playground result

    /// The round's XP as the row should show it: the full climb the first
    /// time, and after that only where the bar now stands.
    private var shownAward: HunchAward? {
        guard let award else { return nil }
        guard !Self.climbed.contains(HunchStore.roundKey(room)) else { return quiet(award) }
        return award
    }

    private func quiet(_ award: HunchAward) -> HunchAward {
        HunchAward(xp: award.xp, stars: award.stars, mine: award.mine, before: award.after, after: award.after, newLevel: nil, newHat: nil)
    }

    @ViewBuilder
    private var playResult: some View {
        let stars = HunchStore.stars(for: room, playerId: game.playerId)
        if stars > 0 { StarsRow(stars: stars) }
        header(badge, headline, lit: won)
        if let word = room.targetWord {
            // The tower shows a solved word in green; one that got away arrives in purple.
            HStack(spacing: 4) {
                ForEach(Array(word.enumerated()), id: \.offset) { _, letter in
                    BlockFace(letter: String(letter), kind: won ? .correct : .purple, side: word.count > 6 ? 32 : 38)
                }
            }
            .accessibilityElement()
            .accessibilityLabel(won ? word : "The word was \(word)")
        }
        if let meta = room.puzzleMeta {
            VStack(spacing: 2) {
                Text(meta.hint)
                    .font(Theme.body)
                    .foregroundStyle(Theme.fg)
                    .multilineTextAlignment(.center)
                    .fixedSize(horizontal: false, vertical: true)
                Text(([meta.category, meta.pos].filter { !$0.isEmpty }
                      + [SheetCopy.count(room.guesses.count, "guess", "guesses"), SheetCopy.count(room.hintsRevealed, "hint")]).joined(separator: " · "))
                    .font(Theme.caption)
                    .foregroundStyle(Theme.secondary)
                    .multilineTextAlignment(.center)
                if timedOut {
                    Text("Nobody entered a word in time").font(Theme.caption).foregroundStyle(Theme.secondary)
                }
            }
            .accessibilityElement(children: .combine)
        }
        if let shown = shownAward {
            XPRow(award: shown)
                .onDisappear { Self.climbed.insert(HunchStore.roundKey(room)) }
        }
        if let thread = room.thread { threadProgress(thread) }
        if room.players.count > 1 {
            scoreboard { $0.id == room.winnerId ? 1 : 0 }
        }
    }

    private func header(_ eyebrow: String, _ title: String, lit: Bool = false) -> some View {
        VStack(spacing: 6) {
            Text(eyebrow)
                .font(Theme.eyebrow)
                .tracking(Theme.isPlay ? 0 : 1.1)
                .textCase(Theme.isPlay ? nil : .uppercase)
                .foregroundStyle(lit ? AnyShapeStyle(Theme.gradient) : AnyShapeStyle(Theme.secondary))
            Text(title)
                .font(Theme.display(Theme.isPlay ? 28 : 26))
                .foregroundStyle(Theme.fg)
                .multilineTextAlignment(.center)
                .accessibilityAddTraits(.isHeader)
        }
    }

    /// What kind of word it was, what it means, and how the round went.
    private var facts: some View {
        VStack(spacing: 0) {
            if let meta = room.puzzleMeta {
                factRow("Kind", [meta.category, meta.pos].filter { !$0.isEmpty }.joined(separator: " · "))
                Divider().overlay(Theme.border)
                Text(meta.hint)
                    .font(Theme.body)
                    .foregroundStyle(Theme.fg)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.vertical, 10)
                Divider().overlay(Theme.border)
            }
            factRow("Guesses", "\(room.guesses.count)")
            Divider().overlay(Theme.border)
            factRow("Hints used", "\(room.hintsRevealed)")
            if timedOut {
                Divider().overlay(Theme.border)
                factRow("Ended", "Nobody entered a word in time")
            }
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 2)
        .surfaceCard(radius: Theme.radius)
    }

    private func factRow(_ label: String, _ value: String) -> some View {
        HStack(alignment: .firstTextBaseline) {
            Text(label).font(Theme.body).foregroundStyle(Theme.secondary)
            Spacer(minLength: Theme.m)
            Text(value).font(Theme.bodyStrong).foregroundStyle(Theme.fg).multilineTextAlignment(.trailing)
        }
        .padding(.vertical, 10)
        .accessibilityElement(children: .combine)
    }

    /// Solo: the run so far and where your solves usually land.
    private var soloRun: some View {
        let stats = StatsStore.shared.solo
        let most = max(1, stats.dist.max() ?? 1)
        let score = room.players.first?.score ?? 0
        return VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .firstTextBaseline) {
                Text("Words solved").eyebrow()
                Spacer()
                Text("\(score) solved so far").font(Theme.captionStrong).foregroundStyle(Theme.fg)
            }
            VStack(spacing: 3) {
                ForEach(Array(stats.dist.enumerated()), id: \.offset) { bucket, count in
                    HStack(spacing: Theme.s) {
                        Text(bucket == 6 ? "7+" : "\(bucket + 1)")
                            .font(Theme.caption)
                            .foregroundStyle(Theme.secondary)
                            .frame(width: 20, alignment: .leading)
                        GeometryReader { box in
                            Text("\(count)")
                                .font(Theme.letter(11))
                                .foregroundStyle(Theme.tileInk(won && bucket == stats.last ? .correct : .absent))
                                .padding(.horizontal, 5)
                                .frame(width: max(22, box.size.width * CGFloat(count) / CGFloat(most)), height: 16, alignment: .trailing)
                                .background(RoundedRectangle(cornerRadius: 4).fill(Theme.tile(won && bucket == stats.last ? .correct : .absent)))
                        }
                        .frame(height: 16)
                    }
                    .accessibilityElement(children: .ignore)
                    .accessibilityLabel("Solved in \(bucket == 6 ? "7 or more" : "\(bucket + 1)"): \(SheetCopy.count(count, "time"))")
                }
            }
        }
        .padding(14)
        .surfaceCard(radius: Theme.radius)
    }

    // MARK: Scoreboard

    /// Everyone by score. `gain` is what each player earned just now.
    private func scoreboard(notes: [String: String] = [:], gain: @escaping (PublicPlayer) -> Int) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("Scores").eyebrow()
            ForEach(Array(game.standings.enumerated()), id: \.element.id) { position, player in
                ScoreRow(rank: position + 1, player: player, isYou: isYou(player), gain: gain(player),
                         note: [notes[player.id], presence(player)].compactMap(\.self).joined(separator: " · "),
                         isAway: presence(player)?.hasPrefix("Away") == true)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    // MARK: Next round

    private var canChangeLength: Bool { room.thread == nil }
    private var nextLength: Int {
        chosenLength ?? (room.progressiveMode ? min(8, room.wordLength + 1) : room.wordLength)
    }

    private var nextLabel: String {
        if let thread = room.thread {
            if thread.phase == "done" { return "New thread" }
            let next = thread.lengths.indices.contains(thread.step + 1) ? thread.lengths[thread.step + 1] : room.wordLength
            return "Next word · \(next) letters"
        }
        if chosenLength != nil || room.progressiveMode { return "Next: \(nextLength) letters" }
        return timedOut ? "Play again" : "Next round"
    }

    @ViewBuilder
    private var roundActions: some View {
        if Theme.isPlay { playRoundActions } else { paperRoundActions }
    }

    /// Playground: the length pills are always out, then one row: share and
    /// stats as white squares beside the yellow "next" button.
    @ViewBuilder
    private var playRoundActions: some View {
        if canChangeLength { lengthPicker }
        HStack(spacing: Theme.s) {
            ShareLink(item: SheetCopy.roundSummary(room)) {
                Image(systemName: "square.and.arrow.up").font(.system(size: 18, weight: .bold))
            }
            .buttonStyle(ThickEdgeButtonStyle(height: Theme.Play.sheetButtonHeight, width: Theme.Play.sheetButtonHeight))
            .accessibilityLabel("Share")
            .accessibilityHint("Shares the result as coloured squares, without the word")
            if game.isSolo {
                Button { showStats = true } label: {
                    Image(systemName: "chart.bar.fill").font(.system(size: 18, weight: .bold))
                }
                .buttonStyle(ThickEdgeButtonStyle(height: Theme.Play.sheetButtonHeight, width: Theme.Play.sheetButtonHeight))
                .accessibilityLabel("Stats")
            }
            Button(nextLabel) {
                FX.play(.tap)
                game.next(wordLength: canChangeLength ? chosenLength : nil)
            }
            .buttonStyle(ThickEdgeButtonStyle(fill: Theme.Play.yellow, edge: Theme.Play.yellowDark, ink: Theme.Play.yellowInk,
                                              height: Theme.Play.sheetButtonHeight, font: Theme.text(18, .semibold)))
            .disabled(game.isBusy)
        }
    }

    @ViewBuilder
    private var paperRoundActions: some View {
        if canChangeLength, pickingLength { lengthPicker }
        Button(nextLabel) {
            FX.play(.tap)
            game.next(wordLength: canChangeLength ? chosenLength : nil)
        }
        .buttonStyle(.primaryLarge)
        .disabled(game.isBusy)
        HStack(spacing: Theme.s) {
            ShareLink(item: SheetCopy.roundSummary(room)) {
                Label("Share", systemImage: "square.and.arrow.up")
            }
            .buttonStyle(.outline)
            .accessibilityHint("Shares the result as coloured squares, without the word")
            if game.isSolo {
                Button("Stats") { showStats = true }.buttonStyle(.outline)
            } else {
                Button("Done") { dismiss() }.buttonStyle(.outline)
            }
        }
        if canChangeLength, !pickingLength {
            Button("Change length") {
                withAnimation(Theme.quick) { pickingLength = true }
            }
            .buttonStyle(.ghost)
        }
    }

    private var lengthPicker: some View {
        VStack(alignment: .leading, spacing: Theme.s) {
            Text("Next word length").eyebrow()
            HStack(spacing: 6) {
                ForEach(Rules.lengths, id: \.self) { length in
                    let isOn = length == nextLength
                    Group {
                        if Theme.isPlay {
                            // A little thick-edged key, purple when chosen.
                            Button("\(length)") {
                                FX.play(.tap)
                                chosenLength = length
                            }
                                .buttonStyle(ThickEdgeButtonStyle(fill: isOn ? Theme.Play.purple : Theme.surface,
                                                                  edge: isOn ? Theme.Play.purpleDark : Theme.Play.edgeColor,
                                                                  ink: isOn ? .white : Theme.fg, radius: 14, depth: 4, height: 40,
                                                                  font: Theme.letter(17)))
                        } else {
                            Button {
                                FX.play(.tap)
                                chosenLength = length
                            } label: {
                                Text("\(length)")
                                    .font(Theme.letter(17))
                                    .foregroundStyle(isOn ? Theme.bg : Theme.fg)
                                    .frame(maxWidth: .infinity, minHeight: Theme.tap)
                                    .background(RoundedRectangle(cornerRadius: Theme.radiusSmall, style: .continuous).fill(isOn ? Theme.fg : Theme.surface))
                                    .overlay(RoundedRectangle(cornerRadius: Theme.radiusSmall, style: .continuous).strokeBorder(Theme.border, lineWidth: isOn ? 0 : 1))
                            }
                            .buttonStyle(.plain)
                            .opacity(room.availableLengths.contains(length) ? 1 : 0.35)
                        }
                    }
                    .disabled(!room.availableLengths.contains(length))
                    .accessibilityLabel("\(length) letters, \(Rules.lengthNames[length] ?? "")")
                    .accessibilityAddTraits(isOn ? .isSelected : [])
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .transition(.opacity)
    }

    // MARK: Thread

    private func threadTitle(_ thread: PublicThread) -> String {
        room.daily.map { "Daily Thread #\($0.number)" } ?? "The Thread"
    }

    /// The five words so far: solved in green, revealed in grey, the rest still to come.
    private func threadWords(_ thread: PublicThread) -> some View {
        VStack(alignment: .leading, spacing: 5) {
            ForEach(Array(thread.slots.enumerated()), id: \.offset) { index, slot in
                if let slot {
                    TileWord(word: slot.word, status: slot.status == "won" ? .correct : .absent, size: 26)
                } else {
                    let length = thread.lengths.indices.contains(index) ? thread.lengths[index] : 0
                    Text("\(length) letters")
                        .font(Theme.captionStrong)
                        .foregroundStyle(Theme.tertiary)
                        .padding(.horizontal, 9)
                        .frame(height: 26)
                        .overlay(RoundedRectangle(cornerRadius: Theme.isPlay ? Theme.tileRadius(for: 26) : 6)
                            .strokeBorder(Theme.border, style: StrokeStyle(lineWidth: 1.5, dash: [4, 3])))
                }
            }
        }
    }

    private func threadProgress(_ thread: PublicThread) -> some View {
        let left = max(0, thread.total - thread.step - 1)
        return VStack(alignment: .leading, spacing: 10) {
            Text(threadTitle(thread)).eyebrow()
            threadWords(thread)
            Text("\(SheetCopy.count(left, "more word")) on this thread. They all share one hidden theme.")
                .font(Theme.caption)
                .foregroundStyle(Theme.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(14)
        .surfaceCard(radius: Theme.radius)
    }

    /// Whoever should pick now. On a shared phone, each player in seat order.
    private func themePicker(_ thread: PublicThread) -> PublicPlayer? {
        if game.isLocal { return room.players.first { !thread.pickedBy.contains($0.id) } }
        return thread.pickedBy.contains(game.playerId) ? nil : room.player(game.playerId)
    }

    @ViewBuilder
    private var themePick: some View {
        if let thread = room.thread {
            let picker = themePicker(thread)
            HStack {
                Text(threadTitle(thread)).eyebrow()
                Spacer()
                BonusPill(text: "+\(thread.bonus)")
            }
            Text(game.isLocal ? "\(picker?.name ?? "Everyone"), your pick" : "What ties these together?")
                .font(Theme.display(26))
                .foregroundStyle(Theme.fg)
                .accessibilityAddTraits(.isHeader)
            if game.isLocal {
                Text("What ties these together?").font(Theme.body).foregroundStyle(Theme.secondary)
            }
            threadWords(thread)
            if let picker {
                LazyVGrid(columns: [GridItem(.flexible(), spacing: Theme.s), GridItem(.flexible())], spacing: Theme.s) {
                    ForEach(thread.options ?? [], id: \.self) { option in
                        if Theme.isPlay {
                            Button {
                                FX.play(.tap)
                                game.pickTheme(option, playerId: game.isLocal ? picker.id : nil)
                            } label: {
                                Text(option).lineLimit(2).minimumScaleFactor(0.8)
                            }
                            .buttonStyle(ThickEdgeButtonStyle(height: 56, font: Theme.bodyStrong))
                        } else {
                            Button {
                                FX.play(.tap)
                                game.pickTheme(option, playerId: game.isLocal ? picker.id : nil)
                            } label: {
                                Text(option)
                                    .font(Theme.bodyStrong)
                                    .foregroundStyle(Theme.fg)
                                    .frame(maxWidth: .infinity, minHeight: 64)
                                    .surfaceCard(radius: Theme.radiusSmall)
                                    .contentShape(Rectangle())
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
                .disabled(game.isBusy)
            } else {
                let waiting = room.players.filter { !thread.pickedBy.contains($0.id) && $0.connected }.map(\.name)
                Label(waiting.isEmpty ? "Your pick is in" : "Your pick is in. Waiting for \(SheetCopy.list(waiting))…",
                      systemImage: "checkmark.circle.fill")
                    .font(Theme.body)
                    .foregroundStyle(Theme.secondary)
            }
            if room.players.count > 1 {
                progressRow(done: thread.pickedBy, label: "picked")
            }
        }
    }

    /// Everyone's badge, ticked once they have picked or voted.
    private func progressRow(done: [String], label: String) -> some View {
        HStack(spacing: 10) {
            ForEach(room.players) { player in
                let isDone = done.contains(player.id)
                PlayerBadge(name: player.name, index: player.index, size: 32)
                    .opacity(isDone ? 1 : 0.35)
                    .overlay(alignment: .bottomTrailing) {
                        if isDone {
                            Image(systemName: "checkmark.circle.fill")
                                .font(.caption)
                                .foregroundStyle(Theme.tile(.correct), Theme.bg)
                                .offset(x: 3, y: 3)
                        }
                    }
                    .accessibilityElement()
                    .accessibilityLabel("\(player.name), \(isDone ? label : "not yet")")
            }
        }
        .padding(.top, Theme.xs)
    }

    @ViewBuilder
    private var threadDone: some View {
        if let thread = room.thread {
            let theme = thread.theme ?? ""
            let picks = thread.picks ?? [:]
            VStack(spacing: 6) {
                Text(threadTitle(thread)).eyebrow()
                Text("The thread was").font(Theme.body).foregroundStyle(Theme.secondary)
                Text(theme)
                    .font(Theme.display(40, relativeTo: .largeTitle))
                    .brandGradient()
                    .accessibilityAddTraits(.isHeader)
            }
            if let daily = room.daily {
                DailyOutcome(result: StatsStore.shared.daily[daily.date] ?? dailyResult(thread, number: daily.number))
            } else if game.isSolo {
                let pick = picks[game.playerId]
                Label(pick == theme ? "You named it. +\(thread.bonus)" : pick.map { "You said \($0)" } ?? "No pick",
                      systemImage: pick == theme ? "checkmark.circle.fill" : "xmark.circle")
                    .font(Theme.bodyStrong)
                    .foregroundStyle(Theme.fg)
                threadWords(thread)
            } else {
                scoreboard(notes: Dictionary(uniqueKeysWithValues: room.players.map { ($0.id, picks[$0.id].map { "Said \($0)" } ?? "No pick") })) {
                    picks[$0.id] == theme ? thread.bonus : 0
                }
            }
        }
    }

    /// The same result `StatsStore.recordDaily` saves, for a room it hasn't seen.
    private func dailyResult(_ thread: PublicThread, number: Int) -> DailyResult {
        let rounds = room.history.suffix(thread.total)
        return DailyResult(number: number, slots: thread.slots.map { $0?.status ?? "revealed" },
                           guesses: (0..<thread.total).map { index in rounds.first { $0.roundNumber == index + 1 }?.attempts ?? 0 },
                           themeCorrect: thread.theme != nil && thread.picks?[game.playerId] == thread.theme,
                           theme: thread.theme ?? "")
    }

    @ViewBuilder
    private var dailyActions: some View {
        Button("Done") { router.leaveGame() }.buttonStyle(.primaryLarge)
        if let daily = room.daily, let thread = room.thread {
            ShareLink(item: StatsStore.shareText(StatsStore.shared.daily[daily.date] ?? dailyResult(thread, number: daily.number))) {
                Label("Share", systemImage: "square.and.arrow.up")
            }
            .buttonStyle(.outline)
        }
    }

    // MARK: Insider

    private var hasVoted: Bool { room.insider?.votedBy.contains(game.playerId) == true }

    @ViewBuilder
    private var vote: some View {
        if let insider = room.insider {
            Text("The Insider").eyebrow()
            if hasVoted {
                let waiting = room.players.filter { !insider.votedBy.contains($0.id) && $0.connected }
                Text(waiting.isEmpty ? "Counting the votes" : "Waiting for \(SheetCopy.count(waiting.count, "vote"))")
                    .font(Theme.display(26))
                    .foregroundStyle(Theme.fg)
                    .accessibilityAddTraits(.isHeader)
                if !waiting.isEmpty {
                    Text("Still deciding: \(SheetCopy.list(waiting.map(\.name)))")
                        .font(Theme.body)
                        .foregroundStyle(Theme.secondary)
                }
                progressRow(done: insider.votedBy, label: "voted")
            } else {
                Text(insider.youAreInsider ? "Blend in: vote for someone else." : "Who was steering you wrong?")
                    .font(Theme.display(26))
                    .foregroundStyle(Theme.fg)
                    .accessibilityAddTraits(.isHeader)
                if let word = room.targetWord {
                    HStack(spacing: Theme.s) {
                        Text(won ? "\(name(room.winnerId)) got" : "The word was").font(Theme.caption).foregroundStyle(Theme.secondary)
                        TileWord(word: word, status: won ? .correct : .absent, size: 22)
                    }
                }
                LazyVGrid(columns: [GridItem(.flexible(), spacing: Theme.s), GridItem(.flexible())], spacing: Theme.s) {
                    ForEach(room.players.filter { $0.id != game.playerId }) { player in
                        suspectCard(player)
                    }
                }
            }
        }
    }

    private func suspectCard(_ player: PublicPlayer) -> some View {
        let isOn = suspectId == player.id
        return Button {
            FX.play(.tap)
            suspectId = player.id
        } label: {
            VStack(spacing: Theme.s) {
                PlayerBadge(name: player.name, index: player.index, size: 48)
                Text(player.name).font(Theme.bodyStrong).foregroundStyle(Theme.fg).lineLimit(1)
            }
            .frame(maxWidth: .infinity, minHeight: 104)
            .padding(.horizontal, Theme.s)
            .modifier(SuspectPlate(isOn: isOn))
            .overlay(alignment: .topTrailing) {
                if isOn {
                    Image(systemName: "checkmark.circle.fill").font(.title3)
                        .foregroundStyle(Theme.isPlay ? Theme.Play.purple : Theme.fg).padding(Theme.s)
                }
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(player.name)
        .accessibilityAddTraits(isOn ? .isSelected : [])
    }

    @ViewBuilder
    private var voteActions: some View {
        if !hasVoted {
            Button(suspectId.map { "Confirm vote for \(name($0))" } ?? "Confirm vote") {
                if let suspectId { game.vote(suspectId) }
            }
            .buttonStyle(.primaryLarge)
            .disabled(suspectId == nil || game.isBusy)
        }
    }

    @ViewBuilder
    private var insiderDone: some View {
        if let insider = room.insider, let outcome = insider.outcome {
            let insiderName = name(insider.insiderId)
            let wasYou = insider.insiderId == game.playerId
            let votes = insider.votes ?? [:]
            let title = outcome.caught ? (wasYou ? "You were caught" : "Caught!") : (wasYou ? "You got away with it" : "The Insider escaped")
            header("The Insider", title, lit: outcome.caught != wasYou)
            HStack(spacing: Theme.s) {
                if let player = room.player(insider.insiderId) {
                    PlayerBadge(name: player.name, index: player.index, size: 32)
                }
                Text("The Insider was \(Text(insiderName).font(Theme.bodyStrong)).")
                    .font(Theme.body)
                    .foregroundStyle(Theme.fg)
            }
            if let word = room.targetWord {
                TileWord(word: word, status: won ? .correct : .absent, size: 28)
            }
            VStack(alignment: .leading, spacing: 6) {
                Text("The vote").eyebrow()
                ForEach(room.players.filter { (outcome.tally[$0.id] ?? 0) > 0 }
                    .sorted { (outcome.tally[$0.id] ?? 0, -$0.index) > (outcome.tally[$1.id] ?? 0, -$1.index) }) { player in
                    TallyRow(player: player, count: outcome.tally[player.id] ?? 0, isInsider: player.id == insider.insiderId,
                             voters: room.players.filter { votes[$0.id] == player.id })
                }
                if outcome.tally.isEmpty {
                    Text("Nobody voted.").font(Theme.body).foregroundStyle(Theme.secondary)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            VStack(alignment: .leading, spacing: Theme.xs) {
                Text(outcome.caught
                     ? "+\(insider.points.catch) to everyone who named \(insiderName)"
                     : "+\(insider.points.escape) to \(insiderName) for slipping through")
                if !outcome.solved {
                    Text("+\(insider.points.unsolved) to \(insiderName): the word went unsolved")
                }
            }
            .font(Theme.caption)
            .foregroundStyle(Theme.secondary)
            .frame(maxWidth: .infinity, alignment: .leading)
            scoreboard { player in
                // The same sums as the server's scoreInsider, plus the solve.
                var gain = player.id == room.winnerId ? 1 : 0
                if player.id == insider.insiderId {
                    if !outcome.caught { gain += insider.points.escape }
                    if !outcome.solved { gain += insider.points.unsolved }
                } else if outcome.caught, votes[player.id] == insider.insiderId {
                    gain += insider.points.catch
                }
                return gain
            }
        }
    }
}

// MARK: Pieces

/// System sheet dressing in Paper. A Playground card needs none.
private struct RoundEndChrome: ViewModifier {
    func body(content: Content) -> some View {
        if Theme.isPlay { content } else { content.gameSheetChrome([.medium, .large]) }
    }
}

/// A suspect's card: bordered in Paper, on a thick edge in Playground.
private struct SuspectPlate: ViewModifier {
    let isOn: Bool

    func body(content: Content) -> some View {
        if Theme.isPlay {
            content.surfaceCard(radius: Theme.radius, selected: isOn)
        } else {
            let shape = RoundedRectangle(cornerRadius: Theme.radius, style: .continuous)
            content
                .background(shape.fill(Theme.surface))
                .overlay(shape.strokeBorder(isOn ? AnyShapeStyle(Theme.gradient) : AnyShapeStyle(Theme.border), lineWidth: isOn ? 3 : 1))
        }
    }
}

private struct BonusPill: View {
    let text: String

    var body: some View {
        Text(text)
            .font(Theme.captionStrong)
            .foregroundStyle(.white)
            .padding(.horizontal, 8)
            .padding(.vertical, 2)
            .background(Capsule().fill(Theme.gradient))
    }
}

/// One player on the scoreboard. What they just earned pops in beside the score.
private struct ScoreRow: View {
    let rank: Int
    let player: PublicPlayer
    let isYou: Bool
    let gain: Int
    let note: String
    let isAway: Bool

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var shown = false

    var body: some View {
        HStack(spacing: 10) {
            Text("\(rank)")
                .font(Theme.captionStrong)
                .foregroundStyle(Theme.tertiary)
                .frame(width: 18)
            PlayerBadge(name: player.name, index: player.index, size: 32)
                .opacity(isAway ? 0.45 : 1)
            VStack(alignment: .leading, spacing: 1) {
                Text(isYou ? "\(player.name) (you)" : player.name)
                    .font(Theme.bodyStrong)
                    .foregroundStyle(Theme.fg)
                    .lineLimit(1)
                if !note.isEmpty {
                    Text(note).font(Theme.caption).foregroundStyle(Theme.secondary)
                }
            }
            Spacer(minLength: Theme.s)
            if gain > 0 {
                BonusPill(text: "+\(gain)")
                    .scaleEffect(shown || reduceMotion ? 1 : 0.4)
                    .opacity(shown ? 1 : 0)
            }
            Text("\(player.score)")
                .font(Theme.text(20, .semibold, relativeTo: .title3))
                .monospacedDigit()
                .foregroundStyle(Theme.fg)
        }
        .padding(.leading, Theme.s)
        .padding(.trailing, 12)
        .frame(minHeight: 52)
        .surfaceCard(radius: Theme.radiusSmall, selected: isYou)
        .onAppear {
            withAnimation(reduceMotion ? Theme.quick : Theme.spring.delay(0.25 + Double(rank) * 0.05)) { shown = true }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(rank). \(player.name)\(isYou ? ", you" : ""), \(SheetCopy.count(player.score, "point"))"
                            + (gain > 0 ? ", plus \(gain) this round" : "") + (note.isEmpty ? "" : ", \(note)"))
    }
}

/// One accused player: how many votes, and who cast them.
private struct TallyRow: View {
    let player: PublicPlayer
    let count: Int
    let isInsider: Bool
    let voters: [PublicPlayer]

    var body: some View {
        HStack(spacing: 10) {
            PlayerBadge(name: player.name, index: player.index, size: 32)
            Text(player.name).font(Theme.bodyStrong).foregroundStyle(Theme.fg).lineLimit(1)
            if isInsider { BonusPill(text: "Insider") }
            Spacer(minLength: Theme.s)
            HStack(spacing: Theme.isPlay ? 2 : -6) {
                ForEach(voters) { voter in
                    PlayerBadge(name: voter.name, index: voter.index, size: 22)
                        .overlay { if !Theme.isPlay { Circle().strokeBorder(Theme.surface, lineWidth: 1.5) } }
                }
            }
            Text(SheetCopy.count(count, "vote")).font(Theme.captionStrong).foregroundStyle(Theme.secondary)
        }
        .padding(.leading, Theme.s)
        .padding(.trailing, 12)
        .frame(minHeight: 52)
        .surfaceCard(radius: Theme.radiusSmall)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(player.name)\(isInsider ? ", the Insider" : ""), \(SheetCopy.count(count, "vote")) from \(SheetCopy.list(voters.map(\.name)))")
    }
}

/// A finished Daily Thread: the squares, the streak, and when the next one lands.
private struct DailyOutcome: View {
    let result: DailyResult

    var body: some View {
        let summary = StatsStore.shared.dailySummary
        VStack(spacing: 14) {
            HStack(spacing: 5) {
                ForEach(Array(result.slots.enumerated()), id: \.offset) { _, slot in
                    RoundedRectangle(cornerRadius: Theme.tileRadius(for: 26))
                        .fill(Theme.tile(slot == "won" ? .correct : .absent))
                        .frame(width: 26, height: 26)
                }
                Label(result.themeCorrect ? "Theme named" : "Theme missed",
                      systemImage: result.themeCorrect ? "checkmark" : "xmark")
                    .font(Theme.captionStrong)
                    .foregroundStyle(Theme.fg)
                    .padding(.leading, Theme.s)
            }
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("\(result.solved) of \(result.slots.count) words solved, theme \(result.themeCorrect ? "named" : "missed")")

            VStack(spacing: 12) {
                HStack(alignment: .firstTextBaseline, spacing: Theme.s) {
                    Text("\(summary.streak)")
                        .font(Theme.display(40, relativeTo: .largeTitle))
                        .foregroundStyle(summary.streak > 0 ? Theme.tile(.correct) : Theme.fg)
                    Text("day streak").font(Theme.bodyStrong).foregroundStyle(Theme.fg)
                    Spacer()
                    Text("Best \(summary.best)").font(Theme.caption).foregroundStyle(Theme.secondary)
                }
                .accessibilityElement(children: .ignore)
                .accessibilityLabel("\(SheetCopy.count(summary.streak, "day")) streak, best \(summary.best)")
                HStack(spacing: 6) {
                    ForEach(summary.week) { day in
                        Text(day.label)
                            .font(Theme.letter(13))
                            .foregroundStyle(day.state == .named ? Theme.tileInk(.correct) : day.state == .played ? Theme.tileInk(.present) : Theme.tertiary)
                            .frame(maxWidth: .infinity, minHeight: 32)
                            .background(Circle().fill(fill(day.state)))
                            .overlay(Circle().strokeBorder(day.isToday ? Theme.fg : .clear, lineWidth: 2))
                    }
                }
                .accessibilityHidden(true)
            }
            .padding(14)
            .surfaceCard(radius: Theme.radius)

            VStack(spacing: 2) {
                Text("See you tomorrow").font(Theme.heading).foregroundStyle(Theme.fg)
                TimelineView(.periodic(from: .now, by: 1)) { timeline in
                    Text("Next thread in \(Duration.seconds(Int(StatsStore.untilTomorrow(from: timeline.date))).formatted(.time(pattern: .hourMinuteSecond)))")
                        .font(Theme.mono(14, relativeTo: .subheadline))
                        .foregroundStyle(Theme.secondary)
                }
            }
        }
    }

    private func fill(_ state: DailyDay.State) -> Color {
        switch state {
        case .named: Theme.tile(.correct)
        case .played: Theme.tile(.present)
        case .missed, .before: Theme.surface2
        }
    }
}

#if DEBUG
#Preview("Playground result card") {
    @Previewable @State var brain = HunchBrain()
    BoardView(game: .sheetSample())
        .padding(12)
        .frame(maxHeight: .infinity, alignment: .top)
        .brandBackground()
        .playCard(isPresented: .constant(true)) {
            RoundEndSheet(game: .sheetSample())
        }
        .environment(Router())
        .environment(brain)
}

#Preview("Solved") {
    Color.clear.sheet(isPresented: .constant(true)) {
        RoundEndSheet(game: .sheetSample()).environment(Router())
    }
}
#endif
