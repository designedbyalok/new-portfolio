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
    /// The server said this account's session is over. Never called for a network problem.
    var onEnded: (() -> Void)?

    /// True while the stored session belongs to an account.
    var signedIn: Bool { (try? load())??.user == true }

    /// The account the stored session belongs to, read from the token itself, or nil for a guest.
    var accountID: String? {
        guard let saved = (try? load()) ?? nil, saved.user == true else { return nil }
        var body = String(saved.token.prefix { $0 != "." }).replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        body += String(repeating: "=", count: (4 - body.count % 4) % 4)
        struct Body: Decodable { let device: String }
        guard let data = Data(base64Encoded: body), let device = try? JSONDecoder().decode(Body.self, from: data).device,
              device.hasPrefix("u_") else { return nil }
        return String(device.dropFirst(2))
    }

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
        // Throws when the Keychain can't be read just now. A new guest then would replace the account.
        if let saved = try load() {
            if saved.exp / 1000 - renewBefore > now { return saved.token }
            // Sessions renew themselves while they are used. An expired one falls back to a guest session.
            if saved.exp / 1000 > now {
                let fresh = saved.user == true ? try? await refresh(saved.token) : try? await guest(renewing: saved.token)
                return fresh ?? saved.token
            }
            if saved.user == true { end() }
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

    /// A request was refused, which may only be the network. Players stay who they are unless the server
    /// itself says that the account's session is over.
    func recheck() async {
        guard let saved = (try? load()) ?? nil else { return }
        guard saved.user == true else { _ = try? await guest(renewing: saved.token); return }
        var request = URLRequest(url: Config.server.appending(path: "api/me"))
        request.timeoutInterval = 8
        request.setValue("Bearer \(saved.token)", forHTTPHeaderField: "Authorization")
        guard let (data, response) = try? await URLSession.shared.data(for: request) else { return }
        // They may have signed out or in again while this was on its way.
        if Self.isOver((response as? HTTPURLResponse)?.statusCode ?? 0, data), ((try? load()) ?? nil)?.token == saved.token { end() }
    }

    /// Whether this answer from /api/me really means "sign in again", rather than a proxy or a server in trouble.
    static func isOver(_ status: Int, _ data: Data) -> Bool {
        struct Reason: Decodable { let error: String }
        return status == 401 && (try? JSONDecoder().decode(Reason.self, from: data))?.error == "signed-out"
    }

    private func end() {
        invalidate()
        onEnded?()
    }

    /// Forgets the session, on sign-out or when it is over. For a refused request, use `recheck`.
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
        // Signed out while this was on its way.
        guard try load()?.token == token else { throw CancellationError() }
        adopt(token: fresh.token, exp: fresh.exp)
        return fresh.token
    }

    private func query() -> [String: Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: service,
         kSecAttrAccount as String: Config.server.absoluteString]
    }

    /// Nil when nothing is stored. Throws when the Keychain can't be read, such as before the first unlock.
    private func load() throws -> Saved? {
        var q = query()
        q[kSecReturnData as String] = true
        q[kSecMatchLimit as String] = kSecMatchLimitOne
        var out: AnyObject?
        let status = SecItemCopyMatching(q as CFDictionary, &out)
        if status == errSecItemNotFound { return nil }
        guard status == errSecSuccess, let data = out as? Data else { throw URLError(.userAuthenticationRequired) }
        return try? JSONDecoder().decode(Saved.self, from: data)
    }

    private func store(_ saved: Saved) {
        guard let data = try? JSONEncoder().encode(saved) else { return }
        let values: [String: Any] = [kSecValueData as String: data, kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlock]
        // Replaced in place, so the app closing at this moment can't lose the session.
        guard SecItemUpdate(query() as CFDictionary, values as CFDictionary) != errSecSuccess else { return }
        SecItemAdd(query().merging(values) { $1 } as CFDictionary, nil)
    }
}
