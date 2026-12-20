# Browser notes

What was measured on iOS 27 (iPhone 18 Pro simulator) in December 2026, and why the
skill does what it does. Browsers change: if something here no longer matches, trust what
you can see, and tell the user.

## Contents
- Safari's bars
- Approaches that don't work
- Other iPhone browsers
- The keyboard
- Android and installed apps
- Fixing common symptoms

## Safari's bars

| What was drawn at the edge | Behind the bars you see |
|---|---|
| `position: fixed; inset: -140px 0` | A flat colour (the `html` background) |
| The same, with `transform: translateZ(0)` | A flat colour |
| `position: absolute` from `top: -140px` in an unscrolled page | Flat at the top, the picture at the bottom |
| `position: absolute` in a page scrolled 150px down | The picture, at both ends |
| The same, with `overflow: hidden` on `html` | The picture at both ends, and it can't be scrolled |

The last row is the parked page. `overflow: hidden` keeps the scroll position that was set first.

Where the flat colour comes from: Safari samples something pinned to the edge. A fixed strip 4px
tall was ignored and one 12px tall was picked up. If nothing suits, it uses the background colour of
`html`. Changing that colour updates the bars; changing a strip's colour works only while `html`'s
background stays the same. If you can't park the page but need two colours, use two fixed 12px
strips and leave `html` alone.

In a typical portrait phone the status bar takes about 62px and Safari's toolbar about 98px, so the
defaults (72 and 130) leave room to spare.

## Approaches that don't work

- `theme-color`: ignored by iOS 26 and later. Keep it for Android and older iOS.
- Negative insets on fixed elements: hidden by the flat colour.
- `viewport-fit=cover` alone: needed, but doesn't put a fixed layout behind the bars.
- Setting heights from `innerHeight` on `resize`: breaks when the event never comes.
- `scrollIntoView()` while parked: scrolls the page as well as the form.

## Other iPhone browsers

All of them use Apple's engine, so they get the same overlay behaviour, with their own bars. Two
things differ, and both were confirmed with the test browser in `scripts/`:

- **The toolbar can grow after the page has loaded, with no `resize` event.** A height taken earlier
  is then too tall, and the bottom of a sheet is cut off by exactly the difference. The script measures
  a pinned box and checks it again every 400ms.
- **The page itself may shrink when the keyboard opens.** Layouts sized from the window collapse.

Their user agent often looks the same as Safari's, so don't try to tell them apart. Measure instead.

## The keyboard

Safari leaves the layout viewport alone and shrinks `visualViewport`. Others shrink both. Taking the
smaller of a pinned box and `visualViewport.height` works for each. Ignore it while zoomed
(`visualViewport.scale > 1`), or pinch-zooming will look like a keyboard.

When the page is shorter than the screen, `visualViewport.offsetTop` includes the parked 100px, so
using it as a correction counts that twice. Use `visualViewport.pageTop - 100`.

## Android and installed apps

- Android Chrome isn't parked. `100dvh`, `theme-color` and safe-area padding are enough.
- Installed on an iPhone home screen there's no toolbar. Use `viewport-fit=cover` with
  `apple-mobile-web-app-status-bar-style: black-translucent`, and pad with `env(safe-area-inset-*)`.
  The script steps aside there (`navigator.standalone`).
- Landscape isn't parked either: the bars behave differently and there's little height to gain.

## Fixing common symptoms

| Symptom | Likely cause |
|---|---|
| Solid strips top and bottom | Something fixed still touches that edge. Remove them one at a time to find it |
| A strip only while a menu is open | The menu's backdrop is still `fixed` |
| Strips flash during an animation | A view transition. Skip it while parked |
| The header sits too low or on top of content | Its offset parent isn't `body`. Make the wrappers in between `position: static` |
| A sheet's colour stops at the toolbar | Missing `e2e-foot`, or `--e2e-foot` isn't the sheet's colour |
| A thin line of background under a button bar | The bar is shorter than 45px, so the shadows leave a gap. Use a pseudo-element instead |
| The last item can't be scrolled into view | The box needs `e2e-scroll`, or a parent has `overflow: hidden` |
| The page drifts after typing | Something called `scrollIntoView` or `focus()` without `preventScroll` |
| Bars stay the old colour after a theme change | The page isn't parked, and `html`'s background didn't change with the theme |
