import AuthenticationServices
import CryptoKit
import Foundation
import Observation
import SwiftUI

struct Account: Codable, Equatable {
    struct Profile: Codable, Equatable {
        var stats: [String: TopicStats]?
        var saved: [String]?
        var earned: [String:Double]?
        var daily: Daily?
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
    @ObservationIgnored private var refreshedAt = Date.distantPast
    @ObservationIgnored private var refreshing = false
    @ObservationIgnored private let cacheKey = "account"

    init(profile: ProfileStore) {
        self.profile = profile
        // The copy on this phone may be from another server, or gone after the app was deleted. The session
        // decides who is signed in, and `refresh` brings back the rest.
        if let id = SessionStore.shared.accountID,
           let data = UserDefaults.standard.data(forKey: cacheKey),
           let cached = try? JSONDecoder().decode(Account.self, from: data), cached.id == id {
            account = cached
            profile.select(cached.id)
        }
        // Push progress a moment after it changes, while signed in.
        profile.onChange = { [weak self] in self?.schedulePush() }
        SessionStore.shared.onEnded = { [weak self] in
            if let self, signedIn { signOut() }
        }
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

    /// Signs in or creates an email account. Returns true when the server emailed a
    /// six-digit code that must be entered to confirm the address.
    func email(_ email: String, password: String, signup: Bool) async -> Bool {
        busy = true
        error = nil
        defer { busy = false }
        do {
            let body = ["email": email, "password": password, "name": profile.displayName]
            let (status, data) = try await send("POST", signup ? "api/auth/sign-up/email" : "api/auth/sign-in/email", body)
            if status == 200, let reply = try? JSONDecoder().decode(SignInReply.self, from: data) {
                await adopt(reply)
                return false
            }
            // Sign-up always needs a code; signing in to an unconfirmed address sends a fresh one.
            let reason = (try? JSONSerialization.jsonObject(with: data) as? [String: Any])?["code"] as? String
            if (signup && status == 200) || (status == 403 && reason == "EMAIL_NOT_VERIFIED") { return true }
            error = status == 429 ? "Too many tries. Wait a minute and try again."
                : status == 503 ? "Email sign-in isn't available right now. Try Apple or Google."
                : signup ? "Couldn't create this account. If you already have one, sign in instead."
                : "That email and password don't match."
        } catch {
            self.error = "Check your connection and try again."
        }
        return false
    }

    /// Confirms the address with the emailed code, then signs in.
    func verify(email: String, code: String) async {
        busy = true
        error = nil
        defer { busy = false }
        do {
            let (status, data) = try await send("POST", "api/auth/email-otp/verify-email", ["email": email, "otp": code])
            guard status == 200, let reply = try? JSONDecoder().decode(SignInReply.self, from: data) else {
                error = status == 429 ? "Too many tries. Wait a minute and try again." : "That code didn't work. Check it, or send a new one."
                return
            }
            await adopt(reply)
        } catch {
            self.error = "Check your connection and try again."
        }
    }

    func requestCode(email: String, recovery: Bool) async -> Bool {
        guard !busy else { return false }
        busy = true
        error = nil
        defer { busy = false }
        do {
            let path = recovery ? "request-password-reset" : "send-verification-otp"
            let body = recovery ? ["email": email] : ["email": email, "type": "email-verification"]
            let (status, _) = try await send("POST", "api/auth/email-otp/" + path, body)
            if status == 200 { return true }
            error = status == 429 ? "Wait a minute before requesting another code." : "Couldn’t send the code. Try again shortly."
        } catch {
            self.error = "Check your connection and try again."
        }
        return false
    }

    func resetPassword(email: String, code: String, password: String) async -> Bool {
        guard !busy else { return false }
        busy = true
        error = nil
        defer { busy = false }
        do {
            let (status, _) = try await send("POST", "api/auth/email-otp/reset-password",
                                             ["email": email, "otp": code, "password": password])
            if status == 200 { return true }
            error = status == 429 ? "Too many tries. Wait a minute and try again." : "Check your code or request another one."
        } catch {
            self.error = "Check your connection and try again."
        }
        return false
    }

    /// Google runs in the system browser. The server hands back a one-time code that
    /// only this app can redeem, because only it holds the matching verifier.
    func google(using session: WebAuthenticationSession) async {
        busy = true
        error = nil
        defer { busy = false }
        var bytes = [UInt8](repeating: 0, count: 32)
        guard SecRandomCopyBytes(kSecRandomDefault, bytes.count, &bytes) == errSecSuccess else { return }
        let verifier = bytes.map { String(format: "%02x", $0) }.joined()
        let challenge = SHA256.hash(data: Data(verifier.utf8)).map { String(format: "%02x", $0) }.joined()
        let start = Config.server.appending(path: "api/auth/google").appending(queryItems: [URLQueryItem(name: "challenge", value: challenge)])
        do {
            let callback = try await session.authenticate(using: start, callbackURLScheme: "quizdash", preferredBrowserSession: .shared)
            guard callback.scheme == "quizdash", callback.host == "signin" else { throw URLError(.badURL) }
            let items = URLComponents(url: callback, resolvingAgainstBaseURL: false)?.queryItems ?? []
            guard let code = items.first(where: { $0.name == "code" })?.value else {
                if items.first(where: { $0.name == "error" })?.value != "cancelled" { error = "Google sign-in didn't finish. Try again." }
                return
            }
            let (status, data) = try await send("POST", "api/auth/exchange", ["code": code, "verifier": verifier])
            guard status == 200, let reply = try? JSONDecoder().decode(SignInReply.self, from: data) else {
                error = "Google sign-in didn't finish. Try again."
                return
            }
            await adopt(reply)
        } catch let failure as ASWebAuthenticationSessionError where failure.code == .canceledLogin {
            return
        } catch {
            self.error = "Check your connection and try again."
        }
    }

    /// Brings the account up to date. Also signs back in after a reinstall, when only the session is left.
    func refresh() async {
        // Opening the app asks twice: once for the launch and once for coming to the front.
        guard !refreshing else { return }
        refreshing = true
        defer { refreshing = false }
        guard let id = SessionStore.shared.accountID, let remote: Account = try? await call("GET", "api/me"),
              SessionStore.shared.accountID == id, remote.id == id else { return }
        refreshedAt = .now
        merge(remote)
    }

    /// The app came to the front: fetch what other devices did, at most every five minutes, and send what is waiting.
    func resume() async {
        if account == nil || Date.now.timeIntervalSince(refreshedAt) > 300 { await refresh() } else { schedulePush() }
    }

    /// The app is leaving the screen: send what is waiting now, because iOS may close it.
    func flush() {
        guard waiting else { return }
        pushTask?.cancel()
        var id = UIBackgroundTaskIdentifier.invalid
        let finish: @MainActor @Sendable () -> Void = { UIApplication.shared.endBackgroundTask(id); id = .invalid }
        id = UIApplication.shared.beginBackgroundTask(expirationHandler: finish)
        pushTask = Task { await push(); finish() }
    }

    func signOut() {
        pushTask?.cancel()
        SessionStore.shared.invalidate()
        UserDefaults.standard.removeObject(forKey: cacheKey)
        account = nil
        profile.select(nil)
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
            await adopt(reply)
        } catch {
            self.error = "Couldn't sign in. Check your connection and try again."
        }
    }

