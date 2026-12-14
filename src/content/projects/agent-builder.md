---
title: Agent Builder
tagline: "A visual editor that lets care teams build, review, and revise the logic behind AI patient outreach."
period: "2026"
role: "Product design end to end: research, IA, interaction design, visual design, design system, front-end prototyping"
tags: ["Product design", "AI agents", "Healthcare", "Visual editor"]
external: https://fold.health
order: 1
idea: "Care coordinators assemble an outreach flow from branching nodes instead of describing the entire call in one prompt."
problem: "Clinical teams could explain the next step in a call, but a long prompt or an engineering ticket made that logic hard to review and change."
solution: "A visual workflow with inspectable branches, separate agent settings, and an assistant whose edits remain visible and undoable."
whyUnique: "Branching lives on the node card, where reviewers can see it. The assistant uses the same editing model as the person at the canvas."
---

| | |
|---|---|
| **Product** | Fold Health, a care-orchestration platform for value-based care |
| **Feature** | Agent Builder (visual workflow canvas for AI voice/chat agents) |
| **Role** | Product design end to end (research, IA, interaction design, visual design, design system, front-end prototyping) |
| **Platform** | Web app (React SPA) |
| **Team** | Design, engineering, clinical operations |

---

## Overview

Care coordinators know how an outreach call should go, but a long prompt made the call difficult to inspect and an engineering handoff made small changes harder to try. I designed the workflow workspace and built a React interaction prototype. Shadowing care coordinators and testing branching with care-operations users changed where the most important logic lived: on the node card, not behind a settings interaction.

![A synthetic outreach workflow shows a branching node on the canvas and an assistant change beside it.](/images/case-studies/agent-builder-annotated.svg)

*Conceptual reconstruction with fictional data, not a production screenshot. The focus is the review loop: see the branch, inspect the edit, then keep or undo it.*

**The design in three decisions**

1. **Put branching on the canvas.** A reviewer can read the decision and trace where the call goes without opening every node.
2. **Match the expression to the job.** Natural language works for conversational branches; a structured rule gives threshold or variable checks a more explicit form.
3. **Keep the assistant inside the editor.** Assistant changes appear as ordinary canvas edits, with the same undo behavior as manual work.

