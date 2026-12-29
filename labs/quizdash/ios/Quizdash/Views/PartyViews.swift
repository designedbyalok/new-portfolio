import SwiftUI

// Parties of 2 to 8 people, and 2 against 2. The web versions are in web/party.jsx.

private let teamNames: [LocalizedStringKey] = ["Orange team", "Blue team"]
private let teamColors = [Color(hex: "#C25100"), Color(hex: "#0A6FD6")]

private extension MatchState {
    func shownName(_ i: Int) -> String { i == me ? String(localized: "You") : players[i].name }
    var isHost: Bool { host == me }
}

struct PartyMatchView: View {
    let state: MatchState

    var body: some View {
        switch state.phase {
        case .waiting: PartyLobby(state: state)
        case .ready: PartyReady(state: state)
        case .play, .reveal: PartyQuestion(state: state)
        case .end: PartyEnd(state: state)
        }
    }
}

// MARK: Lobby

/// Who is here, the code to share, and Start for the host.
private struct PartyLobby: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    let state: MatchState

    private var teams: Bool { state.teams == true }
    private var here: Int { state.players.count { !$0.away } }
    private var even: Bool { [0, 1].allSatisfy { team in state.players.count { $0.team == team && !$0.away } == 2 } }
    private var ready: Bool { teams ? even : here > 1 }
    private var note: LocalizedStringKey? {
        if !ready { return !teams ? "Waiting for your friends" : here < 4 ? "Waiting for \(4 - here) more" : "You need two players on each team" }
        guard !state.isHost, let host = state.host else { return nil }
        return "Waiting for \(state.players[host].name) to start"
    }
    private var inviteURL: URL {
        Config.server.appending(path: state.topic == "mixed" ? "" : "quiz/\(state.topic)/")
            .appending(queryItems: [URLQueryItem(name: "room", value: state.code), URLQueryItem(name: "n", value: String(state.size)), URLQueryItem(name: "party", value: "1")])
    }

    var body: some View {
        ScrollView {
            VStack(spacing: Theme.m) {
                VStack(spacing: 2) {
                    Text(teams ? "2 against 2" : "Party").font(.largeTitle.weight(.black)).fontDesign(.rounded).accessibilityAddTraits(.isHeader)
                    Text("\(catalog.title(state.topic)) · \(state.size) questions").font(.subheadline).foregroundStyle(.white.opacity(0.85))
                }
                VStack(spacing: Theme.xs) {
                    Text("Room code").font(.footnote.weight(.medium)).foregroundStyle(.white.opacity(0.85))
                    Text(state.code).font(.system(.largeTitle, design: .monospaced, weight: .bold)).tracking(6).textSelection(.enabled)
                    ShareLink(item: inviteURL, message: Text("Join my \(catalog.title(state.topic)) party on Quizdash. Room \(state.code).")) {
                        Label("Share invite", systemImage: "square.and.arrow.up").font(.headline).fontDesign(.rounded)
                            .frame(maxWidth: .infinity, minHeight: 48).contentShape(.capsule)
                    }
                    .buttonStyle(PressScale()).background(.white.opacity(0.16), in: .capsule).padding(.top, Theme.s)
                }
                .padding(Theme.m).glassCard(radius: 28)
                if state.isHost {
                    Picker("How to play", selection: Binding(get: { teams }, set: { FX.play(.select); game.setTeams($0) })) {
                        Text("Free for all").tag(false)
                        Text("2 against 2").tag(true)
                    }
                    .pickerStyle(.segmented).controlSize(.large)
                    .disabled(!teams && state.players.count > 4)
                    if !teams && state.players.count > 4 { Text("2 against 2 is for four players.").font(.footnote).foregroundStyle(.white.opacity(0.85)) }
                }
                if teams {
                    AdaptiveStack(vertical: .top) { ForEach([0, 1], id: \.self) { team($0) } }
                } else {
                    VStack(spacing: 0) {
                        ForEach(Array(state.players.enumerated()), id: \.element.seat) { i, _ in person(i) }
                        if state.players.count < 8 { OpenSeat() }
                    }
                    .padding(8).glassCard(radius: 28)
                    Text("\(state.players.count) of 8 players").font(.footnote).foregroundStyle(.white.opacity(0.85))
                }
            }
            .padding(.bottom, Theme.m)
        }
        .scrollIndicators(.hidden).scrollBounceBehavior(.basedOnSize)
        .foregroundStyle(.white)
        .animation(.snappy, value: state.players)
        .floatingBar {
            VStack(spacing: 10) {
                if let note { Text(note).font(.subheadline.weight(.semibold)).foregroundStyle(.white) }
                if state.isHost { PrimaryButton(title: "Start", systemImage: "play.fill") { game.begin() }.disabled(!ready).opacity(ready ? 1 : 0.5) }
            }
            .padding(.bottom, Theme.xs)
        }
    }

    private func team(_ team: Int) -> some View {
        let members = state.players.indices.filter { state.players[$0].team == team }
        return VStack(spacing: 4) {
            Text(teamNames[team]).font(.headline).fontDesign(.rounded)
            ForEach(members, id: \.self) { person($0) }
            ForEach(0..<max(0, 2 - members.count), id: \.self) { _ in OpenSeat() }
            if state.players[state.me].team != team {
                Button { FX.play(.select); game.join(team: team) } label: {
                    Text("Join this team").font(.subheadline.weight(.bold)).frame(maxWidth: .infinity, minHeight: 44)
                        .background(.white.opacity(0.2), in: .capsule).contentShape(.capsule)
                }
                .buttonStyle(PressScale())
            }
        }
        .padding(10).frame(maxWidth: .infinity)
        .background(teamColors[team], in: .card(24))
    }

    private func person(_ i: Int) -> some View {
        let p = state.players[i]
        return HStack(spacing: 10) {
            AvatarView(index: p.avatar, size: 40)
            VStack(alignment: .leading, spacing: 0) {
                Text(state.shownName(i)).font(teams ? .subheadline.weight(.bold) : .headline).lineLimit(1)
                if p.away || i == state.host { Text(p.away ? "Away" : "Host").font(.caption.weight(.medium)) } else { TitleText(avatar: p.avatar).font(.caption.weight(.medium)) }
            }
            Spacer(minLength: 0)
            if state.isHost && i != state.me {
                Button { FX.play(.tap); game.remove(p) } label: { Image(systemName: "xmark").font(.footnote.weight(.bold)).frame(width: 36, height: 44).contentShape(.rect) }
                    .buttonStyle(PressScale()).accessibilityLabel("Remove \(p.name)")
            }
        }
        .frame(minHeight: 50).padding(.horizontal, 4)
        .opacity(p.away ? 0.5 : 1)
    }
}

