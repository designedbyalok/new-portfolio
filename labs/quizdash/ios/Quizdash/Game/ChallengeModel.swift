import Foundation
import Observation

/// How a challenge screen was opened.
enum ChallengeLaunch: Identifiable, Hashable {
    /// Start a new one. "friend" makes a link to share; "open" plays against the next person on the topic.
    case create(mode: String, topic: String, size: Int, difficulty: String)
    /// Open an existing challenge from a link or the lobby list.
    case open(String)

    var id: String {
        switch self {
        case .create(let mode, let topic, let size, let difficulty): "new-\(mode)-\(topic)-\(size)-\(difficulty)"
        case .open(let id): id
        }
    }
}

/// Plays one challenge alone against the clock. The server times every answer, so
/// both players get the same ten seconds whenever they play.
@Observable
final class ChallengeModel {
    enum Stage: Equatable { case loading, intro, countdown, question, reveal, finished, failed(String) }

    private(set) var stage: Stage = .loading
    private(set) var summary: ChallengeSummary?
    private(set) var turn: ChallengeTurn?
    private(set) var answer: ChallengeAnswer?
    private(set) var picked: Answer?
    private(set) var deadline = Date()
    /// This player's result per question so far: true, false, or nil for a timeout.
    private(set) var marks: [Bool?] = []
    private(set) var size = 7
    private(set) var topic = "mixed"

    @ObservationIgnored private let launch: ChallengeLaunch
    @ObservationIgnored private let profile: ProfileStore
    @ObservationIgnored private var id: String?

    init(launch: ChallengeLaunch, profile: ProfileStore) {
        self.launch = launch
        self.profile = profile
    }

    func begin() async {
        do {
            switch launch {
            case .create(let mode, let topic, let size, let difficulty):
                self.topic = topic
                self.size = size
                let seat = try await ChallengeAPI.create(mode: mode, topic: topic, size: size,
                                                         name: profile.displayName, avatar: profile.avatar, difficulty: difficulty,
                                                         seen: profile.seen(topic))
                id = seat.id
                summary = try await ChallengeAPI.summary(seat.id)
                await countdown()
            case .open(let id):
                self.id = id
                let summary = try await ChallengeAPI.summary(id)
                self.summary = summary
                topic = summary.topic
                size = summary.size
                switch summary.state {
                case .join, .play, .closed, .expired: stage = .intro
                default: await finish()
                }
            }
        } catch {
            stage = .failed(error.localizedDescription)
        }
    }

    /// Accept (if needed) and start playing.
    func play() async {
        guard let id, let summary else { return }
        do {
            if summary.you == nil {
                _ = try await ChallengeAPI.join(id, name: profile.displayName, avatar: profile.avatar)
            }
            await countdown()
        } catch {
            stage = .failed(error.localizedDescription)
        }
    }

    func submit(_ answer: Answer) {
        guard stage == .question, picked == nil, let id, let turn else { return }
        picked = answer
        FX.play(.lock)
        Task {
            do {
                let result = try await ChallengeAPI.answer(id, turn: turn.turn, answer: answer)
                self.answer = result
                marks.append(result.time == nil ? nil : result.correct)
                FX.play(result.time == nil ? .timeout : result.correct ? .right : .wrong)
                let streak = marks.reversed().prefix { $0 == true }.count
                if streak >= 2 {
                    Task {
                        try? await Task.sleep(for: .seconds(0.55))
                        FX.play(.streak(streak))
                    }
                }
                stage = .reveal
                try? await Task.sleep(for: .seconds(1.6))
                if result.done { await finish() } else { await advance() }
            } catch let error as ChallengeError where error.error == "out-of-turn" {
                await advance()
            } catch {
                stage = .failed(error.localizedDescription)
            }
        }
    }

    // MARK: Flow

    private func countdown() async {
        stage = .countdown
        FX.play(.ready)
        deadline = .now.addingTimeInterval(3)
        try? await Task.sleep(for: .seconds(3))
        await advance()
    }

    private func advance() async {
        guard let id else { return }
        do {
            let next = try await ChallengeAPI.next(id)
            if next.done { return await finish() }
            // A resumed challenge may have timed-out questions in between.
            while marks.count < next.turn { marks.append(nil) }
            turn = next
            picked = nil
            answer = nil
            deadline = .now.addingTimeInterval((next.left ?? 10000) / 1000)
            if next.turn > 0 { FX.play(.whoosh) }
            stage = .question
            FX.play(.go)
            watchClock(for: next.turn)
        } catch {
            stage = .failed(error.localizedDescription)
        }
    }

    /// When time runs out with no pick, show it briefly, then ask the server for the next question.
    private func watchClock(for turnNumber: Int) {
        let deadline = self.deadline
        Task {
            for second in [3.0, 2.0, 1.0] {
                try? await Task.sleep(for: .seconds(max(0, deadline.timeIntervalSinceNow - second)))
                guard stage == .question, turn?.turn == turnNumber, picked == nil else { return }
                FX.play(.tick(Int(second)))
            }
        }
        let wait = max(0, deadline.timeIntervalSinceNow) + 0.25
        Task {
            try? await Task.sleep(for: .seconds(wait))
            guard stage == .question, turn?.turn == turnNumber, picked == nil else { return }
            marks.append(nil)
            stage = .reveal
            FX.play(.timeout)
            try? await Task.sleep(for: .seconds(1.2))
            await advance()
        }
    }

    private func finish() async {
        guard let id else { return }
        do {
            let summary = try await ChallengeAPI.summary(id)
            self.summary = summary
            if let rounds = summary.rounds, let you = summary.you {
                profile.award(challenge: id, results: rounds.map { ($0.topic, $0.isCorrect($0.pick(you))) }, asked: rounds)
            }
            stage = .finished
            if summary.state == .done, let me = summary.me?.score, let them = summary.rival?.score {
                FX.play(me > them ? .win : me < them ? .lose : .draw)
            } else {
                FX.play(.draw)
            }
        } catch {
            stage = .failed(error.localizedDescription)
        }
    }
}
