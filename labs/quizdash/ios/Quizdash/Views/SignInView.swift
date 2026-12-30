import AuthenticationServices
import SwiftUI

/// A thick game button that sinks onto its darker edge.
struct ChunkyStyle: ButtonStyle {
    var fill = Color(hex: "#ffc93a")
    var edge = Color(hex: "#e08a12")
    var ink = Color(hex: "#15141a")
    var height: CGFloat = 56

    func makeBody(configuration: Configuration) -> some View {
        let down = configuration.isPressed
        configuration.label
            .font(.system(size: 20, weight: .bold)).foregroundStyle(ink)
            .frame(maxWidth: .infinity, minHeight: height)
            .background(fill, in: .card(20))
            .offset(y: down ? 5 : 0)
            .background { RoundedRectangle.card(20).fill(edge).offset(y: 5) }
            .padding(.bottom, 5)
            .compositingGroup()
            .contentShape(.rect)
            .animation(.snappy(duration: 0.1), value: down)
    }
}

/// Apple, Google and email, in that order. All three are the same size, as
/// Apple's guidelines ask when Sign in with Apple sits next to other providers.
/// Apple's and Google's marks are their own, never drawn; only the letter is ours.
struct SignInButtons: View {
    var onEmail: () -> Void
    @Environment(AccountStore.self) private var account
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.webAuthenticationSession) private var webAuthenticationSession

    var body: some View {
        let dark = colorScheme == .dark
        VStack(spacing: 9) {
            SignInWithAppleButton(.continue, onRequest: account.prepare, onCompletion: account.complete)
                .signInWithAppleButtonStyle(dark ? .white : .black)
                // Apple's button keeps its first colour unless it is made again.
                .id(dark)
                .frame(height: 56)
                .clipShape(.card(20))
                .background { RoundedRectangle.card(20).fill(Color(hex: dark ? "#a9a3b8" : "#5a5568")).offset(y: 5) }
                .padding(.bottom, 5)
            Button {
                Task { await account.google(using: webAuthenticationSession) }
            } label: {
                HStack(spacing: 8) {
                    Image("google-g").resizable().frame(width: 20, height: 20)
                    Text("Continue with Google")
                }
                .frame(maxWidth: .infinity, minHeight: 56)
                .overlay { RoundedRectangle.card(20).strokeBorder(Color(hex: "#cfc9dc"), lineWidth: dark ? 0 : 1.5) }
            }
            .buttonStyle(ChunkyStyle(fill: .white, edge: Color(hex: dark ? "#a9a3b8" : "#cfc9dc")))
            Button(action: onEmail) {
                HStack(spacing: 8) {
                    if let letter = sceneImage("home-letter") { Image(uiImage: letter).resizable().scaledToFit().frame(width: 36).rotationEffect(.degrees(-6)).accessibilityHidden(true) }
                    Text("Continue with email")
                }
            }
            .buttonStyle(ChunkyStyle())
        }
        .disabled(account.busy)
        .overlay { if account.busy { ProgressView().controlSize(.large) } }
        .accessibilityElement(children: .contain)
    }
}

/// The sign-in prompt in settings while playing as a guest.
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
                SignInButtons { email = true }
                if let error = account.error, !email { Text(error).font(.footnote).foregroundStyle(.red) }
            }
            .padding(.vertical, 6)
        }
        .sheet(isPresented: $email) { SignInSheet(start: .email) }
    }
}

/// Signing in: Dash at home on top, and one thing to do below. Apple, Google or email; email then asks for a
/// password, and for a six-digit code the first time an address is used or when a password is forgotten.
struct SignInSheet: View {
    enum Start: String, Identifiable { case save, back, email; var id: String { rawValue } }
    private enum Step { case choose, email, forgot, code }
    private enum Field { case email, password, code }

    @Environment(AccountStore.self) private var account
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    private let start: Start
    @State private var step: Step
    @State private var signup: Bool
    @State private var email = ""
    @State private var password = ""
    @State private var shown = false
    @State private var code = ""
    /// Choosing a new password rather than confirming a new address.
    @State private var recovering = false
    @State private var cooldown = 0
    @State private var notice = ""
    /// How tall the words are, so the picture gets the rest.
    @State private var words: CGFloat = 120
    @FocusState private var focus: Field?

