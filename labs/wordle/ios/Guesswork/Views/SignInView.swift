import AuthenticationServices
import SwiftUI

/// Apple, Google and email, in that order. All three are the same size, as
/// Apple's guidelines ask when Sign in with Apple sits next to other providers.
/// Without `onEmail` the email steps open in a sheet of their own.
struct SignInButtons: View {
    var onEmail: (() -> Void)?
    @Environment(AccountStore.self) private var account
    @Environment(\.colorScheme) private var scheme
    @Environment(\.webAuthenticationSession) private var webAuthenticationSession
    @State private var showEmail = false

    private static let height: CGFloat = 56

    init(onEmail: (() -> Void)? = nil) {
        self.onEmail = onEmail
    }

    var body: some View {
        VStack(spacing: 10) {
            VStack(spacing: 10) {
                SignInWithAppleButton(.continue, onRequest: account.prepareApple, onCompletion: account.signInWithApple)
                    .signInWithAppleButtonStyle(scheme == .dark ? .white : .black)
                    .frame(height: Self.height)
                    .clipShape(Capsule())
                    // The system button keeps the style it was made with.
                    .id(scheme)
                Button {
                    Task { await account.signInWithGoogle(using: webAuthenticationSession) }
                } label: {
                    HStack(spacing: Theme.s) {
                        Image("google-g").resizable().frame(width: 18, height: 18).accessibilityHidden(true)
                        Text("Continue with Google")
                    }
                }
                .buttonStyle(GoogleButtonStyle(height: Self.height))
                Button {
                    account.error = nil
                    if let onEmail { onEmail() } else { showEmail = true }
                } label: {
                    Label("Continue with email", systemImage: "envelope")
                }
                .buttonStyle(.outlineLarge)
            }
            .disabled(account.isWorking)
            .opacity(account.isWorking ? 0.5 : 1)
            .overlay { if account.isWorking { ProgressView().controlSize(.large) } }

            if let error = account.error, !showEmail {
                Text(error)
                    .font(Theme.caption)
                    .foregroundStyle(Theme.danger)
                    .multilineTextAlignment(.center)
                    .frame(maxWidth: .infinity)
            }
        }
        .accessibilityElement(children: .contain)
        .sheet(isPresented: $showEmail) {
            NavigationStack {
                EmailSignInView()
                    .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Cancel") { showEmail = false } } }
            }
        }
        .onChange(of: account.isSignedIn) { _, signedIn in if signedIn { showEmail = false } }
    }
}

/// Google's own white button with the G mark, in both appearances.
private struct GoogleButtonStyle: ButtonStyle {
    let height: CGFloat

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(Theme.text(17, .semibold))
            .foregroundStyle(Color(hex: 0x1F1F1F))
            .frame(maxWidth: .infinity, minHeight: height)
            .padding(.horizontal, Theme.m)
            .background(Capsule().fill(Color.white))
            .overlay(Capsule().strokeBorder(Color(hex: 0x747775).opacity(0.6), lineWidth: 1))
            .opacity(configuration.isPressed ? 0.8 : 1)
            .contentShape(Capsule())
    }
}

/// The optional sign-in sheet: one reason, three ways in, and a way out.
struct SignInSheet: View {
    @Environment(AccountStore.self) private var account
    @Environment(\.dismiss) private var dismiss
    @State private var email = false
    @State private var detent: PresentationDetent = .medium

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: Theme.l) {
                    VStack(spacing: Theme.s) {
                        Text("Save your streak")
                            .font(Theme.title)
                            .foregroundStyle(Theme.fg)
                            .accessibilityAddTraits(.isHeader)
                        Text("Keep your streak and stats on every device")
                            .font(Theme.body)
                            .foregroundStyle(Theme.secondary)
                    }
                    .multilineTextAlignment(.center)
                    VStack(spacing: Theme.xs) {
                        SignInButtons {
                            // The keyboard needs the room.
                            detent = .large
                            email = true
                        }
                        Button("Not now") { dismiss() }
                            .buttonStyle(.ghost)
                    }
                }
                .padding(.horizontal, Theme.l)
                .padding(.top, Theme.xl)
                .padding(.bottom, Theme.m)
                .frame(maxWidth: 460)
                .frame(maxWidth: .infinity)
            }
            .sheetGround()
            .toolbar(.hidden, for: .navigationBar)
            .navigationDestination(isPresented: $email) { EmailSignInView() }
        }
        .presentationDetents([.medium, .large], selection: $detent)
        .presentationDragIndicator(.visible)
        .onAppear { account.error = nil }
        .onChange(of: account.isSignedIn) { _, signedIn in if signedIn { dismiss() } }
    }
}

