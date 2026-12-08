---
id: TASK-6.7
title: See the tier grid with my hand highlighted after a Basic answer
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-6.1
  - TASK-8.4
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-77
parent_task_id: TASK-6
priority: high
type: feature
ordinal: 70000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want the 13x13 tier grid with my hand's cell highlighted in Basic feedback, so that I see where my hand sits among all 169 hands.

Reuses E08-S04's Tiers grid: each cell coloured by tier and showing its tier number 1-5 (1 Premium, 2 Strong, 3 Playable, 4 Speculative, 5 Trash) beside the hand class, with the tier name in its accessible label. The hand's cell (the class, not the concrete suits) is highlighted with a non-colour marker.

## Requirements covered
- REQ-021 (Must): Answer feedback — When the user answers a card, the app shall show the grade, the chart answer, a reason and the chart before the next card.
- REQ-046 (Should): Accessibility — The app shall meet WCAG 2.1 AA on every screen.
- REQ-047 (Must): Screen sizes and browsers — The app shall work in Safari 17+ on iOS and macOS and in current Chrome on macOS at viewport widths 320–1440 px.

Covers: REQ-021, REQ-046, REQ-047

## Notes
Same shared grid component as E06-S06.

Plan key: E06-S07 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a Basic card for AhKd (AKo) is answered, When the feedback is shown, Then a 13x13 tier grid of 169 cells is shown with only the AKo cell highlighted [REQ-021.5]
- [x] #2 Given the Basic feedback tier grid, When its cells are read, Then each shows its tier number beside the hand class (for example AA 1, 22 4, 72o 5) on its tier colour, and the counts are 6, 14, 21, 32 and 96 for tiers 1-5 [REQ-021.5, REQ-046.2]
- [x] #3 Given the Basic feedback tier grid, When it is viewed in greyscale or read by a screen reader, Then each cell's tier is given by its number and accessible tier name and the highlighted cell by a non-colour marker and the words "your hand" [REQ-046.2]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 e2e: Basic feedback with the grid has no horizontal scroll at 320 px and passes axe in Chromium and WebKit [REQ-021.5]
- [x] #2 e2e: Basic feedback with the tier grid fits a 375 x 667 viewport without vertical scrolling in Chromium and WebKit [REQ-047.3]
- [x] #3 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #4 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #5 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #6 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #7 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #8 No new request to another origin is added [REQ-049.1]
- [x] #9 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #10 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. TierGrid compact prop (chart-grid-tiers-compact: stacked 8 px <560 px, one-line 12 px from 560 px)
2. BasicCardView: hide hole cards once answered; compact TierGrid with highlight below Continue (all Basic surfaces)
3. Re-pin BasicDrill.feedback.test.tsx (owners 6.1, 6.6); tests; one sweep state; README
4. Gates; push branch so CI (Linux fonts) proves the fit

Full spec: doit/TASK-6.7/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1 auto-accepted (recommended, option A), see doit/TASK-6.7/qa.md; 8 px legibility flag extends to Basic feedback (user review). TASK-6.8 note added (33 px headroom).

Build: TierGrid compact prop, Basic feedback hides hole cards and shows compact tier grid with hand highlighted below Continue, re-pin in BasicDrill.feedback.test.tsx, sweep state (tallest 626.4/667 on macOS), README; gate PASS.

Follow-up: created TASK-6.13 (compact highlight covers the 8 px hand text, J-1-01).

Locked sweep check re-pinned by TASK-6.13 Q-1 (auto-accepted): below 560 px the dealt cell is marked by two 3px bars (no outline); ring kept at 1280; no assertion dropped.

Locked sweep check re-pinned by TASK-6.14 Q-1 (auto-accepted): Basic compact-grid marker from 560px is now the two 3px bars (was the ring); no assertion dropped.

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
Basic feedback now shows the compact 169-cell tier grid below Continue, with the dealt hand class outlined and read as 'your hand'. Hole cards are hidden once answered. Below 560 px cells use 8 px two-line text (Q-1 A, auto-accepted). Verified: judge PASS 9/9, 681 unit tests, CI run 47861433297 green (e2e 434 passed), Chromium and WebKit, axe 0. Review: assumptions A-1..A-3 and the BasicDrill.feedback.test re-pin. Risk: J-1-01, the 3 px outline covers the top of the 8 px hand text below 560 px (follow-up). 33 px headroom noted on TASK-6.8.
<!-- SECTION:FINAL_SUMMARY:END -->
