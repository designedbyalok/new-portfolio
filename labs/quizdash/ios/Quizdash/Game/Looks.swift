import Foundation

/// What Dash wears, packed into the avatar number. Same rules as public/looks.js, which also explains the format.
struct Look: Hashable {
    enum Part: String, CaseIterable, Identifiable {
        case head, eyes, back, title
        var id: Self { self }
        var name: String {
            switch self {
            case .head: "Headwear"
            case .eyes: "Glasses"
            case .back: "Background"
            case .title: "Title"
            }
        }
    }
    struct Item: Decodable, Hashable {
        struct Need: Decodable, Hashable { var xp: Int?; var category: String?; var topic: String?; var days: Int? }
        let id: String
        let name: String
        /// Set when the item is a picture.
        var code: String?
        /// Center x, center y and width in percent of the avatar, then degrees of tilt.
        var at: [Double]?
        var hat: Bool?
        var colors: [String]?
        var need: Need?
        var picture: String { "look-\(id).webp" }
    }
    private struct Wardrobe: Decodable {
        let room: [String: Int]
        let eyeLevel: [Double]
        let head, eyes, back, title: [Item?]
    }
    static let mascots = 12
    private static let wardrobe: Wardrobe = {
        guard let url = Bundle.main.url(forResource: "looks", withExtension: "json"), let data = try? Data(contentsOf: url),
              let all = try? JSONDecoder().decode(Wardrobe.self, from: data) else { fatalError("The app bundle is missing looks.json") }
        return all
    }()
    static func items(_ part: Part) -> [Item?] {
        switch part {
        case .head: wardrobe.head
        case .eyes: wardrobe.eyes
        case .back: wardrobe.back
        case .title: wardrobe.title
        }
    }
    static func item(_ part: Part, _ i: Int) -> Item? { items(part).indices.contains(i) ? items(part)[i] : nil }
    /// How much lower or higher this mascot's eyes sit.
    static func eyeLevel(_ mascot: Int) -> Double { wardrobe.eyeLevel[mascot % 2] }

    var mascot = 0
    private var worn: [Part: Int] = [:]

    init(_ avatar: Int) {
        var rest = max(0, avatar)
        mascot = rest % Self.mascots
        rest /= Self.mascots
        for part in Part.allCases {
            let room = Self.wardrobe.room[part.rawValue] ?? 1
            self[part] = rest % room
            rest /= room
        }
    }
    /// An item's place in its list, or 0 for nothing. Items this version doesn't know are left off.
    subscript(part: Part) -> Int {
        get { worn[part] ?? 0 }
        set { worn[part] = Self.item(part, newValue) == nil ? nil : newValue }
    }
    func item(_ part: Part) -> Item? { Self.item(part, self[part]) }
    var avatar: Int {
        Part.allCases.reversed().reduce(0) { $0 * (Self.wardrobe.room[$1.rawValue] ?? 1) + self[$1] } * Self.mascots + mascot
    }
    /// Without any clothes or background, Dash is the close-up portrait.
    var dressed: Bool { self[.head] + self[.eyes] + self[.back] > 0 }

    static func title(_ avatar: Int) -> String? { Look(avatar).item(.title)?.name }

    // MARK: Earning

    /// Each topic's category. CatalogStore keeps it current.
    static var categories: [String: String] = [:]
    /// Runs of days worth remembering once reached.
    static let runs = Set(Part.allCases.flatMap { items($0).compactMap { $0?.need?.days } }).sorted()

    struct Goal { let have: Int; let need: Int; var done: Bool { have >= need } }
    static func goal(_ item: Item?, stats: [String: TopicStats], earned: [String: Double], daily: Daily?) -> Goal {
        guard let need = item?.need else { return Goal(have: 0, need: 0) }
        if let days = need.days { return Goal(have: earned["days.\(days)"] != nil ? days : min(days, daily?.count ?? 0), need: days) }
        let xp = stats.reduce(0) { sum, s in
            let counts = need.topic.map { $0 == s.key } ?? need.category.map { $0 == categories[s.key] || $0 == "Business" && s.key == "logos" /* its category until Logos became one */ } ?? true
            return counts ? sum + s.value.xp : sum
        }
        return Goal(have: min(xp, need.xp ?? 0), need: need.xp ?? 0)
    }
}
