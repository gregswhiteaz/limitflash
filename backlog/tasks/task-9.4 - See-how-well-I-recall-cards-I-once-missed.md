---
id: TASK-9.4
title: See how well I recall cards I once missed
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-9.1
  - TASK-7.5
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-79
parent_task_id: TASK-9
priority: high
type: feature
ordinal: 59000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to see my accuracy on the first review of cards I got wrong, so that I know whether my mistakes stop repeating (G-3).

REQ-030.7: Progress shows "Missed-card recall": accuracy on the first scheduled review of each card after it was answered Wrong, excluding retry cards, with the number of reviews it is based on. A card is a hand class (Basic) or a hand class in a drillable spot (Advanced). For each non-retry Wrong answer of a card (time-outs count as Wrong), its first review is the next non-retry answer of the same card. Accuracy uses E01-S09 (one decimal, Acceptable count beside it, "—" over zero). Retry records (E07-S06) are neither Wrong events nor reviews. Lesson practice answers (mode Lesson) are Wrong events (a lesson card answered Wrong counts) but never reviews; the review is the card's next non-retry drill answer (REQ-014.3). REQ-030.9: the figure is shown with its 80% target and marked "Target met" (accuracy >= 80.0%, raw ratio) or "Below target". With 0 reviews the figure reads "—" and no target mark is shown.

## Requirements covered
- REQ-030 (Must): Progress screen — When the user opens Progress, the app shall show accuracy by mode, seat group and level, the levels unlocked and the rank.

Covers: REQ-030

## Notes
Pure function over the answer history in time order, keyed by card identity (hand class, or hand class + spot).

Plan key: E09-S03 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given AKo (Basic) answered Wrong and later answered Correct, and 72o (Basic) answered Wrong and later answered Wrong, When Progress opens, Then Missed-card recall reads "50.0%" with "0 Acceptable" based on 2 reviews [REQ-030.7]
- [x] #2 Given a card answered Wrong whose retry card in the same deck was answered Correct and which has not been answered since, When Progress opens, Then Missed-card recall reads "—" based on 0 reviews [REQ-030.7]
- [x] #3 Given a card answered Wrong, then Correct, then Correct again, When Progress opens, Then Missed-card recall is based on 1 review [REQ-030.7]
- [x] #4 Given a card answered Wrong, then Wrong, then Correct, When Progress opens, Then Missed-card recall reads "50.0%" based on 2 reviews [REQ-030.7]
- [x] #5 Given KQo in LJ unopened answered Wrong and later KQo in CO unopened answered Correct, When Progress opens, Then Missed-card recall is based on 0 reviews [REQ-030.7]
- [x] #6 Given one card answered Wrong whose first review is Acceptable and another card that timed out whose first review is Correct, When Progress opens, Then Missed-card recall reads "100.0%" with "1 Acceptable" based on 2 reviews [REQ-030.7]
- [x] #7 Given 10 first reviews of missed cards with 8 Correct, When Progress opens, Then Missed-card recall reads "80.0%" with the target "80%" and is marked "Target met"; and with 7 Correct of 10, Then it reads "70.0%" and is marked "Below target"; and with 0 reviews, Then it reads "—" with no target mark [REQ-030.9]
- [x] #8 Given AKo answered Wrong as a lesson practice card, then answered Correct as a lesson practice card, then answered Wrong in a Basic deck, When Progress opens, Then Missed-card recall reads "0.0%" based on 1 review [REQ-030.7]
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
1. src/core/recall/recall.ts: pure missed-card recall over full history (cardKey identity, retry skipped, lesson Wrongs count, each answer at most one review)
2. Progress: 'Missed-card recall' section after Mastery with figure and 80% target (Q-1)
3. Acceptance + unit tests (AC#1-8), 3 additive sweep expects, README; gates

Full spec: doit/TASK-9.4/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-2 auto-accepted (recommended), see doit/TASK-9.4/qa.md. First target display on Progress (80%).

Build: recall.ts (missedCardRecall, target mark), Progress 'Missed-card recall' section, tests, 3 additive sweep expects, README; gate PASS.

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
Added a Missed-card recall section to Progress (accuracy of the first review after each Wrong, review count, 80% target, Target met / Below target). It comes from a new pure module, src/core/recall/recall.ts, and stores nothing new. Verified: judge round 1 PASS 12/12, 3,000-history holdout matched an independent counter, Chromium end to end with axe at 0 violations. Review assumptions A-1 to A-5 (card key ignores mode; Focus counts; array order). Risk: no repo test for the raw-vs-rounded target edge, which the holdout covered. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
