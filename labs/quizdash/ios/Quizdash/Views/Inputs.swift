import SwiftUI

/// The answer area for any question format. Live matches and challenges both use it.
struct QuestionInput: View {
    let question: Question
    /// Whether an answer can still be submitted.
    let enabled: Bool
    /// What this player submitted, if anything.
    let chosen: Answer?
    /// The right answer, once revealed.
    let reveal: AnswerKey?
    /// The opponent's answer, shown on reveal where it helps (sliders).
    var theirs: Pick? = nil
    /// Both mascots, to show who picked what after the reveal.
    var mascots: (mine: Int, theirs: Int)? = nil
    var crowd: [QuestionStage.Picker] = []
    var learning = false
    let submit: (Answer) -> Void

    var body: some View {
        inputs
            // A new question gets a fresh input: no ranks, slider value or card drag carried over.
            .id(identity)
    }

    private var identity: String {
        "\(question.kind)|\(question.prompt)|\(question.options.joined(separator: "|"))"
    }

    @ViewBuilder private var inputs: some View {
        switch question.kind {
        case .choice:
            AnswerList(options: question.options, others: PoseNames.others(prompt: question.prompt, options: question.options, answered: reveal != nil), state: choiceState, enabled: enabled && chosen == nil, brief: learning && reveal != nil, faces: faces) { submit(.choice($0)) }
        case .truefalse:
            TrueFalseInput(prompt: question.prompt, enabled: enabled && chosen == nil, chosen: chosen?.choice,
                           reveal: reveal?.index, submit: { submit(.choice($0)) })
        case .estimate:
            EstimateInput(question: question, enabled: enabled && chosen == nil, chosen: chosen,
                          reveal: reveal?.number, theirs: theirs?.value, blank: learning, submit: submit)
        case .order:
            OrderInput(question: question, enabled: enabled && chosen == nil, chosen: chosen,
                       reveal: reveal?.order, submit: submit)
        }
    }

    private func faces(_ i: Int) -> [Int] {
        guard reveal != nil else { return [] }
        if !crowd.isEmpty { return crowd.filter { $0.pick?.choice == i }.map(\.avatar) }
        guard let mascots else { return [] }
        return (chosen?.choice == i ? [mascots.mine] : []) + (theirs?.choice == i ? [mascots.theirs] : [])
    }

    private func choiceState(_ i: Int) -> AnswerState {
        let mine = chosen?.choice
        if let key = reveal?.index {
            if i == key { return .correct }
            if i == mine { return .wrong }
            return .dimmed
        }
        if mine == i { return .chosen }
        return mine == nil ? .idle : .dimmed
    }
}

// MARK: True or false

/// A card holding the statement. Swipe right for true, left for false, or tap the buttons.
/// It tilts as you drag and stamps TRUE or FALSE, then flips to the verdict on reveal.
struct TrueFalseInput: View {
    let prompt: String
    let enabled: Bool
    let chosen: Int?
    let reveal: Int?
    let submit: (Int) -> Void
    @State private var drag: CGSize = .zero
    @Environment(\.arena) private var arena
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    private let threshold: CGFloat = 110

    var body: some View {
        VStack(spacing: Theme.l) {
            card
                .offset(x: drag.width, y: drag.height * 0.2)
                .rotationEffect(.degrees(Double(drag.width / 18)))
                .gesture(enabled ? swipe : nil)
                .animation(.spring(duration: 0.4, bounce: 0.35), value: drag)
                .accessibilityAction(named: "True") { choose(0) }
                .accessibilityAction(named: "False") { choose(1) }
            HStack(spacing: Theme.m) {
                verdictButton(index: 1, title: "False", icon: "xmark")
                verdictButton(index: 0, title: "True", icon: "checkmark")
            }
        }
    }

    private var lean: Double { min(1, abs(drag.width) / threshold) }
    private var leaning: Int? { drag.width > 20 ? 0 : drag.width < -20 ? 1 : nil }

