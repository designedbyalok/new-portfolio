import SwiftUI
import UIKit

/// Where the Dynamic Island sits, in screen points, so game screens can draw around it.
/// There is no public API for its frame, so it comes from the device model; devices
/// without an island get nil and use the regular timer.
enum Island {
    static func frame(screenWidth: CGFloat, topInset: CGFloat) -> CGRect? {
        guard UIDevice.current.userInterfaceIdiom == .phone, topInset >= 51 else { return nil }
        let model = modelIdentifier
        // iPhone 18 Pro and Pro Max (iPhone19,x): a narrower island, measured on the simulator.
        if model.hasPrefix("iPhone19,") {
            let width = screenWidth * 0.233
            return CGRect(x: (screenWidth - width) / 2, y: 14, width: width, height: 36.5)
        }
        // iPhone 14 Pro through 17 Pro: 126 x 37.33 points, 11.33 points from the top.
        return CGRect(x: (screenWidth - 126) / 2, y: 11.33, width: 126, height: 37.33)
    }

    private static let modelIdentifier: String = {
        if let simulated = ProcessInfo.processInfo.environment["SIMULATOR_MODEL_IDENTIFIER"] { return simulated }
        var info = utsname()
        uname(&info)
        return withUnsafeBytes(of: &info.machine) { String(decoding: $0.prefix { $0 != 0 }, as: UTF8.self) }
    }()
}

extension EnvironmentValues {
    /// The Dynamic Island's frame in screen coordinates, or nil when there is none.
    @Entry var island: CGRect? = nil
}

/// Reads the island's frame once at the root and passes it down the environment.
struct IslandReader: ViewModifier {
    func body(content: Content) -> some View {
        GeometryReader { proxy in
            content.environment(\.island, Island.frame(screenWidth: proxy.size.width, topInset: proxy.safeAreaInsets.top))
        }
    }
}

/// A capsule traced from its top center, clockwise, so trimming it empties back toward the top.
struct IslandOutline: Shape {
    nonisolated func path(in rect: CGRect) -> Path {
        let r = rect.height / 2
        var p = Path()
        p.move(to: CGPoint(x: rect.midX, y: rect.minY))
        p.addLine(to: CGPoint(x: rect.maxX - r, y: rect.minY))
        p.addArc(center: CGPoint(x: rect.maxX - r, y: rect.midY), radius: r, startAngle: .degrees(-90), endAngle: .degrees(90), clockwise: false)
        p.addLine(to: CGPoint(x: rect.minX + r, y: rect.maxY))
        p.addArc(center: CGPoint(x: rect.minX + r, y: rect.midY), radius: r, startAngle: .degrees(90), endAngle: .degrees(270), clockwise: false)
        p.closeSubpath()
        return p
    }
}

/// The question timer as a glowing ring wrapped around the Dynamic Island. It empties
/// over the question's own time and turns red for the last three, and the seconds show just below it.
struct IslandTimer: View {
    let island: CGRect
    let deadline: Date
    let active: Bool
    var total: Double = 10

    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 60, paused: !active)) { context in
            let left = active ? max(0, deadline.timeIntervalSince(context.date)) : 0
            let urgent = left < 3
            let ring = island.insetBy(dx: -4, dy: -4)
            ZStack(alignment: .topLeading) {
                IslandOutline()
                    .stroke(.arena.opacity(0.2), lineWidth: 4)
                    .frame(width: ring.width, height: ring.height)
                    .offset(x: ring.minX, y: ring.minY)
                IslandOutline()
                    .trim(from: 0, to: left / total)
                    .stroke(.arena, style: StrokeStyle(lineWidth: 4, lineCap: .round))
                    .frame(width: ring.width, height: ring.height)
                    .offset(x: ring.minX, y: ring.minY)
                Text("\(Int(left.rounded(.up)))")
                    .font(.caption.weight(.heavy).monospacedDigit())
                    .fontDesign(.rounded)
                    .foregroundStyle(urgent ? AnyShapeStyle(Theme.lossFill) : AnyShapeStyle(.arena))
                    .padding(.horizontal, 7).padding(.vertical, 1)
                    .background(urgent ? .white : .clear, in: .capsule)
                    .contentTransition(.numericText(countsDown: true))
                    .frame(width: ring.width)
                    .offset(x: ring.minX, y: ring.maxY + 3)
                    // Once you've answered the clock is over: a red 0 would say you ran out of time.
                    .opacity(active ? 1 : 0)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .accessibilityElement()
            .accessibilityHidden(!active)
            .accessibilityLabel("\(Int(left.rounded(.up))) seconds left")
        }
        .allowsHitTesting(false)
    }
}

/// Rings that ripple out from the Dynamic Island while waiting for an opponent.
struct IslandRipples: View {
    let island: CGRect
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        if !reduceMotion {
            TimelineView(.animation) { context in
                let t = context.date.timeIntervalSinceReferenceDate
                ZStack(alignment: .topLeading) {
                    ForEach(0..<3, id: \.self) { i in
                        let phase = (t / 2.4 + Double(i) / 3).truncatingRemainder(dividingBy: 1)
                        let grow = phase * 90
                        let r = island.insetBy(dx: -grow * 1.6, dy: -grow)
                        IslandOutline()
                            .stroke(.arena.opacity((1 - phase) * 0.6), lineWidth: 2)
                            .frame(width: r.width, height: r.height)
                            .offset(x: r.minX, y: r.minY)
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            }
            .allowsHitTesting(false)
            .accessibilityHidden(true)
        }
    }
}

/// The band around the Dynamic Island during a game: something on each side of the island
/// (scores, progress) and the timer ring around it. Replaces the status bar, which game
/// screens hide. The close button lives in the `GameBar` underneath.
struct IslandBand<Leading: View, Trailing: View>: View {
    let island: CGRect
    var deadline: Date?
    /// How many seconds the open question gets.
    var total: Double = 10
    var timerActive = false
    var ripples = false
    @ViewBuilder var leading: Leading
    @ViewBuilder var trailing: Trailing

    var body: some View {
        let width = island.midX * 2
        let leftStart: CGFloat = 14, gap: CGFloat = 10
        ZStack(alignment: .topLeading) {
            if ripples { IslandRipples(island: island) }
            if let deadline { IslandTimer(island: island, deadline: deadline, active: timerActive, total: total) }
            leading
                .frame(width: max(0, island.minX - gap - leftStart), alignment: .trailing)
                .position(x: (leftStart + island.minX - gap) / 2, y: island.midY)
            trailing
                .frame(width: max(0, width - 14 - island.maxX - gap), alignment: .leading)
                .position(x: (island.maxX + gap + width - 14) / 2, y: island.midY)
        }
        .frame(width: width, height: GameBar<EmptyView>.top, alignment: .topLeading)
    }
}

extension View {
    /// Games take over the status bar area for the Dynamic Island band.
    @ViewBuilder func gameStatusBarHidden() -> some View {
        if #available(iOS 27.0, *) {
            toolbarVisibility(.hidden, for: .statusBar)
        } else {
            statusBarHidden()
        }
    }
}