    init(start: Start = .save) {
        self.start = start
        _step = State(initialValue: start == .email ? .email : .choose)
        _signup = State(initialValue: start != .back)
    }

    private var address: String { email.trimmingCharacters(in: .whitespacesAndNewlines) }
    private var longEnough: Bool { (10...128).contains(password.count) }

    var body: some View {
        VStack(spacing: 0) {
            scene
            VStack(spacing: 0) {
                ScrollView {
                    VStack(alignment: .leading, spacing: 16) {
                        VStack(alignment: .leading, spacing: 6) {
                            Text(title).font(.system(size: 32, weight: .black)).tracking(-1).accessibilityAddTraits(.isHeader)
                            Text(note).font(.body).foregroundStyle(.secondary).tint(.primary)
                        }
                        fields
                        if let error = account.error {
                            Label(error, systemImage: "exclamationmark.circle.fill").font(.subheadline.weight(.semibold)).foregroundStyle(.red)
                        } else if !notice.isEmpty {
                            Label(notice, systemImage: "checkmark.circle.fill").font(.subheadline.weight(.semibold)).foregroundStyle(Color(hex: "#17976b"))
                        }
                    }
                    .padding(.horizontal, Theme.gutter).padding(.top, 26).padding(.bottom, 14)
                    .frame(maxWidth: 520, alignment: .leading).frame(maxWidth: .infinity)
                    .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { words = $0 }
                }
                .scrollIndicators(.hidden).scrollBounceBehavior(.basedOnSize)
                .frame(maxHeight: step == .choose ? words : .infinity)
                deed.padding(.horizontal, Theme.gutter).padding(.bottom, 12).frame(maxWidth: 520)
            }
            .background { UnevenRoundedRectangle(topLeadingRadius: 32, topTrailingRadius: 32, style: .continuous).fill(Theme.background).ignoresSafeArea(edges: .bottom) }
            .padding(.top, -28)
            .layoutPriority(1)
        }
        .background { VStack(spacing: 0) { Color(hex: "#2f1f9e"); Theme.background }.ignoresSafeArea() }
        .animation(reduceMotion ? .easeInOut(duration: 0.2) : .spring(duration: 0.42, bounce: 0.12), value: step)
        .animation(.spring(duration: 0.35, bounce: 0), value: focus == nil)
        .disabled(account.busy)
        .presentationDetents([.large])
        .task(id: cooldown) {
            guard cooldown > 0 else { return }
            do { try await Task.sleep(for: .seconds(1)); cooldown -= 1 } catch {}
        }
        .onAppear { account.error = nil }
        .onChange(of: account.signedIn) { _, signedIn in if signedIn { FX.play(.found); dismiss() } }
    }

    // MARK: The picture

    private var scene: some View {
        let typing = focus != nil
        return DashHouse(outside: step == .choose ? .waving : step == .email ? .post : step == .forgot ? .key : .letter, close: typing)
            .frame(minHeight: step == .choose ? 120 : typing ? 130 : 260, maxHeight: step == .choose ? .infinity : typing ? 130 : 260)
        .overlay(alignment: .top) {
            HStack {
                if step != .choose && !(step == .email && start == .email) {
                    Button("Back", systemImage: "chevron.left") { goBack() }
                        .labelStyle(.iconOnly).font(.system(size: 18, weight: .bold)).foregroundStyle(.white)
                        .frame(width: 44, height: 44).background(.white.opacity(0.2), in: .circle)
                }
                Spacer()
                Button("Close", systemImage: "xmark") { FX.play(.back); dismiss() }
                    .labelStyle(.iconOnly).font(.system(size: 17, weight: .bold)).foregroundStyle(.white)
                    .frame(width: 44, height: 44).background(.white.opacity(0.2), in: .circle)
            }
            .padding(16)
        }
    }

    // MARK: Words

