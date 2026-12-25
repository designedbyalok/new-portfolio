import AuthenticationServices
import CryptoKit
import Foundation
import Observation
import SwiftUI

/// The signed-in person, as the server describes them.
struct AccountUser: Codable, Equatable {
    let id: String
    let name: String
    /// Nil for an Apple account.
    let email: String?
    /// "apple", "google", "email".
    let providers: [String]
    var createdAt: Double?
}

/// A failed account request, with a sentence that can be shown as is.
struct AccountError: LocalizedError, Equatable {
    let code: String
    let message: String
    /// Seconds to wait, when the server says so.
    var retryAfter: Int?
    var errorDescription: String? { message }
}

/// Sign in with Apple, Google or an emailed code, sign out and account
/// deletion, plus keeping the name, streak and stats in step with the account.
/// Nothing here is needed to play: guests keep everything on the device.
@Observable final class AccountStore {
    static let shared = AccountStore()

    private(set) var user: AccountUser?
    /// True while a sign-in, verification or deletion is in flight.
    private(set) var isWorking = false
    /// Why Apple or Google sign-in didn't finish. The email steps throw instead.
    var error: String?

    var isSignedIn: Bool { user != nil }

    @ObservationIgnored private var pushTask: Task<Void, Never>?
    @ObservationIgnored private var progressChanged = false
    @ObservationIgnored private var isRefreshing = false
    @ObservationIgnored private var lastRefresh = Date.distantPast
    /// Held between opening Google and redeeming the code it hands back.
    @ObservationIgnored private var googleVerifier: String?

    private static let scheme = "guesswork"
    /// What the server calls someone who never chose a name.
    private static let defaultName = "Player"

    private init() {
        user = SessionStore.shared.current?.user
        // Back up a moment after a result is recorded or the name is edited.
        StatsStore.shared.onChange = { [weak self] in
            self?.progressChanged = true
            self?.schedulePush()
        }
        watchName()
    }

    // MARK: Apple

    /// Only the name is asked for, never the email.
    func prepareApple(_ request: ASAuthorizationAppleIDRequest) {
        request.requestedScopes = [.fullName]
    }

    func signInWithApple(_ result: Result<ASAuthorization, any Error>) {
        switch result {
        case .failure(let failure):
            if (failure as? ASAuthorizationError)?.code != .canceled { error = "Sign in with Apple didn't finish. Try again." }
        case .success(let authorization):
            guard let credential = authorization.credential as? ASAuthorizationAppleIDCredential,
                  let data = credential.identityToken, let token = String(data: data, encoding: .utf8) else {
                error = "Sign in with Apple didn't return an identity. Try again."
                return
            }
            var body = ["identityToken": token]
            if let name = creationName(fallback: credential.fullName?.givenName) { body["name"] = name }
            Task {
                await working {
                    do {
                        try await adopt(try await call("POST", "api/auth/apple", body: body))
                    } catch {
                        self.error = (error as? AccountError)?.code == "NETWORK"
                            ? "Couldn't sign in. Check your connection and try again."
                            : "Sign in with Apple didn't finish. Try again."
                    }
                }
            }
        }
    }

    // MARK: Google

    /// Google runs in the system browser. The server hands back a one-time code that
    /// only this app can redeem, because only it holds the matching verifier.
    func signInWithGoogle(using session: WebAuthenticationSession) async {
        guard !isWorking else { return }
        await working {
            var bytes = [UInt8](repeating: 0, count: 32)
            guard SecRandomCopyBytes(kSecRandomDefault, bytes.count, &bytes) == errSecSuccess else { return }
            let verifier = bytes.map { String(format: "%02x", $0) }.joined()
            let challenge = SHA256.hash(data: Data(verifier.utf8)).map { String(format: "%02x", $0) }.joined()
            let start = Config.server.appending(path: "api/auth/google")
                .appending(queryItems: [URLQueryItem(name: "challenge", value: challenge)])
            googleVerifier = verifier
            do {
                let callback = try await session.authenticate(using: start, callbackURLScheme: Self.scheme, preferredBrowserSession: .shared)
                await finishGoogle(callback)
            } catch let failure as ASWebAuthenticationSessionError where failure.code == .canceledLogin {
                googleVerifier = nil
            } catch {
                googleVerifier = nil
                self.error = "Google sign-in didn't finish. Try again."
            }
        }
    }

