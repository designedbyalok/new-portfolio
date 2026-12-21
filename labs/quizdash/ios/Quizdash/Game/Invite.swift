import Foundation
import Observation

/// Links the web game shares, read the same way by the app and the App Clip:
///   /?room=ABCDE&n=7               private room, mixed topics
///   /quiz/flags/?room=ABCDE&n=7    private room on a topic
///   /quiz/flags/?play=1&n=7        "can you beat that?" link: play this topic
///   /quiz/flags/                   topic page
///   /quiz/flags/?challenge=ab12cd34ef  async challenge (also /?challenge=…)
/// Also accepts quizdash://quiz/flags?room=ABCDE for testing and other apps.
enum Invite: Equatable {
    case join(code: String, topic: String?, size: Int?)
    case challenge(String)
    case play(topic: String, size: Int)
    case topic(String)

    init?(url: URL) {
        guard let parts = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return nil }
        let query = Dictionary((parts.queryItems ?? []).map { ($0.name, $0.value ?? "") }, uniquingKeysWith: { a, _ in a })
        var path = url.pathComponents.filter { $0 != "/" }
        if url.scheme == "quizdash", let host = url.host() { path.insert(host, at: 0) }
        let topic = path.count >= 2 && path[0] == "quiz" ? path[1].lowercased() : nil
        let size = query["n"].flatMap(Int.init).flatMap { [5, 7, 10].contains($0) ? $0 : nil }

        if let id = query["challenge"]?.lowercased(), id.range(of: "^[a-z0-9]{10}$", options: .regularExpression) != nil {
            self = .challenge(id)
        } else if let room = query["room"]?.uppercased(), room.range(of: "^[A-HJ-NP-Z2-9]{5}$", options: .regularExpression) != nil {
            self = .join(code: room, topic: topic, size: size)
        } else if query["play"] != nil {
            let topic = topic ?? "mixed"
            self = .play(topic: topic, size: size ?? 7)
        } else if let topic {
            self = .topic(topic)
        } else {
            return nil
        }
    }
}

enum AppTab: Hashable { case play, challenges, profile }

/// Holds an invite until the screen that handles it is ready.
@Observable
final class Router {
    var tab: AppTab = .play
    /// Bumped when the accent color changes, to redraw the app in the new color.
    var themeVersion = 0
    var invite: Invite?
    /// Topic sheet the lobby should open, from a link.
    var topicSheet: Quiz?
    /// Match length the link asked for, used as the topic sheet's starting choice.
    var topicSize = 7
    /// Challenge screen to show, from a link, the lobby list or a button.
    var challenge: ChallengeLaunch?

    /// Opens a challenge after any sheet or match cover has finished closing.
    func show(_ launch: ChallengeLaunch) {
        Task {
            try? await Task.sleep(for: .milliseconds(450))
            challenge = launch
        }
    }

    func open(_ url: URL, catalog: CatalogStore, game: GameModel) {
        guard let invite = Invite(url: url) else { return }
        #if APPCLIP
        self.invite = invite
        if case .challenge(let id) = invite { challenge = .open(id) }
        #else
        UserDefaults.standard.set(true, forKey: OnboardingView.key)
        // Never pull someone out of a live match because a link arrived.
        if let phase = game.state?.phase, phase != .end {
            game.notice = "Finish this match, then open the link again."
            return
        }
        if game.isPresented { game.leave() }
        tab = .play
        switch invite {
        case .join(let code, let topic, _):
            game.join(code: code, topic: topic)
        case .challenge(let id):
            topicSheet = nil
            show(.open(id))
        case .play(let topic, let size):
            topicSize = size
            topicSheet = catalog.quiz(topic)
        case .topic(let topic):
            topicSize = 7
            topicSheet = catalog.quiz(topic)
        }
        #endif
    }
}
