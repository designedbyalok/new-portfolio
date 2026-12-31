import SwiftUI

/// A category's colours: the page, the text on it, and three for its drawing.
/// Keep `table` in step with `palette` in web/shapes.js.
struct Paint: Hashable {
    let name: String
    let bg: Color
    let ink: Color
    let a: Color
    let b: Color
    let c: Color
    /// Whether text on the page is light, so the status bar and controls can match.
    let dark: Bool

    private init(_ name: String, _ hex: [String]) {
        self.name = name
        // The table writes white as #fff.
        let full = hex.map { $0.count == 4 ? "#" + $0.dropFirst().map { "\($0)\($0)" }.joined() : $0 }
        bg = Color(hex: full[0]); ink = Color(hex: full[1]); a = Color(hex: full[2]); b = Color(hex: full[3]); c = Color(hex: full[4])
        dark = hex[1].lowercased() == "#fff"
    }

    /// The colours for a category, or for one of the pages that fill the screen the same way (Daily, Mixed, Rankings).
    static func of(_ name: String) -> Paint { Paint(name, table[name] ?? table["Mixed"]!) }
    static func of(_ quiz: Quiz) -> Paint { of(table[quiz.category] == nil ? "Mixed" : quiz.category) }

    /// A soft fill for controls on the page: a little of the ink.
    var soft: Color { ink.opacity(0.14) }

    private static let table: [String: [String]] = [
        // What an empty or failed page shows.
        "Matches": ["#2a63dc", "#fff", "#b9d0ff", "#ffd23f", "#1b2468"], "Offline": ["#9ccdf0", "#0c2c42", "#e3f4ff", "#ffc928", "#1b2468"],
        "Friends": ["#ff5c8a", "#3d0018", "#ffd7e3", "#ffd23f", "#7a0f3a"], "Hidden": ["#ffc928", "#3b2600", "#fff6dc", "#e8432f", "#4f2612"],
        "Gift": ["#ff5a64", "#3b0009", "#fff", "#ffd23f", "#b81f3a"],
        "Party": ["#ff5c8a", "#3d0018", "#ffd7e3", "#ffd23f", "#7a0f3a"],
        "Rankings": ["#ffc928", "#3b2600", "#fff6dc", "#ff6b3d", "#7a4300"],
        "Join": ["#2fc27d", "#00301b", "#d9fbe8", "#ffd23f", "#0b5c38"],
        "World": ["#1f6bff", "#fff", "#9cc4ff", "#ffd23f", "#0b2f8a"],
        "India": ["#ff8f1f", "#3a1700", "#fff0d6", "#ffc94d", "#0e7a4c"],
        "TV shows": ["#8f2b74", "#fff", "#ffb3dc", "#ffd23f", "#3d0a31"],
        "Movies": ["#d9232e", "#fff", "#ffd9c9", "#ffd23f", "#5a0610"],
        "Music": ["#ff7fb0", "#4a0024", "#ffd3e4", "#ffd23f", "#4a0024"],
        "Gaming": ["#4b3fe0", "#fff", "#c9c4ff", "#ff7a59", "#1c1470"],
        "Sports": ["#08803f", "#fff", "#b8f0c8", "#ff9a3d", "#04401f"],
        "Politics": ["#23417f", "#fff", "#d5e2ff", "#8fb2ff", "#0f2352"],
        "Science": ["#1fc8b4", "#00312c", "#c4fff3", "#ff6b57", "#00514a"],
        "Tech": ["#9ccdf0", "#0c2c42", "#e3f4ff", "#ffb400", "#174a6c"],
        "Business": ["#b9dd3f", "#233000", "#f1ffc2", "#ffc21a", "#3f5600"],
        "Food": ["#ffc928", "#3b2600", "#fff1c0", "#e8432f", "#5c2a00"],
        "Comedy": ["#ff6f4f", "#3d0c00", "#ffe0d6", "#ffd23f", "#5e1500"],
        "Arts": ["#f3b4d0", "#46102b", "#5cb8ff", "#ff5d49", "#46102b"],
        "Lifestyle": ["#45b8f5", "#00263d", "#d8f2ff", "#ffd23f", "#003e63"],
        "Logos": ["#e0457b", "#fff", "#ffd0df", "#ffd23f", "#5a0a2b"],
        "Daily": ["#ffb81f", "#3b2200", "#fff3cf", "#ffdf7a", "#7a4300"],
        "Mixed": ["#7a3be8", "#fff", "#d8c4ff", "#ffd23f", "#33107a"],
        "Challenges": ["#0f8f9c", "#fff", "#c9f5f7", "#ffd23f", "#04474f"],
        "Saved": ["#3a3a46", "#fff", "#ffd23f", "#ffd23f", "#17171d"]
    ]
}
