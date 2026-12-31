import Foundation
import Observation

/// How a challenge screen was opened.
enum ChallengeLaunch: Identifiable, Hashable {
    /// Start a new one. "friend" goes to the friend in `to`, or makes a link to share; "open" plays against the next person on the topic.
    case create(mode: String, topic: String, size: Int, difficulty: String, to: String? = nil)
    /// Start a new one on something from Learn. `seen` is what the player was just asked.
    case learn(LessonRef, seen: [String], to: String? = nil)
    /// Open an existing challenge from a link or the lobby list.
    case open(String)
    /// Today's Daily Quiz.
    case daily

    var id: String {
        switch self {
        case .create(let mode, let topic, let size, let difficulty, let to): "new-\(mode)-\(topic)-\(size)-\(difficulty)-\(to ?? "")"
        case .learn(let lesson, _, let to): "learn-\(lesson.id)-\(to ?? "")"
        case .open(let id): id
        case .daily: "daily"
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
    private(set) var daily: DailySummary?
    /// What this quiz added to Dash's wardrobe.
    private(set) var extras = Extras()
    var isDaily: Bool { launch == .daily }
    private(set) var turn: ChallengeTurn?
    private(set) var answer: ChallengeAnswer?
    private(set) var picked: Answer?
    private(set) var deadline = Date()
    /// This player's result per question so far: true, false, or nil for a timeout.
    private(set) var marks: [Bool?] = []
    private(set) var size = 7
    private(set) var topic = "mixed"
    /// Set when this is about something in Learn instead of a topic.
    private(set) var learn: LessonRef?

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
            case .daily:
                let daily = try await ChallengeAPI.daily()
                self.daily = daily
                size = daily.size
                if daily.status == "done" { await finish() } else { stage = .intro }
            case .create(let mode, let topic, let size, let difficulty, let to):
                self.topic = topic
                self.size = size
                let seat = try await ChallengeAPI.create(mode: mode, topic: topic, size: size,
                                                         name: profile.displayName, avatar: profile.avatar, difficulty: difficulty,
                                                         seen: profile.seen(topic), to: to)
                id = seat.id
                summary = try await ChallengeAPI.summary(seat.id)
                await countdown()
            case .learn(let lesson, let seen, let to):
                learn = lesson
                let seat = try await ChallengeAPI.create(learn: lesson.id, name: profile.displayName, avatar: profile.avatar, seen: seen, to: to)
                id = seat.id
                summary = try await ChallengeAPI.summary(seat.id)
                await countdown()
            case .open(let id):
                self.id = id
                let summary = try await ChallengeAPI.summary(id)
                self.summary = summary
                topic = summary.topic
                learn = summary.learn
                size = summary.size
                switch summary.state {
                case .join, .play, .closed, .expired: stage = .intro
                default: await finish()
                }
            }
        } catch {
            stage = .failed(error.plain)
        }
    }

    /// Accept (if needed) and start playing.
    func play() async {
        if isDaily { return await countdown() }
        guard let id, let summary else { return }
        do {
            if summary.you == nil {
                _ = try await ChallengeAPI.join(id, name: profile.displayName, avatar: profile.avatar)
            }
            await countdown()
        } catch {
            stage = .failed(error.plain)
        }
    }

    func decline() async throws { if let id { try await ChallengeAPI.decline(id) } }

    func submit(_ answer: Answer) {
        guard stage == .question, picked == nil, id != nil || isDaily, let turn else { return }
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
                stage = .failed(error.plain)
            }
        }
    }

    // MARK: Flow

    private func countdown() async {
        stage = .countdown
        FX.play(.ready)
        deadline = .now.addingTimeInterval(3)
        for left in [2, 1] {
            try? await Task.sleep(for: .seconds(max(0, deadline.timeIntervalSinceNow - Double(left))))
            guard stage == .countdown else { return }
            FX.play(.count(left))
        }
        try? await Task.sleep(for: .seconds(max(0, deadline.timeIntervalSinceNow)))
        await advance()
    }

    private func advance() async {
        guard id != nil || isDaily else { return }
        do {
            let next = try await ChallengeAPI.next(id, name: profile.displayName, avatar: profile.avatar)
            if next.done { return await finish() }
            // A resumed challenge may have timed-out questions in between.
            while marks.count < next.turn { marks.append(nil) }
            turn = next
            picked = nil
            answer = nil
            deadline = .now.addingTimeInterval((next.left ?? 10000) / 1000)
            if next.turn > 0 { FX.play(.whoosh) }
            stage = .question
            FX.play(next.turn == next.size - 1 ? .double : .go)
            watchClock(for: next.turn)
        } catch {
            stage = .failed(error.plain)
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
        if isDaily { return await finishDaily() }
        guard let id else { return }
        do {
            let summary = try await ChallengeAPI.summary(id)
            self.summary = summary
            if summary.learn != nil {
                profile.attend(challenge: id)
            } else if let rounds = summary.rounds, let you = summary.you {
                let won = summary.state == .done && (summary.me?.score ?? 0) > (summary.rival?.score ?? 0)
                extras = profile.award(challenge: id, topic: summary.topic, won: won, results: rounds.map { ($0.topic, $0.isCorrect($0.pick(you))) }, asked: rounds)
            }
            stage = .finished
            if summary.state == .done, let me = summary.me?.score, let them = summary.rival?.score {
                FX.play(me > them ? .win : me < them ? .lose : .draw)
            } else {
                FX.play(.draw)
            }
            celebrate()
        } catch {
            stage = .failed(error.plain)
        }
    }

    /// A medal or something new to wear, once the result has been heard.
    private func celebrate() {
        guard !extras.awards.isEmpty || !extras.items.isEmpty else { return }
        Task {
            try? await Task.sleep(for: .seconds(1.1))
            FX.play(.level)
        }
    }

    private func finishDaily() async {
        do {
            let daily = try await ChallengeAPI.daily()
            guard let rounds = daily.rounds else {
                // Finished after midnight: that quiz is gone, so there is no result to show.
                stage = .failed("That quiz has ended, and your points were saved. Today's is ready to play.")
                return
            }
            self.daily = daily
            extras = profile.award(challenge: "daily-" + daily.day, topic: nil, results: rounds.map { ($0.topic, $0.isCorrect($0.pick(0))) }, asked: rounds)
            UserDefaults.standard.set("\(daily.day) \(daily.score ?? 0)", forKey: DailyQuiz.key)
            stage = .finished
            FX.play(.draw)
            celebrate()
        } catch {
            stage = .failed(error.plain)
        }
    }
}
