---
id: TASK-6.3
title: Read why the chart plays an Advanced hand this way
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-6.2
  - TASK-1.10
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-43
parent_task_id: TASK-6
priority: high
type: feature
ordinal: 50000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want a one-sentence reason in the feedback of every Advanced card, so that I remember the rule behind the play, not just the answer.

Pure template module: reason(spot, handClass, cell) -> sentence. The sentence names the situation, the seat, the chart action and the hand in words, for example "Facing a raise in HJ (Middle), re-raise with ace-king suited." The seat is always the exact seat with its REQ-003.2 label "<seat> (<group>)". Situation phrases cover all 8 situations (unopened, limpers, raise, raise-and-calls, re-raise, re-raise-not-mine, blind-defence-early, blind-defence); the action word fits the situation (raise vs re-raise; Check for the BB limpers call); hand in words: ranks spelled out plus suited/offsuit, pairs as "a pair of sevens" (TLH Trainer's hand names in limitholdem/src/advice/explain.ts; equivalents allowed). At most 200 characters, no empty or unfilled slot, for all 47 drillable spots x 169 hand classes. Shown in the feedback of every Advanced card.

## Requirements covered
- REQ-003 (Must): Seat groups — The app shall assign every seat to exactly one seat group and show it with the seat name.
- REQ-005 (Must): Legal answers per spot — The app shall offer in each Advanced card only the actions that are legal in its spot.
- REQ-021 (Must): Answer feedback — When the user answers a card, the app shall show the grade, the chart answer, a reason and the chart before the next card.
- REQ-022 (Must): Reason text — The app shall build each reason sentence from a template filled with the card's data.

Covers: REQ-003, REQ-005, REQ-021, REQ-022

## Notes
Keep the template module pure (REQ-048.1 lint rule) so the all-cells test is a fast unit test. Seat label from E01-S06; hand names can follow limitholdem/src/advice/explain.ts.

Plan key: E06-S04 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given AKs in HJ raise whose chart action is raise, When its reason is built, Then it is "Facing a raise in HJ (Middle), re-raise with ace-king suited." [REQ-022.1, REQ-003.2]
- [x] #2 Given each of the 8 situations, When a reason is built for one of its drillable spots, Then the sentence contains a phrase specific to that situation, the exact seat as its "<seat> (<group>)" label (for example "UTG+1 (Early)", "BB (Blinds)"), the chart action in words and the hand in words (for example "ace-king offsuit", "a pair of sevens" or equivalent) [REQ-022.1, REQ-003.2]
- [x] #3 Given 72o in BB limpers (chart call), When its reason is built, Then the action is named as check, not call [REQ-022.1, REQ-005.3]
- [x] #4 Given all 47 drillable spots x 169 hand classes, When every reason is generated, Then each is one sentence of 1-200 characters with no empty slot, no placeholder token, no "undefined", "null" or doubled space [REQ-022.3, REQ-021.3]
- [x] #5 Given an Advanced card is answered, When the feedback is shown, Then exactly one reason sentence for that card's spot and hand is shown [REQ-021.3]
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
1. Pure reason module: advancedReason(spot, hand, cell) and handWords(hand) with the approved situation phrases and action words
2. Feedback reason prop (inside the tappable block, in aria-describedby); AdvancedDrill passes the card's reason and hides the table once answered
3. Acceptance + all-cells tests; one additive layout-sweep state; README
4. Gates

Full spec: doit/TASK-6.3/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-6.2 spec: Advanced feedback is one row (grade badge + Continue) under the answered card and ends at ~647 px of 667 on the longest line. Adding a reason, chart grid or answer lines below will not fit 375x667; this story's spec must decide the layout (e.g. replace the answer row or a scrolling feedback panel).

Build: pure reason module (advancedReason, handWords); reason in Advanced feedback, table hidden once answered; additive sweep state; README; gate PASS

TASK-6.4 notes updated about the grid fit budget.

TASK-6.5: e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-6.6: e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

TASK-3.2: e2e/layout-sweep.spec.ts unlocked for additive lesson-practice states.

TASK-3.3: e2e/layout-sweep.spec.ts unlocked for one additive state.

TASK-6.11 Q-1 (auto-accepted): locked e2e click(s) right after Continue switched to press('Enter') so the answer tap guard adds no CI time; no assertion changed.

TASK-3.6: locked test(s) unlocked for lessons 2-3 (re-pins / additive sweep states); no check dropped.

TASK-3.7 Q-3 (auto-accepted): locked test(s) re-pinned for lessons 4-5 / real AdvancedFeedback sweep fixture; no assertion or state removed.

TASK-3.8 Q-2 (auto-accepted): locked test(s) re-pinned for lessons 6-7 (7-lesson list / fake no-practice lesson -> 99 / sweep states appended); no assertion or state removed.

TASK-7.3 (auto-accepted): layout-sweep gained 3 appended states (deck progress / deck complete); nothing removed.

TASK-3.5 (auto-accepted): layout-sweep gained the 'Home, Start here' state; nothing removed.

TASK-7.4 (auto-accepted): layout-sweep gained 2 deck-summary states; nothing removed.

TASK-7.5 (auto-accepted): locked test(s) re-pinned for the retry flag (record v2 / DB v2) and retry play order, or a sweep state appended; no assertion dropped (see doit/TASK-7.5/qa.md).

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
Advanced feedback now shows one reason sentence (situation, seat with group, chart action word, hand in words), e.g. 'Facing a raise in HJ (Middle), re-raise with ace-king suited.', built by the pure advancedReason in src/core/reason/reason.ts. The table diagram hides once a card is answered so the card fits 375x667 (491 px). Verified: npm test 81 files / 320 tests, lint and typecheck clean, e2e 164 passed / 0 failed (new sweep state in 6 projects), judge round 1 PASS. Review: assumptions Q-1 (table hides after answer, reason under badge row), Q-2 situation phrases and Q-3 action words (cap, complete, check) are user-visible wording, auto-accepted. Layout sweep was unlocked under 8 owners for one additive state. Follow-ups: TASK-6.4 notes on grid fit budget; README NIT not tracked.
<!-- SECTION:FINAL_SUMMARY:END -->
