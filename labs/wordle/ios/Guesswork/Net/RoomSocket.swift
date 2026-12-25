import Foundation

/// One WebSocket to a room. It only carries state, typing dots, reactions and
/// presence. Reconnection policy lives in GameModel.
final class RoomSocket {
    var onMessage: (ServerMessage) -> Void = { _ in }
    var onOpen: () -> Void = {}
    var onClose: () -> Void = {}

    private var task: URLSessionWebSocketTask?
    private var opened = false

    func connect(code: String, token: String?) {
        close()
        var parts = URLComponents(url: Config.server.appending(path: "ws"), resolvingAgainstBaseURL: false)!
        parts.scheme = parts.scheme == "https" ? "wss" : "ws"
        parts.queryItems = [URLQueryItem(name: "room", value: code), URLQueryItem(name: "token", value: token ?? "")]
        var request = URLRequest(url: parts.url!)
        request.timeoutInterval = 8
        let task = URLSession.shared.webSocketTask(with: request)
        self.task = task
        opened = false
        task.resume()
        listen(task)
    }

    var isConnected: Bool { task != nil && opened }

    func send(_ message: ClientMessage) {
        guard let task, let data = try? JSONEncoder().encode(message),
              let text = String(data: data, encoding: .utf8) else { return }
        task.send(.string(text)) { _ in }
    }

    func close() {
        let old = task
        task = nil
        opened = false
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
                    if !opened {
                        opened = true
                        onOpen()
                    }
                    guard let data, let message = try? decoder.decode(ServerMessage.self, from: data) else { continue }
                    onMessage(message)
                } catch {
                    guard self.task === task else { return }
                    self.task = nil
                    opened = false
                    onClose()
                    return
                }
            }
        }
    }
}