private struct OpenSeat: View {
    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: "plus").font(.subheadline.weight(.bold)).frame(width: 40, height: 40)
                .overlay(Circle().strokeBorder(.white.opacity(0.4), style: StrokeStyle(lineWidth: 2, dash: [5, 4])))
            Text("Open seat").font(.subheadline).lineLimit(1).minimumScaleFactor(0.8)
            Spacer(minLength: 0)
        }
        .foregroundStyle(.white.opacity(0.85)).frame(minHeight: 50).padding(.horizontal, 4)
        .accessibilityElement(children: .combine)
    }
}

// MARK: Countdown

/// Everyone's faces around the countdown.
private struct PartyReady: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    let state: MatchState

    var body: some View {
        let all = Array(state.players.indices), half = (all.count + 1) / 2
        let rows = state.teams == true ? state.sides.reversed().map { $0.members.map(\.index) } : [Array(all[..<half]), Array(all[half...])]
        VStack(spacing: Theme.l) {
            faces(rows[0]).frame(maxHeight: .infinity, alignment: .bottom)
            CountdownNumber(deadline: game.deadline)
                .foregroundStyle(.black).frame(width: 116, height: 116)
                .background(Color(hex: "#FFD32E").gradient, in: .circle)
                .overlay(Circle().strokeBorder(.white, lineWidth: 6))
            faces(rows[1]).frame(maxHeight: .infinity, alignment: .top)
            Text("\(catalog.title(state.topic)) · \(state.size) questions").font(.headline).fontDesign(.rounded)
                .padding(.horizontal, 18).padding(.vertical, 12).background(.black.opacity(0.4), in: .capsule).padding(.bottom, Theme.m)
        }
        .foregroundStyle(.white).frame(maxWidth: .infinity)
    }

    private func faces(_ row: [Int]) -> some View {
        HStack(alignment: .top, spacing: 14) {
            ForEach(row, id: \.self) { i in
                VStack(spacing: 7) {
                    AvatarView(index: state.players[i].avatar, size: row.count > 2 ? 70 : 104).overlay(Circle().strokeBorder(.white, lineWidth: 4))
                    Text(state.shownName(i)).font(.subheadline.weight(.bold)).fontDesign(.rounded).lineLimit(1).minimumScaleFactor(0.7)
                    TitleText(avatar: state.players[i].avatar).font(.caption.weight(.semibold))
                }
                .frame(maxWidth: 130)
            }
        }
    }
}

