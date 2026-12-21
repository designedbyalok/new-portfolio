import AuthenticationServices
import SwiftUI

/// Apple, Google and email, in that order. All three are the same size, as
/// Apple's guidelines ask when Sign in with Apple sits next to other providers.
struct SignInButtons: View {
    var onEmail: () -> Void
    @Environment(AccountStore.self) private var account
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.webAuthenticationSession) private var webAuthenticationSession

    var body: some View {
        VStack(spacing: 10) {
            SignInWithAppleButton(.continue, onRequest: account.prepare, onCompletion: account.complete)
                .signInWithAppleButtonStyle(colorScheme == .dark ? .white : .black)
                .frame(height: 52)
                .clipShape(Capsule())
            Button {
                Task { await account.google(using: webAuthenticationSession) }
            } label: {
                HStack(spacing: 8) {
                    Image("google-g").resizable().frame(width: 18, height: 18)
                    Text("Continue with Google")
                }
            }
            .buttonStyle(SignInButtonStyle(fill: colorScheme == .dark ? Color(white: 0.16) : .white))
            Button(action: onEmail) {
                Label("Continue with email", systemImage: "envelope.fill")
            }
            .buttonStyle(SignInButtonStyle(fill: Color.primary.opacity(0.08)))
        }
        .disabled(account.busy)
        .overlay { if account.busy { ProgressView().controlSize(.large) } }
        .accessibilityElement(children: .contain)
    }
}

private struct SignInButtonStyle: ButtonStyle {
    let fill: Color
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: 19, weight: .medium))
            .foregroundStyle(.primary)
            .frame(maxWidth: .infinity)
            .frame(height: 52)
            .background(fill, in: Capsule())
            .overlay(Capsule().strokeBorder(Color.primary.opacity(0.14), lineWidth: 1))
            .opacity(configuration.isPressed ? 0.7 : 1)
            .contentShape(Capsule())
    }
}

/// Full-screen sign-in, opened from the welcome screen.
struct SignInSheet: View {
    @Environment(AccountStore.self) private var account
    @Environment(ProfileStore.self) private var profile
    @Environment(\.dismiss) private var dismiss
    @State private var email = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 22) {
                    AvatarView(index: profile.avatar, size: 88)
                    VStack(spacing: 8) {
                        Text("Save your progress").font(.system(.title, design: .rounded, weight: .heavy))
                        Text("Sign in to keep your XP, awards and challenges on every device, and on the web.")
                            .font(.body).foregroundStyle(.secondary)
                    }
                    .multilineTextAlignment(.center)
                    SignInButtons { account.error = nil; email = true }
                    if let error = account.error {
                        Text(error).font(.footnote).foregroundStyle(.red).multilineTextAlignment(.center)
                    }
                }
                .padding(.horizontal, 24).padding(.top, 28)
                .frame(maxWidth: 460).frame(maxWidth: .infinity)
            }
            .navigationDestination(isPresented: $email) { EmailSignInView() }
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Not now") { dismiss() } }
            }
        }
        .onAppear { account.error = nil }
        .onChange(of: account.signedIn) { _, signedIn in if signedIn { dismiss() } }
    }
}

/// The sign-in prompt at the top of Profile while playing as a guest.
struct SignInPromptSection: View {
    @Environment(AccountStore.self) private var account
    @State private var email = false

    var body: some View {
        Section {
            VStack(alignment: .leading, spacing: 14) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Save your progress").font(.headline)
                    Text("Keep your XP, awards and challenges on every device, and on the web.")
                        .font(.subheadline).foregroundStyle(.secondary)
                }
                SignInButtons { account.error = nil; email = true }
                if let error = account.error, !email {
                    Text(error).font(.footnote).foregroundStyle(.red)
                }
            }
            .padding(.vertical, 6)
        }
        .sheet(isPresented: $email) {
            NavigationStack {
                EmailSignInView()
                    .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Cancel") { email = false } } }
            }
        }
        .onChange(of: account.signedIn) { _, signedIn in if signedIn { email = false } }
    }
}

/// Email and password, then the six-digit code the first time an address is used.
struct EmailSignInView: View {
    @Environment(AccountStore.self) private var account
    @State private var signup = false
    @State private var email = ""
    @State private var password = ""
    @State private var code = ""
    @State private var awaitingCode = false
    @State private var resent = false
    @FocusState private var codeFocused: Bool

    private var address: String { email.trimmingCharacters(in: .whitespacesAndNewlines) }

    var body: some View {
        Form {
            if awaitingCode {
                Section {
                    TextField("6-digit code", text: $code)
                        .keyboardType(.numberPad).textContentType(.oneTimeCode)
                        .font(.title2.monospacedDigit().weight(.semibold))
                        .focused($codeFocused)
                        .onChange(of: code) { _, value in
                            code = String(value.filter(\.isNumber).prefix(6))
                            if code.count == 6 { confirm() }
                        }
                } header: {
                    Text("Check your email")
                } footer: {
                    Text("We sent a code to \(address). It expires in 10 minutes.")
                }
                Section {
                    Button("Confirm", action: confirm).disabled(account.busy || code.count != 6)
                    Button(resent ? "New code sent" : "Send a new code") {
                        Task { await account.resendCode(email: address); resent = true }
                    }.disabled(resent)
                    Button("Use a different email") { awaitingCode = false; code = ""; resent = false }
                }
            } else {
                Section {
                    Picker("Account", selection: $signup) {
                        Text("Sign in").tag(false)
                        Text("Create account").tag(true)
                    }
                    .pickerStyle(.segmented)
                    .listRowBackground(Color.clear)
                    .listRowInsets(EdgeInsets())
                }
                Section {
                    TextField("Email", text: $email)
                        .keyboardType(.emailAddress).textContentType(.username)
                        .textInputAutocapitalization(.never).autocorrectionDisabled()
                    SecureField("Password", text: $password)
                        .textContentType(signup ? .newPassword : .password)
                } footer: {
                    Text(signup ? "Use at least 10 characters. We'll email you a code to confirm the address."
                                : "Use the same email and password on the web to sync your progress.")
                }
                Section {
                    Button(signup ? "Create account" : "Sign in") {
                        Task {
                            if await account.email(address, password: password, signup: signup) {
                                awaitingCode = true
                                codeFocused = true
                            }
                        }
                    }
                    .disabled(account.busy || !address.contains("@") || password.count < 10)
                }
            }
            if let error = account.error {
                Text(error).font(.footnote).foregroundStyle(.red).listRowBackground(Color.clear)
            }
        }
        .navigationTitle(awaitingCode ? "Confirm email" : signup ? "Create account" : "Sign in")
        .navigationBarTitleDisplayMode(.inline)
        .animation(.smooth, value: awaitingCode)
        .onAppear { account.error = nil }
    }

    private func confirm() {
        guard !account.busy, code.count == 6 else { return }
        Task { await account.verify(email: address, code: code) }
    }
}
