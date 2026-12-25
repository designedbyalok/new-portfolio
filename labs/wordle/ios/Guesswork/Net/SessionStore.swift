import Foundation
import Security

/// The account session, kept in the Keychain. There are no guest sessions:
/// signed out simply means nothing is stored, and every game mode still works.
final class SessionStore {
    static let shared = SessionStore()

    /// What the server sends for every sign-in and refresh, stored as is.
    struct Session: Codable {
        var token: String
        /// Milliseconds since 1970.
        var exp: Double
        var user: AccountUser
    }

    private let service = "com.designedbyalok.guesswork.session"
    private let renewBefore: TimeInterval = 3 * 86400
    private var renewing: Task<String?, Never>?

    private(set) var current: Session?

    private init() {
        current = read()
    }

    /// The token to send, renewed first when it is within three days of expiry.
    /// Nil when signed out, or when the session ran out or was refused.
    func token() async -> String? {
        guard let session = current else { return nil }
        let now = Date.now.timeIntervalSince1970
        if session.exp / 1000 <= now {
            invalidate()
            return nil
        }
        if session.exp / 1000 - renewBefore > now { return session.token }
        if let renewing { return await renewing.value }
        let task = Task { await renew(session) }
        renewing = task
        let token = await task.value
        renewing = nil
        return token
    }

    /// Stores the session returned by sign-in.
    func adopt(_ session: Session) {
        current = session
        write(session)
    }

    /// Keeps the stored account in step after a rename or a fresh GET /api/me.
    func update(user: AccountUser) {
        guard var session = current, session.user != user else { return }
        session.user = user
        adopt(session)
    }

    /// Call when the server refuses the token, or on sign-out.
    func invalidate() {
        current = nil
        SecItemDelete(query() as CFDictionary)
    }

    /// A failed renewal keeps the old token, which is still good for a while;
    /// only a refusal from the server ends the session.
    private func renew(_ session: Session) async -> String? {
        var request = URLRequest(url: Config.server.appending(path: "api/auth/refresh"))
        request.httpMethod = "POST"
        request.httpShouldHandleCookies = false
        request.timeoutInterval = 20
        request.setValue("Bearer \(session.token)", forHTTPHeaderField: "Authorization")
        guard let (data, response) = try? await URLSession.shared.data(for: request) else { return session.token }
        // Signed out, or signed in again, while this was in flight.
        guard current?.token == session.token else { return current?.token }
        switch (response as? HTTPURLResponse)?.statusCode {
        case 200:
            guard let fresh = try? JSONDecoder().decode(Session.self, from: data) else { return session.token }
            adopt(fresh)
            return fresh.token
        case 401:
            invalidate()
            return nil
        default:
            return session.token
        }
    }

    // MARK: Keychain

    /// The account attribute is the server, so local and live sessions stay apart.
    private func query() -> [String: Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: service,
         kSecAttrAccount as String: Config.server.absoluteString]
    }

    private func read() -> Session? {
        var q = query()
        q[kSecReturnData as String] = true
        q[kSecMatchLimit as String] = kSecMatchLimitOne
        var out: AnyObject?
        guard SecItemCopyMatching(q as CFDictionary, &out) == errSecSuccess, let data = out as? Data else { return nil }
        return try? JSONDecoder().decode(Session.self, from: data)
    }

    private func write(_ session: Session) {
        guard let data = try? JSONEncoder().encode(session) else { return }
        SecItemDelete(query() as CFDictionary)
        var q = query()
        q[kSecValueData as String] = data
        q[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlock
        SecItemAdd(q as CFDictionary, nil)
    }
}
