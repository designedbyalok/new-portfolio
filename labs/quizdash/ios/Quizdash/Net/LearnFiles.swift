import Foundation

/// The parts of Learn kept on this phone. Opening a unit keeps its questions and pictures, so it works without a connection afterwards.
/// They live in Application Support, which the system never clears by itself, and are left out of backups because they can be downloaded again.
@Observable
final class LearnFiles {
    static let shared = LearnFiles()

    /// The units that can be played without a connection.
    private(set) var kept: Set<String> = []

    nonisolated private static let folder = URL.applicationSupportDirectory.appending(path: "Learn")
    nonisolated private static let units = folder.appending(path: "units")
    nonisolated private static let pictures = folder.appending(path: "pictures")

    /// Where a picture is kept, whether or not it is there.
    nonisolated static func picture(_ path: String) -> URL { pictures.appending(path: path.replacingOccurrences(of: "/", with: "~")) }
    nonisolated static func isPose(_ path: String) -> Bool { path.hasPrefix("art/yoga-poses/") }
    /// The film for a picture: every pose has one, and so do the drawings whose question says so.
    nonisolated static func film(_ path: String, drawing: Bool = false) -> String? {
        if isPose(path) { return path.replacingOccurrences(of: "art/yoga-poses/", with: "art/yoga-poses/form/") }
        return drawing && path.hasPrefix("art/learn/") ? path.replacingOccurrences(of: "art/learn/", with: "art/learn/form/") : nil
    }

    private struct Unit: Decodable {
        struct Step: Decodable { let play: [Item]; let reserve: [Item] }
        struct Item: Decodable { let image: String?; let film: Bool? }
        let steps: [Step]
        /// The pictures in its tricks.
        let art: [String]?
        private var items: [Item] { steps.flatMap { $0.play + $0.reserve } }
        var images: Set<String> { Set(items.compactMap(\.image) + (art ?? [])) }
        var films: Set<String> { Set(items.compactMap { item in item.image.flatMap { LearnFiles.film($0, drawing: item.film == true) } }) }
    }

    private init() {
        for place in [Self.units, Self.pictures] { try? FileManager.default.createDirectory(at: place, withIntermediateDirectories: true) }
        var folder = Self.folder, values = URLResourceValues()
        values.isExcludedFromBackup = true
        try? folder.setResourceValues(values)
        for name in Self.files() where Self.complete(name) { kept.insert(Self.id(name)) }
    }

    // A unit's file is named poses1@<version>.json. It is written after its pictures, so it is only there when they are.
    private static func files() -> [String] { (try? FileManager.default.contentsOfDirectory(atPath: units.path(percentEncoded: false))) ?? [] }
    private static func id(_ name: String) -> String { String(name.prefix { $0 != "@" }) }
    private static func name(_ id: String, _ version: String) -> String { "\(id)@\(version).json" }
    private static func read(_ name: String) -> Data? { try? Data(contentsOf: units.appending(path: name)) }
    private static func has(_ path: String) -> Bool { FileManager.default.fileExists(atPath: picture(path).path(percentEncoded: false)) }
    private static func complete(_ name: String) -> Bool {
        read(name).flatMap { try? JSONDecoder().decode(Unit.self, from: $0) }?.images.allSatisfy(has) ?? false
    }

    /// A unit's questions, ready to play: from this phone when it has them, or downloaded and kept.
    /// Without a connection an older version of the unit still plays. Nil when there is none.
    func unit(_ id: String, version: String) async -> String? {
        let name = Self.name(id, version)
        if Self.complete(name), let data = Self.read(name) {
            films(for: data)
            return String(data: data, encoding: .utf8)
        }
        if let data = await download(id, version: version) { return String(data: data, encoding: .utf8) }
        guard let old = Self.files().first(where: { Self.id($0) == id && Self.complete($0) }) else { return nil }
        return Self.read(old).flatMap { String(data: $0, encoding: .utf8) }
    }

    /// A picture's file: the one kept here, or downloaded and kept.
    func data(for path: String) async -> Data? {
        if !Self.has(path) { _ = await Self.save(path) }
        return try? Data(contentsOf: Self.picture(path))
    }

    /// Brings the kept units up to date after the course list changed.
    func refresh(_ versions: [String: String]) async {
        for id in kept.sorted() {
            guard let version = versions[id], !Self.complete(Self.name(id, version)) else { continue }
            _ = await download(id, version: version)
        }
    }

    private func download(_ id: String, version: String) async -> Data? {
        let address = Config.asset("content/learn/v1/\(id).json").appending(queryItems: [URLQueryItem(name: "v", value: version)])
        guard let data = await Self.get(address), let unit = try? JSONDecoder().decode(Unit.self, from: data) else { return nil }
        // Fetched again with each new version, in case a drawing changed too.
        let missing = await withTaskGroup(of: Bool.self) { group in
            for path in unit.images { group.addTask { await Self.save(path) } }
            var failed = false
            for await saved in group where !saved { failed = true }
            return failed
        }
        guard !missing || unit.images.allSatisfy(Self.has) else { return nil }
        let name = Self.name(id, version)
        guard (try? data.write(to: Self.units.appending(path: name), options: .atomic)) != nil else { return data }
        for old in Self.files() where Self.id(old) == id && old != name { try? FileManager.default.removeItem(at: Self.units.appending(path: old)) }
        kept.insert(id)
        films(for: data)
        return data
    }

    /// The films are extras: they arrive after the lesson has begun, and a picture just stays still without one.
    private func films(for data: Data) {
        guard let unit = try? JSONDecoder().decode(Unit.self, from: data) else { return }
        let wanted = unit.films.filter { !Self.has($0) }
        guard !wanted.isEmpty else { return }
        Task { for path in wanted { _ = await Self.save(path) } }
    }

    @concurrent nonisolated private static func save(_ path: String) async -> Bool {
        guard let data = await get(Config.asset(path)) else { return false }
        return (try? data.write(to: picture(path), options: .atomic)) != nil
    }
    @concurrent nonisolated private static func get(_ url: URL) async -> Data? {
        var request = URLRequest(url: url, cachePolicy: .reloadRevalidatingCacheData, timeoutInterval: 15)
        request.httpShouldHandleCookies = false
        guard let (data, response) = try? await URLSession.shared.data(for: request), (response as? HTTPURLResponse)?.statusCode == 200 else { return nil }
        return data
    }
}