// MARK: Questions

private struct PartyQuestion: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let state: MatchState
    @State private var tray = false

    private var result: Round? { state.phase == .reveal ? state.results.last : nil }
    private var answered: Bool { state.phase == .reveal || state.answered == true || game.pending != nil }
    private var chosen: Answer? {
        if let c = state.choice { return .choice(c) }
        return game.pending ?? result?.pick(state.me).flatMap(Answer.init)
    }

    var body: some View {
        if let q = state.question {
            VStack(spacing: 10) {
                PartyScores(state: state, result: result).zIndex(1)
                QuestionStage(question: q, caption: "Question \(state.turn + 1) of \(state.size)", quiz: catalog.quiz(q.topic),
                              double: state.turn == state.size - 1, enabled: state.phase == .play, chosen: chosen, reveal: result?.key,
                              crowd: result.map { r in state.players.indices.map { .init(avatar: state.players[$0].avatar, pick: r.pick($0)) } } ?? []) { game.submit($0) }
                    .id(state.turn)
                    .transition(.question(reduceMotion))
                HStack(spacing: 0) {
                    Color.clear.frame(width: 44, height: 44)
                    feedback.frame(maxWidth: .infinity, minHeight: 36)
                    Button { FX.play(.tap); tray.toggle() } label: {
                        Image(systemName: tray ? "xmark" : "face.smiling").font(.title3.weight(.semibold))
                            .frame(width: 44, height: 44).background(.white.opacity(0.16), in: .circle).contentShape(.circle)
                    }
                    .buttonStyle(PressScale())
                    .accessibilityLabel(tray ? "Close reactions" : "Reactions")
                    .opacity(answered ? 1 : 0).disabled(!answered)
                }
                .overlay(alignment: .bottomTrailing) {
                    if tray && answered { ReactionTray { tray = false }.offset(y: -52).transition(.scale(scale: 0.8, anchor: .bottomTrailing).combined(with: .opacity)) }
                }
                .animation(.app(reduceMotion), value: tray)
            }
            .foregroundStyle(.white)
            .padding(.bottom, Theme.xs)
            .animation(.app(reduceMotion), value: state.turn)
            .onChange(of: state.turn) { tray = false }
        }
    }

    @ViewBuilder private var feedback: some View {
        Group {
            if let result {
                let got = result.points.map { $0[state.me] } ?? 0
                if got > 0 { Label(result.winner == state.me ? "+\(got), the fastest" : "+\(got) points", systemImage: "checkmark.circle.fill").foregroundStyle(Theme.win) }
                else { Label(result.pick(state.me) == nil ? "Out of time" : "Not quite", systemImage: "xmark.circle.fill").foregroundStyle(Theme.loss) }
            } else if answered {
                let left = state.players.indices.count { state.players[$0].left != true && !(state.locked.indices.contains($0) && state.locked[$0]) }
                Text(left > 0 && state.answered == true ? "Locked in · waiting for \(left)" : "Locked in").foregroundStyle(.white.opacity(0.85))
            }
        }
        .font(.subheadline.weight(.bold)).fontDesign(.rounded).lineLimit(1).minimumScaleFactor(0.8)
    }
}

/// Everyone's score in a strip that keeps its order, so nobody jumps about.
private struct PartyScores: View {
    @Environment(GameModel.self) private var game
    let state: MatchState
    let result: Round?

