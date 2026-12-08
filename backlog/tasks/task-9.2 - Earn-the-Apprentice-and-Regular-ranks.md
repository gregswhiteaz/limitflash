---
id: TASK-9.2
title: Earn the Apprentice and Regular ranks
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
  - TASK-1.11
  - TASK-5.6
  - TASK-7.5
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-76
parent_task_id: TASK-9
priority: high
type: feature
ordinal: 57000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want my readiness rank computed from my recent accuracy, so that I see objectively how far my preflop play has come.

REQ-031: the current rank is the highest rank whose rule is met, re-evaluated after every answer. Novice: no rule (starting rank). Apprentice: accuracy >= 85.0% over the last 100 Basic cards, with at least 100 Basic cards answered. Regular: Apprentice met, levels 1-3 unlocked (E05-S06) and accuracy >= 85.0% over the last 100 Advanced cards. Accuracy is E01-S09; compare the raw ratio with the threshold, never the rounded figure. Retry records (E07-S06, REQ-023.5) and lesson practice records (mode Lesson, REQ-014.3) are excluded. Pure rank function over the answer history. This story shows the current rank on Progress; Solid and Casino-ready are E09-S05, the best rank E09-S06, next-rank conditions E09-S07, Home E09-S08. Unlocking level 3 needs 50 level-1 and 50 level-2 cards, so Regular always has at least 100 Advanced cards.

## Requirements covered
- REQ-031 (Must): Readiness rank — The app shall compute the current rank as the highest rank whose rule is met, re-evaluated after every answer.

Covers: REQ-031

## Notes
Keep the rank rules as data (rank, conditions) so E09-S07 can list each condition with its current value from the same evaluation.

Plan key: E09-S04 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a fresh install, When Progress opens, Then the rank reads "Novice" [REQ-031.1]
- [x] #2 Given 100 Basic answers with 85 Correct or Acceptable (85.0%), When the rank is computed, Then it is Apprentice; and with 84 of 100 (84.0%), Then it is Novice [REQ-031.2]
- [x] #3 Given 99 Basic answers, all Correct, When the rank is computed, Then it is Novice [REQ-031.2]
- [x] #4 Given 150 Basic answers whose earliest 50 are Wrong and whose last 100 have 85 Correct, When the rank is computed, Then it is Apprentice [REQ-031.2]
- [x] #5 Given 99 Basic answers all Correct, When the learner answers a 100th Basic card Correct in a deck, Then the rank computed straight after that answer is Apprentice and Progress shows "Apprentice" [REQ-031.2]
- [x] #6 Given 100 Basic answers with 84 Correct plus 5 retry-flagged Basic answers and 5 lesson practice Basic answers that are all Correct, When the rank is computed, Then it is Novice [REQ-031.2]
- [x] #7 Given Apprentice is met and levels 1 to 3 are unlocked, When the last 100 Advanced cards have 85 Correct or Acceptable, Then the rank is Regular; with 84 of 100, Then it is Apprentice; and with only levels 1 and 2 unlocked and 100 of 100, Then it is Apprentice [REQ-031.3]
- [x] #8 Given levels 1 to 3 are unlocked and the last 100 Advanced cards are all Correct but only 99 Basic cards are answered, When the rank is computed, Then it is Novice [REQ-031.3]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 Unit tests cover every threshold edge of Apprentice and Regular (84.9%/85.0%, 99/100 cards, level 3 locked/unlocked) [REQ-031.2, REQ-031.3]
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
1. src/core/rank/rank.ts: RANK_RULES as data, evaluateRank (per-condition values), rankOf; raw-ratio thresholds
2. Export mastery's Advanced selector (isAdvancedCard), shared by rank
3. Progress: Rank section (Q-1), computed per render (Q-3), no notice (Q-2)
4. Acceptance + unit tests (AC#1-8), README; gates

Full spec: doit/TASK-9.2/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-9.2/qa.md. No locked re-pins, no sweep change.

Build: rank.ts (RANK_RULES data, evaluateRank, rankOf, meetsPercent on raw ratio), isAdvancedCard export, Progress Rank section, tests, README; gate PASS. Deviations: data-part="rank" also used by PlayingCard, so tests scope to strong[data-part="rank"]; spec's 'levels [1,2,3]' with 100 BTN raises is really [1..4] (level 4 also unlocks) — rank outcomes unchanged, tests assert real values.

Follow-up: note added on TASK-9.7 (rank selector clash with PlayingCard data-part).

TASK-9.3 re-pinned rank.test.ts 'rank rules evaluate each condition…': expected RANK_RULES, RANKS and rule lists extended with Solid and Casino-ready. No assertion dropped.

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-9.11 Q-2 (auto-accepted): Focus answers now count as Advanced; this story's unit tests re-pinned (Focus noise records marked retry, isAdvancedCard(focus) expects true); no assertion dropped.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added a pure rank module (Novice, Apprentice, Regular) derived from stored answers and shown on Progress; nothing new is stored. Verified: judge r1 PASS 14/14, Chromium and WebKit e2e 12/12, 1,500-history holdout matched an independent rank, axe 0 violations. Assumptions to review: A-1..A-4, notably that Focus records are not in the rank's Advanced pool until TASK-9.11. Follow-up: the data-part="rank" collision with PlayingCard is noted on TASK-9.7.
<!-- SECTION:FINAL_SUMMARY:END -->
