---
title: Fold Rule Builder
tagline: "A no-code workflow canvas for care teams, with a preview before a rule is enabled."
period: Apr 2024 – Present
role: Lead product designer, with two engineers
tags: ["Product design", "No-code", "Healthcare", "Visual editor"]
hero: /images/case-studies/fold-rule-builder-annotated.svg
photos:
  - src: /images/projects/rule-builder-canvas.webp
    caption: "The canvas: branchable, undoable, keyboard-navigable."
    aspect: 14 / 9
  - src: /images/projects/rule-builder-trigger.webp
    caption: Trigger configuration. A view of the trigger setup.
    aspect: 14 / 9
order: 6
idea: "Build rules around familiar events, decisions, and follow-up steps instead of asking care teams to configure an engineering tool."
problem: "Care teams repeated coordination tasks, but the available automation tools assumed the person building a rule was a developer."
solution: "Readable triggers and actions, visible branches, undo, and a simulator to preview expected behavior before enabling a rule."
whyUnique: "Pilots made branching a default, while the simulator gave teams a way to inspect what a rule would do before turning it on."
---

## Overview

I led product design with two engineers for a no-code builder that care teams could use to automate repeat work. A rule reads from trigger to action, with branches for cases that need a different response. Each node summarizes its purpose so a reviewer does not have to open it to follow the rule.

*Conceptual reconstruction with fictional data, not a production screenshot. The preview illustrates the decision to show expected behavior before a rule is enabled.*

## Design decisions

1. **Start with the event the caregiver recognizes.** Use triggers, decisions, and actions rather than exposing the engine's configuration model.
2. **Make branching a normal step.** In pilots, care teams regularly needed different next steps depending on a note or flag. Branching moved from a power feature into the basic flow.
3. **Preview before enabling.** The simulator shows what the rule is expected to do over the next 24 hours. Undo supports correction during authoring; the preview helps users review expected behavior before enabling it.

## How it shipped

The Rule Builder rolled out from pilot clinics to general availability. Shadowing and pilot feedback informed changes to branching and control labels. This case describes the rollout and design changes; it does not report adoption or time savings.

[See how Agent Builder made conversational branching reviewable](/case-studies/agent-builder)