/// Email sign-in without a password: the address, then the six-digit code sent to it.
struct EmailSignInView: View {
    @Environment(AccountStore.self) private var account
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var email = ""
    @State private var code = ""
    /// The address a code went to. Nil on the first step.
    @State private var sentTo: String?
    @State private var cooldown = 0
    @State private var problem: String?
    @State private var devCode: String?
    @FocusState private var focus: Field?

    private enum Field { case email, code }

    private var address: String { email.trimmingCharacters(in: .whitespacesAndNewlines) }
    private var looksLikeEmail: Bool {
        let parts = address.split(separator: "@", omittingEmptySubsequences: false)
        return parts.count == 2 && !parts[0].isEmpty && parts[1].contains(".") && address.count <= 254
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Theme.l) {
                if let sentTo { codeStep(sentTo) } else { emailStep }
            }
            .padding(.horizontal, Theme.l)
            .padding(.top, Theme.m)
            .frame(maxWidth: 460)
            .frame(maxWidth: .infinity)
        }
        .scrollDismissesKeyboard(.interactively)
        .sheetGround()
        .navigationTitle(sentTo == nil ? "Email" : "Code")
        .navigationBarTitleDisplayMode(.inline)
        .animation(reduceMotion ? nil : Theme.quick, value: sentTo)
        .task(id: cooldown) {
            guard cooldown > 0 else { return }
            do { try await Task.sleep(for: .seconds(1)); cooldown -= 1 } catch {}
        }
        .onChange(of: problem) { _, problem in
            if let problem { AccessibilityNotification.Announcement(problem).post() }
        }
        .onAppear { if sentTo == nil { focus = .email } }
    }

    // MARK: Address

    @ViewBuilder
    private var emailStep: some View {
        intro("Sign in with email", Text("We'll email you a six-digit code. No password needed."))
        VStack(alignment: .leading, spacing: Theme.s) {
            TextField("Email address", text: $email)
                .font(Theme.body)
                .foregroundStyle(Theme.fg)
                .keyboardType(.emailAddress)
                .textContentType(.emailAddress)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .submitLabel(.send)
                .focused($focus, equals: .email)
                .onSubmit { if looksLikeEmail { sendCode() } }
                .padding(.horizontal, Theme.m)
                .frame(minHeight: 56)
                .surfaceCard(radius: Theme.radiusSmall)
            problemText
        }
        Button(action: sendCode) {
            if account.isWorking { ProgressView().tint(Theme.bg) } else { Text("Send code") }
        }
        .buttonStyle(.primaryLarge)
        .disabled(!looksLikeEmail || account.isWorking)
    }

    // MARK: Code

    @ViewBuilder
    private func codeStep(_ sentTo: String) -> some View {
        intro("Check your email", Text("Enter the code sent to \(Text(sentTo).font(Theme.bodyStrong).foregroundStyle(Theme.fg)). It expires in 10 minutes."))
        VStack(alignment: .leading, spacing: Theme.s) {
            codeBoxes
            problemText
            #if DEBUG
            if let devCode {
                Text("Dev code \(devCode)").font(Theme.mono(13, relativeTo: .caption)).foregroundStyle(Theme.tertiary)
            }
            #endif
        }
        VStack(spacing: 0) {
            if account.isWorking { ProgressView().frame(minHeight: Theme.tap) }
            Button(cooldown > 0 ? "Resend in \(clock(cooldown))" : "Send a new code", action: sendCode)
                .buttonStyle(.ghost)
                .monospacedDigit()
                .disabled(cooldown > 0 || account.isWorking)
                .opacity(cooldown > 0 ? 0.6 : 1)
            Button("Use a different email") {
                self.sentTo = nil
                code = ""
                problem = nil
                devCode = nil
                cooldown = 0
                focus = .email
            }
            .buttonStyle(.ghost)
            .disabled(account.isWorking)
        }
        .frame(maxWidth: .infinity)
    }

    /// Six boxes in two groups of three, drawn over one real text field so the
    /// number pad, paste and the code suggested from Mail all work as usual.
    private var codeBoxes: some View {
        let digits = Array(code)
        return HStack(spacing: Theme.s) {
            ForEach(0..<6, id: \.self) { index in
                if index == 3 { Capsule().fill(Theme.border).frame(width: 10, height: 2) }
                let active = focus == .code && index == min(digits.count, 5)
                Text(index < digits.count ? String(digits[index]) : "")
                    .font(Theme.mono(26, relativeTo: .title2))
                    .foregroundStyle(Theme.fg)
                    .frame(maxWidth: 52)
                    .frame(height: 60)
                    .background(RoundedRectangle(cornerRadius: Theme.radiusSmall, style: .continuous).fill(Theme.surface))
                    .overlay(RoundedRectangle(cornerRadius: Theme.radiusSmall, style: .continuous)
                        .strokeBorder(problem != nil ? Theme.danger : active ? Theme.fg : Theme.border, lineWidth: active ? 2 : 1))
            }
        }
        .frame(maxWidth: .infinity)
        .contentShape(Rectangle())
        .onTapGesture { focus = .code }
        .accessibilityHidden(true)
        .overlay {
            TextField("", text: $code)
                .font(Theme.mono(26, relativeTo: .title2))
                .keyboardType(.numberPad)
                .textContentType(.oneTimeCode)
                .foregroundStyle(.clear)
                .tint(.clear)
                .focused($focus, equals: .code)
                .accessibilityLabel("Six-digit code")
                .onChange(of: code) { _, value in
                    // A pasted "123 456" or a whole message still lands as six digits.
                    let digits = String(value.filter { $0.isASCII && $0.isNumber }.prefix(6))
                    guard digits == value else {
                        code = digits
                        return
                    }
                    if !digits.isEmpty { problem = nil }
                    if digits.count == 6 { confirm() }
                }
        }
    }

    // MARK: Pieces

    private func intro(_ title: String, _ detail: Text) -> some View {
        VStack(alignment: .leading, spacing: Theme.s) {
            Text(title)
                .font(Theme.heading)
                .foregroundStyle(Theme.fg)
                .accessibilityAddTraits(.isHeader)
            detail
                .font(Theme.body)
                .foregroundStyle(Theme.secondary)
        }
    }

    @ViewBuilder
    private var problemText: some View {
        if let problem {
            Text(problem).font(Theme.caption).foregroundStyle(Theme.danger)
        }
    }

    private func clock(_ seconds: Int) -> String {
        "\(seconds / 60):" + (seconds % 60 < 10 ? "0" : "") + "\(seconds % 60)"
    }

    private func sendCode() {
        let target = sentTo ?? address
        guard !account.isWorking else { return }
        Task {
            problem = nil
            do {
                let reply = try await account.requestCode(email: target)
                code = ""
                devCode = reply.devCode
                cooldown = reply.resendIn
                sentTo = target
                focus = .code
            } catch {
                let failure = error as? AccountError
                problem = failure?.message ?? "Couldn't send the code. Try again shortly."
                if sentTo != nil, let wait = failure?.retryAfter { cooldown = wait }
            }
        }
    }

    private func confirm() {
        guard let sentTo, code.count == 6, !account.isWorking else { return }
        let entered = code
        Task {
            do {
                // Signing in dismisses the sheet this view is in.
                try await account.verify(email: sentTo, code: entered)
            } catch {
                code = ""
                problem = (error as? AccountError)?.message ?? "That code didn't work. Check it, or send a new one."
                focus = .code
            }
        }
    }
}