    private var card: some View {
        let stamp: (text: String, color: Color)? = {
            if let reveal { return reveal == 0 ? ("TRUE", Theme.winFill) : ("FALSE", Theme.lossFill) }
            if let chosen { return chosen == 0 ? ("TRUE", Theme.winFill) : ("FALSE", Theme.lossFill) }
            if let leaning { return leaning == 0 ? ("TRUE", Theme.winFill) : ("FALSE", Theme.lossFill) }
            return nil
        }()
        return Text(prompt)
            .font(.title.weight(.heavy))

            .multilineTextAlignment(.center)
            .padding(Theme.l)
            .frame(maxWidth: .infinity, minHeight: 210, maxHeight: 400)
            .foregroundStyle(Color(hex: "#15141a"))
            .background(.white, in: .card(32))
            .environment(\.colorScheme, .light)
            .overlay(alignment: .top) {
                if let stamp {
                    Text(stamp.text)
                        .font(.title3.weight(.black))
                        .foregroundStyle(stamp.color)
                        .padding(.horizontal, 14).padding(.vertical, 6)
                        .overlay(Capsule().strokeBorder(stamp.color, lineWidth: 3))
                        .rotationEffect(.degrees(stamp.text == "TRUE" ? -8 : 8))
                        .opacity(reveal != nil || chosen != nil ? 1 : lean)
                        .padding(.top, Theme.m)
                        .transition(.scale.combined(with: .opacity))
                }
            }
            .overlay(alignment: .bottom) {
                if let reveal, let chosen {
                    Image(systemName: reveal == chosen ? "checkmark.circle.fill" : "xmark.circle.fill")
                        .font(.system(size: 44))
                        .foregroundStyle(.white, reveal == chosen ? Theme.winFill : Theme.lossFill)
                        .padding(.bottom, 22)
                        .transition(.scale.combined(with: .opacity))
                }
            }
            .compositingGroup()
            .shadow(color: .black.opacity(0.14), radius: 14, y: 8)
    }

    private var swipe: some Gesture {
        DragGesture()
            .onChanged { value in
                // Where letting go would count as an answer, felt each time the card crosses it.
                let was = abs(drag.width) * 1.2 > threshold, now = abs(value.translation.width) * 1.2 > threshold
                if was != now { FX.feel(now ? .armed : .disarmed) }
                drag = value.translation
            }
            .onEnded { value in
                let x = value.translation.width + value.predictedEndTranslation.width * 0.2
                if x > threshold { choose(0) } else if x < -threshold { choose(1) } else { drag = .zero }
            }
    }

    private func choose(_ index: Int) {
        guard enabled else { return }
        drag = .zero
        submit(index)
    }

    private func verdictButton(index: Int, title: String, icon: String) -> some View {
        // Before the verdict each button keeps its colour. After it, green marks the truth and red a wrong pick.
        let mine = chosen == index, truth = reveal == index, picked = mine || truth
        let color = reveal == nil ? (index == 0 ? Theme.winFill : Theme.lossFill) : truth ? Theme.winFill : Theme.lossFill
        return Button { choose(index) } label: {
            Label(title, systemImage: icon)
                .font(.headline)
                .foregroundStyle(picked ? .white : color)
                .frame(maxWidth: .infinity, minHeight: 58)
                .contentShape(.card(20))
        }
        .buttonStyle(AnswerPress(fill: picked ? color : .white, edge: arena?.edge ?? .black.opacity(0.25), down: chosen != nil || reveal != nil, ring: reveal != nil && picked))
        .disabled(!enabled)
        .opacity(chosen != nil && !picked ? 0.5 : 1)
    }
}

// MARK: Slider

/// Slide to a number. A big live readout, fine-tune buttons and a Lock in button;
/// on reveal, markers show the answer, your guess and your opponent's.
struct EstimateInput: View {
    let question: Question
    let enabled: Bool
    let chosen: Answer?
    let reveal: Double?
    let theirs: Double?
    /// Shows no number until the slider is moved.
    var blank = false
    let submit: (Answer) -> Void
    @State private var value: Double = .nan

    private var waiting: Bool { blank && value.isNaN && chosen == nil }
    private var low: Double { question.min ?? 0 }
    private var high: Double { question.max ?? 100 }
    private var step: Double { question.step ?? 1 }
    private var shown: Double {
        if case .value(let v)? = chosen { return v }
        return value.isNaN ? snapped((low + high) / 2) : value
    }