    /// Claims `guesswork://signin…` links. The browser sheet normally consumes
    /// the callback itself; this covers one that arrives through the app instead.
    func handle(_ url: URL) -> Bool {
        guard Self.isSignInLink(url) else { return false }
        if googleVerifier != nil { Task { await finishGoogle(url) } }
        return true
    }

    private static func isSignInLink(_ url: URL) -> Bool {
        url.scheme?.lowercased() == scheme && url.host()?.lowercased() == "signin"
    }

    private func finishGoogle(_ callback: URL) async {
        // Taking the verifier makes a callback usable once, whichever way it arrived.
        guard let verifier = googleVerifier else { return }
        googleVerifier = nil
        guard Self.isSignInLink(callback) else {
            error = "Google sign-in didn't finish. Try again."
            return
        }
        let items = URLComponents(url: callback, resolvingAgainstBaseURL: false)?.queryItems ?? []
        guard let code = items.first(where: { $0.name == "code" })?.value else {
            if items.first(where: { $0.name == "error" })?.value != "cancelled" { error = "Google sign-in didn't finish. Try again." }
            return
        }
        var body = ["code": code, "verifier": verifier]
        if let name = creationName() { body["name"] = name }
        do {
            try await adopt(try await call("POST", "api/auth/exchange", body: body))
        } catch {
            self.error = (error as? AccountError)?.code == "NETWORK"
                ? "Check your connection and try again."
                : "Google sign-in didn't finish. Try again."
        }
    }

    // MARK: Email code

    /// Emails a six-digit code. `devCode` is only sent by a development server.
    func requestCode(email: String) async throws -> (expiresIn: Int, resendIn: Int, devCode: String?) {
        struct Reply: Decodable { let expiresIn: Int?; let resendIn: Int?; let devCode: String? }
        return try await working {
            do {
                let reply: Reply = try await call("POST", "api/auth/email/code", body: ["email": email])
                return (reply.expiresIn ?? 600, reply.resendIn ?? 45, reply.devCode)
            } catch let failure as AccountError {
                throw AccountError(code: failure.code, message: Self.codeMessage(failure), retryAfter: failure.retryAfter)
            }
        }
    }

    /// Signs in with the emailed code, creating the account the first time.
    func verify(email: String, code: String) async throws {
        var body = ["email": email, "code": code]
        if let name = creationName() { body["name"] = name }
        try await working {
            try await adopt(try await call("POST", "api/auth/email/verify", body: body))
        }
    }

    private static func codeMessage(_ failure: AccountError) -> String {
        switch failure.code {
        case "INVALID": "That doesn't look like an email address."
        case "RATE_LIMITED":
            failure.retryAfter.map { "Wait \($0) seconds before asking for another code." } ?? "Wait a minute before asking for another code."
        case "EMAIL_UNAVAILABLE": "Email sign-in isn't available right now. Try Apple or Google."
        case "NETWORK": failure.message
        default: "Couldn't send the code. Try again shortly."
        }
    }

    // MARK: Account

    /// Checks the account and syncs, at launch and when the app comes forward.
    func refresh() async {
        guard let id = user?.id, !isRefreshing, Date.now.timeIntervalSince(lastRefresh) > 60 else { return }
        isRefreshing = true
        defer { isRefreshing = false }
        guard let remote: AccountUser = try? await call("GET", "api/me", authed: true), user?.id == id, remote.id == id else { return }
        lastRefresh = .now
        reconcile(remote)
        await pushName()
        await syncProgress()
    }

    /// Changes the name here and on the account.
    func rename(_ name: String) async throws {
        Profile.shared.name = name
        guard isSignedIn else { return }
        try await putName()
    }

    /// Client only: the token is simply forgotten. Results stay on the device.
    func signOut() {
        pushTask?.cancel()
        progressChanged = false
        googleVerifier = nil
        SessionStore.shared.invalidate()
        user = nil
    }

    /// Deletes the account and its saved progress, then clears this device's copy.
    func deleteAccount() async throws {
        try await working {
            do {
                _ = try await send("DELETE", "api/me", body: nil, authed: true)
            } catch let failure as AccountError where failure.code == "SIGNED_OUT" {
                // The account is already gone; there is nothing left to delete.
            } catch {
                throw AccountError(code: (error as? AccountError)?.code ?? "FAILED",
                                   message: "Couldn't delete your account. Check your connection and try again.")
            }
            signOut()
            StatsStore.shared.reset()
        }
    }

