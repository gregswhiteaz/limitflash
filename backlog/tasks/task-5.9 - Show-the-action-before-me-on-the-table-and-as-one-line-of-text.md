---
id: TASK-5.9
title: Show the action before me on the table and as one line of text
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-5.8
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-34
parent_task_id: TASK-5
priority: high
type: feature
ordinal: 32000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to see what each player before me did, on the table diagram with a matching sentence, so that I know exactly which situation I am in before I answer.

Each prior action appears on its seat in the diagram as a marker (fold, limp, complete, call, raise, re-raise) and the whole action reads as one line of text. Following the requirement's example "MP limps, HJ limps. You're on the CO.", the chosen wording names the limps, completions, calls, raises and re-raises in acting order (folds are shown on the diagram only), with the learner's own action as "You raise", and ends "You're on the <seat>."; when every seat before the learner folded the text is "Folded to you. You're on the <seat>." The strings in the ACs below are the chosen wording and are binding for this story. The diagram and the text are both rendered from the same prior-action list (TASK-5.8's model). ACs use prior-action fixtures, so this story needs only the drill screen.

## Requirements covered
- REQ-016 (Must): Advanced card — While an Advanced or Focus deck is running, the app shall show each card as the hand, the table and the action before the user.

Covers: REQ-016

## Notes
The last AC can run as a component test plus one e2e card.

Plan key: E05-S09 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a CO limpers card where MP and HJ limped and UTG, UTG+1 and LJ folded, When the card is shown, Then MP and HJ show limp markers, UTG, UTG+1 and LJ show fold markers, and the text reads "MP limps, HJ limps. You're on the CO." [REQ-016.4]
- [x] #2 Given a CO raise-and-calls card where UTG raised, MP called and UTG+1, LJ and HJ folded, When the card is shown, Then UTG shows a raise marker, MP a call marker, the other seats before the CO fold markers, and the text reads "UTG raises, MP calls. You're on the CO." [REQ-016.4]
- [x] #3 Given an HJ re-raise card where the learner raised and the BTN re-raised, When the card is shown, Then the HJ shows the learner's raise marker, the BTN a re-raise marker, and the text reads "You raise, BTN re-raises. You're on the HJ." [REQ-016.4]
- [x] #4 Given an HJ re-raise-not-mine card where UTG raised and MP re-raised, When the card is shown, Then UTG shows a raise marker, MP a re-raise marker, and the text reads "UTG raises, MP re-raises. You're on the HJ." [REQ-016.4]
- [x] #5 Given a BTN unopened card, When the card is shown, Then every seat from UTG to CO shows a fold marker and the text reads "Folded to you. You're on the BTN." [REQ-016.4]
- [x] #6 Given a BB limpers card where UTG to BTN folded and the SB completed, When the card is shown, Then the SB shows a complete marker and the text reads "SB completes. You're on the BB." [REQ-016.4]
- [x] #7 Given prior-action fixtures covering all 8 situations, When each card is rendered, Then every seat with a non-fold marker has the same action in the text, and every action in the text has the matching marker on that seat [REQ-016.4]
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
1. Pure actionLine(prior, learner) in src/core/prior-action/action-line.ts
2. TableDiagram draws one action-word marker per prior action on its seat; AdvancedCardView renders the line below the table
3. ACTION_FIXTURES covering all 8 situations; unit + acceptance tests; one e2e journey (CO limpers)

Full spec: doit/TASK-5.9/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: actionLine pure function, per-seat action-word markers in TableDiagram, action line under the table, ACTION_FIXTURES (8 situations), unit/acceptance tests, one e2e journey, README; locked TASK-5.8 tests unchanged; gate PASS (~491 lines vs 420 budget, warn)

Follow-ups (Step 6a): none.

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
Each prior action on the Advanced card is now drawn as a marker (fold, limp, complete, call, raise, re-raise) on its seat, and the same list is written as one line below the table (new pure actionLine; markers and text come from one card.prior list so they can't disagree). Verified: 9 fixtures covering all 8 situations in DOM tests, unit tests, e2e limpers journey in Chromium and WebKit; build and fix gates PASS, branch CI green, judge round 1 PASS (14/14 SPEC, all ACs and DoD). Review: no BLOCKER/MAJOR, 2 NITs. Assumptions to review (auto-accepted, user-visible): Q-1 marker look (small action word in the seat box, no colour) and the line below the table; Q-2 wording "You're first to act. You're on the UTG." and lowercase "you" mid-line; A-1 to A-6 in the story doc. Risks: the app still deals only unopened cards, so other situations show only via fixtures until TASK-5.2 to 5.5; 491 changed lines vs 420 budget.
<!-- SECTION:FINAL_SUMMARY:END -->
