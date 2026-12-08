---
id: TASK-7.9
title: Choose to discard an unfinished deck when starting a new one
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-7.6
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-68
parent_task_id: TASK-7
priority: high
type: feature
ordinal: 66000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to be asked before an unfinished deck is replaced by a new one, so that I never lose a deck by accident.

Pulled into M2 with E07-S08 so that starting a drill while a deck is unfinished has defined behaviour in the MVP. Starting any new deck (Basic, Advanced, later Focus) while one is unfinished asks 'Discard the unfinished deck?'. Yes: the unfinished deck ends without a summary, its deck record gets status discarded, its answers stay recorded (and keep counting), and the new deck starts. No: nothing changes and the learner stays where they were (Home still offers Resume deck).

## Requirements covered
- REQ-028 (Should): Resume an unfinished deck — When the app closes during a deck, the app shall keep every answer given and allow the rest of the deck to be resumed.
- REQ-057 (Must): Stored deck record — When a deck starts, the app shall store a deck record on the device and update it when the deck ends.

Covers: REQ-028, REQ-057

Plan key: E07-S09 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given an unfinished Basic deck, When the learner starts an Advanced drill, Then the app asks "Discard the unfinished deck?" before dealing any card [REQ-028.3]
- [x] #2 Given that question, When the learner answers Yes, Then no summary is shown, the new Advanced deck starts at "0 / 20", and the unfinished deck's 4 answer records are still stored [REQ-028.3]
- [x] #3 Given an unfinished deck discarded with Yes, When its deck record is read, Then its status is discarded [REQ-057.2]
- [x] #4 Given that question, When the learner answers No, Then no new deck starts, the unfinished deck's record stays in progress and Home still shows "Resume deck" [REQ-028.3]
- [x] #5 Given no unfinished deck, When the learner starts a drill, Then no question is asked and the deck starts [REQ-028.3]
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
1. unfinishedDeckText (resume.ts), DiscardGate above BasicDecks/AdvancedDecks (Q-1)
2. Yes: discarded record (chain first) then new deck; No: back to Home; tap guards (A-3/A-4)
3. Acceptance + unit tests, locked re-pins, one sweep state, README
4. Gates

Full spec: doit/TASK-7.9/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1 auto-accepted (recommended), see doit/TASK-7.9/qa.md. Re-pins unlocked under TASK-3.9, 7.15, 7.5 and sweep owners.

Build: DiscardGate + DiscardQuestion (Q-1), discardDeck on the shared chain, unfinishedDeckText, guardFirst tap guard, acceptance + unit tests, locked re-pins (one Yes step each), one sweep state, README; gate PASS.

Follow-up: TASK-7.12 AC#7 added (Focus drill must ask the discard question).

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.11 Q-6 (auto-accepted): src/ui/deck-discard.test.tsx case (e) now clicks the chart-correct answer; assertions kept.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Basic and Advanced drill now ask 'Discard the unfinished deck?' when a resumable deck exists. Yes marks the old record discarded (answers kept) and starts a new deck. No returns Home, which still offers Resume deck. This supersedes TASK-7.6 Q-3. Verified: judge round 1 PASS 12/12 in Chromium and WebKit, code review with no findings, one security NIT (last-writer-wins across two tabs, accepted). Three locked tests (TASK-3.9, 7.15, 7.5) were re-pinned with one Yes step each, and the sweep change is additive. Review assumptions A-1..A-7 in the story doc. Follow-up: Focus drills (TASK-7.12) must reuse DiscardGate.
<!-- SECTION:FINAL_SUMMARY:END -->
