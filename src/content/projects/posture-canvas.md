---
title: Cloud Posture Canvas
tagline: "A cloud-security map that helps leaders spot a priority and lets engineers inspect the details."
period: Jan 2022 – Sep 2022
role: Lead designer, in close collaboration with the runtime-protection engineering team at Banyan Cloud
tags: ["Product design", "Data visualization", "Enterprise security"]
hero: /images/projects/posture-hero.webp
photos:
  - src: /images/projects/posture-map.webp
    caption: "The posture canvas: every node a resource, every edge a relationship."
    aspect: 14 / 9
  - src: /images/projects/posture-detail.webp
    caption: A drill-down on a single resource, with the remediation path highlighted.
    aspect: 14 / 9
order: 7
idea: "Use a topology map to orient people before asking them to read a long list of findings."
problem: "A findings table carried the details but made it hard to know where to start or which findings were connected."
solution: "Show cloud resources and relationships on a map. Keep the findings list beside it and offer a resource-level drill-down."
whyUnique: "The map and the list solve separate tasks: orientation first, then precise inspection."
---

## Overview

I led design with Banyan Cloud's runtime-protection engineers. The brief was to help a security leader spot where to look first, without taking away the detail an engineer needed to act.

## Design decisions

- **Map relationships, not just severity.** Resources are nodes and trust relationships are edges. Findings are attached to their resource, so the map shows what is connected instead of repeating a ranked list.
- **Keep the list.** Early reviewers preferred it for precise inspection. The final layout uses the map to orient people and the list to inspect findings.
- **Let the reader follow one issue.** Begin at an emphasized resource, inspect its relationships, and open the details to see the remediation path. Fast orientation was the goal, not a published benchmark.

## How it shipped

During an early review, an executive could point directly to the highlighted resource and identify where to start. That was qualitative evidence for the map as an entry point, not a timing study. The detailed findings list stayed alongside it for people who needed to investigate precisely.

[See the design system behind Banyan Cloud's products](/case-studies/roots-design-system)
