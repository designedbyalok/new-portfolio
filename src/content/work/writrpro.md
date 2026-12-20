---
company: WritrPro
kind: project
role: Creator & Solo Builder
period: "Jun 2026 – Present"
summary: "A writing app and personal library for collecting ideas, drafting in Markdown, and choosing what to publish."
website: https://writrpro.com
order: 5
hero: /projects/writrpro/library.jpg
logo: /icon-writerpro.svg
photos:
  - src: /projects/writrpro/phone-home.jpg
    caption: Home on iPhone. Pick up the draft you left, or start writing from something you saved, over a gradient that follows the time of day.
    aspect: 736 / 1600
  - src: /projects/writrpro/phone-browse.jpg
    caption: Browse on iPhone. Images, links, highlights, canvases and tags, each a tap away.
    aspect: 736 / 1600
projects:
  - title: Browser capture
    description: "Save an editable article, link, post, image, or quick note"
  - title: Surfaces
    description: "Web, Mac and Windows, iPhone and Android, and a browser extension"
  - title: Desktop app
    description: "0.1.40, signed and notarized on macOS"
  - title: Phone app
    description: "0.2.0 on TestFlight and Play closed testing"
---

## The problem

WritrPro began as a private Markdown editor with a publish button. I built it into a writing app and personal library because a draft often starts with something saved earlier: an article, a photo, a link, or a rough note.

<figure>
  <a href="/projects/writrpro/editor.jpg" aria-label="Open this screenshot at full size"><img src="/projects/writrpro/editor.jpg" alt="The WritrPro editor with a note outline, Markdown headings, and a code block" width="1600" height="1000" /></a>
  <figcaption>The editor keeps the manuscript in focus. A slash menu opens blocks on demand, and the outline follows the note.</figcaption>
</figure>

