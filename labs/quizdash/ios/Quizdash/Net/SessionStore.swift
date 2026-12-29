import Foundation
import Security

/// The session token, kept in the Keychain. Guests get a device session from
/// POST /api/session; after Sign in with Apple it is replaced by an account session.
final class SessionStore {
    static let shared = SessionStore()

    private struct Saved: Codable { let token: String; let exp: Double; var user: Bool? }
    private let service = "com.designedbyalok.quizdash.session"
    private let renewBefore: TimeInterval = 15 * 86400
    private var working: Task<String, Error>?

    /// True while the stored session belongs to an account.
    var signedIn: Bool { load()?.user == true }

    func token() async throws -> String {
        // Several screens ask at once on the first launch, and must all be the same guest.
        if let working { return try await working.value }
        let task = Task { try await current() }
        working = task
        defer { working = nil }
        return try await task.value
    }

    private func current() async throws -> String {
        let now = Date().timeIntervalSince1970
        if let saved = load() {
            if saved.exp / 1000 - renewBefore > now { return saved.token }
            // Account sessions renew themselves; an expired one falls back to a guest session.
            if saved.exp / 1000 > now {
                let fresh = saved.user == true ? try? await refresh(saved.token) : try? await guest(renewing: saved.token)
                return fresh ?? saved.token
            }
        }
        return try await guest()
    }

    /// Guests stay the same player, with the same friends, for as long as they keep coming back.
    private func guest(renewing token: String? = nil) async throws -> String {
        var request = URLRequest(url: Config.server.appending(path: "api/session"))
        request.httpMethod = "POST"
        if let token { request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization") }
        let (data, response) = try await URLSession.shared.data(for: request)
        guard (response as? HTTPURLResponse)?.statusCode == 200 else { throw URLError(.userAuthenticationRequired) }
        var saved = try JSONDecoder().decode(Saved.self, from: data)
        saved.user = false
        store(saved)
        return saved.token
    }

    /// Stores the account session returned by sign-in.
    func adopt(token: String, exp: Double) {
        store(Saved(token: token, exp: exp, user: true))
    }

    /// A connection was refused, which may only be the network. A guest whose token still works stays who they are.
    func recheck() async {
        guard let saved = load() else { return }
        if saved.user == true { invalidate() } else { _ = try? await guest(renewing: saved.token) }
    }

    /// Call when the server refuses the token, or on sign-out.
    func invalidate() {
        SecItemDelete(query() as CFDictionary)
    }

    private func refresh(_ token: String) async throws -> String {
        var request = URLRequest(url: Config.server.appending(path: "api/auth/refresh"))
        request.httpMethod = "POST"
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        let (data, response) = try await URLSession.shared.data(for: request)
        guard (response as? HTTPURLResponse)?.statusCode == 200 else { throw URLError(.userAuthenticationRequired) }
        let fresh = try JSONDecoder().decode(Saved.self, from: data)
        adopt(token: fresh.token, exp: fresh.exp)
        return fresh.token
    }

    private func query() -> [String: Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: service,
         kSecAttrAccount as String: Config.server.absoluteString]
    }

    private func load() -> Saved? {
        var q = query()
        q[kSecReturnData as String] = true
        q[kSecMatchLimit as String] = kSecMatchLimitOne
        var out: AnyObject?
        guard SecItemCopyMatching(q as CFDictionary, &out) == errSecSuccess, let data = out as? Data else { return nil }
        return try? JSONDecoder().decode(Saved.self, from: data)
    }

    private func store(_ saved: Saved) {
        guard let data = try? JSONEncoder().encode(saved) else { return }
        invalidate()
        var q = query()
        q[kSecValueData as String] = data
        q[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlock
        SecItemAdd(q as CFDictionary, nil)
    }
}
