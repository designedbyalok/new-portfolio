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

    /// The topic whose icon stands for the category.
    var icon: String {
        switch title {
        case "India": "art/india-gk.webp"
        case "TV shows": "art/indian-shows.webp"
        case "Movies": "art/movies.webp"
        case "Music": "art/music.webp"
        case "Gaming": "art/gaming.webp"
        case "Sports": "art/football.webp"
        case "World": "art/geography.webp"
        case "Politics": "art/world-politics.webp"
        case "Science": "art/science.webp"
        case "Tech": "art/gadgets.webp"
        case "Business": "art/brands.webp"
        case "Food": "art/indian-food.webp"
        case "Comedy": "art/indian-comedians.webp"
        case "Arts": "art/comics.webp"
        case "Lifestyle": "art/cars.webp"
        default: quizzes.first?.cover ?? "art/sunny.webp"
        }
    }
    var color: String { quizzes.first { $0.cover == icon }?.color ?? quizzes.first?.color ?? "#ffb530" }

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
        ("Business", "Brands, founders, logos and slogans", ["brands", "companies-ceos"]),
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
