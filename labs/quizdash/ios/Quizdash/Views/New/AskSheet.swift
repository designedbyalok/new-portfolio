import SwiftUI

/// Something to confirm, or to be told. The app's own version of a system alert.
struct Ask: Identifiable {
    /// The face Dash pulls. Drawn in crayons/scenes/start.js.
    enum Face: String { case sad, think, wow }

    let id = UUID()
    var face = Face.think
    /// The colour behind Dash, named as in Paint.
    var paint = "Mixed"
    let title: String
    let note: String
    /// Nil when there is nothing to decide.
    var yes: String?
    /// Red, for what can't be undone.
    var danger = true
    var no = "OK"
    var act: () -> Void = {}
}

extension View {
    /// Slides up to ask, and does it if you say yes.
    func ask(_ ask: Binding<Ask?>) -> some View { sheet(item: ask) { AskSheet(ask: $0) } }
}

/// Dash looks over a hill, then the question, then the answers within reach of your thumb.
struct AskSheet: View {
    @Environment(\.dismiss) private var dismiss
    let ask: Ask

    var body: some View {
        AskBody(ask: ask) { yes in
            dismiss()
            if yes { ask.act() }
        }
        .fittedSheet(ask.yes == nil ? 350 : 415)
    }
}

struct AskBody: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let ask: Ask
    let answer: (Bool) -> Void
    @State private var up = false

    var body: some View {
        let paint = Paint.of(ask.paint)
        VStack(spacing: 0) {
            ZStack(alignment: .bottom) {
                paint.bg
                if let face = sceneImage("ask-\(ask.face.rawValue)") {
                    Image(uiImage: face).resizable().scaledToFit().frame(height: 148)
                        .offset(y: up || reduceMotion ? 6 : 140)
                        .animation(.spring(duration: 0.55, bounce: 0.42).delay(0.12), value: up)
                }
                Hills(colour: paint.bg, back: 2, front: -14)
            }
            .frame(height: 168).clipped().accessibilityHidden(true)
            VStack(spacing: 6) {
                Text(ask.title).font(.system(size: 28, weight: .black)).tracking(-0.8).accessibilityAddTraits(.isHeader)
                Text(ask.note).font(.body).foregroundStyle(.secondary)
            }
            .multilineTextAlignment(.center).padding(.horizontal, 24).padding(.top, 18)
            .fixedSize(horizontal: false, vertical: true)
            VStack(spacing: 8) {
                if let yes = ask.yes {
                    Button(yes) { FX.play(.tap); answer(true) }
                        .buttonStyle(ask.danger ? ChunkyStyle(fill: Color(hex: "#ec4034"), edge: Color(hex: "#a5211b"), ink: .white) : ChunkyStyle())
                }
                Button(ask.no) { FX.play(.back); answer(false) }
                    .buttonStyle(ask.yes == nil ? ChunkyStyle() : ChunkyStyle(fill: Theme.fillSolid, edge: Theme.fillEdge, ink: .primary))
            }
            .padding(.horizontal, 20).padding(.top, 20).padding(.bottom, 14)
        }
        .frame(maxWidth: 560).frame(maxWidth: .infinity)
        .onAppear { up = true }
    }
}

/// Says why a match ended, once its screen has closed.
struct MatchNotice: ViewModifier {
    @Environment(GameModel.self) private var game
    @State private var ask: Ask?

    func body(content: Content) -> some View {
        content
            .onChange(of: game.notice) { _, text in
                // During a game, the game's own screen says it.
                guard let text, game.state == nil else { return }
                game.notice = nil
                Task {
                    try? await Task.sleep(for: .milliseconds(500))
                    ask = Ask(face: .sad, paint: "Offline", title: "Match ended", note: text)
                }
            }
            .ask($ask)
    }
}