**One workflow:** Save an idea to the library, turn it into a Markdown draft, then publish only the piece you select. Synced note titles and content are encrypted at rest. See the [privacy policy](https://www.writrpro.com/privacy#security) for the distinction between private sync and public publishing.

**As of December 2026:** Web, macOS, Windows, and the browser extension have shipped. The iPhone and Android apps are in testing. [Product and download options](https://www.writrpro.com/download)

## One decision worth inspecting: capture is not the same as publish

The site started around the editor, but the first minute of a writing session often happens somewhere else. I gave capture its own small interaction: use the browser context menu to save a page or open the side panel for a quick note, without leaving the source page to navigate the full app.

| Moment | Design choice |
| --- | --- |
| I notice something worth keeping. | Capture a link, article, image, or post from the browser. Use a quick note when the thought is yours. |
| I need to know whether it arrived. | Confirm a successful save. If authentication or connectivity interrupts a capture, retry it rather than pretending it already reached the library. |
| I pick up the idea later. | Keep captured content editable and find it alongside the draft it might become. The library is a working surface, not a pile of links. |
| I want other people to read a piece. | Publish the selected piece explicitly. Capturing something does not publish it. |

The [Chrome Web Store listing](https://chromewebstore.google.com/detail/writrpro/ndngjjcooilkbhkclogpigigmiibpobf) documents editable imports, saved-state confirmation, and retry behavior. A simple walkthrough is to save a sample article, find it in the library, and use it in a draft without publishing it. This illustrates the product choices; it does not measure retention or capture success rates.

## How it has evolved

### June: an editor with a publish button

The first month built the core: a markdown editor with focus and typewriter modes, inline grammar from Harper running in WebAssembly, an action puck instead of toolbars, and optional typing sounds. Notes were encrypted at rest. A headless CMS with a publish panel, typed metadata and webhook-triggered rebuilds let any site fetch posts by collection. Before the month ended there was also URL import and a first desktop app.

### July: streaks, local files and the desktop

The desktop app gained in-app updates and a Windows installer. A local-first vault mirrored notes into a folder on disk, and `.md` files opened straight into WritrPro. Writing streaks arrived, with a heatmap and a card you can share. Work on the phone app started.

### September: its own canvas and its own sign-in

WritrPro replaced tldraw with a canvas of its own, with sticky notes, image piles, connectors, tables and charts. Sign-in moved from Clerk to Better Auth in a single day, and migrated accounts kept their encrypted notes. Email moved to Resend. A browser extension added one-click capture from any page, and a hosted MCP service let AI agents work with your library. The app also gained keyboard sound packs, note stacks, inline link chips and a design system.

### October: a library, not just notes

Saved links, articles, X posts and GitHub repositories became cards in a masonry library, with search across images and canvases. Notes gained Mermaid diagrams and exports to PDF, Word and HTML with their charts intact. You can lock a note with a passcode, Touch ID or Face ID. The teleprompter, Sign in with Apple and uploads on Cloudflare R2 also arrived. On-device AI on the Mac formats and summarises without sending text away.

### November and December: phones, AI and sharing

AI became Claude-first, routed through Cloudflare's AI Gateway with fallbacks. Edits sync with conflict checks, notes keep a version history, and any note can be shared as a public page with a stable link. Notes can also be published to X and LinkedIn. The phone app caught up with the web editor and added:

- passkey sign-in;
- a Share to WritrPro sheet;
- on-device AI on iPhone that formats, summarises and describes photos;
- read-aloud with on-device voices;
- layouts for iPad and the iPhone Duo.

The teleprompter gained cue points, a timed pace, recording and a remote you can run from another device. Saved pictures and articles now name, describe and summarise themselves.

<figure>
  <a href="/projects/writrpro/library.jpg" aria-label="Open this screenshot at full size"><img src="/projects/writrpro/library.jpg" alt="The WritrPro library in a masonry grid of notes, saved X posts, articles, a recipe, a book and illustrations" width="1600" height="1000" /></a>
  <figcaption>The library. Notes sit beside the posts, articles, books and pictures that prompted them.</figcaption>
</figure>

## Design decisions

### Editor first, everything else second

The editor is where you spend hours; everything else is what you touch for a few seconds on the way in or out. Formatting lives in a slash menu and a small puck, not a toolbar. Notes open to read and switch to editing when you ask, so a phone never becomes a keyboard by accident. The CMS is still a single panel behind a shortcut.

### Private by default, and honest about what that means

Notes are encrypted at rest with AES-GCM, and locked notes need your passcode or biometrics to open. The desktop can keep a plain-file copy of everything in a folder you choose. Early on I described this as end-to-end encryption. It isn't: the server can derive the key, which is what makes it painless across devices. The product now says "encrypted at rest", and that's the claim I make here too.

### One library, many shapes

A note isn't just a blog post. It can be a book review, a film note, a quote, a case study, a recipe, a saved article or a canvas. Collections and typed metadata turn WritrPro into a structured CMS for any site that wants to read from it, without making writing feel like data entry.

### Native where it matters

The phone app is built with React Native and Expo and treats the phone as a phone. It has large titles, sheets, haptics at the edges of gestures, a share sheet, passkeys, and AI and voices that run on the device. The Mac app uses Tauri with a small Swift helper for on-device AI.

## What I've shipped

WritrPro runs at [writrpro.com](https://writrpro.com) on the web, as a desktop app for macOS and Windows (0.1.40 on the Mac, signed and notarized), and as a Chrome extension. In December 2026, iPhone and Android version 0.2.0 was documented in TestFlight and Play closed testing. The stack is React 19 and TipTap on Vite, Better Auth, Neon Postgres with Drizzle, Vercel functions, and Cloudflare for media, agents and AI routing. A move of the API to Cloudflare is being planned.

It has grown from an editor that could publish into the place where my own writing starts. Its editor also became the foundation for the one in [Mantel](/projects/mantel).

[Public desktop release history](https://github.com/designedbyalok/writerpro-releases/releases)

## Download

- **macOS:** [Download for Mac](https://www.writrpro.com/download/mac)
- **Windows:** [Download for Windows](https://www.writrpro.com/download/windows)
- **iPhone beta:** [Join on TestFlight](https://testflight.apple.com/join/aP4KJPSW)
- **Android beta:** in closed testing. [Request access](https://www.writrpro.com/contact)
- **Chrome extension:** [Chrome Web Store](https://chromewebstore.google.com/detail/writrpro/ndngjjcooilkbhkclogpigigmiibpobf)
- **All platforms:** [writrpro.com/download](https://www.writrpro.com/download)
