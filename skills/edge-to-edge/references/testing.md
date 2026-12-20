# Testing on an iPhone, without one

Needs a Mac with Xcode. Commands use the simulator that's already running (`booted`).

```bash
xcrun simctl list devices available | grep iPhone     # pick one with iOS 26 or later
xcrun simctl boot "iPhone 17"                         # if none is running
open -a Simulator
xcrun simctl openurl booted "http://localhost:3000"   # the Mac's localhost works
xcrun simctl io booted screenshot safari.png
```

Look at every screenshot yourself. Compare the strip behind the clock and the strip behind the
toolbar with what's right next to them: one continuous picture means it works.

Each `openurl` opens another tab. After about ten, a page with live connections may hang on a blank
screen. `xcrun simctl terminate booted com.apple.mobilesafari` clears that up.

## The test browser

```bash
scripts/test-browser.sh http://localhost:3000          # toolbar grows 6s after load, in silence
scripts/test-browser.sh http://localhost:3000 steady   # toolbar keeps its size
```

It builds a tiny browser around Apple's web view, and installs it in the running simulator. The
toolbar is three glass buttons, with a thin line where it begins. The page should show behind them,
right down to the bottom of the screen. Anything that needs tapping must sit above the line. Wait at least seven seconds before judging the default mode. Tap a field to
see the page shrink for the keyboard. Remove it with
`xcrun simctl uninstall booted local.edge-to-edge.browser`.

To make the old bug visible before fixing it, run this first on the unfixed page. A screenshot from
before and after is the most convincing thing you can show.
