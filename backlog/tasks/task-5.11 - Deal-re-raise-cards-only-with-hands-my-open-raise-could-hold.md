---
id: TASK-5.11
title: Deal re-raise cards only with hands my open-raise could hold
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-5.7
  - TASK-5.3
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-105
parent_task_id: TASK-5
priority: medium
type: feature
ordinal: 87000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want re-raise cards to hold only hands I would have raised with first, so that the spots stay realistic and I never defend a 72o I would not have opened.

For a re-raise card in UTG..BTN or SB, the hand class's chart action is raise in that seat's unopened spot. For BB re-raise, the hand's action is raise in the BB limpers spot. Applies only to the re-raise situation (not re-raise-not-mine). The reachable-hand rule is exposed as one function (seat -> hand classes that may appear in its re-raise spot) so E07's deck builder (E07-S13) picks new re-raise cards from the same set.

## Requirements covered
- REQ-018 (Should): Reachable hands in re-raise spots — When the app deals a re-raise card, the app shall deal only a hand that the user's earlier raise could have come from.

Covers: REQ-018

## Notes
A borderline cell whose action is raise counts as a raise (the rule reads the cell's action).

Plan key: E05-S11 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given each re-raise spot from UTG to BTN and SB and a fixed seed, When 10,000 re-raise cards are dealt, Then every hand class's action is raise in that seat's unopened spot [REQ-018.1]
- [x] #2 Given the BB re-raise spot and a fixed seed, When 10,000 cards are dealt, Then every hand class's action is raise in the BB limpers spot [REQ-018.2]
- [x] #3 Given the UTG re-raise spot, When 10,000 cards are dealt, Then 72o never appears and every hand class that raises in UTG unopened appears at least once [REQ-018.1]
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
1. reRaiseHands(seat, chart) in advanced-card.ts: raise cells of the seat's unopened spot (BB: BB limpers)
2. dealAdvancedCard picks re-raise hands from it (uniform over classes)
3. advanced-card.reachable.test.ts: 10k-deal checks per seat, BB, UTG 72o/coverage
4. Re-pin TASK-5.3 mirror test line; README sentence

Full spec: doit/TASK-5.11/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-5.11/qa.md. Deck builder filter stays with TASK-7.11 AC#6.

Build: reRaiseHands(seat, chart) in advanced-card.ts; re-raise cards draw uniformly from it; 10k-deal acceptance tests; TASK-5.3 mirror line re-pinned; README sentence. Gate PASS.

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
Re-raise cards now draw their hand uniformly from reRaiseHands(seat): the hands that raise in that seat's unopened spot (BB: BB limpers). Re-pinned the TASK-5.3 draw-order mirror; one README sentence. Verified: judge r1 PASS 8/8 incl. holdout seeds, review r1 no findings (security review skipped, pure logic), branch CI green. Review assumptions A-1..A-4 and Q-1..Q-3 (auto-accepted). Limitation: the deck builder still deals unfiltered re-raise hands until TASK-7.11 (AC#6), so routed Advanced/Focus decks change only then; lesson 6 practice changes now.
<!-- SECTION:FINAL_SUMMARY:END -->
