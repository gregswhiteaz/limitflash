---
id: TASK-9.11
title: Count Focus cards toward my levels, mastery and rank
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-10.1
  - TASK-7.12
  - TASK-5.6
  - TASK-9.5
  - TASK-9.4
  - TASK-9.3
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-113
parent_task_id: TASK-9
priority: medium
type: feature
ordinal: 100000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want my Focus drill answers to count as Advanced answers, so that targeted practice moves my levels, mastery and rank like any Advanced drill.

REQ-020.4: Focus cards count toward accuracy, levels, mastery and rank as Advanced cards. Focus answer records have mode Focus (E10-S05) and Focus decks are E07-S12. Every 'Advanced cards' selection becomes Advanced-or-Focus: level unlocking (E05-S06), Advanced overall, seat-group and level mastery (E09-S01), missed-card recall (E09-S03, a Focus card is the same card as the Advanced card for that hand and spot), rank rules (E09-S04/S05), the last-decks chart and decks finished (E09-S02). Retry-flagged Focus answers stay excluded, as do lesson practice answers (REQ-014.3).

## Requirements covered
- REQ-020 (Should): Focus drill — When the user starts a Focus drill, the app shall deal Advanced cards only from the chosen seat group and situation level.

Covers: REQ-020

## Notes
Change the shared 'Advanced answers' selector once rather than each consumer.

Plan key: E09-S11 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given only level 1 is unlocked and 50 level-1 answers of which 45 are Correct were all made in Focus drills, When levels are computed, Then level 2 unlocks [REQ-020.4]
- [x] #2 Given 6 Advanced answers in CO unopened and 6 Focus answers in BTN limpers, all Correct, When Progress opens, Then Advanced overall and Late read "100.0%" based on 12 cards and Level 2 shows "Not enough cards yet" [REQ-020.4]
- [x] #3 Given Apprentice is met, levels 1 to 3 are unlocked and the last 100 Advanced-type cards are 60 Advanced and 40 Focus answers with 85 Correct, When the rank is computed, Then it is Regular [REQ-020.4]
- [x] #4 Given KQo in LJ unopened answered Wrong in a Focus deck and later answered Correct in an Advanced deck, When Progress opens, Then Missed-card recall reads "100.0%" based on 1 review [REQ-020.4]
- [x] #5 Given 2 finished Advanced decks and 1 finished Focus deck, When Progress opens, Then the last-decks chart has 3 points and decks finished reads 3 [REQ-020.4]
- [x] #6 Given a Focus deck in which a retry card is answered Wrong, When levels, mastery and rank are computed, Then that retry answer is not counted [REQ-020.4]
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
1. mastery.ts advancedSpot accepts mode advanced or focus (shared selector)
2. Re-pin mastery/rank unit tests per Q-2
3. Acceptance tests for AC#1-6 (core + Progress)
4. README

Full spec: doit/TASK-9.11/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1, Q-2 auto-accepted (recommended), see doit/TASK-9.11/qa.md.

Build: isAdvancedCard/advancedSpot accepts focus; mastery and rank now count Focus answers; unit re-pins per Q-2; acceptance tests; README. Gate PASS.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Focus answers now count as Advanced cards in Advanced overall, seat-group and level mastery, and the rank pool (one-line widening of advancedSpot in mastery.ts; levels, recall and decks chart already counted them). Verified: judge r1 PASS 10/10 with holdout data; mutation check (revert fails 4 tests); branch CI green. Review r1: 1 NIT. Assumptions to review: A-1 to A-3, Q-1 (stored Focus answers count from next load, no notice, so mastery/rank/Best may change) and Q-2 (unit tests re-pinned, none dropped; owners TASK-9.1, 9.2, 9.3).
<!-- SECTION:FINAL_SUMMARY:END -->
