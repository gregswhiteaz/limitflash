---
id: TASK-2.1
title: Open Home and start a Basic drill
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-06T07:45:00Z'
labels:
  - dream-limit-flash
milestone: m-0
dependencies:
  - TASK-1.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
parent_task_id: TASK-2
priority: high
type: feature
ordinal: 6000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to start a Basic drill from Home as soon as the app opens, so that I can drill the moment I launch LimitFlash.

Walking-skeleton Home: when the app opens it shows Home (REQ-010). Home's entries come from a route table (entry: id, label, path, order); in M1 only the Basic drill entry is registered, and the full ordered list comes in E02-S03. The Basic drill screen itself is built by E04 (same wave); here it is exercised through the route table, with a stub screen in tests. This story also creates the shared e2e helpers (axe scan, 320-1440 px scroll-width check) that later screens reuse. TLH palette and type (REQ-050.1) are E02-S15.

## Requirements covered
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.
- REQ-047 (Must): Screen sizes and browsers — The app shall work in Safari 17+ on iOS and macOS and in current Chrome on macOS at viewport widths 320–1440 px.
- REQ-049 (Should): Privacy — The app shall make no network request other than loading and updating its own files from its own origin.

Covers: REQ-010, REQ-046, REQ-047, REQ-049

## Notes
Use system fonts only (no web fonts). Keep the route table the single source for Home entries so each later screen adds one registration line.

Plan key: E02-S01 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given a first visit to the app, When it opens, Then Home is shown with the heading "LimitFlash" and one entry per activity registered in the route table (in M1 only Basic drill, registered by TASK-4.1; a stub screen in this story's tests) [REQ-010.1]
- [ ] #2 Given the Basic drill screen is registered in the route table (a stub screen in tests), When the learner picks Basic drill on Home, Then that screen opens and the learner can return to Home from it [REQ-010.1]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 The shared layout sweep exists (one e2e spec that visits every screen and stub state registered with it and runs the axe scan, the 320-1440 px scroll-width check and the 44 x 44 CSS px control check), and Home passes all three (zero axe violations in Chromium and WebKit; scroll width never exceeds viewport at 320, 375, 390, 1280 and 1440 px) [REQ-046.1, REQ-047.2]
- [ ] #2 An e2e that records every request while Home loads finds only requests to the app's own origin [REQ-049.1]
- [ ] #3 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #4 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #5 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #6 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #7 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #8 No new request to another origin is added [REQ-049.1]
- [ ] #9 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #10 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Route table (ROUTES, empty in production) + hash routing via useSyncExternalStore; shell-drawn Back to Home
2. Home: h1 + Activities nav of full-width >=44 px link rows, omitted when empty; layout CSS only
3. happy-dom component tests for pick-and-return with a stub table
4. e2e/layout-sweep.spec.ts: axe, scroll width 320-1440, 44 px controls, drill-card fit flag, same-origin requests; Home registered; self-test probes at 375x667 only

Full spec: doit/TASK-2.1/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: route table + hash routing, Home with Activities nav (empty in production), shell Back to Home, happy-dom component tests, shared layout sweep e2e (axe, 320-1440 scroll, 44 px, drill-card flag, same-origin) with Home registered; gate PASS. Recorded deviations: SPEC-12 probe fixtures gain <!doctype html> (quirks mode made the check unfailable); SPEC-13 probe uses port 65535 (WebKit drops bad port 9 before any request event).

Recorded deviation: Tooling run 47624180766 failed (sandbox copied app files one by one, missing new src/ui files); fix brief O-1 changes tests/tooling/support/sandbox.ts (TASK-1.1-owned, unlocked with reason) to copy src/ui and e2e/support.
<!-- SECTION:NOTES:END -->