    // MARK: Signing in

    private func working<T>(_ work: () async throws -> T) async rethrows -> T {
        isWorking = true
        error = nil
        defer { isWorking = false }
        return try await work()
    }

    /// The name a new account starts with: the one already chosen here, else the given one.
    private func creationName(fallback: String? = nil) -> String? {
        let local = Profile.shared.cleanName
        if !local.isEmpty { return local }
        let other = Profile.clean(fallback ?? "")
        return other.isEmpty ? nil : other
    }

    private func adopt(_ session: SessionStore.Session) async throws {
        SessionStore.shared.adopt(session)
        user = nil
        reconcile(session.user)
        lastRefresh = .now
        await pushName()
        await syncProgress()
    }

    /// Takes the account as the server has it. A name that changed on the
    /// account since this device last saw it (another device renamed it, or
    /// this is a sign-in) replaces the local one; a local edit is pushed after.
    private func reconcile(_ remote: AccountUser) {
        if remote.name != user?.name, remote.name != Self.defaultName, remote.name != Profile.shared.cleanName {
            Profile.shared.name = remote.name
        }
        user = remote
        SessionStore.shared.update(user: remote)
    }

    // MARK: Name

    /// Profile.name is edited directly by the profile screen, so watch it.
    private func watchName() {
        withObservationTracking {
            _ = Profile.shared.name
        } onChange: { [weak self] in
            Task { @MainActor in
                self?.watchName()
                self?.schedulePush()
            }
        }
    }

    private func pushName() async {
        try? await putName()
    }

    private func putName() async throws {
        guard let current = user else { return }
        let name = Profile.shared.cleanName
        guard !name.isEmpty, name != current.name else { return }
        let updated: AccountUser = try await call("PUT", "api/me", body: ["name": name], authed: true)
        guard user?.id == updated.id else { return }
        user = updated
        SessionStore.shared.update(user: updated)
        // If the server stored it differently, show what it stored, so this settles.
        if updated.name != Profile.shared.cleanName, Profile.shared.cleanName == name { Profile.shared.name = updated.name }
    }

    // MARK: Progress

    /// The account's copy of the streak and stats (see `Progress` in the server contract).
    private struct Progress: Codable {
        struct Stats: Codable {
            var played: Int
            var won: Int
            var cur: Int
            var best: Int
            var dist: [Int]
            var last: Int
        }

        var v = 1
        var stats: Stats?
        var days: [String: DailyResult]

        private enum Keys: String, CodingKey { case v, stats, days }

        init(stats: Stats?, days: [String: DailyResult]) {
            self.stats = stats
            self.days = days
        }

        init(from decoder: Decoder) throws {
            let box = try decoder.container(keyedBy: Keys.self)
            v = try box.decodeIfPresent(Int.self, forKey: .v) ?? 1
            stats = try box.decodeIfPresent(Stats.self, forKey: .stats)
            days = try box.decodeIfPresent([String: DailyResult].self, forKey: .days) ?? [:]
        }

        /// `stats` is written as null, not left out, when there are no solo rounds.
        func encode(to encoder: Encoder) throws {
            var box = encoder.container(keyedBy: Keys.self)
            try box.encode(v, forKey: .v)
            try box.encode(stats, forKey: .stats)
            try box.encode(days, forKey: .days)
        }
    }

    private struct ProgressEnvelope: Codable { let progress: Progress }

    private var localProgress: Progress {
        let backup = StatsStore.shared.backup
        let solo = backup.solo
        let dist = Array((solo.dist + Array(repeating: 0, count: 7)).prefix(7))
        let stats = solo.played == 0 ? nil : Progress.Stats(played: solo.played, won: solo.won, cur: solo.cur, best: solo.best,
                                                            dist: dist, last: min(max(solo.last, -1), 6))
        return Progress(stats: stats, days: backup.daily)
    }

