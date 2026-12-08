---
id: TASK-9.8
title: Keep my best rank when my current rank drops
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-9.2
  - TASK-9.7
  - TASK-2.5
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-83
parent_task_id: TASK-9
priority: high
type: feature
ordinal: 74000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to see the highest rank I ever reached beside my current rank, so that a bad run does not erase what I achieved, while my current rank stays honest.

REQ-031.6: the current rank can drop when its rule stops being met; the highest rank ever reached is stored (REQ-043 store: highest rank reached, E02-S04) and shown beside the current rank wherever the rank is shown (Progress, and Home from E09-S08). After every answer the rank is re-evaluated and the stored best is raised when the current rank exceeds it. A progress reset clears it (E09-S12).

## Requirements covered
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-031 (Must): Readiness rank — The app shall compute the current rank as the highest rank whose rule is met, re-evaluated after every answer.

Covers: REQ-010, REQ-031

## Notes
Update the stored best in the same write as the answer record so a crash cannot leave them out of step.

Plan key: E09-S06 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the learner reached Regular and the last 100 Advanced cards then fall to 80.0%, When Progress opens, Then the current rank reads "Apprentice" and the best rank "Regular" is shown beside it [REQ-031.6]
- [x] #2 Given a stored best rank of Regular and a current rank of Apprentice, When the app is closed and launched again (e2e restart), Then Progress and Home still show best rank Regular [REQ-031.6]
- [x] #3 Given a stored best rank of Apprentice, When an answer makes the current rank Regular, Then the stored best rank becomes Regular straight after that answer [REQ-031.6]
- [x] #4 Given a stored best rank of Solid, When the current rank drops to Novice, Then the stored best rank stays Solid [REQ-031.6]
- [x] #5 Given a current rank of Apprentice and a best rank of Regular, When Home opens, Then it shows rank Apprentice with best rank Regular beside it [REQ-031.6, REQ-010.2]
- [x] #6 Given a fresh install, When Progress opens, Then the current rank and the best rank both read "Novice" [REQ-031.6, REQ-031.1]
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
1. ProgressStore.addAnswer(record, highestRank?): one transaction over answers+progress, keeps the higher best (memory store too); parseRankId/higherRank
2. Provider: session best (seeded max(stored, current)), bestAfter(record); deck-run and LessonPractice pass it in their write step
3. Home and Progress: 'Current rank: X · Best: Y' (Q-2)
4. Tests (store, acceptance, unit), App.test.tsx re-pin, sweep state with reload (AC#2), README; gates

Full spec: doit/TASK-9.8/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-2 auto-accepted (recommended), see doit/TASK-9.8/qa.md. Q-1 is a persisted-format decision (reuses progress/highestRank slot, no DB bump) — flagged for user review. Security review will run (storage writes).

Build: addAnswer(record, highestRank?) one transaction over answers+progress (IDB + memory), parseRankId/higherRank, session best + bestAfter, deck-run/LessonPractice pass best, Home/Progress 'Current rank: X · Best: Y', tests, App.test.tsx re-pin, sweep state with reload, README; gate PASS.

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
Shows the best rank beside the current rank on Home and Progress ('Current rank: X · Best: Y'). The best is stored in the existing progress/highestRank slot as a rank id, in the same transaction as the answer record, and is never lowered. Verified: judge round 1 PASS 9/9, e2e in Chromium 320 and WebKit 375 with a reload, axe 0 violations, gates PASS. Review: no blocking findings. Please review Q-1 (persisted format: reused slot, no DB bump, existing users seeded in memory) and Q-2 (wording), both auto-accepted, plus A-1 to A-5. Risks: A-2 and A-3 have no repo test; scope 821/800 lines.
<!-- SECTION:FINAL_SUMMARY:END -->
