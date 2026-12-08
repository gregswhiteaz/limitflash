---
id: TASK-10.1
title: Start a Focus drill dealt only from my chosen seat group and level
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-10.7
  - TASK-2.5
  - TASK-5.7
  - TASK-5.10
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-96
parent_task_id: TASK-10
priority: high
type: feature
ordinal: 98000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to drill Advanced cards dealt only from my chosen Focus filter, so that I can target my weak areas on purpose.

The learner starts the drill from the chooser (E10-S07) with a seat group (Any, Early, Middle, Late, Blinds) and a level (Any unlocked level, or one unlocked level 1-6; levels from E05-S06 over the stored answer history). Focus cards are Advanced cards (E05-S08..S10 screen) dealt by E05-S07's dealer restricted to drillable spots in the chosen group and level. Answer records have mode Focus (E01-S10). Disabled locked levels and "No spots" combinations are E10-S06; Focus decks (size, record, summary) are E07; Focus counting toward accuracy, levels, mastery and rank is E09 (REQ-020.4). Fit: e2e drills "Late + Level 2" and every card is a CO or BTN limpers spot.

## Requirements covered
- REQ-020 (Should): Focus drill — When the user starts a Focus drill, the app shall deal Advanced cards only from the chosen seat group and situation level.
- REQ-042 (Must): Stored answer record — When a card is answered, the app shall store an answer record on the device.

Covers: REQ-020, REQ-042

## Notes
Add an optional {group, level} filter to E05-S07's dealer rather than a second dealer, so drillable-spot and level rules stay in one place. Drillable spots per group and level (chart v1): L1 unopened UTG..SB; L2 limpers UTG+1..BB; L3 raise UTG+1..BTN; L4 raise-and-calls MP..BTN; L5 re-raise all 9 + re-raise-not-mine MP..BB; L6 blind-defence(-early) SB, BB.

Plan key: E10-S05 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given levels 1 and 2 are unlocked, When the learner starts a Focus drill with Late and level 2 (e2e), Then every card dealt is a CO limpers or BTN limpers spot and its seat reads "CO (Late)" or "BTN (Late)" [REQ-020.1]
- [x] #2 Given levels 1 to 3 are unlocked and a fixed seed, When 10,000 Focus cards are dealt for Early with Any unlocked level, Then every card is a UTG or UTG+1 spot in unopened, limpers or raise, each of UTG unopened, UTG+1 unopened, UTG+1 limpers and UTG+1 raise occurs, and none is UTG raise [REQ-020.1]
- [x] #3 Given only level 1 is unlocked and a fixed seed, When 10,000 Focus cards are dealt for Blinds with Any unlocked level, Then every card is the SB unopened spot [REQ-020.1]
- [x] #4 Given levels 1 and 2 are unlocked and a fixed seed, When 10,000 Focus cards are dealt for Any group with Any unlocked level, Then every card is an unopened or limpers spot and every seat group occurs [REQ-020.1]
- [x] #5 Given a Focus drill on Middle and level 1, When the learner answers a card, Then the stored answer record has mode Focus and the card's spot [REQ-042.1]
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
1. Map chooser filter onto the existing dealer SpotFilter; dealable check for Start
2. FocusDrill: Start button (disabled when no dealable spot); swaps to Focus card/feedback stream reusing AdvancedCardView/AdvancedFeedback; records mode focus, deckId focus-<startedAt>-<seed>, saved in background
3. 10,000-deal acceptance tests (ACs 2-4); happy-dom record test (AC#5); re-pin Q-5
4. Three sweep states incl. AC#1 Late + Level 2 journey with stored-record readback; README

Full spec: doit/TASK-10.1/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-5 auto-accepted (recommended), see doit/TASK-10.1/qa.md.

Build: Start button (disabled when no dealable spot), Focus card/feedback stream on the existing dealer filter, focus records (deckId focus-<startedAt>-<seed>), 10k-deal acceptance tests, three sweep states incl. AC#1 journey. Fit 375x667: chooser 550.9, card <=594.9, feedback 559.4. Gate PASS.

Follow-ups: none created (owned by TASK-9.11, TASK-10.6, TASK-7.12; failed-save unit test below the value bar, behaviour verified by the judge).

Locked test FocusDrill.drill.acceptance.test.tsx re-pinned by TASK-7.12 Q-8 (auto-accepted): deckId regex now deck-<startedAt>-<seed>, plus equality with the stored deck record id; nothing dropped.

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3 (auto-accepted): FocusDrill.drill.acceptance.test.tsx:105-109 re-pinned — Level 2 is disabled while locked (click ignored, Any stays checked, Start enabled); disabled-Start case moved to TASK-10.6 SPEC-04; no assertion dropped.

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Focus chooser now has a Start button that runs a drill dealt only from the chosen seat group and level, storing each answer with mode focus. Verified by 10,000-deal acceptance tests, happy-dom tests, e2e Late+Level 2 (12 cards all CO/BTN limpers), layout sweep at 375x667, green CI; judge PASS round 1, reviews 0 blocking. Review assumptions A-1..A-6 (no route, no unlock notice, background save, no storage outside gate). Risks: Focus answers do not yet count toward mastery or rank (TASK-9.11); disabled Start for no-spot combos is a stopgap until TASK-10.6; deckId format noted on TASK-7.12.
<!-- SECTION:FINAL_SUMMARY:END -->
