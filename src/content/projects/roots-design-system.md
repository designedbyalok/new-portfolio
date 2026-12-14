---
title: Roots Design System
tagline: "One set of design tokens for Figma and React, with guidance for the teams building cloud-security products."
period: Oct 2021 – Jun 2023
role: Lead designer, in collaboration with the Banyan Cloud engineering team
tags: ["Design system", "Open source", "Figma + Code", "Enterprise"]
hero: /images/case-studies/roots-annotated.svg
photos:
  - src: /images/projects/roots-tokens.webp
    caption: The token system, generated from a single config, consumed by Figma and the React build.
    aspect: 14 / 9
  - src: /images/projects/roots-components.webp
    caption: A slice of the component library, paired with usage guidance.
    aspect: 14 / 9
external: https://zeroheight.com/390a61fea/p/195fc2-roots-design-system
order: 5
idea: "Give design and engineering the same token and component language, plus guidance on when to use it."
problem: "A Figma library could drift from implementation, while a React library alone would leave design decisions undocumented."
solution: "Pair a Figma library with React components, generate shared tokens from one configuration, and document how and when to use each component."
whyUnique: "Treat the system as a contribution workflow across design and engineering, rather than a gallery of parts."
---

## Overview

I led design for Roots with the Banyan Cloud engineering team while several security products were taking shape. The aim was practical: a designer and an engineer should be able to name the same token, use the same component defaults, and understand when to make an exception.

*Conceptual diagram, not a production screenshot. Figma and React share names and defaults; written guidance records the intent.*

## Design decisions

- **Keep the vocabulary aligned.** Start with shared tokens rather than asking each library to recreate them.
- **Document judgment, not just appearance.** Explain when to use a component, its states, and accessibility considerations.
- **Make adoption part of the work.** Treat the library as a maintained system with a design owner and an engineering contribution model.

## How it shipped

Roots was open-sourced as paired Figma and React artifacts with shared token configuration and component guidance. I was the design-side maintainer and worked with engineering on the contribution model. The useful lesson came after release: a quick component change in code does not mean every product surface is ready to adopt it. An instance count also cannot distinguish someone adopting the system from someone copying a component.

[Read the lessons from Roots](/blog/lessons-from-roots) · [See a system for six real workflows](/case-studies/worklists)
