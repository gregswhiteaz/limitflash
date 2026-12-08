---
id: TASK-8.4
title: View all 169 hands coloured by tier
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T15:09:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-8.1
  - TASK-1.3
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-75
parent_task_id: TASK-8
priority: high
type: feature
ordinal: 69000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want a Tiers view of the 169 hands coloured by their Basic tier, so that I can study the tiers my Basic drill grades me on.

A 'Tiers' view in the chart viewer shows the 13x13 grid of 169 hands, each cell coloured by its tier (E01-S03), with a legend of the five tiers and their one-line definitions: Premium "re-raises even an early raise", Strong "opens from under the gun", Playable "opens from the middle seats", Speculative "plays only from late seats or behind limpers", Trash "folds everywhere". Tiers must also be conveyed by text, not colour alone: each cell shows a visible tier number 1-5 (1 = Premium ... 5 = Trash, the Basic keyboard shortcuts) beside the hand class, and its accessible name includes the tier name; the legend pairs each number with its tier.

## Requirements covered
- REQ-004 (Must): Tiers derived from the chart — The app shall assign each of the 169 hand classes exactly one tier computed from the chart by the rules in this requirement.
- REQ-029 (Must): Chart viewer — When the user opens Chart, the app shall show the 13×13 grid for a chosen seat and situation.
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.

Covers: REQ-004, REQ-029, REQ-046

## Notes
E06's Basic feedback tier grid (REQ-021.5) can reuse this view's grid.

Plan key: E08-S04 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the Chart screen, When the learner opens the Tiers view, Then a 13x13 grid of all 169 hands is shown with each cell coloured by its tier, for example AA Premium, 22 Speculative, 72o Trash [REQ-029.5]
- [x] #2 Given the Tiers view, When the cells are counted by tier, Then there are 6 Premium, 14 Strong, 21 Playable, 32 Speculative and 96 Trash [REQ-029.5]
- [x] #3 Given the Tiers view, When the legend is read, Then it lists 1 Premium, 2 Strong, 3 Playable, 4 Speculative and 5 Trash with their colours and the definitions "re-raises even an early raise", "opens from under the gun", "opens from the middle seats", "plays only from late seats or behind limpers" and "folds everywhere" [REQ-029.5, REQ-004.8]
- [x] #4 Given the Tiers view, When a cell is inspected, Then it shows a visible tier number beside the hand class (1 Premium, 2 Strong, 3 Playable, 4 Speculative, 5 Trash, matching the Basic shortcuts; for example AA 1, 22 4, 72o 5) and its accessible name includes the tier name, so the tier is not conveyed by colour alone [REQ-046.2, REQ-029.5]
- [x] #5 Given the Tiers view is shown, When the learner picks a seat and situation, Then the spot grid replaces it, and the Tiers view can be reopened [REQ-029.5]
- [x] #6 Given a focused cell in the Chart screen's selectable grid (ChartGrid from TASK-8.2), When the learner presses Alt+ArrowLeft, Cmd+ArrowRight or Ctrl+Enter, Then the key is not default-prevented (browser back/forward still work), the active cell does not move and nothing is selected [REQ-046.3]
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
1. tierNumber/tierGrid in tier.ts
2. TierGrid component (reuses chart-grid classes, optional highlight; reusable by TASK-6.7); ChartGrid exports GridHead
3. Chart: Tiers toggle (Q-1), legend + tier tokens (Q-2, Q-3); seat/situation change returns to spot grid
4. ChartGrid ignores Alt/Meta keys, Ctrl only for Home/End (AC#6, A-4)
5. Tests, one sweep state, README; gates; push branch so CI (Linux fonts) proves 320 px cells unclipped

Full spec: doit/TASK-8.4/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC added from TASK-8.2 follow-up (doc-73): ChartGrid onKeyDown must ignore keys with Alt/Meta (code review MINOR ChartGrid.tsx:62, judge J-1-01).

Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-8.4/qa.md. Q-2 adds five tier colour tokens (listed for user review). Data verified: tier counts 6/14/21/32/96 and TIER_DEFINITIONS match the ACs.

Build: tierNumber/tierGrid, TierGrid (inert, optional highlight), Tiers toggle + legend + 5 tier tokens, ChartGrid ignores Alt/Meta and Ctrl except Home/End, sweep state, README; gate PASS. Deviation from A-2 (reversible): Tiers grid font is clamp(0.5rem, 2.4vw, 0.875rem) = 8 px at 320 so hand + tier number keep ~2.9 px spare (9 px left <1 px on macOS).

Pending user review (not a task): legibility of the 8 px Tiers grid font at 320 px (J-1-01); Q-2 tier colours.

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).

TASK-3.14: re-pin the Trash definition to 'folds outside the big blind' (user decision TASK-3.13 Q-1); string swap only, assertion count unchanged (user-approved in TASK-3.13).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added a Tiers view to Chart: 13x13 grid of 169 hands coloured by tier with number and legend; reusable TierGrid (optional highlight) for TASK-6.7. ChartGrid now ignores Alt/Meta and Ctrl combos except Home/End (TASK-8.2 follow-up, AC#6). Verified: judge round 1 PASS 10/10, 665 unit tests, 428 e2e, CI green, axe 0 violations, contrast 5.47-13.82. Review: Q-2 adds five new tier colour tokens; A-2 deviation: 8 px font at 320 px instead of 9 px (ask user to check legibility on small phones). Not tested in repo: selection kept across Tiers view (A-5).
<!-- SECTION:FINAL_SUMMARY:END -->