    private func adopt(_ reply: SignInReply) async {
        SessionStore.shared.adopt(token: reply.token, exp: reply.exp)
        merge(reply.user)
        await push()
    }

    /// Keeps the higher XP per topic and the union of saved topics, so nothing is lost
    /// when an account meets a device that already has progress.
    private func merge(_ remote: Account) {
        let before = account?.id == remote.id ? account : nil
        profile.select(remote.id)
        // The name and look on the account win, unless they were changed here since the last sync. A new
        // account has neither yet, so it takes this phone's.
        let used = !(remote.profile.stats ?? [:]).isEmpty || !(remote.profile.earned ?? [:]).isEmpty
        // "Player" only means the account has no name yet.
        let named = remote.name != "Player"
        if named, before.map({ $0.name == profile.displayName }) ?? used, remote.name != profile.displayName { profile.name = remote.name }
        if before.map({ $0.avatar == profile.avatar }) ?? used, remote.avatar != profile.avatar { profile.avatar = remote.avatar }
        account = remote
        if let data = try? JSONEncoder().encode(remote) { UserDefaults.standard.set(data, forKey: cacheKey) }
        profile.merge(stats: remote.profile.stats ?? [:], saved: Set(remote.profile.saved ?? []), earned: remote.profile.earned ?? [:], daily: remote.profile.daily)
        if named, profile.unnamed { profile.name = remote.name }
    }

