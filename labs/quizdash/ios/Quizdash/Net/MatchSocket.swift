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
