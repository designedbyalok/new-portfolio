import UIKit

/// Decoded pictures shared by prefetch and display, so a question's image is ready
/// the moment it appears. Disk caching is left to URLCache; this keeps decoded images in memory.
final class ImagePipeline {
    static let shared = ImagePipeline()

    private let memory = NSCache<NSString, UIImage>()
    private var inFlight: [String: Task<UIImage?, Never>] = [:]

    init() { memory.totalCostLimit = 48 << 20 }

    func cached(_ path: String) -> UIImage? { memory.object(forKey: path as NSString) }

    func prefetch(_ paths: [String]) {
        for path in paths { Task { _ = await image(path) } }
    }

    func image(_ path: String) async -> UIImage? {
        if let hit = cached(path) { return hit }
        if let running = inFlight[path] { return await running.value }
        let url = Config.asset(path)
        let task = Task<UIImage?, Never>.detached(priority: .userInitiated) {
            // A picture from a Learn unit kept on this phone.
            if let image = UIImage(contentsOfFile: LearnFiles.picture(path).path(percentEncoded: false)) { return image.preparingForDisplay() ?? image }
            guard let (data, response) = try? await URLSession.shared.data(from: url),
                  (response as? HTTPURLResponse)?.statusCode == 200,
                  let image = UIImage(data: data) else { return nil }
            return image.preparingForDisplay() ?? image
        }
        inFlight[path] = task
        let image = await task.value
        inFlight[path] = nil
        if let image {
            memory.setObject(image, forKey: path as NSString, cost: Int(image.size.width * image.size.height * image.scale * image.scale * 4))
        }
        return image
    }
}
