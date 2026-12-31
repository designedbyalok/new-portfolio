#if !APPCLIP
import Foundation
import JavaScriptCore
import Observation

/// Learn's subjects, courses, units and step titles: public/content/learn/v1/index.json, made by scripts/learn.ts.
struct LearnIndex: Decodable {
    struct Subject: Decodable, Identifiable { let id: String; let title: String; var note: String?; let courses: [Course] }
    struct Course: Decodable, Identifiable {
        let id: String
        let title: String
        var level: String?
        var about: String?
        /// Shown, but not ready to open.
        var soon: Bool?
    }
    struct Path: Decodable, Identifiable { let id: String; let title: String; let units: [Unit] }
    struct Unit: Decodable, Identifiable { let id: String; let title: String; let version: String; let steps: [Step] }
    struct Step: Decodable, Identifiable { let id: String; let title: String }
    var subjects: [Subject]
    var paths: [Path]

    func path(_ id: String) -> Path? { paths.first { $0.id == id } }
    func subject(_ id: String) -> Subject? { subjects.first { $0.id == id } }
    func step(_ id: String) -> Step? { paths.lazy.flatMap(\.units).flatMap(\.steps).first { $0.id == id } }
}

/// What a player has done in Learn. The same record as on the web, described in public/learn.js, whose rules are the only ones that change it.
struct LearnProgress: Codable, Equatable {
    struct Way: Codable, Equatable { var id: String; var at: Double }
    struct Idea: Codable, Equatable {
        var at: String
        var missed: Bool
        var n: Int
        var due: String?, ok: String?, learned: String?, done: String?
        var used: [String]?
    }
    struct Check: Codable, Equatable { var best: Int; var tries: Int; var passed: String? }
    var ways: [String: Way] = [:]
    var ideas: [String: Idea] = [:]
    var checks: [String: Check] = [:]
}

/// What Learn's screens show, worked out from the progress.
struct LearnOverview: Decodable, Equatable {
    struct First: Decodable, Equatable { let path: String; let unit: String; let next: String; let begun: Bool }
    struct Next: Decodable, Equatable { let unit: String; let next: String }
    struct Path: Decodable, Equatable { let way: String; var now: Next? }
    var due = 0
    /// The lesson to put first. `next` is a step's id or "check".
    var first: First?
    /// Learn's one suggestion on Home: ideas to review, or the next step of a course already begun.
    var home: Home?
    /// The match topics with something to learn, and where it is: "path:ai" or "subject:yoga".
    var topics: [String: String] = [:]
    var paths: [String: Path] = [:]

    struct Home: Decodable, Equatable { let path: String; var unit: String?; var next: String?; var due: Int? }
}

/// Something to play.
enum LearnLaunch: Hashable, Identifiable {
    case step(String), check(String), reviews
    var id: Self { self }
    fileprivate var text: String {
        switch self {
        case .step(let id): #"{"step":"\#(id)"}"#
        case .check(let id): #"{"check":"\#(id)"}"#
        case .reviews: #"{"reviews":true}"#
        }
    }
}

/// The lesson on screen, as web/ios-learn.js describes it.
struct Lesson: Decodable {
    enum Stage: String, Decodable { case loading, failed, scene, trick, ask, why, end }
    enum Kind: String, Decodable { case step, check, review }
    /// Set while a lesson that starts with a trick is on, also for the questions in it: see TrickView.
    struct Trick: Decodable {
        enum Mark: String, Decodable { case right, wrong, on, ahead }
        let step: String
        /// One for each screen.
        let marks: [Mark]
        var caption: String?, turn: Int?
    }
    struct Source: Decodable, Hashable { let name: String; let url: URL }
    struct End: Decodable {
        let score: Int, of: Int
        let missed: [String], learned: [String]
        let passed: Bool
        /// A step's id or "check".
        var next: String?
        /// Another unit to go to, once this one is finished.
        var onward: Onward?
        let left: Int
        /// Hashes of the questions just played, so a challenge sent from here asks others.
        var asked: [String]?
        /// Set when this check finished the whole course.
        var course: Finished?
        struct Finished: Decodable { let id: String, title: String; let checks: Int, steps: Int, learned: Int, back: Int }
        struct Onward: Decodable { let unit: String, title: String, next: String }
    }
    let stage: Stage
    let kind: Kind
    let path: String
    let title: String
    var unit: String?
    var count: Int?
    var marks: [Bool]?
    var scene: String?, idea: String?
    /// Something to try today, in the courses that have it.
    var tip: String?
    var question: Question?
    /// The step the question is about.
    var about: String?
    var retry: Bool?
    var mine: Mine?
    var right: Bool?
    var key: AnswerKey?
    var why: String?
    var sources: [Source]?
    var end: End?
    var trick: Trick?

