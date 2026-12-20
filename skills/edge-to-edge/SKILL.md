---
name: edge-to-edge
description: Make a web page or web app fill the whole phone screen, behind the status bar and the browser's toolbar, without anything getting clipped or hidden. Use this whenever someone says their site looks cut off at the top or bottom on iPhone or Android, there's a solid strip or the wrong colour behind the status bar or Safari's toolbar, they want a full-screen, immersive, edge-to-edge or "native app" feel in the browser, 100vh is wrong on mobile, a bottom sheet, sticky button or bottom nav is cut off or sits under the toolbar, the on-screen keyboard covers the input, or they mention safe areas, viewport-fit, dvh, theme-color, notch or Dynamic Island. Use it too when building any new full-height mobile web screen (game, map, chat, onboarding, checkout, bottom sheet), even if they don't ask. Web only, not native iOS or Android apps.
license: MIT
metadata:
  author: Alok Kumar
  homepage: https://designedbyalok.com/ideas/edge-to-edge
---

# Edge to edge

The goal has two halves, and they pull against each other:

1. **Backgrounds go everywhere.** The page's picture or colour runs behind the status bar and the browser's toolbar, so it reads as one screen.
2. **Content stays reachable.** Text, buttons and fields stay in the part nothing covers, even when the toolbar grows or the keyboard opens.

Most broken pages get one half by giving up the other. Keep both in mind for every element: is it background, or does someone need to read or tap it?

## What's actually going on

Knowing why saves hours of guessing:

- **From iOS 26, Safari draws its bars over the page, but hides `position: fixed` content behind a flat colour.** Ordinary content shows through; fixed content that touches an edge doesn't. That's why a fixed full-screen app gets two solid strips, and why negative insets on a fixed element do nothing.
- **Safari picks that flat colour from the page and rarely looks again.** Changing `theme-color` does nothing in iOS 26+, and changing a background later (a theme switch, say) may not update it.
- **`100vh` is the tallest the screen can be,** so it runs under the toolbar. `100dvh` follows the bars, but not every browser's.
- **`innerHeight` can't be trusted on its own.** Other iPhone browsers (Arc, Dia and more) use Safari's engine with their own bars. They may resize them after load, without firing `resize`.
- **Keyboards differ.** Safari keeps the page size and slides it up. Some browsers shrink the page, squeezing a bottom sheet to a sliver.
- **`env(safe-area-inset-*)` is 0 in an ordinary iPhone Safari tab.** It matters for installed apps, landscape and some other browsers. It doesn't tell you where Safari's toolbar is.

## 1. Look first

Find the real symptom before changing anything. Ask for a screenshot if there isn't one, and **read which browser it is from its toolbar**; people often say Safari and mean something else.

Then search the project for the usual causes:

```bash
grep -rnE 'position: ?fixed|["` ]fixed |100vh|h-screen|innerHeight|theme-color|viewport-fit|safe-area-inset|overflow: ?hidden' . \
  --include='*.css' --include='*.scss' --include='*.html' --include='*.js' --include='*.jsx' --include='*.ts' --include='*.tsx' --include='*.vue' --include='*.svelte' --include='*.astro' \
  --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.next
```

List every fixed element that touches the top or bottom edge. That list is most of the work.

## 2. Pick the smallest fix that works

**A. A page that scrolls** (blog, shop, docs, marketing). Its content already passes under the bars, so leave its scrolling alone:
- Viewport tag: `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`
- Give `html` a solid `background-color` that matches the page. A gradient or image alone leaves Safari nothing to sample, and the bars can turn black.
- A fixed header or bottom bar that spans the width needs a solid `background-color`, so the bar behind it matches.
- Swap `100vh` for `100svh` on heroes (always fits) or `100dvh` on full-height panels.
- Pad fixed bars: `padding-bottom: max(16px, env(safe-area-inset-bottom))`.

Stop here if that solves it. Don't bring in the script below for an article.

**B. A screen that fills the phone and doesn't scroll** (game, map, chat, camera, onboarding, an app shell with bottom sheets). Use the parked page in step 3. This is the one that gets pictures behind Safari's bars.

**C. Only the keyboard is the problem.** Start the script with `{ park: false }` and go to step 4. Nothing is parked; a bottom sheet with `e2e-fixed e2e-foot` is lifted above the keyboard.

A site can need A on most pages and B on one. Apply each where it belongs.

## 3. The parked page

The trick: make the page a little taller than the screen, scroll it so its middle is in view, and lock it. Nothing is fixed, so Safari lets the parts above and below show through its bars.

Copy `assets/edge-to-edge.js` and `assets/edge-to-edge.css` into the project. Don't rewrite them from memory: they carry fixes for things that only show up on real browsers. Port them to TypeScript or a hook if the project needs it, keeping the logic. Then:

1. Add `viewport-fit=cover` to the viewport tag (as in A), and give `html` a solid `background-color`, one per theme. It's what shows if anything goes wrong.
2. Load the CSS after the project's own, and start the script as the first thing in `<body>`, so the first paint is already right:
   ```html
   <body>
     <script src="/edge-to-edge.js"></script>
     <script>edgeToEdge.start();</script>
   ```
   In React or Next, call it once in a layout effect at the root. Run it on the client only.
3. **Change every fixed element that touches an edge.** Give it the class `e2e-fixed`. It stays `fixed` everywhere else and becomes `absolute` only while the page is parked. Its offset parent has to be `body`, or a wrapper covering the same area. Do the same for fixed elements in the middle of the screen, so everything moves together. **Remove the old `position`** from their rules: an `#id` selector beats a class, and the element would stay fixed.
4. **Put backgrounds on `e2e-bleed`:** the photo, canvas, map, video or gradient. It's stretched past both ends and sits at `z-index: -1`, so delete any `inset`, `height` or `z-index` it had.
5. **Give bottom sheets, keyboards and tab bars `e2e-foot`.** It carries their colour on under the toolbar. Set `--e2e-foot` to that colour, for each theme; it can't be guessed.
6. **Use `var(--e2e-height)` for heights** in place of `100vh`, `100dvh` or `innerHeight`. In JavaScript use `edgeToEdge.height()`. It falls back to `100dvh` where the page isn't parked.
7. **Let long sheets scroll**: `e2e-foot e2e-scroll` on the sheet. It reaches the real bottom of the screen and gets padding to match, so the last item can still be scrolled clear. Add the same amount to any `max-height`, or the sheet quietly loses 130px and clips again:
   ```css
   .dialog { max-height: calc(var(--e2e-height) * 0.8 + var(--e2e-bottom)); }
   ```
   For a modal, put `e2e-backdrop` on the dimmed layer and that sheet inside it:
   ```html
   <div class="backdrop e2e-backdrop"><div class="dialog e2e-foot e2e-scroll">…</div></div>
   ```
