---
id: TASK-9.12
title: Reset my progress to a fresh start
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T13:15:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-10.2
  - TASK-10.3
  - TASK-10.6
  - TASK-7.6
  - TASK-7.13
  - TASK-9.8
  - TASK-9.5
  - TASK-3.3
  - TASK-3.5
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-120
parent_task_id: TASK-9
priority: medium
type: feature
ordinal: 103000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to reset all my progress on this device from Settings, so that I can start again from Novice when I choose.

REQ-032: when the learner confirms Reset progress in Settings (Settings screen is E10-S01), the app deletes all answers, schedules, levels, ranks (including the stored best rank), lesson ticks and any unfinished deck, and all deck records (REQ-057.3: kept until a progress reset; REQ-042.3 the same for answers). The confirmation names what will be deleted; Cancel deletes nothing (032.1). After reset Home shows rank Novice, no Resume deck, and Learn marked "Start here" (E03, REQ-010.4), and only level 1 is unlocked (E05-S06 over the empty history; REQ-019.5) (032.2). Settings values (deck size, answer timer) are kept (032.3). Lesson ticks come from E03-S03 and "Start here" from E03-S05 (both dependencies).

## Requirements covered
- REQ-032 (Should): Reset progress — When the user confirms Reset progress in Settings, the app shall delete all answers, schedules, levels, ranks, lesson ticks and any unfinished deck.

Covers: REQ-032

## Notes
Clear the stores in one IndexedDB transaction so a crash cannot leave half the progress. E02-S06's Reset choice on unreadable data may reuse this delete, but must keep settings only if they are readable.

Plan key: E09-S12 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given Settings, When the learner picks Reset progress, Then a confirmation names what will be deleted (answers, schedules, levels, ranks, lesson ticks, deck history and any unfinished deck) and offers Cancel and Reset [REQ-032.1]
- [x] #2 Given a seeded history and the reset confirmation, When the learner picks Cancel, Then every stored answer, deck record, schedule, level, best rank, lesson tick and the unfinished deck are unchanged [REQ-032.1]
- [x] #3 Given 300 answers, 12 deck records, schedules, levels 1 to 4 unlocked, best rank Solid, 3 lesson ticks and an unfinished deck, When the learner confirms the reset, Then no answer, deck record, schedule, stored best rank, lesson tick or unfinished deck remains [REQ-032.1, REQ-032.2]
- [x] #4 Given that seeded history has been reset, When Home opens, Then it shows rank Novice, no "Resume deck" entry and Learn marked "Start here" [REQ-032.2]
- [x] #5 Given that seeded history has been reset, When the unlocked levels are read (Focus drill chooser and Progress), Then only level 1 is unlocked, and Progress shows 0 cards answered, 0 decks finished and best rank Novice [REQ-032.2]
- [x] #6 Given deck size 30 and answer timer 5 s are set, When the learner confirms the reset, Then Settings still shows deck size 30 and timer 5 s and the next deck has 30 cards [REQ-032.3]
- [x] #7 Given a confirmed reset, When the app is closed and launched again (e2e restart), Then Home still shows rank Novice and none of the deleted data reappears [REQ-032.2]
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
1. AppStorage.resetProgress(): clearProgress in one transaction, reload; null if superseded
2. Shared ResetConfirmation (same DOM as TASK-2.7); Settings 'Reset progress' button + in-place confirmation; failure alert
3. StorageGate remounts session providers via key after reset; navigate Home
4. Re-pins per Q-3; jsdom acceptance; one e2e (restart); two sweep states; README

Full spec: doit/TASK-9.12/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-3.5 (doc pending): the Home 'Start here' marker is derived from StoredAnswersContext + LessonTicksContext; a Settings reset must remount or empty those session providers after clearing the store, or the marker only returns on the next launch (AC#4).

Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-9.12/qa.md.

Build: AppStorage.resetProgress (one-transaction clear, reload; null if superseded; failure re-throws, no store switch); shared ResetConfirmation (TASK-2.7 DOM); Settings Reset progress + in-place confirmation, failure alert, Home on success; StorageGate remount key; Q-3 re-pins; jsdom + one e2e + two sweep states; README. Gate PASS.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added Settings > Reset progress with an in-place confirmation. AppStorage.resetProgress() clears all progress stores in one strict-durability transaction, keeps settings, reloads, and StorageGate remounts the session providers; a failure deletes nothing and shows an alert. Shared ResetConfirmation with the TASK-2.7 flow. Verified: judge r1 PASS 12/12 (Chromium and WebKit holdout with seeded history), review r1 no blockers, CI green. Assumptions to review: A-1..A-5, notably A-4 single window (a second open window can write stale best rank back). Risk: change is 902 lines vs 750 budget, mostly tests.
<!-- SECTION:FINAL_SUMMARY:END -->
