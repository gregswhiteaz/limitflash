---
id: TASK-9.9
title: See what I need for the next rank
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-9.3
  - TASK-9.8
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-85
parent_task_id: TASK-9
priority: high
type: feature
ordinal: 75000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to see each condition of the next rank with my current value, so that I know exactly what to practise to move up.

REQ-031.7: Progress shows, for the next rank (the rank above the current rank), each condition with its current value. Conditions per rank are the REQ-031 rules (E09-S04/S05): Apprentice: Basic accuracy over the last 100 Basic cards (>= 85.0%) and Basic cards answered (>= 100). Regular: Apprentice met, levels 1-3 unlocked, Advanced accuracy over the last 100 Advanced cards (>= 85.0%). Solid: Regular met, all 6 levels unlocked, Advanced accuracy over the last 200 (>= 90.0%). Casino-ready: Solid met, Advanced accuracy over the last 200 (>= 95.0%), situations present in the last 200 (8 of 8), Major errors in the last 100 Advanced cards (0). Accuracy values use E01-S09 formatting.

## Requirements covered
- REQ-031 (Must): Readiness rank — The app shall compute the current rank as the highest rank whose rule is met, re-evaluated after every answer.

Covers: REQ-031

## Notes
Exact wording and layout of the condition rows is negotiable; the values and thresholds are not.

Plan key: E09-S07 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a fresh install, When Progress opens, Then the next rank is Apprentice with the conditions Basic accuracy over the last 100 cards: "—" (needs 85.0%) and Basic cards answered: 0 (needs 100) [REQ-031.7]
- [x] #2 Given a current rank of Apprentice, levels 1 and 2 unlocked and the last 100 Advanced cards at 80.0%, When Progress opens, Then the next rank is Regular with the conditions Apprentice met: yes, levels 1 to 3 unlocked: no (2 of 3), and Advanced accuracy over the last 100 cards: 80.0% (needs 85.0%) [REQ-031.7]
- [x] #3 Given a current rank of Regular, 5 levels unlocked and the last 200 Advanced cards at 88.0%, When Progress opens, Then the next rank is Solid with the conditions all 6 levels unlocked: no (5 of 6) and Advanced accuracy over the last 200 cards: 88.0% (needs 90.0%) [REQ-031.7]
- [x] #4 Given a current rank of Solid with the last 200 Advanced cards at 93.5% covering 7 of 8 situations and 1 Major error in the last 100, When Progress opens, Then the next rank is Casino-ready with Advanced accuracy over the last 200 cards 93.5% (needs 95.0%), situations 7 of 8 (needs 8) and Major errors in the last 100: 1 (needs 0) [REQ-031.7]
- [x] #5 Given a current rank of Apprentice and a best rank of Solid, When Progress opens, Then the conditions shown are those of Regular [REQ-031.7]
- [x] #6 Given a current rank of Casino-ready, When Progress opens, Then it shows "Top rank reached" instead of next-rank conditions [REQ-031.7]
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
1. src/core/rank/next-rank.ts: nextRankRule, conditionText, TOP_RANK_TEXT over evaluateRank
2. NextRank component in Progress Rank section (Q-1..Q-3); Progress uses evaluateRank once
3. Acceptance + unit tests (AC#1-6, raw-ratio edge), additive sweep checks + fixture state, README; gates

Full spec: doit/TASK-9.9/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-9.9/qa.md. Q-3 resolves AC#2 vs AC#3/#4: rule rows shown for every rank.

Build: next-rank.ts (nextRankRule, conditionText, TOP_RANK_TEXT), NextRank in Progress Rank section, Progress uses evaluateRank once, tests, additive sweep checks + fixture state, README; gate PASS.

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
Progress now shows the next rank above the current rank with one row per condition (value, threshold, met/not-met mark), or 'Top rank reached' at Casino-ready. Pure module next-rank.ts plus NextRank component; no change to rank rules. Verified: npm test, lint, typecheck pass; judge round 1 PASS 10/10 with independent seeded histories; sweep in Chromium (320, 1024) and WebKit (320), axe 0 violations. Review assumptions A-1..A-4 and Q-3 (rule rows shown for every rank, AC#3/#4 read as partial lists). No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