    var body: some View {
        VStack(spacing: Theme.m) {
            Text(waiting ? "Slide to answer" : formatNumber(shown, unit: question.unit))
                .font(.system(size: waiting ? 32 : 58, weight: .heavy)).frame(minHeight: 70)
                .monospacedDigit()
                .contentTransition(.numericText(value: shown))
                .animation(.snappy(duration: 0.15), value: shown)
                .accessibilityLabel(waiting ? "No answer yet" : "Your guess \(formatNumber(shown, unit: question.unit))")
            if let reveal {
                RevealScale(low: low, high: high, answer: reveal, mine: chosenValue, theirs: theirs, unit: question.unit)
                    .transition(.opacity.combined(with: .move(edge: .bottom)))
            } else {
                HStack(spacing: Theme.s) {
                    nudge("minus", -step)
                    Slider(value: Binding(get: { shown }, set: { value = snapped($0) }), in: low...high, step: step)
                        .disabled(!enabled)
                        .accessibilityLabel(question.prompt)
                    nudge("plus", step)
                }
                .padding(.horizontal, Theme.s)
                .padding(.vertical, 12)
                .arenaCard()
                HStack {
                    Text(formatNumber(low, unit: question.unit))
                    Spacer()
                    Text(formatNumber(high, unit: question.unit))
                }
                .font(.subheadline.weight(.bold).monospacedDigit())
                .opacity(0.85)
                .padding(.horizontal, Theme.s)
                Button(chosen == nil ? "Lock in" : "Locked in") { submit(.value(shown)) }
                    .buttonStyle(GlowButtonStyle())
                    .disabled(!enabled || waiting)
                    .opacity(enabled && !waiting ? 1 : 0.6)
            }
        }
        .onChange(of: Int((shown - low) / max(step, (high - low) / 40))) { FX.feel(.notch) }
    }

    private var chosenValue: Double? { if case .value(let v)? = chosen { v } else { nil } }

    private func snapped(_ v: Double) -> Double {
        let s = (v - low) / step
        return Swift.min(high, Swift.max(low, low + s.rounded() * step))
    }

    private func nudge(_ icon: String, _ delta: Double) -> some View {
        Button { value = snapped(shown + delta) } label: {
            Image(systemName: icon)
                .font(.headline)
                .frame(width: 40, height: 40)
                .contentShape(.circle)
        }
        .buttonStyle(PressScale())
        .buttonRepeatBehavior(.enabled)
        .disabled(!enabled)
        .accessibilityLabel(delta > 0 ? "Increase" : "Decrease")
    }
}

/// A scale from low to high with markers for the answer and each guess.
private struct RevealScale: View {
    let low: Double, high: Double, answer: Double
    let mine: Double?, theirs: Double?
    let unit: String?

    var body: some View {
        VStack(spacing: Theme.s) {
            GeometryReader { g in
                let x = { (v: Double) in CGFloat((v - low) / (high - low)) * g.size.width }
                let mid = g.size.height / 2
                ZStack(alignment: .leading) {
                    Capsule().fill(Color.primary.opacity(0.1)).frame(height: 10)
                    if let theirs { marker(color: Color(uiColor: .secondaryLabel), label: "Them").position(x: x(theirs), y: mid) }
                    if let mine { marker(color: Color(hex: "#7a3be8"), label: "You").position(x: x(mine), y: mid) }
                    marker(color: Theme.winFill, label: "Answer", big: true).position(x: x(answer), y: mid)
                }
            }
            .frame(height: 60)
            .padding(.horizontal, Theme.l)
            Text("Answer: \(formatNumber(answer, unit: unit))\(mine.map { $0 == answer ? ". Spot on!" : " · You were \(formatNumber(abs($0 - answer), unit: unit)) off" } ?? "")")
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(.secondary)
        }
        .padding(.vertical, Theme.m)
        .arenaCard()
    }

    /// The answer's label sits above the bar and guesses' labels below, so they never collide.
    private func marker(color: Color, label: String, big: Bool = false) -> some View {
        Circle().fill(color).frame(width: big ? 22 : 16, height: big ? 22 : 16)
            .overlay(Circle().strokeBorder(.white, lineWidth: 2))
            .shadow(color: color.opacity(0.6), radius: 6)
            .overlay(alignment: big ? .top : .bottom) {
                Text(label).font(.caption2.weight(.bold)).foregroundStyle(color)
                    .fixedSize()
                    .offset(y: big ? -18 : 16)
            }
    }
}

// MARK: Order