    /// Merges the account's copy into the device. `seen` never leaves the device,
    /// so the local list is kept, or a finished round could be counted twice.
    private func absorb(_ remote: Progress) {
        let local = StatsStore.shared.solo
        var solo = local
        if let stats = remote.stats {
            solo = SoloStats(played: stats.played, won: stats.won, cur: stats.cur, best: stats.best,
                             dist: stats.dist, last: stats.last, seen: local.seen)
        }
        // The name is reconciled separately, so none is passed here.
        StatsStore.shared.merge(.init(name: "", solo: solo, daily: remote.days))
    }

    /// True when the device has something the account lacks.
    private func hasNews(for remote: Progress) -> Bool {
        let local = localProgress
        if local.days.keys.contains(where: { remote.days[$0] == nil }) { return true }
        guard let mine = local.stats else { return false }
        guard let theirs = remote.stats else { return true }
        return mine.played > theirs.played || (mine.played == theirs.played && mine.won > theirs.won)
    }

    /// Fetch, merge into the device, and send back only if the device adds anything.
    private func syncProgress() async {
        guard let id = user?.id else { return }
        guard let remote: ProgressEnvelope = try? await call("GET", "api/account/progress", authed: true), user?.id == id else { return }
        absorb(remote.progress)
        if hasNews(for: remote.progress) { await pushProgress() }
    }

    private func pushProgress() async {
        guard let id = user?.id else { return }
        progressChanged = false
        let body = ProgressEnvelope(progress: localProgress)
        guard let merged: ProgressEnvelope = try? await call("PUT", "api/account/progress", body: body, authed: true) else {
            progressChanged = true
            return
        }
        if user?.id == id { absorb(merged.progress) }
    }

    private func schedulePush() {
        guard isSignedIn else { return }
        pushTask?.cancel()
        pushTask = Task {
            try? await Task.sleep(for: .seconds(2))
            guard !Task.isCancelled else { return }
            await pushName()
            if progressChanged { await pushProgress() }
        }
    }

    // MARK: Server

    private struct Failure: Decodable { let error: String; let code: String; let retryAfter: Int? }

    private func call<T: Decodable>(_ method: String, _ path: String, authed: Bool = false) async throws -> T {
        try decode(try await send(method, path, body: nil, authed: authed))
    }

    private func call<T: Decodable, B: Encodable>(_ method: String, _ path: String, body: B, authed: Bool = false) async throws -> T {
        try decode(try await send(method, path, body: try JSONEncoder().encode(body), authed: authed))
    }

    private func decode<T: Decodable>(_ data: Data) throws -> T {
        do {
            return try JSONDecoder().decode(T.self, from: data)
        } catch {
            throw AccountError(code: "DECODE", message: "Guesswork sent something this version can't read. Update the app and try again.")
        }
    }

    /// Returns the body of a 2xx reply; anything else throws an `AccountError`
    /// carrying the server's code. A refused session signs out here.
    private func send(_ method: String, _ path: String, body: Data?, authed: Bool) async throws -> Data {
        var request = URLRequest(url: Config.server.appending(path: path))
        request.httpMethod = method
        request.httpShouldHandleCookies = false
        request.timeoutInterval = 20
        if authed {
            guard let token = await SessionStore.shared.token() else {
                signOut()
                throw AccountError(code: "SIGNED_OUT", message: "Sign in first.")
            }
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }
        if let body {
            request.httpBody = body
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        }
        let data: Data
        let response: URLResponse
        do {
            (data, response) = try await URLSession.shared.data(for: request)
        } catch {
            throw AccountError(code: "NETWORK", message: "Check your connection and try again.")
        }
        let status = (response as? HTTPURLResponse)?.statusCode ?? 0
        if (200..<300).contains(status) { return data }
        let failure = try? JSONDecoder().decode(Failure.self, from: data)
        let code = failure?.code ?? (status == 401 ? "SIGNED_OUT" : status == 429 ? "RATE_LIMITED" : "FAILED")
        if authed, code == "SIGNED_OUT" { signOut() }
        throw AccountError(code: code, message: Self.message(code, server: failure?.error), retryAfter: failure?.retryAfter)
    }

    private static func message(_ code: String, server: String?) -> String {
        switch code {
        case "CODE_INVALID": "That code didn't work. Check it, or send a new one."
        case "RATE_LIMITED": "Too many tries. Wait a minute and try again."
        case "PROVIDER_UNREACHABLE": "Couldn't reach the sign-in service. Try again shortly."
        default: server ?? "Something went wrong. Try again."
        }
    }
}
