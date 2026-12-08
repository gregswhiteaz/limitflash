---
id: TASK-4.1
title: Deal one Basic card with five tier answers
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-0
dependencies:
  - TASK-1.4
  - TASK-1.5
  - TASK-2.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-13
parent_task_id: TASK-4
priority: high
type: feature
ordinal: 8000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to name the tier of a Basic card dealt as two concrete hole cards, so that I practise recognising a hand's strength the way it looks at the table.

Walking-skeleton slice of the Basic drill screen (E02's Home links to it; E06 shows the feedback after the pick). A Basic card is one hand class shown as a concrete deal: two cards of the class's ranks with suits chosen at random through E01-S12's seeded random source. Suit rule: suited hands (AKs) share one suit; offsuit hands (AKo) and pairs (77) use two different suits. The five answers are Premium, Strong, Playable, Speculative, Trash in that order. No seat, table or prior action is shown on a Basic card. The pick is graded by E01-S04 against the hand's chart-derived tier (E01-S03). In M1 the card may show plain rank+suit text; the code-drawn card art comes in E04-S03.

## Requirements covered
- REQ-007 (Must): Grading a Basic answer — When the user picks a tier on a Basic card, the app shall grade it against the hand's tier.
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-015 (Must): Basic card — While a Basic deck is running, the app shall show each card as two hole cards and five tier answers.
- REQ-048 (Should): Testable pure logic — The app shall keep chart reading, tiers, grading, prior-action generation, scheduling, deck building, mastery and rank in pure modules with no DOM or storage imports.

Covers: REQ-007, REQ-010, REQ-015, REQ-048

## Notes
Write the deal as a pure function that takes E01-S12's seeded random source. Hand-class helpers: limitholdem/src/advice/hand-class.ts. Card model: limitholdem/src/engine/cards.ts.

Plan key: E04-S01 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the Basic drill screen is opened, When a card is dealt, Then exactly two hole cards are shown whose ranks match the card's hand class (for example a Q and a J for QJo) [REQ-015.1]
- [x] #2 Given the dealt hand class is suited (for example AKs), When the card is shown, Then both hole cards have the same suit [REQ-015.1]
- [x] #3 Given the dealt hand class is offsuit (for example AKo) or a pair (for example 77), When the card is shown, Then the two hole cards have different suits [REQ-015.1]
- [x] #4 Given a Basic card is shown, When the learner reads the answers, Then there are exactly five, in the order Premium, Strong, Playable, Speculative, Trash [REQ-015.2]
- [x] #5 Given the same seed twice, When one Basic card is dealt for the same hand class each time, Then both deals have identical suits, and the deal module makes no direct call to Math.random or crypto [REQ-048.3]
- [x] #6 Given a Basic card is shown, When the screen is inspected, Then no seat name, seat group, table diagram or prior action appears [REQ-015.3]
- [x] #7 Given a dealt AA card (tier Premium), When the learner picks Strong, Then the answer is graded Wrong and not Major against the Premium tier [REQ-007.3]
- [x] #8 Given the app's route table, When Home opens, Then Basic drill is registered as a Home entry at its REQ-010.1 position (in M1 it is the only registered activity), activating it opens the Basic drill screen with a dealt card, and the screen's back control returns to Home [REQ-010.1]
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
1. Pure card model (src/core/cards) + seeded basic deal (src/core/basic)
2. BasicDrill screen: two cards, five tier buttons, grade line; route /basic order 2
3. Remove TASK-2.2 stub; re-pin base-path journey to the real Basic drill
4. Register Basic states in the layout sweep; re-pin smoke/App tests
5. Sandbox copies src/core; coverage probe counts src/ui + src/core

Full spec: doit/TASK-4.1/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: pure card model + seeded Basic deal in src/core; BasicDrill screen (two cards, five tier buttons, grade line) at /basic; TASK-2.2 stub removed and base-path journey re-pinned to the real entry; Basic states in the layout sweep; sandbox copies src/core. Gate PASS (650 lines, 22 files). Branch CI 47629963218 and Tooling 47629963207 green on e528693. Builder also deleted the stale dist-e2e-stub/ output folder (untracked build output).

Step 6a: AC#13 added to TASK-4.2 (second-suit distribution). Not tracked: spec §10 grep self-contradiction (infra, no failure).

src/ui/BasicDrill.test.tsx unlocked for TASK-6.1 (feedback + Continue; re-pin, check count kept).

e2e/pages-base-path.spec.ts unlocked for TASK-6.1 (feedback + Continue; re-pin, check count kept).

e2e/layout-sweep.spec.ts unlocked for TASK-6.1 (feedback + Continue; re-pin, check count kept).

Locked test e2e/layout-sweep.spec.ts unlocked for TASK-2.9 Q-1 (append-only edit, auto-accepted in autopilot).

Locked test e2e/layout-sweep.spec.ts unlocked for TASK-2.7 (append-only: four sweep states + one import; auto-accepted in autopilot).

Locked test(s) unlocked by TASK-3.1 Q-3 (auto-accepted, autopilot): Learn added to production Home; append-only/count-update edits only, no assertion removed. See doit/TASK-3.1/qa.md.

Locked test src/ui/BasicDrill.test.tsx:125 unlocked by TASK-4.3 Q-3 (autopilot): the hole cards are now SVG, so 'no svg' became 'no img/canvas, and every svg inside a [data-card] card'. See doit/TASK-4.3/qa.md.

Locked test(s) unlocked by TASK-5.8 Q-2 (auto-accepted, autopilot): Advanced drill added to production Home; add-only edits, no assertion removed. See doit/TASK-5.8/qa.md.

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

TASK-7.7 Q-1 (autopilot): locked button-list test re-pinned by value only to include the new 'End deck' button; no assertion dropped.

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
Deals one Basic card (two text hole cards, five tier answers Premium..Trash) via a pure seeded deal in src/core/deal, a new Basic drill screen registered as the Home entry at /basic, and a one-line grade after a pick. The TASK-2.2 stub Basic drill was removed. The real entry proves the /limitflash/ base-path journey.
Verification: npm test 16 files/71 tests, 100% lines; e2e 54 passed/18 skipped; tooling 19 passed; judge round 1 PASS 18/18 on the production build with mutation checks all caught. Review r1 MAJOR (AC#6 text check missed words in their own element) was fixed strengthen-only; r2 clean.
Assumptions to review: A-1..A-8 (card model port, text cards with aria names, answers replaced by grade line, no colours, test props) and Q-1..Q-4 auto-accepted in autopilot (uniform 169 classes, text format, grade line wording, uniform suit draw). D-2 stub removal and D-5 sandbox/coverage change were orchestrator-accepted.
Follow-up: TASK-4.2 AC#2 does not pin the second suit's distribution (MINOR carried through review); add it there.
<!-- SECTION:FINAL_SUMMARY:END -->