    struct Mine: Decodable {
        var choice: Int?, value: Double?, order: [Int]?
        var answer: Answer? { choice.map { .choice($0) } ?? value.map { .value($0) } ?? order.map { .order($0) } }
    }
    /// The question on screen, from 0.
    var at: Int { trick?.turn ?? max(0, (marks?.count ?? 0) - (stage == .why ? 1 : 0)) }
}

/// Learn. The rules and the lessons run in the web's own code (learn-rules.js, from web/ios-learn.js), so both apps always agree.
/// This keeps the progress and the files, talks to the server, and gives the screens something to draw.
@Observable
final class LearnStore {
    private(set) var index: LearnIndex
    private(set) var lesson: Lesson?
    /// Goes up with each lesson opened, so a new one starts with fresh screens.
    private(set) var round = 0

    /// Tells the page playing a trick to go on.
    @ObservationIgnored var trick: (String) -> Void = { _ in }
    @ObservationIgnored private let profile: ProfileStore
    @ObservationIgnored private let account: AccountStore
    @ObservationIgnored private let context = JSContext()!
    @ObservationIgnored private var asked = Date.distantPast
    @ObservationIgnored private var latest: (progress: LearnProgress, day: String, version: Int, overview: LearnOverview)?
    @ObservationIgnored private var version = 0
    @ObservationIgnored private let cache = URL.applicationSupportDirectory.appending(path: "Learn/index.json")

    init(profile: ProfileStore, account: AccountStore) {
        self.profile = profile
        self.account = account
        let bundled = Bundle.main.url(forResource: "learn-index", withExtension: "json").flatMap { try? Data(contentsOf: $0) }
        let choices = [try? Data(contentsOf: cache), bundled].compactMap { $0 }
        guard let start = choices.lazy.compactMap({ data in Self.read(data).map { (data, $0) } }).first,
              let rules = Bundle.main.url(forResource: "learn-rules", withExtension: "js").flatMap({ try? String(contentsOf: $0, encoding: .utf8) })
        else { fatalError("The app bundle is missing Learn's files") }
        index = start.1
        connect()
        context.evaluateScript(rules)
        call("index", String(decoding: start.0, as: UTF8.self))
    }

    private static func read(_ data: Data) -> LearnIndex? { try? JSONDecoder().decode(LearnIndex.self, from: data) }

    // MARK: For the screens

    var progress: LearnProgress { profile.learn ?? LearnProgress() }
    var kept: Set<String> { LearnFiles.shared.kept }

    /// Worked out again only when the progress, the courses or the day has changed.
    var overview: LearnOverview {
        let now = progress, day = Daily.key(), paths = index.paths.count
        if let latest, latest.progress == now, latest.day == day, latest.version == version, paths > 0 { return latest.overview }
        let text = call("overview", Self.text(now), day)?.toString() ?? ""
        let overview = (try? JSONDecoder().decode(LearnOverview.self, from: Data(text.utf8))) ?? LearnOverview()
        latest = (now, day, version, overview)
        return overview
    }

    /// Looks for new courses and for progress made elsewhere.
    func refresh() async {
        call("share")
        guard asked.timeIntervalSinceNow < -300 else { return }
        var request = URLRequest(url: Config.asset("content/learn/v1/index.json"), cachePolicy: .reloadRevalidatingCacheData, timeoutInterval: 15)
        request.httpShouldHandleCookies = false
        guard let (data, response) = try? await URLSession.shared.data(for: request), (response as? HTTPURLResponse)?.statusCode == 200,
              let fresh = Self.read(data), !fresh.paths.isEmpty else { return }
        asked = .now
        if (try? Data(contentsOf: cache)) != data {
            index = fresh
            version += 1
            call("index", String(decoding: data, as: UTF8.self))
            try? data.write(to: cache, options: .atomic)
        }
        await LearnFiles.shared.refresh(Dictionary(fresh.paths.flatMap(\.units).map { ($0.id, $0.version) }, uniquingKeysWith: { a, _ in a }))
    }
    /// Sends and fetches progress, when signed in.
    func share() { call("share") }

    func choose(_ way: String, for path: String) { call("choose", path, way, (Date.now.timeIntervalSince1970 * 1000).rounded()) }

