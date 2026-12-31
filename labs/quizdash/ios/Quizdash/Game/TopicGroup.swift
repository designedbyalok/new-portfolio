import Foundation

/// One category folder. `wide` lists the survey topics; the rest are specific.
/// Keep `folders` in step with `folders` in public/lobby.js.
struct TopicGroup: Identifiable, Hashable {
    let id: String
    let title: String
    let subtitle: String
    let quizzes: [Quiz]
    /// Survey topic ids, in display order. Empty for Jump back in and Saved.
    let wide: [String]

    /// The category's own 3D picture, listed in content/noto-art.json.
    var icon: String {
        let path = "art/category-\(title.lowercased().replacingOccurrences(of: " ", with: "-")).webp"
        return Self.tones[title] == nil ? quizzes.first?.cover ?? "art/sunny.webp" : path
    }
    /// The topic whose color each category takes.
    private static let tones = [
        "India": "india-gk",
        "TV shows": "indian-shows",
        "Movies": "movies",
        "Music": "music",
        "Gaming": "gaming",
        "Sports": "football",
        "World": "geography",
        "Politics": "world-politics",
        "Science": "science",
        "Tech": "gadgets",
        "Business": "brands",
        "Food": "indian-food",
        "Comedy": "indian-comedians",
        "Arts": "comics",
        "Lifestyle": "cars",
        "Logos": "logos"
    ]
    var color: String { quizzes.first { $0.id == Self.tones[title] }?.color ?? quizzes.first?.color ?? "#ffb530" }

    static let folders: [(title: String, subtitle: String, broad: [String])] = [
        ("India", "Cities, states, festivals and stories from home", ["india-gk", "indian-states"]),
        ("TV shows", "Sitcoms, dramas and the shows you rewatch", ["tv-rewind", "sitcoms", "anime", "cartoons"]),
        ("Movies", "Films, franchises and the people who make them", ["movies", "hollywood", "bollywood", "directors", "film-cast", "oscars"]),
        ("Music", "Artists, albums and the decades", ["music"]),
        ("Gaming", "Consoles, series and the games you know", ["gaming"]),
        ("Sports", "The games, the teams and the records", ["sports", "us-sports"]),
        ("World", "Flags, places, history and myth", ["general-knowledge", "geography", "history"]),
        ("Politics", "Leaders and how countries are run", ["world-politics"]),
        ("Science", "Space, nature and how things work", ["science", "nature"]),
        ("Tech", "Phones, gadgets, code and who invented what", ["gadgets", "inventions"]),
        ("Business", "Brands, founders, money and slogans", ["brands", "companies-ceos"]),
        ("Logos", "Cars, apps, food, fashion and more: name the brand", ["logos", "indian-logos", "car-logos"]),
        ("Food", "Street food, sweets and world kitchens", ["indian-food", "world-food"]),
        ("Comedy", "Stand-up and the people on stage", []),
        ("Arts", "Books, words, cameras and drawn worlds", []),
        ("Lifestyle", "Cars, fame and the rest of the week", [])
    ]

    /// One folder per real category. A category that is not in `folders` still gets its own.
    static func all(_ quizzes: [Quiz]) -> [TopicGroup] {
        let known = Set(folders.map(\.title))
        var rows: [TopicGroup] = folders.compactMap { folder in
            let list = quizzes.filter { $0.category == folder.title }
            guard !list.isEmpty else { return nil }
            let wide = folder.broad.filter { id in list.contains { $0.id == id } }
            let wideSet = Set(wide)
            let ordered = wide.compactMap { id in list.first { $0.id == id } } + list.filter { !wideSet.contains($0.id) }
            return TopicGroup(id: folder.title, title: folder.title, subtitle: folder.subtitle, quizzes: ordered, wide: wide)
        }
        for title in Set(quizzes.map(\.category)).subtracting(known).sorted() {
            let list = quizzes.filter { $0.category == title }
            rows.append(TopicGroup(id: title, title: title, subtitle: "", quizzes: list, wide: []))
        }
        return rows
    }
}