    var body: some View {
        if state.teams == true {
            HStack(spacing: 10) {
                ForEach(state.sides) { side in
                    HStack(spacing: 2) {
                        ForEach(side.members) { cell($0.index) }
                        Text("\(side.score)").font(.title2.weight(.black).monospacedDigit()).fontDesign(.rounded)
                            .contentTransition(.numericText(value: Double(side.score))).frame(minWidth: 40)
                    }
                    .padding(4).padding(.trailing, 4).frame(maxWidth: .infinity)
                    .background(teamColors[side.team], in: .card(20))
                    .accessibilityElement(children: .contain).accessibilityLabel(Text(teamNames[side.team]))
                }
            }
            .animation(.snappy, value: state.players)
        } else {
            HStack(spacing: 3) { ForEach(Array(state.players.indices), id: \.self) { cell($0) } }.animation(.snappy, value: state.players)
        }
    }

    private func cell(_ i: Int) -> some View {
        let p = state.players[i], locked = result == nil && state.locked.indices.contains(i) && state.locked[i], gone = p.left == true
        let leads = state.teams != true && !gone && p.score > 0 && p.score == state.standings.first?.player.score
        let status: String = result?.points.map { "+\($0[i])" } ?? (gone ? String(localized: "Left") : p.away ? String(localized: "Away") : state.shownName(i))
        return VStack(spacing: 1) {
            AvatarView(index: p.avatar, size: 34)
                .overlay(alignment: .bottomTrailing) { if locked { Image(systemName: "checkmark.circle.fill").font(.caption).foregroundStyle(.white, Theme.winFill).transition(.scale) } }
                .overlay(alignment: .top) { if leads { Image(systemName: "crown.fill").font(.caption2).foregroundStyle(.yellow).offset(y: -9) } }
            Text("\(p.score)").font(.subheadline.weight(.heavy).monospacedDigit()).fontDesign(.rounded).contentTransition(.numericText(value: Double(p.score)))
            Text(status).font(.caption2.weight(.medium)).lineLimit(1).minimumScaleFactor(0.8).foregroundStyle(.white.opacity(0.88))
        }
        .dynamicTypeSize(...DynamicTypeSize.xLarge)
        .padding(.top, 8).padding(.bottom, 4).frame(maxWidth: 92)
        .background { if i == state.me { RoundedRectangle.card(15).fill(.white.opacity(0.18)).strokeBorder(.white.opacity(0.35)) } }
        .opacity(gone ? 0.45 : 1)
        .overlay(alignment: i == 0 ? .topLeading : i == state.players.count - 1 ? .topTrailing : .top) { FlashBubble(flash: game.flashes[i], trailing: i == state.players.count - 1).offset(y: 62) }
        .zIndex(game.flashes[i] == nil ? 0 : 1)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(state.shownName(i)), \(p.score) points\(gone ? ", left" : p.away ? ", reconnecting" : locked ? ", locked in" : "")")
    }
}

// MARK: Result

private struct PartyEnd: View {
    @Environment(GameModel.self) private var game
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let state: MatchState
    @State private var landed = false
    #if !APPCLIP
    @State private var shown: Person?
    #endif

