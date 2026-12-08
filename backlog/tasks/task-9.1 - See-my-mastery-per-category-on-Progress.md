---
id: TASK-9.1
title: See my mastery per category on Progress
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-2.9
  - TASK-2.5
  - TASK-1.11
  - TASK-1.10
  - TASK-5.6
  - TASK-7.5
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-70
parent_task_id: TASK-9
priority: high
type: feature
ordinal: 56000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to see my recent accuracy per category on a Progress screen, so that I know honestly which parts of the chart I have mastered.

Ships the Progress screen and adds its Home entry (one registration in E02-S03's route table; REQ-010.1 order: Learn, Basic drill, Advanced drill, Focus drill, Chart, Progress, Settings). Mastery for a category (REQ-030.1) = accuracy (E01-S09: (Correct + Acceptable) / answered, one decimal, Acceptable count beside it, time-outs count as Wrong) over the category's last 50 answered cards, or all of them if fewer, shown with the number of cards it is based on. Categories (REQ-030.2): Basic, Advanced overall, Early, Middle, Late, Blinds (E01-S06 groups) and Level 1 to Level 6 (E05-S06 level table: 1 unopened; 2 limpers; 3 raise; 4 raise-and-calls; 5 re-raise and re-raise-not-mine; 6 blind-defence-early and blind-defence). Seat-group and level categories hold Advanced cards only. A category with fewer than 10 answered cards shows "Not enough cards yet" (REQ-030.3). The screen states "Progress is stored on this device only." (REQ-030.6). Answer records come from on-device storage (E02-S04). Retry-flagged records (E07-S06) are excluded from every mastery figure (REQ-023.5). Lesson practice answers (mode Lesson) are excluded from every mastery figure, like retries (REQ-014.3, E03). Focus records counting as Advanced is E09-S11 (M3). The screen also shows the warning "Safari can clear this data when the app goes unopened for weeks." (REQ-030.8) and which levels are unlocked (REQ-030 statement; E05-S06 levels). Answers are read through E07-S06's counted-answers selector.

## Requirements covered
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-030 (Must): Progress screen — When the user opens Progress, the app shall show accuracy by mode, seat group and level, the levels unlocked and the rank.

Covers: REQ-010, REQ-030

## Notes
Reuse E07-S06's shared 'counted answers' selector and extend it to drop mode Lesson as well as retry-flagged records (REQ-014.3); every Progress and rank figure uses it.

Plan key: E09-S01 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the Progress screen is registered, When Home opens, Then Progress is listed after Chart (and before Settings when Settings is registered), and picking it opens Progress, from which the learner can return to Home [REQ-010.1]
- [x] #2 Given a fresh install, When Progress opens, Then it lists the categories Basic, Advanced overall, Early, Middle, Late, Blinds and Level 1 to Level 6, every one shows "Not enough cards yet", and the screen states "Progress is stored on this device only." and "Safari can clear this data when the app goes unopened for weeks." [REQ-030.2, REQ-030.3, REQ-030.6, REQ-030.8]
- [x] #3 Given 60 Basic answers where the earliest 10 are Wrong and the last 50 are 45 Correct, 2 Acceptable and 3 Wrong, When Progress opens, Then Basic mastery reads "94.0%" with "2 Acceptable" and is based on 50 cards [REQ-030.1]
- [x] #4 Given 12 Advanced answers with 9 Correct and 3 Wrong, When Progress opens, Then Advanced overall reads "75.0%" with "0 Acceptable" and is based on 12 cards [REQ-030.1]
- [x] #5 Given 10 Advanced answers in LJ unopened, all Correct, and 10 Advanced answers in BB limpers, all Wrong, When Progress opens, Then Middle and Level 1 read "100.0%" based on 10 cards, Blinds and Level 2 read "0.0%" based on 10 cards, Advanced overall reads "50.0%" based on 20 cards, and Early, Late and Levels 3 to 6 show "Not enough cards yet" [REQ-030.1, REQ-030.2, REQ-030.3]
- [x] #6 Given 9 answered Basic cards, When Progress opens, Then Basic shows "Not enough cards yet"; and given a 10th answered Basic card, Then Basic shows a percentage based on 10 cards [REQ-030.3]
- [x] #7 Given 10 Basic deck answers all Correct plus 2 retry-flagged Basic answers and 5 lesson practice Basic answers, all Wrong, When Progress opens, Then Basic mastery reads "100.0%" based on 10 cards [REQ-030.1]
- [x] #8 Given levels 1 to 3 are unlocked, When Progress opens, Then it shows levels 1, 2 and 3 as unlocked and levels 4, 5 and 6 as locked [REQ-030.2]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 Mastery figures are a pure function of the answer history with unit tests for every category and the 10-card boundary [REQ-030.1, REQ-030.3]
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
1. Pure mastery module (categories, last-50 window, min 10) over countedAnswers
2. Progress screen (Q-1 table, Q-2 levels, Q-3 notices) + Progress route
3. Acceptance + unit tests, locked re-pins (Progress entry), one sweep state, README
4. Gates

Full spec: doit/TASK-9.1/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-9.1/qa.md. Re-pins unlocked under their owners.

Build: pure mastery module, Progress screen (Q-1..Q-3) + route, acceptance + unit tests, locked re-pins (Progress entry), one sweep state with seedAnswers helper, README; gate PASS.

Locked test re-pinned by TASK-10.2 (auto-accepted): Settings added as Home entry 7; home-list assertions extended, none dropped.

Locked home-list test(s) re-pinned by TASK-10.7 (auto-accepted): Focus drill entry inserted after Advanced drill; no assertion dropped.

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
Added the Progress screen (#/progress, Home entry after Chart): mastery over the last 50 counted answers for 12 categories (Basic, Advanced overall, 4 seat groups, Levels 1-6), 'Not enough cards yet' below 10 cards, levels unlocked list and both storage notices. Pure logic in src/core/mastery/mastery.ts. Verification: judge round 1 PASS 12/12; e2e in Chromium and WebKit at 375 and 320 px with independently computed figures; axe 0 violations; npm test, lint and typecheck pass. Code review 1 NIT; security review skipped. Assumptions to review: A-1..A-5 (stored order for 'last 50', window after filters, null-spot skipped, session answers via context, one sweep state). Locked Home-list tests under TASK-1.1, 2.2, 3.1, 4.1, 5.8, 8.1, 6.1, 7.6 re-pinned to add only the Progress entry. Out of scope: rank (9.2), recall (9.4), 30-deck chart (9.5), totals (9.9), Focus as Advanced (9.11).
<!-- SECTION:FINAL_SUMMARY:END -->
