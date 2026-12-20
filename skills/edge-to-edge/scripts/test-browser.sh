#!/bin/sh
# A tiny iPhone browser for the simulator that behaves like the ones that aren't
# Safari: see references/testing.md. Usage: test-browser.sh <url> [silent|steady]
set -eu
URL="${1:?Usage: test-browser.sh <url> [silent|steady]}"; MODE="${2:-silent}"
HERE="$(cd "$(dirname "$0")" && pwd)"; OUT="${TMPDIR:-/tmp}/edge-to-edge-browser"; APP="$OUT/Browser.app"; ID=local.edge-to-edge.browser
xcrun simctl list devices booted | grep -q Booted || { echo "Start an iPhone simulator first: open -a Simulator" >&2; exit 1; }
if [ ! -x "$APP/Browser" ] || [ "$HERE/test-browser.swift" -nt "$APP/Browser" ]; then
  mkdir -p "$APP"
  cat > "$APP/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>local.edge-to-edge.browser</string><key>CFBundleExecutable</key><string>Browser</string>
<key>CFBundleName</key><string>Test browser</string><key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleVersion</key><string>1</string><key>CFBundleShortVersionString</key><string>1</string><key>MinimumOSVersion</key><string>26.0</string>
<key>UIApplicationSceneManifest</key><dict><key>UIApplicationSupportsMultipleScenes</key><false/></dict><key>UILaunchScreen</key><dict/>
<key>UIDeviceFamily</key><array><integer>1</integer></array>
<key>NSAppTransportSecurity</key><dict><key>NSAllowsArbitraryLoads</key><true/></dict>
</dict></plist>
PLIST
  xcrun --sdk iphonesimulator swiftc -sdk "$(xcrun --sdk iphonesimulator --show-sdk-path)" -target "$(uname -m | sed 's/aarch64/arm64/')-apple-ios26.0-simulator" "$HERE/test-browser.swift" -o "$APP/Browser" 2>"$OUT/build.log" || { cat "$OUT/build.log" >&2; exit 1; }
  codesign -s - -f "$APP" >/dev/null 2>&1
fi
xcrun simctl install booted "$APP"; xcrun simctl terminate booted "$ID" >/dev/null 2>&1 || true
xcrun simctl launch booted "$ID" -url "$URL" -mode "$MODE" >/dev/null
echo "Opened $URL ($MODE). Screenshot: xcrun simctl io booted screenshot test.png"