[See the workflow](#workflow) · [Read the testing notes](#5-iterate-on-evidence) · [What the design delivered](#impact)

---

## Problem

### The status quo

Long prompts concealed dependencies. Written handoffs also meant care operations needed engineering to make changes to the flow.

### Why it mattered in healthcare specifically

Clinical reviewers needed to see escalation branches and fallback behavior before enabling an agent.

### The design problem, stated plainly

Make the flow readable enough to review and structured enough to test.

---

## Goal

Make what the agent will do legible on the canvas. Keep precise configuration available one click away, and make changes easy to test, version, and undo.

---

## Process

### 1. Discovery

- Shadowed care coordinators running manual outreach and reviewed real call scripts to understand the *shapes* conversations take: greeting → identity verification → topic loop → branch on response → schedule/escalate/end.
- Audited how flows were being specified pre-builder (docs, spreadsheets, prompt files) and where translations to engineering broke down: mostly around branching conditions and escalation rules.
- Ran a competitive teardown of visual flow tools (Retell, Vapi, n8n, Zapier, Figma/FigJam) to separate table-stakes canvas conventions from differentiators.

### 2. Defining the vocabulary

The single most consequential decision was the **node taxonomy**. Too few types and everything collapses back into prompt walls inside one node; too many and the palette becomes a programming language.

I landed on 16 node types across four mental groups:

| Group | Node types |
|---|---|
| **Talk** | Conversation, Subagents (tool-calling dialogue) |
| **Act** | Function, Call Transfer, Press Digit, In-call SMS, Appointment, Code, MCP |
| **Decide** | Logic Split, Extract Variable, Agent Transfer |
| **Protect & annotate** | Guardrails, Escalations, Note, End |

Each type got a distinct accent color and icon so a flow is scannable from zoomed out. You can see *where the safety net is* (red escalation, amber guardrails) without reading a single label. The taxonomy lives as a single source of truth in the codebase (`nodeConfig.js`), so the palette, canvas cards, and settings panel draw from the same definitions.

We also added a second palette tab called **Components** for pre-assembled healthcare blocks (Greeting, Verification, Med Check, Scheduling), so common patterns start at 80% instead of from zero.

### 3. Structure and layout

I converged on a three-column workspace after testing alternatives (modal settings, bottom drawers):

```
┌──────────────────────────────────────────────────────────────┐
│  ← Agent name · auto-save     [Workflow|Configure|Analytics] │
│                            undo redo · Save · Test · Deploy  │
├──────────┬───────────────────────────────────┬───────────────┤
│  Node    │                                   │ Node Settings │
│  palette │        Canvas (React Flow)        │        or     │
│  ────    │   minimap · zoom · auto-arrange   │ Workflow Asst │
│Components│   select/pan · versions           │ / Global Cfg  │
└──────────┴───────────────────────────────────┴───────────────┘
```

The right rail is **contextual**: with nothing selected it hosts the Workflow Assistant and Global Settings; selecting a node swaps it to that node's settings. The rail does one job at a time; modals never cover the canvas. The rail is resizable (260–480px) because prompt-editing wants width while canvas work wants space.

### 4. Prototype in production code

Rather than a Figma-only prototype, I built the interaction model directly in the React app (React Flow + our design system). Canvas feel (drag friction, zoom behavior, selection semantics) can't be evaluated in static frames. This let clinical users test with real flows and let us tune details (drop-position centering, click-to-zoom-on-node, transition drag-reorder) against real behavior.

### 5. Iterate on evidence

Usability sessions with care-ops users drove several revisions covered below, most notably the transition model on node cards, the dual Select/Pan canvas modes, and moving validation errors to the moment of save rather than on every keystroke.

---

## Solution

### The canvas

- **Direct-manipulation flow editing** on an infinite dotted canvas: drag node types from the palette, drop them where you point (the node centers on the cursor), connect them by dragging from a transition's handle to the next node.
- **Nodes are readable cards, not chips.** Each card shows its type (icon + color), name, prompt preview, and its full transition list so the branching logic reads *on the card itself*, not only as edge spaghetti.
- **Start and End are special.** A green "Starts Here" node anchors every flow and cannot be deleted; End nodes are visually terminal. The settings panel for an End node replaces the editing form with a single explanatory line: "all paths should eventually lead here". That teaches the model instead of exposing empty fields.
- **Wayfinding at any scale:** a minimap (color-coded start/end/regular), zoom controls with a live percentage, Fit View, and one-click **Auto-arrange** that topologically sorts the graph into left-to-right execution layers when a flow gets messy.

### Transitions: the logic model

Every branch is a **transition** owned by its source node, with two authoring levels:

- **Prompt transitions**: natural language ("If patient confirms", "If no answer") for the 90% case. This keeps logic in the user's own vocabulary.
- **Equation transitions**: a structured rule builder (`{variable} > value`, All/Any matching, multiple rules) for the cases where natural language is too fuzzy, e.g. `pain_level >= 7 → Escalate`.

Transitions render as rows on the node card, each with its own connection handle, so *one node can fan out to many targets and you can see every exit at a glance*. They can be added from either the card (+) or the settings panel, reordered by dragging, and both surfaces stay in sync through shared state.

### The right rail: three tools, one place

- **Node Settings**: rename inline, edit the conversation prompt (auto-growing textarea), manage transitions, and set **per-node guardrails** in addition to global ones. Delete is present but visually quiet and at the bottom.
- **Workflow Assistant:** a chat panel that operates on the canvas: "Add a medication check node", "Remove the escalation node", "Regenerate as a chronic care flow". Every assistant change lands as a normal canvas edit: visible, undoable, and followed by an auto fit-view so you see what changed. The assistant accelerates; it never bypasses the canvas.
- **Global Settings**: ten collapsible sections (Agent Identity, Global Prompt, Utility Variables, Interface, Voice, Speech, Call Settings, Security & Fallback, Summary Template, Welcome Message) covering everything from voice temperature and backchanneling ("uh-huh" affirmations) to voicemail behavior, silence timeouts, and what happens when the agent fails (transfer to human / retry / end gracefully). Only Identity is open by default; everything else is disclosure-on-demand.

### Configure and Analytics tabs

- **Configure** reframes the same agent for a non-flow audience: use case, tone of voice, empathy and pacing sliders, language and accessibility adaptations (elderly-friendly pacing, plain language, hearing-impaired), policy templates (Emergency Escalation, Medication Adherence, Empathetic Communication), target population (pop-group / worklist / CSV upload), and communication preferences, with per-section completion badges acting as a soft checklist toward deployment.
- **Analytics** closes the loop in the same workspace: snapshot stat cards with semantic deltas, call-volume charts, a 24-hour uptime strip (idle → active → peak → degraded, hour by hour), billing, and a call log. Build, tune, and verify without leaving the builder.

### Trust and forgiveness

- **Auto-save** silently persists the draft ~1.5s after edits stop, with a quiet "Saving… / Auto-saved" whisper next to the agent name.
- **Explicit Save = version.** Saving bumps a version (v1.0 → v1.1) into a version history where any prior version can be restored, which reframes saving as *checkpointing*, making experimentation safe.
- **Undo/redo** (⌘Z / ⌘⇧Z, 50 steps) covers every structural change, including assistant-made ones; a whole node drag reverses as a single undo step.
- **Guarded exits.** Closing with unsaved changes asks Discard / Save & Close; a browser-refresh guard backs it up.
- **Validation at the right moment.** Save with missing required global fields → the builder navigates you to the Workflow tab, flips the rail to Global Settings, and lights the exact fields inline. No error toasts pointing at nothing.

---

## Workflow

The end-to-end user journey the builder supports:

1. **Open an agent** → land on the Workflow tab; the flow loads at its saved viewport, exactly where you left it.
2. **Compose** → drag node types (or healthcare Components) onto the canvas; drop where you point.
3. **Write the conversation** → click a node (the canvas zooms and centers on it), edit its prompt and per-node guardrails in the rail.
4. **Branch** → add prompt or equation transitions; drag from a transition's handle to its target node; reorder to set priority.
5. **Delegate** → optionally ask the Workflow Assistant to add/remove/rewrite nodes or regenerate a whole flow, then refine by hand.
6. **Configure globally** → identity, voice, speech, call handling, security fallbacks in Global Settings; audience, tone, and policies in Configure.
7. **Checkpoint** → Save creates a version; the version dropdown lets you compare and roll back.
8. **Verify** → Analytics tab for calls, outcomes, uptime, and the call log; return to step 2 to tune.

---

## After the workflow runs

The canvas answers what the agent is allowed to do. The next question is what a coordinator needs when the agent hands the work back. A useful handoff says what already happened, who owns the next step, and what remains unresolved.

![Three illustrative stages: define the agent’s boundary, identify the next owner, and pass the call context to staff.](/images/case-studies/agent-handoff-annotated.svg)

*Illustrative scenario, not a production screenshot.* In this example, an agent offers a follow-up visit. The person asks for staff, so the coordinator gets the context that the visit was offered but not booked. [Fold Health describes staff handoff and clinical review in its public AI agents overview](https://fold.health/platform/ai-agents/).

---

## Screens

| Screen | What it does |
|---|---|
| **Workflow canvas** | The main stage: palette + infinite canvas + contextual rail. Dotted background, smoothstep edges, minimap, zoom pill, version pill. |
| **Node card** | Colored type icon, name, prompt preview, transition rows with individual output handles, optional "Verified Node" badge. |
| **Node Settings rail** | Identity row with inline rename, prompt editor, transition manager (prompt & equation builders), guardrails, delete. |
| **Workflow Assistant rail** | Chat thread with typing indicator; commands mutate the canvas directly. |
| **Global Settings rail** | 10 collapsible configuration sections with required-field validation. |
| **Configure tab** | Section cards with completion badges: use case, personalization, policies, target population, knowledge base, communication. |
| **Analytics tab** | Stat cards, area charts, 24-hour uptime strip, billing report, call log with per-call goal detail. |
| **Version history** | Dropdown of saved versions with dates and a "Current" badge; click to restore. |
| **Unsaved-changes dialog** | Discard vs. Save & Close on exit. |

---

## Interactions

The details that make the canvas feel like a tool rather than a form:

- **Select vs. Pan modes** (V / H), mirroring Figma/Miro: in Select, left-drag draws a lasso and middle/right-drag pans; in Pan, left-drag pans. The cursor, the toggle pill, and the mode persist across reloads so the tool respects muscle memory.
- **Click a node → the camera comes to you.** Selection animates a fit-view onto that node (300ms), pairing the canvas focus with the settings panel opening.
- **Drag-to-drop precision.** Dropped nodes center under the cursor. That small fix (screen-to-flow coordinate math) removed a constant "why did it land over there?" irritation.
- **Multi-select and bulk delete.** Lasso or ⌘/Shift-click extends selection; Delete/Backspace removes all selected nodes and their edges (Start node is protected), with a toast confirming "3 nodes deleted."
- **Transition micro-interactions.** Rows drag-reorder with live drop-target highlighting; clicking an already-active row plays a short *shake*, a wordless "you're already here" that killed repeated dead clicks in testing.
- **Hover-to-learn palette.** Node types reveal a tooltip card (icon, colored title, one-line behavior description) after a 250ms intent delay, so new users learn the vocabulary in place without a docs detour.
- **Keyboard everywhere, safely.** ⌘Z/⌘⇧Z/Y, V, H, Enter-to-commit and Esc-to-cancel on rename (all suppressed while typing in inputs to avoid intercepting text edits).
- **Quiet status language.** Auto-save whispers; explicit saves toast with the new version number; destructive actions confirm through undo-ability rather than interrogation.

---

## Impact

The builder includes visible transitions and escalation paths, configurable agent behavior, version history and undo, and an analytics view in the same workspace. These are delivered capabilities, not evidence that clinical or business outcomes improved.

The React prototype and care-operations walkthroughs did provide design evidence. They informed visible transition rows, separate Select and Pan modes, and placing required-field feedback at save time. I do not report deployment counts, engineering hours saved, or clinical performance here.

---

## Learnings

1. **A good taxonomy is the interface.** Most of the builder's usability was decided before any screen was drawn by choosing 16 node types that map to how care teams *talk* about calls (talk / act / decide / protect). When the vocabulary is right, the canvas mostly explains itself.
2. **Put the logic on the card.** Early versions hid transitions inside the settings panel; flows read as mysterious spaghetti. Moving transition rows (with their own handles) onto the node card was the single biggest legibility win; branching became something you *see*, not something you audit.
3. **Two authoring levels beat one.** Natural-language conditions alone were too fuzzy for clinical thresholds; a rule builder alone intimidated non-technical users. Offering prompt *and* equation transitions let each user work at their own precision level without splitting the product.
4. **AI assist must go through the same door.** Making the Workflow Assistant emit ordinary canvas edits (visible, undoable, camera-followed) kept trust intact. An assistant that changed things invisibly would have poisoned confidence in the whole canvas.
5. **Prototype canvases in code.** Drag friction, zoom feel, and selection semantics are invisible in static mockups. Building the interaction model in the real stack surfaced a dozen fixes (drop-point math, drag-vs-click conflicts inside nodes, input-focus shortcut collisions) that no Figma prototype would have caught.
6. **Forgiveness is a system, not a feature.** Auto-save, versioning, deep undo, exit guards, and protected nodes only work because they were designed *together*; each covers a failure mode the others miss. Any one alone would still leave users afraid to touch a working flow.
7. **Validate at the moment of intent.** Yelling about empty required fields while someone is still exploring is noise; routing them to the exact field at the moment they try to save is help. Timing, not severity, is what makes validation feel respectful.

---

*Built with React 19, React Flow (@xyflow/react), Zustand, and the Fold Health design system (Inter typography, token-driven color, Solar linear iconography).*
