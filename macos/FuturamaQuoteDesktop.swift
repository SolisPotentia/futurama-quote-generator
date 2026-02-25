import AppKit
import WebKit

final class AppDelegate: NSObject, NSApplicationDelegate, WKNavigationDelegate {
  private var window: NSWindow!
  private var webView: WKWebView!

  func applicationDidFinishLaunching(_ notification: Notification) {
    buildMenu()
    buildWindow()
    loadContent()
  }

  func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
    true
  }

  @objc private func reloadPage(_ sender: Any?) {
    webView.reload()
  }

  @objc private func goToToday(_ sender: Any?) {
    webView.evaluateJavaScript("document.getElementById('todayBtn')?.click();", completionHandler: nil)
  }

  @objc private func randomQuote(_ sender: Any?) {
    webView.evaluateJavaScript("document.getElementById('randomBtn')?.click();", completionHandler: nil)
  }

  @objc private func togglePartyMode(_ sender: Any?) {
    webView.evaluateJavaScript("document.getElementById('partyBtn')?.click();", completionHandler: nil)
  }

  private func buildMenu() {
    let mainMenu = NSMenu()

    let appMenuItem = NSMenuItem()
    let appMenu = NSMenu(title: "Futurama Quote Generator")
    appMenuItem.submenu = appMenu
    appMenu.addItem(
      withTitle: "Quit Futurama Quote Generator",
      action: #selector(NSApplication.terminate(_:)),
      keyEquivalent: "q"
    )
    mainMenu.addItem(appMenuItem)

    let viewMenuItem = NSMenuItem()
    let viewMenu = NSMenu(title: "View")
    viewMenuItem.submenu = viewMenu
    viewMenu.addItem(withTitle: "Reload", action: #selector(reloadPage(_:)), keyEquivalent: "r")
    viewMenu.addItem(withTitle: "Today", action: #selector(goToToday(_:)), keyEquivalent: "t")
    viewMenu.addItem(withTitle: "Random Quote", action: #selector(randomQuote(_:)), keyEquivalent: "k")
    viewMenu.addItem(withTitle: "Toggle Party Mode", action: #selector(togglePartyMode(_:)), keyEquivalent: "p")
    mainMenu.addItem(viewMenuItem)

    NSApp.mainMenu = mainMenu
  }

  private func buildWindow() {
    let config = WKWebViewConfiguration()
    config.defaultWebpagePreferences.allowsContentJavaScript = true
    config.preferences.javaScriptCanOpenWindowsAutomatically = false

    webView = WKWebView(frame: .zero, configuration: config)
    webView.navigationDelegate = self
    webView.allowsBackForwardNavigationGestures = true
    webView.setAccessibilityElement(true)
    webView.setAccessibilityLabel("Futurama quote generator content")

    window = NSWindow(
      contentRect: NSRect(x: 0, y: 0, width: 1160, height: 840),
      styleMask: [.titled, .closable, .miniaturizable, .resizable],
      backing: .buffered,
      defer: false
    )
    window.title = "Futurama Quote Generator"
    window.minSize = NSSize(width: 980, height: 720)
    window.center()
    window.contentView = webView
    window.makeKeyAndOrderFront(nil)

    NSApp.activate(ignoringOtherApps: true)
  }

  private func loadContent() {
    guard
      let resourceRoot = Bundle.main.resourceURL?.appendingPathComponent("www", isDirectory: true),
      let indexURL = URL(string: "index.html", relativeTo: resourceRoot)
    else {
      fatalError("Missing bundled web content")
    }

    webView.loadFileURL(indexURL, allowingReadAccessTo: resourceRoot)
  }
}

let app = NSApplication.shared
app.setActivationPolicy(.regular)
let delegate = AppDelegate()
app.delegate = delegate
app.run()
