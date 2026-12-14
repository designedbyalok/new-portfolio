---
company: WritrPro
kind: project
role: Creator & Solo Builder
period: "Jun 2026 — Present"
summary: A quiet home for your words. It started as a private markdown editor that could publish to a blog, and grew into a writing app and personal library for the web, Mac, Windows and phones, with a reader, canvases, a teleprompter, on-device AI and a headless CMS.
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
  - title: Commits since June
    description: "1,100+ in six months"
  - title: Surfaces
    description: "Web, Mac and Windows, iPhone and Android, and a browser extension"
  - title: Desktop app
    description: "0.1.40, signed and notarized on macOS"
  - title: Phone app
    description: "0.2.0 on TestFlight and Play closed testing"
---

## The problem

Most writing tools force a tradeoff. Some give you a distraction-free editor that is beautiful but lives in its own walled garden. Others give you a CMS that publishes everywhere but feels like a database admin panel. Neither respects the rhythm of actual writing: the long focused stretches, the half-finished drafts you might never publish, the privacy of thinking on the page.

WritrPro started in June 2026 as a way to draft without performing. Notes were encrypted before they were stored, and when one was ready, a single click published it and told your blog to rebuild.

Six months later the problem looks wider than the editor. Writing starts long before the first sentence: in an article you saved, a post you want to answer, a photo, a half-formed list. WritrPro now holds those things too, so the writing and what feeds it live in one place.

<figure>
  <img src="/projects/writrpro/editor.jpg" alt="The WritrPro editor showing a note titled The migration plan with headings and a TypeScript code block" width="1600" height="1000" />
  <figcaption>The editor stays out of the way: no toolbar, a slash menu for blocks, and an index that tracks where you are in a long note.</figcaption>
</figure>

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
  <img src="/projects/writrpro/library.jpg" alt="The WritrPro library in a masonry grid of notes, saved X posts, articles, a recipe, a book and illustrations" width="1600" height="1000" />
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

WritrPro runs at [writrpro.com](https://writrpro.com) on the web, as a desktop app for macOS and Windows (0.1.40 on the Mac, signed and notarized), and as a Chrome extension. The iPhone and Android app, version 0.2.0, is in TestFlight and Play closed testing. The stack is React 19 and TipTap on Vite, Better Auth, Neon Postgres with Drizzle, Vercel functions, and Cloudflare for media, agents and AI routing. A move of the API to Cloudflare is being planned.

It has grown from an editor that could publish into the place where my own writing starts. Its editor also became the foundation for the one in [Mantel](/projects/mantel).

## Download

- **macOS:** [Download for Mac](https://www.writrpro.com/download/mac)
- **Windows:** [Download for Windows](https://www.writrpro.com/download/windows)
- **iPhone beta:** [Join on TestFlight](https://testflight.apple.com/join/aP4KJPSW)
- **Android beta:** in closed testing. [Request access](https://www.writrpro.com/contact)
- **Chrome extension:** [Chrome Web Store](https://chromewebstore.google.com/detail/writrpro/ndngjjcooilkbhkclogpigigmiibpobf)
- **All platforms:** [writrpro.com/download](https://www.writrpro.com/download)