    var body: some View {
        let table = state.standings, mine = table.first { $0.index == state.me }!
        let sides = state.teams == true ? state.sides : [], lead = sides.isEmpty ? 0 : sides[0].score - sides[1].score
        let shared = table.contains { $0.index != state.me && $0.player.left != true && $0.place == mine.place }
        let won = sides.isEmpty ? mine.place == 1 && mine.player.score > 0 : lead > 0
        let heading = !sides.isEmpty ? (lead > 0 ? "Your team wins!" : lead < 0 ? "Your team lost" : "It’s a draw")
            : won ? (shared ? "Joint first!" : "You win!") : "You came \(DailyQuiz.ordinal(mine.place))"
        ScrollView {
            VStack(spacing: 20) {
                VStack(spacing: 2) {
                    Text(heading).font(.system(size: 48, weight: .black, design: .rounded)).minimumScaleFactor(0.5).lineLimit(1)
                        .foregroundStyle(won ? AnyShapeStyle(Color(hex: "#FFD32E").gradient) : AnyShapeStyle(.white))
                        .scaleEffect(landed || reduceMotion ? 1 : 0.4).accessibilityAddTraits(.isHeader)
                    Text("\(catalog.title(state.topic)) · \(state.size) questions").font(.subheadline.weight(.semibold)).foregroundStyle(.white.opacity(0.85))
                }
                if sides.isEmpty {
                    VStack(spacing: 0) { ForEach(table) { row($0, ranked: true) } }.glassCard(radius: 26)
                } else {
                    ForEach(sides) { side in
                        VStack(spacing: 0) {
                            HStack {
                                Text(teamNames[side.team]).font(.headline)
                                Spacer()
                                Text("\(side.score)").font(.title.weight(.black).monospacedDigit())
                            }
                            .fontDesign(.rounded).padding(.horizontal, 16).padding(.top, 10)
                            ForEach(side.members.sorted { $0.player.score > $1.player.score }) { row($0, ranked: false) }
                        }
                        .background(teamColors[side.team], in: .card(26))
                    }
                }
                if state.closed != true { ReactionRow() }
                if let record = game.lastRecord { Earnings(record: record, size: state.size, landed: landed) }
                Recap(rounds: state.results, me: state.me)
            }
            .padding(.vertical, Theme.m)
        }
        .foregroundStyle(.white)
        .scrollIndicators(.hidden).scrollBounceBehavior(.basedOnSize).softTopEdge()
        .floatingBar { actions }
        .overlay { if won { Confetti().ignoresSafeArea() } }
        .onAppear { withAnimation(reduceMotion ? .easeInOut(duration: 0.2) : .spring(duration: 0.7, bounce: 0.45).delay(0.15)) { landed = true } }
        #if !APPCLIP
        .sheet(item: $shown) { PlayerSheet(person: $0) }
        #endif
    }

    private func row(_ s: MatchState.Standing, ranked: Bool) -> some View {
        let p = s.player, me = s.index == state.me
        return HStack(spacing: 11) {
            if ranked {
                Text(p.left == true ? "–" : "\(s.place)").font(.subheadline.weight(.heavy).monospacedDigit()).fontDesign(.rounded)
                    .foregroundStyle(s.place == 1 && p.left != true ? .black.opacity(0.8) : .white)
                    .frame(width: 32, height: 32).background { if s.place == 1 && p.left != true { Circle().fill(Color(hex: "#FFC83A").gradient) } }
            }
            AvatarView(index: p.avatar, size: 42)
                .overlay(alignment: .topLeading) { FlashBubble(flash: game.flashes[s.index]).offset(x: 34, y: 2) }
            VStack(alignment: .leading, spacing: 1) {
                Text(me ? "\(p.name) (you)" : p.name).font(.headline).lineLimit(1).minimumScaleFactor(0.8)
                if p.left == true || p.away { Text(p.left == true ? "Left the game" : "Away").font(.caption) }
            }
            Spacer(minLength: 4)
            #if !APPCLIP
            if !me, let pid = p.pid, pid != state.players[state.me].pid {
                Button { FX.play(.tap); shown = Person(pid: pid, name: p.name, avatar: p.avatar) } label: {
                    Image(systemName: "person.badge.plus").font(.subheadline.weight(.semibold)).frame(width: 44, height: 44).contentShape(.circle)
                }
                .buttonStyle(PressScale()).accessibilityLabel("About \(p.name)")
            }
            #endif
            Text("\(p.score)").font(.title3.weight(.heavy).monospacedDigit()).fontDesign(.rounded)
        }
        .padding(.leading, 10).padding(.trailing, 16).padding(.vertical, 8)
        .background(me ? Color.white.opacity(0.14) : .clear, in: .card(26))
        .opacity(p.left == true ? 0.55 : 1)
        .zIndex(game.flashes[s.index] == nil ? 0 : 1)
    }

    private var actions: some View {
        VStack(spacing: 10) {
            if state.closed == true {
                Text("The party has ended").font(.subheadline.weight(.semibold))
            } else if state.isHost {
                PrimaryButton(title: "Play again", systemImage: "arrow.clockwise") { game.again() }
            } else if let host = state.host {
                Text("\(state.players[host].name) can start the next game").font(.subheadline.weight(.semibold))
            }
            SecondaryButton(title: state.closed == true ? "Done" : "Leave party") { FX.play(.back); game.leave() }
        }
        .padding(.bottom, Theme.xs)
    }
}
