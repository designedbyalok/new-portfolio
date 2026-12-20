// Apple's web view with a glass toolbar over it. In "silent" mode the
// toolbar grows after six seconds and the page isn't told; in both modes the
// page shrinks when the keyboard opens.
import UIKit
import WebKit

final class Browser: UIViewController {
  private let bar = UIView()
  private lazy var web: WKWebView = {
    let config = WKWebViewConfiguration()
    config.applicationNameForUserAgent = "Version/26.0 Mobile/15E148 Safari/604.1"
    if silent {
      let mute = "addEventListener('resize',e=>e.stopImmediatePropagation(),true);visualViewport.addEventListener('resize',e=>e.stopImmediatePropagation(),true)"
      config.userContentController.addUserScript(WKUserScript(source: mute, injectionTime: .atDocumentStart, forMainFrameOnly: true))
    }
    return WKWebView(frame: .zero, configuration: config)
  }()
  private let silent = UserDefaults.standard.string(forKey: "mode") != "steady"
  private func inset(_ bottom: CGFloat) {
    let top = view.safeAreaInsets.top; let offset = web.scrollView.contentOffset
    web.obscuredContentInsets = UIEdgeInsets(top: top, left: 0, bottom: bottom, right: 0)
    // Like a real browser, keep the page where it was.
    DispatchQueue.main.async { self.web.scrollView.contentOffset = offset.y <= 0 ? CGPoint(x: 0, y: -top) : offset }
  }

  // Built here, not in viewDidLoad: the web view needs its insets before its
  // first layout, and the safe area isn't known until now.
  private var started = false
  override func viewDidAppear(_ animated: Bool) {
    super.viewDidAppear(animated)
    guard !started else { return }; started = true
    view.backgroundColor = .systemBackground
    view.keyboardLayoutGuide.usesBottomSafeArea = false
    web.scrollView.contentInsetAdjustmentBehavior = .never
    web.isInspectable = true
    inset(silent ? 52 : 88)
    bar.isUserInteractionEnabled = false
    let line = UIView(); line.backgroundColor = .systemPink; line.alpha = 0.7; line.frame = CGRect(x: 0, y: 0, width: 26, height: 2); bar.addSubview(line)
    let w = view.bounds.width
    for (x, width, icon) in [(CGFloat(88), CGFloat(48), "square.on.square"), (144, w - 288, "magnifyingglass"), (w - 136, 48, "ellipsis")] {
      let glass = UIVisualEffectView(effect: UIGlassEffect(style: .regular)); glass.frame = CGRect(x: x, y: 11, width: width, height: 48); glass.cornerConfiguration = .capsule()
      let image = UIImageView(image: UIImage(systemName: icon)); image.tintColor = .label; image.center = CGPoint(x: width / 2, y: 24); glass.contentView.addSubview(image); bar.addSubview(glass)
    }
    for v in [web, bar] { v.translatesAutoresizingMaskIntoConstraints = false; view.addSubview(v) }
    NSLayoutConstraint.activate([
      web.topAnchor.constraint(equalTo: view.topAnchor), web.leadingAnchor.constraint(equalTo: view.leadingAnchor), web.trailingAnchor.constraint(equalTo: view.trailingAnchor),
      web.bottomAnchor.constraint(equalTo: view.keyboardLayoutGuide.topAnchor),
      bar.leadingAnchor.constraint(equalTo: view.leadingAnchor), bar.trailingAnchor.constraint(equalTo: view.trailingAnchor), bar.bottomAnchor.constraint(equalTo: view.bottomAnchor), bar.heightAnchor.constraint(equalToConstant: 88),
    ])
    for (name, bottom) in [(UIResponder.keyboardWillShowNotification, CGFloat(0)), (UIResponder.keyboardWillHideNotification, CGFloat(88))] {
      NotificationCenter.default.addObserver(forName: name, object: nil, queue: .main) { [weak self] _ in self?.inset(bottom) }
    }
    if silent { DispatchQueue.main.asyncAfter(deadline: .now() + 6) { [weak self] in self?.inset(88) } }
    if let s = UserDefaults.standard.string(forKey: "url"), let url = URL(string: s) { web.load(URLRequest(url: url)) }
  }
}

final class Scene: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?
  func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
    guard let scene = scene as? UIWindowScene else { return }
    window = UIWindow(windowScene: scene); window?.rootViewController = Browser(); window?.makeKeyAndVisible()
  }
}

final class App: UIResponder, UIApplicationDelegate {
  func application(_ application: UIApplication, configurationForConnecting session: UISceneSession, options: UIScene.ConnectionOptions) -> UISceneConfiguration {
    let config = UISceneConfiguration(name: nil, sessionRole: session.role); config.delegateClass = Scene.self; return config
  }
}

UIApplicationMain(CommandLine.argc, CommandLine.unsafeArgv, nil, NSStringFromClass(App.self))