8. A `<canvas>` sized from `innerHeight` needs the extra height too: `edgeToEdge.height() + bleed.top + bleed.bottom` (from `edgeToEdge.bleed()`), shifted up by `bleed.top`. In three.js use `camera.setViewOffset`, so the rest of your maths stays the same. Redraw on `e2echange` (a `window` event) as well as `resize`. While `edgeToEdge.typing()` is true the height is short, so crop the picture rather than squash it.

### The bottom edge needs more thought than the top

Behind the status bar there's only ever background. Behind the toolbar there's often content, so decide for each thing that reaches the bottom:

| What it is | Where it goes |
|---|---|
| Picture, map, canvas, gradient | Runs to the real edge of the glass: `e2e-bleed` |
| A panel's or tab bar's own colour | Runs to the real edge too, so the panel has no visible end: `e2e-foot` |
| A list, menu or long sheet | Scrolls **underneath** the toolbar, and can be scrolled until its last item is clear of it: `e2e-foot e2e-scroll` |
| Main button, text field, tab icons | Always fully **above** the toolbar, however tall the toolbar gets |

So a finished screen never has an empty strip at the bottom, and never has half a button. Getting one right by breaking the other isn't done: check both.

The script only parks iPhones on iOS 26 or later, in portrait, in a browser tab. Everywhere else the same classes fall back to normal fixed layout, so one set of CSS works for all.

Skip view transitions while parked (`if (edgeToEdge.active()) update(); else document.startViewTransition(update)`). Their snapshots can't cover the area behind the bars, so the strips flash back.

## 4. The keyboard

While it's open, the script sets `<html class="e2e-typing">` and makes `--e2e-height` only as tall as the space left. A bottom sheet then sits right above the keyboard, but a tall one still won't fit. So **show less while typing**: keep the fields and the main button, hide the rest, including headlines outside the sheet that it would half cover. It beats making people scroll in a sliver.

```css
.e2e-typing :is(.headline, .setup > :not(.name-field, .submit)) { display: none; }
```

The order of events matters. The field is focused first, then the keyboard slides in and takes the space, and only then should the layout change. When it closes, undo it in the same way, so the page never jumps twice.

With several fields, keep them all visible so the keyboard's arrows can move between them. Scroll the form with `scrollBy` on its own box; `scrollIntoView` moves the whole page too, and Safari keeps that shift.

Give inputs a `font-size` of at least 16px, or Safari zooms in. Don't compact the layout on focus alone; wait for the class, because a field can be focused with no keyboard showing.

For Android Chrome, `interactive-widget=resizes-content` in the viewport tag makes the page shrink with the keyboard, which suits this approach.

## 5. Check it for real

Desktop device emulators **don't show any of this**: no bars over the page, no real keyboard. If you only checked there, say so.

On a Mac with Xcode, use the iOS Simulator (see `references/testing.md`), and take screenshots of each of these:

- [ ] First screen, light and dark, and straight after switching theme
- [ ] Every sheet, menu and dialog, including the longest one scrolled to its end
- [ ] The bottom edge: something real shows through the toolbar's glass on every screen (picture, panel colour or list), with no flat strip
- [ ] The last button on every screen, fully visible and tappable above the toolbar
- [ ] Each text field with the keyboard open: the field, what's typed and the main button all visible without scrolling. Then closed again: everything back in place
- [ ] A swipe up and down: a parked page mustn't move
- [ ] `scripts/test-browser.sh`, which acts like other iPhone browsers: its toolbar grows after load without telling the page, and the page shrinks for the keyboard. Safari alone will not catch those bugs.
- [ ] Desktop and Android unchanged

No Mac? Say what you couldn't check and ask for screenshots from a real phone, with the browser's name.

`references/browser-notes.md` has the details behind each rule, and what was tried and didn't work. Read it when something here doesn't behave, or before inventing another approach.
