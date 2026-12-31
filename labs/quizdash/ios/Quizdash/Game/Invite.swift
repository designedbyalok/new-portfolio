import Foundation
import Observation
import UIKit

/// Links the web game shares, read the same way by the app and the App Clip:
///   /?room=ABCDE&n=7               private room, mixed topics
///   /quiz/flags/?room=ABCDE&n=7    private room on a topic
///   /quiz/flags/?play=1&n=7        "can you beat that?" link: play this topic
///   /quiz/flags/                   topic page
///   /quiz/flags/?challenge=ab12cd34ef  async challenge (also /?challenge=…)
///   /?friend=ab12cd34ef            be friends with whoever shared it
///   /?daily=1                      today's Daily Quiz
/// Also accepts quizdash://quiz/flags?room=ABCDE for testing and other apps.
enum Invite: Equatable {
    case join(code: String, topic: String?, size: Int?)
    case challenge(String)
    case play(topic: String, size: Int)
    case topic(String)
    case friend(String)
    case daily

    init?(url: URL) {
        guard let parts = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return nil }
        let query = Dictionary((parts.queryItems ?? []).map { ($0.name, $0.value ?? "") }, uniquingKeysWith: { a, _ in a })
        var path = url.pathComponents.filter { $0 != "/" }
        if url.scheme == "quizdash", let host = url.host() { path.insert(host, at: 0) }
        let topic = path.count >= 2 && path[0] == "quiz" ? path[1].lowercased() : nil
        let size = query["n"].flatMap(Int.init).flatMap { [5, 7, 10].contains($0) ? $0 : nil }

        if let id = query["challenge"]?.lowercased(), id.range(of: "^[a-z0-9]{10}$", options: .regularExpression) != nil {
            self = .challenge(id)
        } else if let code = query["friend"]?.lowercased(), code.range(of: "^[a-z0-9]{10}$", options: .regularExpression) != nil {
            self = .friend(code)
        } else if let room = query["room"]?.uppercased(), room.range(of: "^[A-HJ-NP-Z2-9]{5}$", options: .regularExpression) != nil {
            self = .join(code: room, topic: topic, size: size)
        } else if query["daily"] != nil {
            self = .daily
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

/// Every screen Home can push. `source` names the card a topic was opened from, so it zooms
/// out of that card and back into it.
enum Route: Hashable {
    case topic(Quiz, size: Int, source: String)
    case group(TopicGroup)
    /// A quiz id, "all" or "daily".
    case rankings(String)
    case friends, challenges, awards, history, customize, account, profile, settings, credits
    #if !APPCLIP
    /// Several Learn courses on one subject, and one course.
    case subject(String), course(String)
    #endif
}

/// Holds an invite until the screen that handles it is ready.
@Observable
final class Router {
    var path: [Route] = []
    /// The splash plays once, on a cold launch.
    var splash = true
    /// Which of the main screens is behind everything.
    var tab = AppTab.play
    /// Topics is showing search.
    var searching = false
    /// Whether the profile drawer is open.
    var drawer = false
    /// Bumped when the accent color changes, to redraw the app in the new color.
    var themeVersion = 0
    var invite: Invite?
    /// Challenge screen to show, from a link, the lobby list or a button.
    var challenge: ChallengeLaunch?
    #if !APPCLIP
    var friendLink: FriendLink?
    /// The Learn lesson on screen.
    var lesson: LearnLaunch?
    #endif

    /// Opens a challenge after any sheet or match cover has finished closing.
    func show(_ launch: ChallengeLaunch) {
        Task {
            try? await Task.sleep(for: .milliseconds(450))
            challenge = launch
        }
    }

    /// Back to Topics, to choose what to play.
    func pickTopic() {
        path = []
        searching = false
        tab = .topics
    }

    /// Closes the drawer and moves to a screen.
    func go(_ route: Route) {
        drawer = false
        path.append(route)
    }

    private func openTopic(_ id: String, size: Int, in catalog: CatalogStore) {
        guard let quiz = catalog.quiz(id) else { return }
        path = [.topic(quiz, size: size, source: "link")]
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
        // A sheet left open would cover whatever the link opens.
        UIApplication.shared.connectedScenes.compactMap { ($0 as? UIWindowScene)?.keyWindow?.rootViewController }.forEach { $0.dismiss(animated: true) }
        // Someone following a link wants the match, not the show.
        splash = false
        drawer = false
        searching = false
        path = []
        switch invite {
        case .join(let code, let topic, _):
            // Waits for a sheet to go, like the others.
            Task {
                try? await Task.sleep(for: .milliseconds(450))
                game.join(code: code, topic: topic)
            }
        case .challenge(let id):
            show(.open(id))
        case .daily:
            show(.daily)
        case .play(let topic, let size):
            openTopic(topic, size: size, in: catalog)
        case .topic(let topic):
            openTopic(topic, size: 7, in: catalog)
        case .friend(let code):
            Task {
                try? await Task.sleep(for: .milliseconds(450))
                friendLink = FriendLink(id: code)
            }
        }
        #endif
    }
}
