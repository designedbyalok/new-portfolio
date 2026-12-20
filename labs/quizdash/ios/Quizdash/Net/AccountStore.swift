import AuthenticationServices
import Foundation
import Observation

struct Account: Codable, Equatable {
    struct Profile: Codable, Equatable {
        var stats: [String: TopicStats]?
        var saved: [String]?
    }
    let id: String
    let name: String
    let avatar: Int
    let profile: Profile
}

/// Sign in with Apple, sign out and account deletion, plus syncing topic XP and
/// saved topics to the account so they follow you to other devices.
@Observable
final class AccountStore {
    private(set) var account: Account?
    private(set) var busy = false
    var error: String?

    @ObservationIgnored private let profile: ProfileStore
    @ObservationIgnored private var pushTask: Task<Void, Never>?
    @ObservationIgnored private let cacheKey = "account"

    init(profile: ProfileStore) {
        self.profile = profile
        if SessionStore.shared.signedIn,
           let data = UserDefaults.standard.data(forKey: cacheKey),
           let cached = try? JSONDecoder().decode(Account.self, from: data) {
            account = cached
        }
        // Push progress a moment after it changes, while signed in.
        profile.onChange = { [weak self] in self?.schedulePush() }
    }

    var signedIn: Bool { account != nil }

    /// Configures the Apple request: only the name is asked for, never the email.
    func prepare(_ request: ASAuthorizationAppleIDRequest) {
        request.requestedScopes = [.fullName]
    }

    func complete(_ result: Result<ASAuthorization, Error>) {
        switch result {
        case .failure(let error):
            if (error as? ASAuthorizationError)?.code != .canceled { self.error = "Sign in with Apple didn't finish. Try again." }
        case .success(let auth):
            guard let credential = auth.credential as? ASAuthorizationAppleIDCredential,
                  let tokenData = credential.identityToken, let token = String(data: tokenData, encoding: .utf8) else {
                error = "Sign in with Apple didn't return an identity. Try again."
                return
            }
            let given = credential.fullName?.givenName
            Task { await signIn(identityToken: token, name: given) }
        }
    }

    func signOut() {
        SessionStore.shared.invalidate()
        UserDefaults.standard.removeObject(forKey: cacheKey)
        account = nil
    }

    func deleteAccount() async {
        busy = true
        defer { busy = false }
        do {
            _ = try await call("DELETE", "api/me") as Empty?
            signOut()
        } catch {
            self.error = "Couldn't delete your account. Check your connection and try again."
        }
    }

    // MARK: Server

    private struct SignInReply: Decodable { let token: String; let exp: Double; let user: Account }
    private struct Empty: Decodable {}

    private func signIn(identityToken: String, name: String?) async {
        busy = true
        defer { busy = false }
        do {
            var body: [String: Any] = ["identityToken": identityToken, "avatar": profile.avatar]
            body["name"] = name ?? profile.displayName
            // Sent with the guest session, so the guest's challenges move to the account.
            guard let reply: SignInReply = try await call("POST", "api/auth/apple", body) else { throw URLError(.badServerResponse) }
            SessionStore.shared.adopt(token: reply.token, exp: reply.exp)
            merge(reply.user)
            await push()
        } catch {
            self.error = "Couldn't sign in. Check your connection and try again."
        }
    }

    /// Keeps the higher XP per topic and the union of saved topics, so nothing is lost
    /// when an account meets a device that already has progress.
    private func merge(_ remote: Account) {
        account = remote
        if let data = try? JSONEncoder().encode(remote) { UserDefaults.standard.set(data, forKey: cacheKey) }
        profile.merge(stats: remote.profile.stats ?? [:], saved: Set(remote.profile.saved ?? []))
        if profile.name.isEmpty { profile.name = remote.name }
    }

    private func schedulePush() {
        guard signedIn else { return }
        pushTask?.cancel()
        pushTask = Task {
            try? await Task.sleep(for: .seconds(2))
            guard !Task.isCancelled else { return }
            await push()
        }
    }

    private func push() async {
        guard signedIn else { return }
        let stats = (try? JSONSerialization.jsonObject(with: JSONEncoder().encode(profile.stats))) ?? [:]
        let body: [String: Any] = ["name": profile.displayName, "avatar": profile.avatar,
                                   "profile": ["stats": stats, "saved": Array(profile.saved)]]
        if let updated: Account = try? await call("PUT", "api/me", body) {
            account = updated
            if let data = try? JSONEncoder().encode(updated) { UserDefaults.standard.set(data, forKey: cacheKey) }
        }
    }

    private func call<T: Decodable>(_ method: String, _ path: String, _ body: [String: Any]? = nil) async throws -> T? {
        var request = URLRequest(url: Config.server.appending(path: path))
        request.httpMethod = method
        request.timeoutInterval = 10
        request.setValue("Bearer \(try await SessionStore.shared.token())", forHTTPHeaderField: "Authorization")
        if let body {
            request.httpBody = try JSONSerialization.data(withJSONObject: body)
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        }
        let (data, response) = try await URLSession.shared.data(for: request)
        let status = (response as? HTTPURLResponse)?.statusCode ?? 0
        if status == 204 { return nil }
        if status == 401, path == "api/me" { signOut() }
        guard status == 200 else { throw URLError(.badServerResponse) }
        return try JSONDecoder().decode(T.self, from: data)
    }
}
