import Foundation
import Security

/// The session token, kept in the Keychain. Guests get a device session from
/// POST /api/session; after Sign in with Apple it is replaced by an account session.
final class SessionStore {
    static let shared = SessionStore()

    private struct Saved: Codable { let token: String; let exp: Double; var user: Bool? }
    private let service = "com.designedbyalok.quizdash.session"
    private let renewBefore: TimeInterval = 3 * 86400

    /// True while the stored session belongs to an account.
    var signedIn: Bool { load()?.user == true }

    func token() async throws -> String {
        let now = Date().timeIntervalSince1970
        if let saved = load() {
            if saved.exp / 1000 - renewBefore > now { return saved.token }
            // Account sessions renew themselves; an expired one falls back to a guest session.
            if saved.user == true, saved.exp / 1000 > now, let fresh = try? await refresh(saved.token) { return fresh }
        }
        var request = URLRequest(url: Config.server.appending(path: "api/session"))
        request.httpMethod = "POST"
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
