---
company: Plastic
kind: project
role: Creator & Solo Builder
period: "2026 — Present"
summary: A visual design tool where HTML and CSS are the design. Draw, lay out and animate real interfaces on a canvas, edit the same files in code, and let coding agents read and change the work, with a signed Mac app and Plastic Cloud alongside the web preview.
website: https://useplastic.app
order: 6
hero: /projects/plastic/hero.webp
logo: /projects/plastic/logo.webp
photos:
  - src: /projects/plastic/editor-inspector.jpg
    caption: A sheet selected on the canvas. The inspector edits real CSS, so flex, padding and radius are what the browser will render.
    aspect: 16 / 10
  - src: /projects/plastic/editor-agents.jpg
    caption: A Material 3 kit opened in Plastic, with Codex and Claude Code connected to the file over MCP.
    aspect: 16 / 10
  - src: /projects/plastic/phone-site.jpg
    caption: useplastic.app on a phone. The web app is an invite-only preview, inviting in waves.
    aspect: 739 / 1600
projects:
  - title: Plastic for Mac
    description: "0.1.20, signed and notarized for Apple silicon"
  - title: Commits since the first one
    description: "275 in ten weeks (2 Oct – 10 Dec 2026)"
  - title: Boolean operations
    description: "Exclude on 200 shapes: from over 30 s to 0.1 s"
  - title: Agents that can work on a file
    description: "Claude, Codex, Cursor, ChatGPT, Grok and more, over MCP"
---

## Why I am building Plastic

I spend my time on both sides of the design process: deciding how an interface should feel and writing the code that makes it work. Moving between those two worlds still means translating the same decisions. A layout becomes a specification, then an implementation, then another round of adjustments to get the browser to match the design.

Plastic starts with a different question: what if the design file was already the interface?

It is a visual editor where the canvas renders real HTML and CSS. Frames, layers, text, layout and styling are ways to work with that source visually. The code panel shows the same files, so I can move between drawing and writing code without keeping two versions of the work.

<figure>
  <img src="/projects/plastic/editor-code.jpg" alt="The Plastic editor with a phone sheet design on the canvas and its index.html open in the code panel below" width="1600" height="1000" />
  <figcaption>The canvas and the code panel show one source. The frame on the canvas is the markup in index.html, styled by styles.css and tokens.css.</figcaption>
</figure>

## The design decisions

### The browser is the layout engine

Flexbox, grid, typography and the CSS cascade are part of the design itself. A button is a button; an input is an input. Semantic elements keep their attributes, and responsive breakpoints and hover or focus states live with the element they affect.

The goal is to make the visual tools familiar while keeping the result grounded in how interfaces actually behave in a browser.

### Plain files that stay useful outside the editor

A Plastic file is a folder: an HTML file for each page, a stylesheet, design tokens and project metadata. It can be opened in a text editor, reviewed in Git, or changed by another tool.

Changes made outside Plastic appear in the editor as undoable edits. The canvas should be one way to work on an interface, not the only place its source can be understood.

### Agents work on the same source

Plastic exposes designs and tokens through MCP, so coding agents can read and edit the actual document. Their changes appear on the canvas, with indicators showing which frames they are reading or editing. Every agent gets the same full toolset, so Grok works the same way Claude and Codex do. The editor shows how many tokens each job used.

This gives an agent the structure and styling behind a design, rather than asking it to rebuild everything from a screenshot.

### Bring existing work along

Figma import turns a `.fig` file into editable HTML and CSS: pages, frames, auto layout, instances and overrides, text, images, vectors and variables. Since October it also pastes straight from Figma, with images when Figma is connected, and handles much larger files faster and more faithfully. Missing fonts are highlighted so the conversion can be checked rather than assumed to be identical.

## How it has grown

The first version, in early October, had the core loop: a canvas, layers, an inspector, live code, tokens, components and the Mac app. Since then most of the work has gone into making Plastic a place where a design can be finished, not only started.

### Components with states

Variants became **states**. A component now has a set of states such as Default, Hover, Pressed, Focused and Disabled, and each instance picks its state from a menu. Instances can override fill, corners and text on their own, and Reset Instance Overrides undoes those changes. Components can be nested, so a Button can sit inside a Card, with a guard against a component containing itself. Swap Instance changes an instance to a different component, and main components sit on a board beside the frames that use them.

### Motion, prototypes and export

Layers animate as CSS, with a motion timeline, per-keyframe easing, stagger and on-scroll animation. Play mode runs a frame at its own size or a device size, with interactions such as links to other frames, show and hide, pop-ups and tabs. Designs export as MP4 or GIF, and agents can export GIFs as well. Version history covers both local and cloud files.

### Plastic Cloud and links that say what they open

Cloud files sync with version history, and share links show a preview when posted. File and frame links read like paths, for example `/file/<file>/<page>/<frame>`. ⌘L copies one link that works for a person and for an agent. Plastic Cloud also runs its own MCP server: add `useplastic.app/mcp` to Claude, ChatGPT, Cursor or Claude Code and sign in with OAuth. The agent can then read outlines, frame HTML and CSS, styles, tokens and components from your cloud files. That server only reads. Editing still goes through the Mac app's local connection, so changes happen where you can see them.

### Faster in big files

Boolean operations run five to seven times faster on Paper.js 0.16; excluding 200 shapes went from over 30 seconds to a tenth of one. Dragging holds 60 frames per second in large files, value and colour drags are smooth, and files open with their content already in view.

### Craft in the details

The editor gained an OKLCH colour picker, gradient and radius editors, padding and margin per side, colour tokens for the page canvas, ⇧⌘V paste and match style, and a Prismatic Glass shader beside the existing shader fills. The interface moved to the system font, and the Layout panel was simplified.

### A Mac app that installs like one

Plastic for Mac moved to Electron 45 and has shipped every release from 0.1.10 to 0.1.20 since early October. Since 0.1.17 every release has been signed and notarized, and built with one command. The app tells you when an update is ready, has a full menu bar and settings window, and includes a Pexels image library.

## What I am building

Plastic brings together a canvas, layers panel, inspector and live code view. The editor has semantic HTML elements, flex and grid layout, vector and boolean tools, components with states, design tokens, responsive styles, motion, prototyping and shaders.

The application is built with React and TypeScript. A document model connects the visual editor to HTML and CSS serialization, browser rendering, history and autosave. The hosted app runs on Cloudflare Workers with D1 and Better Auth. The Mac app uses Electron for local files and the agent connection. I am also exploring code components, which render React components from your own repository inside the canvas. So far that is a sandboxed spike, not a shipped feature.

## Current state

The web app is an invite-only preview at [useplastic.app](https://useplastic.app). It asks for no payment details and sends invites in waves. Plastic for Mac 0.1.20 is out for Apple silicon, signed and notarized. A public [changelog](https://useplastic.app/changelog) tracks what goes live.

For me, Plastic is a way to bring design and engineering into the same working surface: make the interface, inspect its source, and keep improving the same thing.

## Download

- **Plastic for Mac** (Apple silicon, signed and notarized): [useplastic.app/download](https://useplastic.app/download)
- **Web app** (invite-only preview): [useplastic.app](https://useplastic.app)