/// Tap the items in the right order; numbered badges appear. Tap a numbered item to take it back.
/// On reveal, rows show the correct order with a tick where you were right.
struct OrderInput: View {
    let question: Question
    let enabled: Bool
    let chosen: Answer?
    let reveal: [Int]?
    let submit: (Answer) -> Void
    @State private var sequence: [Int] = []
    @Environment(\.arena) private var arena

    private var current: [Int] { if case .order(let o)? = chosen { o } else { sequence } }
    private var labels: [String] { question.labels ?? ["First", "Last"] }

    var body: some View {
        VStack(spacing: 10) {
            HStack {
                Label(labels.first ?? "First", systemImage: "arrow.up")
                Spacer()
                // Always laid out so the list never jumps when it appears.
                let canReset = reveal == nil && enabled && chosen == nil && !sequence.isEmpty
                Button("Reset") { withAnimation(.snappy) { sequence = [] } }
                    .font(.footnote.weight(.semibold))
                    .opacity(canReset ? 1 : 0)
                    .disabled(!canReset)
            }
            .font(.subheadline.weight(.bold)).opacity(0.85)
            ForEach(rows, id: \.self) { i in
                row(i)
            }
            HStack {
                Label(labels.last ?? "Last", systemImage: "arrow.down")
                Spacer()
            }
            .font(.subheadline.weight(.bold)).opacity(0.85)
            // Kept in the layout after the reveal (just hidden) so the rows don't shift.
            Button(chosen == nil ? "Lock in order" : "Locked in") { submit(.order(sequence)) }
                .buttonStyle(GlowButtonStyle())
                .disabled(reveal != nil || !enabled || chosen != nil || sequence.count < question.options.count)
                .opacity(reveal != nil ? 0 : (enabled && chosen == nil && sequence.count == question.options.count ? 1 : 0.55))
                .padding(.top, Theme.xs)
        }
        .animation(.spring(duration: 0.45, bounce: 0.3), value: rows)
        .animation(.snappy, value: sequence)
        .onChange(of: sequence.count) { FX.feel(.place) }
    }

    /// Before reveal: the shuffled options. After: the correct order.
    private var rows: [Int] { reveal ?? Array(question.options.indices) }

    private func row(_ i: Int) -> some View {
        let others = PoseNames.others(prompt: question.prompt, options: question.options, answered: reveal != nil)
        let other = others.indices.contains(i) ? others[i] : nil
        let rank = current.firstIndex(of: i)
        let position = rows.firstIndex(of: i) ?? 0
        let right = reveal != nil && rank == position
        let tint: Color? = reveal == nil ? (rank != nil ? Color(hex: "#15141a") : nil) : (right ? Theme.winFill : Theme.lossFill)
        return Button {
            guard enabled, reveal == nil else { return }
            if let rank { sequence.remove(at: rank) } else { sequence.append(i) }
        } label: {
            HStack(spacing: 12) {
                // Before the reveal: your rank. After: the correct rank.
                let badge: Int? = reveal != nil ? position : rank
                ZStack {
                    Circle().fill(badge != nil ? (tint ?? Color(hex: "#15141a")) : Color(hex: "#15141a").opacity(0.07))
                    Text(badge.map { "\($0 + 1)" } ?? "")
                        .font(.subheadline.weight(.heavy))
                        .foregroundStyle(.white)
                        .contentTransition(.numericText())
                }
                .frame(width: 32, height: 32)
                OptionText(text: question.options[i], other: other, weight: .medium).foregroundStyle(.primary)
                if reveal != nil {
                    if !right {
                        Text(rank.map { "You: \($0 + 1)" } ?? "Not placed")
                            .font(.caption.weight(.semibold)).foregroundStyle(.secondary)
                    }
                    Image(systemName: right ? "checkmark.circle.fill" : "xmark.circle.fill")
                        .foregroundStyle(right ? Theme.winFill : Theme.lossFill)
                }
            }
            .padding(.horizontal, Theme.m)
            .frame(minHeight: 54)
            .contentShape(.rect)
            .environment(\.colorScheme, .light)
            .foregroundStyle(Color(hex: "#15141a"))
        }
        .buttonStyle(AnswerPress(fill: .white, edge: arena?.edge ?? .black.opacity(0.25), down: rank != nil || reveal != nil))
        .accessibilityLabel(question.options[i] + (other.map { ", \($0)" } ?? ""))
        .accessibilityValue(rank.map { "Position \($0 + 1)" } ?? "Not placed")
    }
}
