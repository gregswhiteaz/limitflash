---
id: TASK-8.3
title: Read the chart's justification for a spot
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-8.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-74
parent_task_id: TASK-8
priority: high
type: feature
ordinal: 68000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to read why the chart plays a spot the way it does, so that I learn the reasoning, not just the answers.

Each spot in the bundled chart has a justification text (the `justification` field of the spot in full-ring.json). It is shown under the grid and changes when another spot is picked.

## Requirements covered
- REQ-029 (Must): Chart viewer — When the user opens Chart, the app shall show the 13×13 grid for a chosen seat and situation.

Covers: REQ-029

Plan key: E08-S03 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the CO limpers grid, When it is shown, Then the CO limpers justification text from the bundled chart appears under the grid, starting "In the cutoff, with only the button and blinds behind" [REQ-029.4]
- [x] #2 Given the CO limpers grid is shown, When the learner picks UTG unopened, Then the text under the grid changes to the UTG unopened justification [REQ-029.4]
- [x] #3 Given all 47 drillable spots, When each is shown, Then each has a non-empty justification text read from the bundled chart [REQ-029.4]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #2 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #3 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #4 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #5 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #6 No new request to another origin is added [REQ-049.1]
- [x] #7 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #8 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. ChartSpot.justification + parseChart check + spotJustification (D-1)
2. Chart screen: section 'Why this range' after the grid (Q-1, D-2)
3. Acceptance (47-spot loop vs raw JSON) + unit tests, one sweep state, README
4. Gates

Full spec: doit/TASK-8.3/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1 auto-accepted (recommended), see doit/TASK-8.3/qa.md. Data verified: all 52 spots have a non-empty justification.

Build: ChartSpot.justification + parse check + spotJustification, 'Why this range' section under the grid (Q-1), tests, one sweep state (pure additions incl. 2 imports and a constant), README; gate PASS.

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Chart screen now shows the spot's justification from full-ring.json under the grid, headed "Why this range"; the parser keeps and validates `justification`, with a `spotJustification` lookup. Verified: judge r1 PASS 6/6, e2e in Chromium and WebKit, all 47 spots match the raw JSON, axe 0 violations. Review: 1 NIT. Assumptions to review: A-1 no aria-live, A-2 single paragraph, A-3 simple styling. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
