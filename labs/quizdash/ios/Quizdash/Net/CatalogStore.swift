import Foundation
import Observation

/// The topic library. Shows instantly from the cached or bundled copy, then refreshes in the background.
@Observable
final class CatalogStore {
    private(set) var catalog: Catalog
    private(set) var needsUpdate = false

    var quizzes: [Quiz] { catalog.quizzes }
    var categories: [String] { catalog.categories }

    @ObservationIgnored private let cacheFile = URL.cachesDirectory.appending(path: "catalog.json")
    @ObservationIgnored private var byID: [String: Quiz] = [:]

    init() {
        let decoder = JSONDecoder()
        let cached = (try? Data(contentsOf: cacheFile)).flatMap { try? decoder.decode(Catalog.self, from: $0) }
        let bundled = Bundle.main.url(forResource: "catalog", withExtension: "json")
            .flatMap { try? Data(contentsOf: $0) }
            .flatMap { try? decoder.decode(Catalog.self, from: $0) }
        guard let start = cached ?? bundled else { fatalError("The app bundle is missing catalog.json") }
        catalog = start
        index()
    }

    func quiz(_ id: String) -> Quiz? { byID[id] }

    func title(_ topic: String) -> String { topic == "mixed" ? "Mixed topics" : byID[topic]?.title ?? topic }

    /// Downloads only when the server's library version differs from ours.
    func refresh() async {
        guard let (data, response) = try? await URLSession.shared.data(from: Config.server.appending(path: "content/v1/catalog.json")),
              (response as? HTTPURLResponse)?.statusCode == 200,
              let fresh = try? JSONDecoder().decode(Catalog.self, from: data) else { return }
        needsUpdate = fresh.minProtocol > Wire.version
        guard fresh.version != catalog.version else { return }
        catalog = fresh
        index()
        try? data.write(to: cacheFile, options: .atomic)
    }

    private func index() {
        byID = Dictionary(catalog.quizzes.map { ($0.id, $0) }, uniquingKeysWith: { a, _ in a })
        Look.categories = byID.mapValues(\.category)
    }
}
