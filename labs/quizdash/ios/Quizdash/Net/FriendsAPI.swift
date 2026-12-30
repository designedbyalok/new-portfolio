import Foundation
import Observation

// Friends, blocks and reports: see "8. Friends" in PROTOCOL.md.

/// Another player. `pid` names them to the server without revealing who they are.
struct Person: Codable, Hashable, Identifiable {
    enum Relation: String, Codable { case you, none, asked, asking, friend, blocked }
    let pid: String
    var name: String
    var avatar: Int
    var username: String?
    /// This week's ranking points, for friends who show theirs.
    var points: Int?
    var relation: Relation?
    /// The days in a row you have both played, for friends.
    var streak: Together?

    // Only on a player's own page (see `look(full:)`), where `points` is everything they have ever scored.
    var week: Int?
    /// Your own points this week, to compare.
    var yours: Int?
    var rank: Int?
    /// How many topics they have points on.
    var played: Int?
    var topics: [Topic]?
    var place: Place?

    struct Topic: Codable, Hashable { let topic: String; let points: Int }
    struct Together: Codable, Hashable {
        let days: Int
        /// Whether each of you has played today.
        let you: Bool
        let them: Bool
        var safe: Bool { you && them }
    }

    var id: String { pid }
    var handle: String? { username.map { "@" + $0 } }
}

struct FriendList: Codable {
    var username: String?
    var code: String?
    var friends: [Person]
    /// They asked you.
    var asking: [Person]
    /// You asked them.
    var asked: [Person]
    var blocked: [Person]
}

enum ReportReason: String, CaseIterable, Identifiable {
    case name, harassment, cheating
    var id: String { rawValue }
    var title: LocalizedStringResource {
        switch self {
        case .name: "Offensive name"
        case .harassment: "Harassment"
        case .cheating: "Cheating"
        }
    }
}

/// The player's friends and requests, shared by every screen that shows them.
@Observable
final class FriendStore {
    private(set) var list: FriendList?
    private(set) var failure: String?
    /// The person from the last match, for the buttons under the score.
    private(set) var met: Person?

    @ObservationIgnored private let profile: ProfileStore
    init(profile: ProfileStore) { self.profile = profile }

    private struct Named: Codable { var username: String? }
    private struct Link: Codable { let code: String }
    private var me: [String: Any] { ["name": profile.displayName, "avatar": profile.avatar] }

    var requests: Int { list?.asking.count ?? 0 }
    var link: URL? {
        list?.code.map { Config.publicSite.appending(path: "").appending(queryItems: [URLQueryItem(name: "friend", value: $0)]) }
    }

    /// `linked` makes the player's friend link the first time.
    func refresh(linked: Bool = false) async {
        do {
            var fresh: FriendList = try await ChallengeAPI.call("GET", "", base: "friends")
            if fresh.code == nil, linked { fresh.code = try await newLink() }
            list = fresh
            failure = nil
        } catch {
            if !Task.isCancelled { failure = error.localizedDescription }
        }
    }

    /// Someone else signed in or out on this device.
    func reset() async {
        list = nil
        met = nil
        await refresh()
    }

    /// `full` adds how they are doing: points, rank and favourite topics.
    func look(_ key: String, _ value: String, full: Bool = false) async throws -> Person {
        let value = value.addingPercentEncoding(withAllowedCharacters: .alphanumerics) ?? ""
        return try await ChallengeAPI.call("GET", "/player?\(key)=\(value)\(full ? "&full=1" : "")", base: "friends")
    }

    /// Asks, accepts, or follows a friend link when `code` is given.
    func add(_ person: Person, code: String? = nil) async throws -> Person {
        try await change("", code.map { ["code": $0] } ?? ["pid": person.pid])
    }
    func remove(_ person: Person) async throws -> Person { try await change("/remove", ["pid": person.pid]) }
    func block(_ person: Person) async throws -> Person { try await change("/block", ["pid": person.pid]) }
    func unblock(_ person: Person) async throws -> Person { try await change("/unblock", ["pid": person.pid]) }
    func report(_ person: Person, _ reason: ReportReason) async throws -> Person {
        try await change("/report", ["pid": person.pid, "reason": reason.rawValue])
    }

    private func change(_ path: String, _ body: [String: Any]) async throws -> Person {
        let person: Person = try await ChallengeAPI.call("POST", path, body.merging(me) { a, _ in a }, base: "friends")
        if met?.pid == person.pid { met?.relation = person.relation }
        Task { await refresh() }
        return person
    }

    func rename(_ username: String) async throws {
        let saved: Named = try await ChallengeAPI.call("POST", "/me", me.merging(["username": username]) { $1 }, base: "friends")
        list?.username = saved.username
    }

    @discardableResult func newLink() async throws -> String {
        let link: Link = try await ChallengeAPI.call("POST", "/link", me, base: "friends")
        list?.code = link.code
        return link.code
    }

    // MARK: After a match

    func meet(_ pid: String?) async {
        guard let pid else { return met = nil }
        if met?.pid != pid { met = nil }
        if let person = try? await look("pid", pid) { met = person }
    }
}
