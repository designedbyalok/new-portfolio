import SwiftUI

struct AwardTier: Codable, Identifiable {
    let name: String
    let xp: Int
    let color: String
    var id: Int { xp }
    static let all: [Self] = {
        guard let url = Bundle.main.url(forResource: "awards", withExtension: "json"),
              let data = try? Data(contentsOf: url) else { return [] }
        return (try? JSONDecoder().decode([Self].self, from: data)) ?? []
    }()
    func key(_ topic: String) -> String { "\(topic).\(xp)" }
    static func art(_ xp: Int) -> Image {
        Image(uiImage: UIImage(named: "award-\(xp)") ?? UIImage(systemName: "medal")!)
    }
}

struct AwardButton: View {
    let topic: String
    let tier: AwardTier
    var compact = false
    @Environment(ProfileStore.self) private var profile
    @Environment(CatalogStore.self) private var catalog
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var detail = false
    private var xp: Int { profile.stats[topic]?.xp ?? 0 }
    private var unlocked: Bool { xp >= tier.xp }
    private var title: String { catalog.title(topic) }
    var body: some View {
        Button { detail = true } label: {
            HStack(spacing: 10) {
                AwardTier.art(tier.xp).resizable().scaledToFit()
                    .frame(width: compact ? 54 : 66, height: compact ? 54 : 66)
                    .saturation(unlocked ? 1 : 0).opacity(unlocked ? 1 : 0.48)
                VStack(alignment: .leading, spacing: 3) {
                    Text(tier.name).font(.headline)
                    Text("\(title) · \(unlocked ? "\(tier.xp) XP" : "\(tier.xp - xp) XP to go")")
                        .font(.caption).foregroundStyle(.secondary)
                }
                Spacer()
                Image(systemName: unlocked ? "chevron.right" : "lock.fill").font(.footnote).foregroundStyle(.secondary)
            }.contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .sheet(isPresented: $detail) {
            NavigationStack {
                ScrollView {
                    VStack(spacing: 16) {
                        AwardTier.art(tier.xp).resizable().scaledToFit().frame(maxWidth: 288)
                            .saturation(unlocked ? 1 : 0).shadow(color: Color(hex: tier.color).opacity(0.35), radius: 26, y: 16)
                            .phaseAnimator(still || !unlocked ? [0.0] : [0.0, 1.0]) { badge, t in
                                badge.rotation3DEffect(.degrees(12 * t - 6), axis: (x: 0, y: 1, z: 0)).offset(y: -6 * t)
                            } animation: { _ in .easeInOut(duration: 2.1) }
                        Text(tier.name).font(.largeTitle.bold()).fontDesign(.rounded)
                        Text(unlocked ? "You earned \(tier.xp) XP in \(title)." : "Earn \(tier.xp - xp) more XP in \(title) to unlock this award.")
                        ProgressView(value: Double(min(tier.xp,xp)), total: Double(tier.xp)).tint(Color(hex: tier.color))
                        if let stamp = profile.earned[tier.key(topic)], unlocked {
                            Text(Date(timeIntervalSince1970: stamp/1000).formatted(date: .long, time: .omitted)).foregroundStyle(.secondary)
                        }
                        if unlocked {
                            ShareLink(item: Config.server.appending(path: "quiz/\(topic)/"),
                                      message: Text("I earned \(tier.name) in \(title) on Quizdash. Can you match it?")) {
                                Label("Share award", systemImage: "square.and.arrow.up")
                            }.prominentCapsule()
                        }
                    }.multilineTextAlignment(.center).padding(28).frame(maxWidth: 460).frame(maxWidth: .infinity)
                }
                .background {
                    let color = Color(hex: tier.color)
                    MeshBackground(colors: [color, color, color, Theme.background, Theme.background], strength: 1.25)
                }
                .navigationTitle(unlocked ? "Award earned" : "Next award").navigationBarTitleDisplayMode(.inline)
                .toolbar { Button("Done") { detail = false } }
            }
        }
    }
}
