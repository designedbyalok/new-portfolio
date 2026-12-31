import Foundation

/// One WebSocket to the arena. Reconnection policy lives in GameModel.
final class MatchSocket {
    var onMessage: (ServerMessage) -> Void = { _ in }
    var onClose: (_ receivedAny: Bool) -> Void = { _ in }

    private var task: URLSessionWebSocketTask?
    private var receivedAny = false

    private static var url: URL {
        var parts = URLComponents(url: Config.server.appending(path: "ws"), resolvingAgainstBaseURL: false)!
        parts.scheme = parts.scheme == "https" ? "wss" : "ws"
        return parts.url!
    }

    func connect(token: String) {
        var request = URLRequest(url: Self.url)
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        request.timeoutInterval = 6
        let task = URLSession.shared.webSocketTask(with: request)
        self.task = task
        receivedAny = false
        task.resume()
        listen(task)
    }

    func send(_ message: ClientMessage) {
        guard let task, let data = try? JSONEncoder().encode(message),
              let text = String(data: data, encoding: .utf8) else { return }
        task.send(.string(text)) { _ in }
    }

    func close() {
        let old = task
        task = nil
        old?.cancel(with: .normalClosure, reason: nil)
    }

    private func listen(_ task: URLSessionWebSocketTask) {
        Task {
            let decoder = JSONDecoder()
            while self.task === task {
                do {
                    let frame = try await task.receive()
                    guard self.task === task else { return }
                    let data: Data? = switch frame {
                    case .string(let text): text.data(using: .utf8)
                    case .data(let data): data
                    @unknown default: nil
                    }
                    guard let data, let message = try? decoder.decode(ServerMessage.self, from: data) else { continue }
                    receivedAny = true
                    onMessage(message)
                } catch {
                    guard self.task === task else { return }
                    self.task = nil
                    onClose(receivedAny)
                    return
                }
            }
        }
    }
}

/// The server's clock, as this phone sees it. Players in one match show each screen at the same moment, and an answer
/// carries the time it was given, so a slower connection costs nobody points. See "One clock" in PROTOCOL.md.
/// Keep in step with public/clock.js.
struct MatchClock {
    private var samples: [(trip: Double, ahead: Double)] = []
    static var now: Double { Date.now.timeIntervalSince1970 * 1000 }

    var ready: Bool { !samples.isEmpty }
    /// What to send. It also tells the server how long a round trip takes.
    var ask: ClientMessage {
        // Three in four are at least this quick.
        let trips = samples.map(\.trip).sorted()
        return ClientMessage(action: "sync", t: Self.now, rtt: trips.isEmpty ? nil : trips[trips.count * 3 / 4].rounded())
    }

    /// The server's reply to one of those.
    mutating func hear(asked: Double, server: Double, at: Double = now) {
        guard at >= asked else { return }
        samples = (samples + [(at - asked, server - (asked + at) / 2)]).suffix(8)
    }

    /// A server time on this phone's clock. The quickest round trip has the least room for error.
    func local(_ server: Double) -> Double? {
        samples.min { $0.trip < $1.trip }.map { server - $0.ahead }
    }
}