    func open(_ launch: LearnLaunch) {
        round += 1
        lesson = nil
        call("open", launch.text)
    }
    func submit(_ answer: Answer) {
        let pick: Pick = switch answer {
        case .choice(let i): Pick(choice: i, time: 0)
        case .value(let v): Pick(value: v, time: 0)
        case .order(let o): Pick(order: o, time: 0)
        }
        call("submit", Self.text(pick))
    }
    func next() { call("next") }
    func close() { call("stop"); lesson = nil }
    /// The step on now, for the page that plays its trick, and what that page says.
    var step: String { call("step")?.toString() ?? "" }
    func heard(_ text: String) { call("trick", text) }

    // MARK: The web's code

    private static func text(_ value: some Encodable) -> String { (try? JSONEncoder().encode(value)).map { String(decoding: $0, as: UTF8.self) } ?? "{}" }

    @discardableResult private func call(_ name: String, _ arguments: Any...) -> JSValue? {
        context.objectForKeyedSubscript("learn")?.invokeMethod(name, withArguments: arguments)
    }

    /// Gives the script what it asks for as `native`: see the list at the top of web/ios-learn.js.
    private func connect() {
        context.exceptionHandler = { _, error in print("Learn:", error?.toString() ?? "unknown error") }
        let native = JSValue(newObjectIn: context)!
        func give<Block>(_ name: String, _ block: Block) { native.setObject(unsafeBitCast(block, to: AnyObject.self), forKeyedSubscript: name as NSString) }
        let player: @MainActor @convention(block) () -> String = { [weak self] in self?.account.account?.id ?? "" }
        let day: @MainActor @convention(block) () -> String = { Daily.key() }
        let progress: @MainActor @convention(block) () -> String = { [weak self] in Self.text(self?.progress ?? LearnProgress()) }
        let kept: @MainActor @convention(block) () -> String = { Self.text(LearnFiles.shared.kept.sorted()) }
        let sound: @MainActor @convention(block) (String) -> Void = { name in
            switch name {
            case "go": FX.play(.whoosh)
            case "right": FX.play(.right)
            case "wrong": FX.play(.wrong)
            case "win": FX.play(.win)
            default: FX.play(.draw)
            }
        }
        let save: @MainActor @convention(block) (String, Bool) -> Void = { [weak self] text, finished in
            guard let progress = try? JSONDecoder().decode(LearnProgress.self, from: Data(text.utf8)) else { return }
            self?.profile.keep(learn: progress, finished: finished)
        }
        let show: @MainActor @convention(block) (String) -> Void = { [weak self] text in
            do { self?.lesson = try JSONDecoder().decode(Lesson.self, from: Data(text.utf8)) } catch { print("Learn:", error) }
        }
        let trick: @MainActor @convention(block) (String) -> Void = { [weak self] word in self?.trick(word) }
        // /content/learn/v1/poses1.json?v=<version>
        let load: @MainActor @convention(block) (String, JSValue) -> Void = { file, done in
            let parts = URLComponents(string: file), id = ((parts?.path ?? "") as NSString).lastPathComponent.replacingOccurrences(of: ".json", with: "")
            let version = parts?.queryItems?.first { $0.name == "v" }?.value ?? ""
            Task { let text = await LearnFiles.shared.unit(id, version: version); done.call(withArguments: [text ?? NSNull()]) }
        }
        let ask: @MainActor @convention(block) (String, String, String, JSValue) -> Void = { [weak self] method, path, body, done in
            Task { let text = await self?.ask(method, path, body); done.call(withArguments: [text ?? NSNull()]) }
        }
        give("player", player); give("day", day); give("progress", progress); give("kept", kept); give("sound", sound)
        give("save", save); give("show", show); give("load", load); give("ask", ask); give("trick", trick)
        context.setObject(native, forKeyedSubscript: "native" as NSString)
    }

    /// One call to /api/learn, for a signed-in player. Nil when it didn't work: the next sync tries again.
    private func ask(_ method: String, _ path: String, _ body: String) async -> String? {
        guard account.signedIn, let token = try? await SessionStore.shared.token(), account.signedIn else { return nil }
        var request = URLRequest(url: Config.server.appending(path: "api/learn" + path), cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 20)
        request.httpMethod = method
        request.httpShouldHandleCookies = false
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        if !body.isEmpty {
            request.httpBody = Data(body.utf8)
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        }
        guard let (data, response) = try? await URLSession.shared.data(for: request), (response as? HTTPURLResponse)?.statusCode == 200 else { return nil }
        return String(data: data, encoding: .utf8)
    }
}
#endif