/// The account rows for the profile list: a way in for guests, and who you
/// are, Sign Out and Delete Account once signed in.
struct AccountSection: View {
    @Environment(AccountStore.self) private var account
    @State private var showSignIn = false
    @State private var confirmDelete = false
    @State private var problem: String?

    var body: some View {
        Section {
            if let user = account.user {
                identity(user)
                Button {
                    account.signOut()
                } label: {
                    Text("Sign Out")
                        .font(Theme.bodyStrong)
                        .foregroundStyle(Theme.fg)
                        .frame(maxWidth: .infinity, minHeight: Theme.tap)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .disabled(account.isWorking)
            } else {
                Button {
                    showSignIn = true
                } label: {
                    HStack(spacing: Theme.m) {
                        Image(systemName: "person.crop.circle.badge.plus")
                            .font(.system(size: 24))
                            .foregroundStyle(Theme.fg)
                            .accessibilityHidden(true)
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Sign in").font(Theme.bodyStrong).foregroundStyle(Theme.fg)
                            Text("Keep your streak and stats on every device").font(Theme.caption).foregroundStyle(Theme.secondary)
                        }
                        Spacer(minLength: Theme.s)
                        Image(systemName: "chevron.right")
                            .font(.system(size: 13, weight: .semibold))
                            .foregroundStyle(Theme.tertiary)
                            .accessibilityHidden(true)
                    }
                    .frame(minHeight: Theme.tap)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
            }
        } header: {
            Text("Account")
        } footer: {
            if account.isSignedIn {
                // Apart from the rows and quiet on purpose: it is rarely wanted.
                VStack(alignment: .leading, spacing: Theme.xs) {
                    Text("Your streak and stats follow you to any device you sign in on.")
                    Button("Delete Account") { confirmDelete = true }
                        .font(Theme.caption)
                        .foregroundStyle(Theme.secondary)
                        .underline()
                        .frame(minHeight: Theme.tap)
                        .contentShape(Rectangle())
                        .buttonStyle(.plain)
                        .disabled(account.isWorking)
                }
            } else {
                Text("Every game works without an account.")
            }
        }
        .sheet(isPresented: $showSignIn) { SignInSheet() }
        .confirmationDialog("Delete your account?", isPresented: $confirmDelete, titleVisibility: .visible) {
            Button("Delete Account", role: .destructive) {
                Task {
                    do { try await account.deleteAccount() } catch { problem = error.localizedDescription }
                }
            }
            Button("Cancel", role: .cancel) {}
        } message: {
            Text("This deletes your account and the name, streak and stats saved with it, from Guesswork and from this device. It can't be undone.")
        }
        .alert("Account", isPresented: Binding(get: { problem != nil }, set: { if !$0 { problem = nil } })) {
            Button("OK", role: .cancel) {}
        } message: {
            Text(problem ?? "")
        }
    }

    private func identity(_ user: AccountUser) -> some View {
        let contact = user.email ?? (user.providers.contains("apple") ? "Apple account" : "")
        let names = user.providers.map(providerName)
        return HStack(spacing: Theme.m) {
            PlayerBadge(name: user.name, index: 0, size: 44)
            VStack(alignment: .leading, spacing: Theme.xs) {
                Text(user.name).font(Theme.bodyStrong).foregroundStyle(Theme.fg)
                if !contact.isEmpty {
                    Text(contact).font(Theme.caption).foregroundStyle(Theme.secondary).lineLimit(1).truncationMode(.middle)
                }
                HStack(spacing: Theme.xs) {
                    ForEach(user.providers, id: \.self) { provider in
                        Label(providerName(provider), systemImage: providerSymbol(provider))
                            .labelStyle(.titleAndIcon)
                            .font(Theme.eyebrow)
                            .foregroundStyle(Theme.secondary)
                            .padding(.horizontal, Theme.s)
                            .padding(.vertical, Theme.xs)
                            .background(Capsule().fill(Theme.surface2))
                    }
                }
                .padding(.top, 2)
            }
        }
        .padding(.vertical, Theme.xs)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel([user.name, contact, names.isEmpty ? "" : "Signed in with " + names.formatted(.list(type: .and))]
            .filter { !$0.isEmpty }.joined(separator: ", "))
    }

    private func providerName(_ provider: String) -> String {
        switch provider {
        case "apple": "Apple"
        case "google": "Google"
        case "email": "Email"
        default: provider.capitalized
        }
    }

    private func providerSymbol(_ provider: String) -> String {
        switch provider {
        case "apple": "apple.logo"
        case "google": "g.circle.fill"
        case "email": "envelope.fill"
        default: "person.fill"
        }
    }
}