    private var title: LocalizedStringKey {
        switch step {
        case .choose: start == .back ? "There you are!" : "Don’t lose this!"
        case .email: signup ? "Nice to meet you" : "Knock, knock"
        case .forgot: "Lost your key?"
        case .code: recovering ? "Let’s cut a new key" : "You’ve got mail"
        }
    }
    /// Says the plain thing too. The way to the privacy page is part of the sentence it belongs to.
    private var note: LocalizedStringKey {
        let privacy = Config.publicSite.appending(path: "privacy/").absoluteString
        return switch step {
        case .choose: start == .back
            ? "Dash kept your XP, awards and friends warm. Sign in to pick up where you left off. [What we store](\(privacy))"
            : "Sign in and Dash will keep your XP, awards and friends safe on every device. [What we store](\(privacy))"
        case .email: signup ? "Pick a password and we’ll email you a code to check it’s really you." : "Who’s there? Use the same email and password as on the web."
        case .forgot: "It happens to the best of birds. We’ll email you a code to set a new password."
        case .code: recovering ? "If \(address) has an account, a code is flying over. It works for 10 minutes." : "Six digits just flew over to \(address). They work for 10 minutes."
        }
    }

    // MARK: What you fill in

    @ViewBuilder private var fields: some View {
        switch step {
        case .choose: EmptyView()
        case .email:
            Toggle2(first: "Create account", second: "Sign in", isFirst: $signup)
            emailBox
            passwordBox(signup ? "Password, 10+ characters" : "Password")
            if !signup {
                Button("Forgot your password?") { FX.play(.tap); clear(); recovering = true; step = .forgot }
                    .font(.system(size: 16, weight: .bold)).frame(minHeight: 44)
            }
        case .forgot: emailBox
        case .code:
            CodeBoxes(code: code)
                .overlay {
                    // The real field sits over the boxes, so pasting and the code from Mail both work.
                    TextField("", text: $code)
                        .accessibilityLabel("6-digit code")
                        .keyboardType(.numberPad).textContentType(.oneTimeCode)
                        .focused($focus, equals: .code)
                        .foregroundStyle(.clear).tint(.clear)
                        .frame(maxHeight: .infinity)
                        .onChange(of: code) { _, value in
                            code = String(value.filter(\.isNumber).prefix(6))
                            if code.count == 6 { if recovering { focus = .password } else { confirm() } }
                        }
                }
            if recovering { passwordBox("New password, 10+ characters") }
            Button(cooldown > 0 ? "Send another in \(cooldown)s" : "Send another code") { resend() }
                .font(.system(size: 16, weight: .bold)).frame(minHeight: 44).disabled(cooldown > 0)
                .foregroundStyle(cooldown > 0 ? .secondary : .primary)
        }
    }

    private var emailBox: some View {
        FieldBox(art: "home-letter", on: focus == .email) {
            TextField("Email", text: $email)
                .keyboardType(.emailAddress).textContentType(.username)
                .textInputAutocapitalization(.never).autocorrectionDisabled()
                .submitLabel(step == .forgot ? .send : .next)
                .focused($focus, equals: .email)
                .onSubmit { if step == .forgot { act() } else { focus = .password } }
        }
    }
    private func passwordBox(_ prompt: LocalizedStringKey) -> some View {
        FieldBox(art: "home-key", on: focus == .password) {
            Group { if shown { TextField(prompt, text: $password) } else { SecureField(prompt, text: $password) } }
                .textContentType(signup || recovering ? .newPassword : .password)
                .textInputAutocapitalization(.never).autocorrectionDisabled()
                .submitLabel(.go).focused($focus, equals: .password).onSubmit { act() }
            Button(shown ? "Hide password" : "Show password", systemImage: shown ? "eye.slash" : "eye") { shown.toggle() }
                .labelStyle(.iconOnly).foregroundStyle(.secondary).frame(width: 44, height: 44)
        }
    }

    // MARK: The button at the bottom

    @ViewBuilder private var deed: some View {
        if step == .choose {
            SignInButtons { FX.play(.open); account.error = nil; step = .email }
        } else {
            Button { act() } label: {
                ZStack {
                    Text(button).opacity(account.busy ? 0 : 1)
                    if account.busy { ProgressView().tint(Color(hex: "#15141a")) }
                }
            }
            .buttonStyle(ChunkyStyle()).opacity(ready || account.busy ? 1 : 0.45).disabled(!ready)
        }
    }
    private var button: LocalizedStringKey {
        switch step {
        case .choose: ""
        case .email: signup ? "Create account" : "Sign in"
        case .forgot: "Send me a code"
        case .code: recovering ? "Save new password" : "Confirm"
        }
    }
    private var ready: Bool {
        guard !account.busy else { return false }
        return switch step {
        case .choose: true
        case .email: address.contains("@") && longEnough
        case .forgot: address.contains("@")
        case .code: code.count == 6 && (!recovering || longEnough)
        }
    }

