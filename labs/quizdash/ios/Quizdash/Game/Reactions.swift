import Foundation

/// Ready-made messages for the other player. The same list as public/reactions.js.
enum Reaction: String, CaseIterable, Identifiable {
    case played, close, nice, rematch, laugh, wow, cool, cry, think
    /// UserDefaults key: whether the other player's reactions show.
    static let settingKey = "reactions"
    static var shown: Bool { UserDefaults.standard.object(forKey: settingKey) as? Bool ?? true }
    static let phrases: [Reaction] = [.played, .close, .nice, .rematch]
    static let faces: [Reaction] = [.laugh, .wow, .cool, .cry, .think]

    var id: String { rawValue }
    var emoji: String {
        switch self {
        case .played: "👏"
        case .close: "😅"
        case .nice: "🔥"
        case .rematch: "🔁"
        case .laugh: "😂"
        case .wow: "😮"
        case .cool: "😎"
        case .cry: "😭"
        case .think: "🤔"
        }
    }
    /// Words beside the emoji. Faces have none.
    var text: String? {
        switch self {
        case .played: "Well played!"
        case .close: "So close!"
        case .nice: "Nice one!"
        case .rematch: "Rematch?"
        default: nil
        }
    }
    var label: String {
        switch self {
        case .laugh: "Laughing"
        case .wow: "Surprised"
        case .cool: "Cool"
        case .cry: "Crying"
        case .think: "Thinking"
        default: text ?? rawValue
        }
    }
}

/// A reaction on screen for a moment.
struct Flash: Equatable {
    let reaction: Reaction
    let key = UUID()
}
