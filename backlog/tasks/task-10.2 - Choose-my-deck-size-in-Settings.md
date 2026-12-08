---
id: TASK-10.2
title: Choose my deck size in Settings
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
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-86
parent_task_id: TASK-10
priority: high
type: feature
ordinal: 77000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to set how many cards a deck holds, so that I can fit a session to the time I have.

Ships the Settings screen and adds its Home entry (REQ-010.1 order: Learn, Basic drill, Advanced drill, Focus drill, Chart, Progress, Settings; Home is built from E02-S03's route table, so this is one registration). Deck size choices: 10, 20, 30 or 50; default 20 (REQ-033.1). A change is saved at once (no Save button) in on-device storage (E02-S04) and survives closing the app (REQ-033.3). REQ-033 says a change applies from the next deck; decks are built in E07, which reads this value when a deck starts (REQ-023.1). Ships in M2 because the deck size it sets is required by REQ-023.1 (Must); the answer timer stories stay in M3.

## Requirements covered
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-033 (Should): Settings — When the user changes a setting, the app shall save it at once and apply it from the next deck.

Covers: REQ-010, REQ-033

## Notes
Expose a small settings reader (deckSize, answerTimer) that E07 calls at deck start and snapshots for the deck, so a mid-deck change applies from the next deck. If settings cannot be read, defaults apply (E02-S06).

Plan key: E10-S01 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the Settings screen is registered, When Home opens, Then Settings is listed as the last Home entry, and picking it opens the Settings screen from which the learner can return to Home [REQ-010.1]
- [x] #2 Given a fresh install, When the learner opens Settings, Then deck size offers exactly 10, 20, 30 and 50, in that order, with 20 selected [REQ-033.1]
- [x] #3 Given Settings shows deck size 20, When the learner picks 50, Then 50 is selected and the stored deck size is 50 at once, without any Save step [REQ-033.1]
- [x] #4 Given the learner picked deck size 10, When the app is closed and launched again (e2e restart), Then Settings shows deck size 10 and the stored deck size is 10 [REQ-033.3]
- [x] #5 Given a stored deck size of 30, When the deck size setting is read by a caller starting a deck, Then it returns 30; and with no stored value it returns 20 [REQ-033.1]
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
1. stored-settings.tsx: SettingsContext/useSettings over the existing settings slot (parseSettings, defaults), setDeckSize writes at once
2. Settings screen (h1, Deck size radios 10/20/30/50, note) registered as Home entry 7
3. Re-pin home-list locked tests (auto-accepted), acceptance+unit tests, two additive sweep states incl. reload, README; gates

Full spec: doit/TASK-10.2/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-2 auto-accepted (recommended), see doit/TASK-10.2/qa.md. Home-list locked tests re-pinned under owners.

Build: stored-settings.tsx (StoredSettingsProvider/useSettings over existing settings slot), Settings screen as Home entry 7 (Deck size radios), home-list re-pins (9 files, none dropped), two additive sweep states incl. relaunch, README; gate PASS.

Locked home-list test(s) re-pinned by TASK-10.7 (auto-accepted): Focus drill entry inserted after Advanced drill; no assertion dropped.

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.3 Q-2 (auto-accepted): Settings.acceptance.test.tsx:90 and layout-sweep.spec.ts:2330 radio queries narrowed to [name="deck-size"]; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3 (auto-accepted): Settings.acceptance.test.tsx:155,165 now expect exactly ['Reset progress'] instead of no buttons; no assertion dropped.

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added the Settings screen (#/settings, Home entry 7) with deck size 10/20/30/50 (default 20). A pick saves at once to the existing settings slot (no DB bump), survives relaunch, and is readable via useSettings() for TASK-7.13. Decks still deal 20 until TASK-7.13 applies it (README says so). Verified: Judge PASS 11/11, 26 holdout checks in Chromium and WebKit (axe 0, 44 px targets, 320 px OK, 8 tampered values fall back to 20); all proof local since GitHub Actions was degraded. 9 locked Home-list tests re-pinned with no assertion dropped. Assumptions A-1..A-6 to review (see doc). Review: 2 NITs, security clean. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