    private func schedulePush() {
        guard waiting else { return }
        pushTask?.cancel()
        pushTask = Task {
            // Tries again when the connection drops. After that, the next change or the next time the app opens does.
            for delay in [2, 15, 60] {
                try? await Task.sleep(for: .seconds(delay))
                guard !Task.isCancelled else { return }
                if await push() { return }
            }
        }
    }

    /// What the account should hold. The server only takes whole milliseconds for the dates of awards.
    private var progress: Account.Profile {
        Account.Profile(stats: profile.stats, saved: profile.saved.sorted(), earned: profile.earned.mapValues { $0.rounded(.down) }, daily: profile.daily)
    }

    /// Whether this phone has something the account doesn't.
    private var waiting: Bool {
        guard let account else { return false }
        let mine = progress, theirs = account.profile
        return account.name != profile.displayName || account.avatar != profile.avatar || mine.daily != theirs.daily
            || mine.stats != (theirs.stats ?? [:]) || mine.earned != (theirs.earned ?? [:]) || Set(mine.saved ?? []) != Set(theirs.saved ?? [])
    }

    /// False when it didn't reach the account.
    @discardableResult private func push() async -> Bool {
        guard signedIn, let progress = try? JSONSerialization.jsonObject(with: JSONEncoder().encode(progress)) else { return true }
        let body: [String: Any] = ["name": profile.displayName, "avatar": profile.avatar, "profile": progress]
        guard let updated: Account = try? await call("PUT", "api/me", body) else { return !signedIn }
        if account?.id == updated.id, !Task.isCancelled {
            account = updated
            if let data = try? JSONEncoder().encode(updated) { UserDefaults.standard.set(data, forKey: cacheKey) }
        }
        return true
    }

    private func call<T: Decodable>(_ method: String, _ path: String, _ body: [String: Any]? = nil) async throws -> T? {
        let (status, data) = try await send(method, path, body)
        if status == 204 { return nil }
        if path == "api/me", SessionStore.isOver(status, data) { await SessionStore.shared.recheck() }
        guard status == 200 else { throw URLError(.badServerResponse) }
        return try JSONDecoder().decode(T.self, from: data)
    }

    private func send(_ method: String, _ path: String, _ body: [String: Any]? = nil) async throws -> (Int, Data) {
        var request = URLRequest(url: Config.server.appending(path: path))
        request.httpMethod = method
        request.httpShouldHandleCookies = false
        request.timeoutInterval = 20
        request.setValue("Bearer \(try await SessionStore.shared.token())", forHTTPHeaderField: "Authorization")
        if let body {
            request.httpBody = try JSONSerialization.data(withJSONObject: body)
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        }
        var (data, response) = try await URLSession.shared.data(for: request)
        // If a preview restart invalidated a guest token, reissue it once.
        if !SessionStore.shared.signedIn, (response as? HTTPURLResponse)?.statusCode == 401,
           let reason = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
           reason["code"] as? String == "INVALID_DEVICE_SESSION" {
            SessionStore.shared.invalidate()
            request.setValue("Bearer \(try await SessionStore.shared.token())", forHTTPHeaderField: "Authorization")
            (data, response) = try await URLSession.shared.data(for: request)
        }
        return ((response as? HTTPURLResponse)?.statusCode ?? 0, data)
    }
}
