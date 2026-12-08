---
id: TASK-7.7
title: End a deck early and see the summary so far
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-7.4
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-66
parent_task_id: TASK-7
priority: high
type: feature
ordinal: 64000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to end my deck at any point, so that I can stop when I am short of time and still see how I did.

An 'End deck' control is available on every card and feedback screen of a deck. It ends the deck at once, with no confirmation, and shows the E07-S04 summary computed over the answered cards only. The deck record is set to status finished with its end time. Unanswered and pending retry cards are dropped and their boxes are unchanged.

## Requirements covered
- REQ-023 (Must): Decks — When the user starts a drill, the app shall deal a deck of the chosen size and end it with a summary.
- REQ-057 (Must): Stored deck record — When a deck starts, the app shall store a deck record on the device and update it when the deck ends.

Covers: REQ-023, REQ-057

Plan key: E07-S05 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a 20-card deck with 6 cards answered (5 Correct, 1 Wrong), When the learner picks "End deck", Then the summary shows at once with accuracy "83.3%", Correct 5 and Wrong 1, and no further card is dealt [REQ-023.3]
- [x] #2 Given a deck with 0 cards answered, When the learner picks "End deck", Then the summary shows accuracy "—" and all counts 0 [REQ-023.3]
- [x] #3 Given a deck ended by "End deck", When its deck record is read, Then its status is finished and its end time is set [REQ-057.2]
- [x] #4 Given a deck ended by "End deck" after 6 cards, When the schedules are read, Then only the 6 answered cards changed box or due time [REQ-023.3]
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
1. End deck button on deck card/feedback (Q-1), pinned top-right
2. useDeckRun endDeck: chain finished-record write after in-flight answer, noteDeck(null), drop pending retries
3. Summary count line (Q-3), heading unchanged (Q-2)
4. Acceptance tests (jsdom), deck-drill unit cases, locked re-pins, two sweep states, README
5. Gates

Full spec: doit/TASK-7.7/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-7.7/qa.md. Locked re-pins unlocked under owners TASK-6.11, 6.10, 2.2, 4.1, 6.1 and sweep owners.

Build: End deck button (Q-1), useDeckRun end() with chained finished-record write and in-flight answer handling (A-3), summary count (Q-3), acceptance + unit tests, locked re-pins, two sweep states, README; gate PASS.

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
Added an End deck button (top-right) to every Basic and Advanced deck card and feedback screen. It ends the deck at once, shows the TASK-7.4 summary over answered cards only (heading stays 'Deck complete', count answered / base + answered retries), and stores the record as finished with its end time. Unanswered and pending retry cards are dropped with no schedule writes. Verified: gates PASS, judge r1 PASS 11/11, Chromium and WebKit layout sweep and e2e pass, code and security review with no blockers. Review assumptions A-1..A-5 (0-answer figure, slot untouched, End pressed mid-save defers, endedAt, no gate). Four locked tests were re-pinned by value only (owners TASK-6.11, 6.10, 2.2, 4.1, 6.1). Risk: one MINOR duplicated handler in answer(), untracked.
<!-- SECTION:FINAL_SUMMARY:END -->
