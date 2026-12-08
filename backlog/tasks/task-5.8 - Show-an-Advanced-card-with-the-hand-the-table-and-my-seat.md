---
id: TASK-5.8
title: >-
  Drill an Advanced card in an unopened spot and see my hand, the table and my
  seat
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-5.1
  - TASK-1.6
  - TASK-1.10
  - TASK-2.9
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-33
parent_task_id: TASK-5
priority: high
type: feature
ordinal: 30000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to be dealt an unopened-spot Advanced card showing my hole cards on a 9-seat table with my labelled seat highlighted, so that I can start practising Advanced play at once and read the spot at a glance like at a real table.

First vertical Advanced slice (tracer bullet): the Advanced drill screen deals a card in an unopened spot (level 1, the only level a fresh learner has; the level-aware dealer arrives with TASK-5.7) and shows it. Dealing: a drillable unopened spot (UTG to BTN and SB; no BB unopened spot) from the 47 drillableSpots (TASK-1.6), a hand class, a concrete deal (suited: one suit; offsuit and pairs: two different suits; suits random) and the prior action (every seat before the learner folds), all through the seeded random source; the prior action is checked with the classifier (TASK-5.1). Model a prior action as an ordered list of {seat, kind: fold | limp | complete | call | raise | re-raise} so the diagram and text (TASK-5.9) read one structure. Display: two hole cards drawn in code by this story (it reuses E04's card drawing only if it already exists; there is no dependency on it), a 9-seat table diagram (UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB, BB) with the learner's seat highlighted, the dealer button on the BTN, SB and BB blinds posted, and the seat label '<seat> (<group>)' from TASK-1.10. Seat-label checks for seats this story does not deal (BB) use fixture cards. Prior-action markers and text are TASK-5.9; answer buttons TASK-5.10. e2e may open the drill route directly with a fixed seed (the Home entry is E02's). This story registers the Advanced drill in Home's route table (one registration; the route table itself is TASK-2.9's and is tested there with stubs).

## Requirements covered
- REQ-003 (Must): Seat groups — The app shall assign every seat to exactly one seat group and show it with the seat name.
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-016 (Must): Advanced card — While an Advanced or Focus deck is running, the app shall show each card as the hand, the table and the action before the user.
- REQ-017 (Must): Concrete prior action per situation — When the app builds an Advanced card, the app shall generate a random prior action that matches the card's situation.
- REQ-047 (Must): Screen sizes and browsers — The app shall work in Safari 17+ on iOS and macOS and in current Chrome on macOS at viewport widths 320–1440 px.

Covers: REQ-003, REQ-010, REQ-016, REQ-017, REQ-047

## Notes
TLH Trainer's table layout (limitholdem/src/ui) can guide the diagram; keep it compact so the card fits 375 x 667. If E04's code-drawn card exists when this is built, share it; otherwise build it here and E04 may reuse it.

Plan key: E05-S08 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the Advanced drill screen is registered in the route table, When Home opens, Then Advanced drill is listed after Basic drill and before Focus drill (REQ-010.1 order: Learn, Basic drill, Advanced drill, Focus drill, Chart, Progress, Settings), and picking it opens the Advanced drill screen from which the learner can return to Home [REQ-010.1]
- [x] #2 Given each drillable unopened spot (UTG to BTN and SB) and a fixed seed, When the Advanced drill deals 10,000 cards, Then every card's prior action has every seat before the learner folding and no seat limping or raising [REQ-017.1]
- [x] #3 Given a fixed seed, When 10,000 unopened Advanced cards are dealt, Then the classifier returns unopened for every card's prior action [REQ-017.9, REQ-017.1]
- [x] #4 Given a fixed seed, When 10,000 Advanced cards are dealt (property test), Then each deal has two distinct cards with the hand class's ranks, suited classes share one suit, offsuit classes and pairs have two different suits, and every suit occurs [REQ-016.1]
- [x] #5 Given an Advanced card for AKo dealt as Ah Kd in a CO spot, When the card is shown, Then exactly two hole cards Ah and Kd are drawn [REQ-016.1]
- [x] #6 Given an Advanced card in a CO spot, When the card is shown, Then the table diagram shows nine seats labelled UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB, BB, only the CO is highlighted as the learner's seat, the dealer button sits on the BTN, and the SB and BB show their posted blinds [REQ-016.2]
- [x] #7 Given fixture Advanced cards (fixed prior actions, not dealt by this story) in the UTG+1 unopened spot and the BB limpers spot, When each is shown in Chromium and WebKit, Then the learner's seat reads "UTG+1 (Early)" and "BB (Blinds)" respectively [REQ-016.3, REQ-003.2]
- [x] #8 Given a fixture Advanced card for each of the 9 seats (the BB one a fixture limpers card), When the card is shown, Then the seat label is "<seat> (<group>)" with the group from the seat-group mapping (for example "HJ (Middle)", "BTN (Late)") [REQ-016.3, REQ-003.2]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 An Advanced card with its hole cards and the table diagram fits a 375 x 667 viewport without vertical scrolling in Chromium and WebKit (the fit with answer buttons is checked in TASK-5.10) [REQ-047.3]
- [x] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #7 No new request to another origin is added [REQ-049.1]
- [x] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. SeatAction model + toClassifierActions; dealAdvancedCard over unopened spots
2. AdvancedDrill screen: hole cards, 9-seat table diagram (learner bottom centre, dealer button, blind chips, highlighted seat), 'Your seat' label
3. Route 'Advanced drill' as Home's third entry; locked-test add-only edits per Q-2
4. Tests: unit/component, one e2e journey, one layout-sweep state

Full spec: doit/TASK-5.8/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: SeatAction model, unopened Advanced deal, AdvancedDrill screen with 9-seat TableDiagram, Home entry #3, e2e journey + sweep state, locked-test add-only edits per Q-2, README; gate PASS (718 lines, 19 files)

Follow-ups (Step 6a): AC added to TASK-5.2 (rendered seat placement test).

TASK-5.4 Q-2 (auto-accepted): src/core/deal/advanced-card.test.ts unlocked to re-pin the unbuilt-situation assertion from CO limpers to BB blind-defence; no check removed.

TASK-5.5 Q-2 (auto-accepted): advanced-card.test.ts unlocked; the BB blind-defence no-random assertion now expects 'A random source is needed' (no-prior-action branch retired) and the test is renamed; no check removed.

TASK-6.2 (auto-accepted): e2e/layout-sweep.spec.ts unlocked for additive changes only (two waits + one new feedback state).

TASK-6.3 (auto-accepted): e2e/layout-sweep.spec.ts unlocked for one additive sweep state.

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

TASK-8.1 (autopilot): locked test re-pinned to include the new Chart activity entry; no assertion dropped.

TASK-9.1 (autopilot): locked test re-pinned to include the new Progress activity entry; no assertion dropped.

Locked test re-pinned by TASK-10.2 (auto-accepted): Settings added as Home entry 7; home-list assertions extended, none dropped.

Locked test touched by TASK-2.15 (auto-accepted): palette tokens; colour checks re-pinned to tokens with token-value assertions, or a test appended; nothing dropped.

Locked home-list test(s) re-pinned by TASK-10.7 (auto-accepted): Focus drill entry inserted after Advanced drill; no assertion dropped.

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
Added the Advanced drill: Home lists it third and opens a card in an unopened spot (UTG to BTN/SB) with two code-drawn hole cards, a 9-seat table with the learner's seat highlighted, dealer button, posted blinds and a '<seat> (<group>)' label. New pure modules seat-action.ts and advanced-card.ts (seeded deal, classifier reads unopened). Verified: 236 unit tests, 128 e2e passed, lint/typecheck clean, 99.6% coverage, branch CI green, judge PASS 17/17 incl. all 9 seats in Chromium and WebKit; review round 1 had no BLOCKER/MAJOR. Assumptions to review (auto-accepted): Q-1 table look and text (user-visible), Q-2 add-only edits to other stories' locked tests, A-1..A-9. Risk: deployed Home now shows Advanced drill with no answer buttons or next card until TASK-5.10. Follow-up: pin rendered seat positions in a test (AC on TASK-5.2).
<!-- SECTION:FINAL_SUMMARY:END -->