    // MARK: Doing it

    private func act() {
        guard ready else { return }
        FX.play(.tap)
        switch step {
        case .choose: break
        case .email: Task { if await account.email(address, password: password, signup: signup) { askCode() } }
        case .forgot: Task { if await account.requestCode(email: address, recovery: true) { askCode() } }
        case .code: confirm()
        }
    }
    private func askCode() {
        password = ""; code = ""; notice = ""; cooldown = 45
        step = .code
        focus = .code
    }
    private func resend() {
        Task {
            guard await account.requestCode(email: address, recovery: recovering) else { return }
            code = ""; notice = "A new code is on its way."; cooldown = 45
        }
    }
    private func confirm() {
        guard !account.busy, code.count == 6 else { return }
        Task {
            notice = ""
            guard recovering else { await account.verify(email: address, code: code); return }
            if await account.resetPassword(email: address, code: code, password: password) {
                clear(); signup = false; step = .email
                notice = "Password saved. Sign in with it."
            }
        }
    }
    private func clear() { account.error = nil; code = ""; password = ""; notice = ""; recovering = false; cooldown = 0 }
    private func goBack() {
        FX.play(.back)
        focus = nil
        let next: Step = step == .email ? .choose : .email
        clear()
        step = next
    }
}

/// A text field in a rounded box, with a ring while you type in it.
private struct FieldBox<Content: View>: View {
    let art: String
    let on: Bool
    @ViewBuilder let content: Content

    var body: some View {
        HStack(spacing: 12) {
            if let picture = sceneImage(art) { Image(uiImage: picture).resizable().scaledToFit().frame(width: 32, height: 32).accessibilityHidden(true) }
            content.font(.system(size: 17, weight: .semibold))
        }
        .padding(.leading, 16).padding(.trailing, 8)
        .frame(minHeight: 58)
        .background(Color.primary.opacity(0.07), in: .card(20))
        .overlay { RoundedRectangle(cornerRadius: 20, style: .continuous).strokeBorder(Color(hex: "#ff8a1f"), lineWidth: 3).opacity(on ? 1 : 0) }
        .animation(.easeOut(duration: 0.15), value: on)
    }
}

/// Six boxes that fill as the code is typed.
private struct CodeBoxes: View {
    let code: String

    var body: some View {
        let digits = Array(code)
        HStack(spacing: 8) {
            ForEach(0..<6, id: \.self) { i in
                Text(i < digits.count ? String(digits[i]) : " ")
                    .font(.system(size: 30, weight: .black)).monospacedDigit()
                    .contentTransition(.numericText())
                    .frame(maxWidth: .infinity, minHeight: 64)
                    .background(Color.primary.opacity(0.07), in: .card(18))
                    .overlay { RoundedRectangle(cornerRadius: 18, style: .continuous).strokeBorder(Color(hex: "#ff8a1f"), lineWidth: 3).opacity(i == digits.count ? 1 : 0) }
            }
        }
        .animation(.spring(duration: 0.25, bounce: 0.4), value: code)
        .accessibilityHidden(true)
    }
}

/// Two choices side by side, with a white drop under the one that is on.
struct Toggle2: View {
    let first: LocalizedStringKey
    let second: LocalizedStringKey
    @Binding var isFirst: Bool
    @Namespace private var drop

    var body: some View {
        HStack(spacing: 0) { half(first, true); half(second, false) }
            .padding(4).background(Color.primary.opacity(0.07), in: .capsule)
    }
    private func half(_ title: LocalizedStringKey, _ value: Bool) -> some View {
        Button { FX.play(.select); withAnimation(.spring(duration: 0.3, bounce: 0.2)) { isFirst = value } } label: {
            Text(title).font(.system(size: 16, weight: .bold)).frame(maxWidth: .infinity, minHeight: 44)
                .foregroundStyle(isFirst == value ? Color(hex: "#15141a") : .primary)
                .background { if isFirst == value { Capsule().fill(.white).shadow(color: .black.opacity(0.12), radius: 4, y: 1).matchedGeometryEffect(id: "on", in: drop) } }
                .contentShape(.capsule)
        }
        .buttonStyle(.plain).accessibilityAddTraits(isFirst == value ? .isSelected : [])
    }
}
