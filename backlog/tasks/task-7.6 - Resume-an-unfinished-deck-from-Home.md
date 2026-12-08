---
id: TASK-7.6
title: Resume an unfinished deck from Home
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-7.4
  - TASK-7.5
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-65
parent_task_id: TASK-7
priority: high
type: feature
ordinal: 55000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to continue a deck I left unfinished, so that an interrupted phone session does not lose my place.

REQ-010.3 (Must) puts 'Resume deck' on Home in the MVP, so resuming ships in M2 (story map placed REQ-028 in M3). While an unfinished deck exists (deck record status in progress, stored in E02-S04's unfinished-deck slot), Home shows 'Resume deck' with its mode and cards remaining (total including retry cards added so far, minus answered). Picking it continues with the next unanswered card of the same deck; every answer given before closing stays recorded (saved before feedback, E07-S03). A finished or discarded deck shows no Resume entry.

## Requirements covered
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-028 (Should): Resume an unfinished deck — When the app closes during a deck, the app shall keep every answer given and allow the rest of the deck to be resumed.

Covers: REQ-010, REQ-028

## Notes
Store the deck's full card list (keys, suits, prior actions) at deck start so resuming is deterministic.

Plan key: E07-S08 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given an Advanced deck of 20 with 5 cards answered and the page closed (e2e), When the app is launched again, Then Home shows "Resume deck" with mode Advanced and 15 cards remaining [REQ-010.3]
- [x] #2 Given that Home, When the learner picks "Resume deck", Then card 6 of the same deck is shown, the progress reads "5 / 20" and the 5 earlier answers are still recorded with the deck's id [REQ-028.2, REQ-028.1]
- [x] #3 Given a deck where card 2 was answered Wrong and the app closed after card 3, When the deck is resumed, Then the retry of card 2 still comes after 3 other cards and the total reads 21 [REQ-028.2]
- [x] #4 Given no deck in progress (fresh install, or the last deck finished), When Home opens, Then no "Resume deck" entry is shown [REQ-010.3]
- [x] #5 Given a resumed deck played to its last card, When the summary shows, Then it covers all 20 answers including the 5 from before closing [REQ-028.2]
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
1. resume.ts: resumableDeck validation (slot+record), card-code parser, retry rebuild via seed
2. Launch load reads decks; StoredProgressProvider unfinished/noteDeck; useDeckRun resume option + noteDeck on slot writes
3. Home Resume entry (Q-1), #/resume route, drills take resume prop; origin 'resumed'
4. Acceptance AC#1-5, unit tests, one e2e (deck-resume), sweep state, README
5. Gates

Full spec: doit/TASK-7.6/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-7.4 (Q-2): a finished deck leaves the unfinished slot at position 20/20; offer Resume only when the slot's deck record is in-progress and position < total. SC-2: Back to Home → drill right after a deck end uses a separate write chain (pre-existing race) — resume logic must tolerate it.

From TASK-7.5 (Q-3): slot retries = [{ index, key, cards, prior }] (index = played position; cards stays the base deck; position counts played cards). On resume validate: ascending, in range, at most 5, valid key and codes for the hand.

Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-7.6/qa.md. Layout-sweep append unlocked under its owners.

Recorded deviation DEV-1 (autopilot): stored prior validation is structural only (≤12 {seat,kind} entries, known seat/kind, no ordering), because BB re-raise priors are 10–12 entries with repeated seats; A-6's ordering rule would have blocked resuming those decks. See doit/TASK-7.6/fix-brief.md.

Build: resume.ts validation (DEV-1 structural prior check), launch load reads decks, Home Resume entry (Q-1), #/resume route, useDeckRun resume, origin 'resumed', acceptance AC#1-5, one e2e (deck-resume), sweep state, README; gate PASS. Sweep state answers the shown tier instead of pressing Premium (no fixed clock in the sweep; Premium could add a retry) — recorded deviation from SPEC-11 wording.

TASK-8.1 (autopilot): locked test re-pinned to include the new Chart activity entry; no assertion dropped.

TASK-9.1 (autopilot): locked test re-pinned to include the new Progress activity entry; no assertion dropped.

Locked test re-pinned by TASK-10.2 (auto-accepted): Settings added as Home entry 7; home-list assertions extended, none dropped.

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
Home shows 'Resume deck' (mode and cards left) for a valid in-progress deck; #/resume rebuilds the same deck (retries, position) and continues, with answers and summary covering all cards. Slot and deck record are validated on read (pure resume.ts, never throws); invalid slots show no entry and nothing is deleted. Verified: npm test 576 passed, e2e 360 passed (Chromium and WebKit, 14 tampered-slot cases), judge r1 PASS 12/12, reviews no blockers. Review assumptions A-1..A-7 and DEV-1 (prior check is structural, up to 12 entries, because the spec rule would block BB re-raise decks). Risks: replaced decks stay in-progress until TASK-7.9; launch reads all deck records (TASK-9.5 may want a bounded read).
<!-- SECTION:FINAL_SUMMARY:END -->
