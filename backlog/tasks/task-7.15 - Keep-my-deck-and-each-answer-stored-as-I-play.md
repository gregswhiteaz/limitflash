---
id: TASK-7.15
title: Keep my deck and each answer stored as I play
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:30:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-7.1
  - TASK-7.2
  - TASK-2.5
  - TASK-2.9
  - TASK-6.1
  - TASK-6.2
  - TASK-1.9
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-3
  - doc-58
parent_task_id: TASK-7
priority: high
type: feature
ordinal: 45000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want each answer saved on my device before I see its feedback, so that closing the app mid-deck never loses an answer I gave.

Starting Basic drill or Advanced drill from Home starts a deck built by E07-S02 and dealt through the existing card screens (E04, E05) and feedback with Continue (E06). On start a deck record is stored (E02-S04): id, mode (Basic or Advanced), deck size, start time, no end time, status in progress (Focus filter is added by E07-S12). Each answer record (E01-S10) carries the deck id (REQ-042.4) and is saved before its feedback is shown (REQ-028.1); then the card's schedule is updated (E07-S01). Progress count and deck end are E07-S03; summary E07-S04.

## Requirements covered
- REQ-028 (Should): Resume an unfinished deck — When the app closes during a deck, the app shall keep every answer given and allow the rest of the deck to be resumed.
- REQ-042 (Must): Stored answer record — When a card is answered, the app shall store an answer record on the device.
- REQ-057 (Must): Stored deck record — When a deck starts, the app shall store a deck record on the device and update it when the deck ends.

Covers: REQ-028, REQ-042, REQ-057

## Notes
Keep the unfinished deck (card list, position, retry queue) in the store's unfinished-deck slot so E07-S08 can resume it.

Plan key: E07-S16 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a deck has started, When the deck record is read from storage, Then it holds a deck id, mode Advanced (or Basic), deck size 20, the start time, no end time and status in progress [REQ-057.1]
- [x] #2 Given a deck in progress, When the learner answers a card, Then the answer record holding the deck's id is stored before the feedback is shown (storage write observed completing before the feedback renders) [REQ-028.1, REQ-042.4]
- [x] #3 Given a deck in progress with 3 cards answered, When the page is closed and the stored answers are read, Then all 3 answer records are present with the deck's id [REQ-028.1, REQ-042.4]
- [x] #4 Given level 1 has 44 Correct of its last 50 counted Advanced answers stored and a deck in progress, When the learner answers one more level-1 card Correct in the same session, Then the stored answers are refreshed after that stored answer (not only the launch snapshot of TASK-5.7's StoredAnswersContext) and the next Advanced deck built in that session is dealt with level 2 unlocked; the current deck's cards do not change [REQ-019.3]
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
1. Storage: putDeck/readDecks, storeSchedule split, deck record + unfinished slot (Q-1/Q-2)
2. StoredProgressProvider (answers + validated schedules, refreshed per answer)
3. Drill routes deal 20-card decks; save-before-feedback; rollover (Q-3); test hooks keep seeded dealing
4. Tests (acceptance, unit, one e2e), locked e2e re-pins, README
5. Gates

Full spec: doit/TASK-7.15/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC#4 added from TASK-5.7 follow-up: StoredAnswersContext is a launch snapshot; it needs refreshing once answers are stored during play.

From TASK-7.1: schedules are stored with cardKey keys and {box,dueAt,answeredAt} values. loadProgress returns them as raw StoredValue, so validate each with isCardSchedule (src/core/schedule/schedule.ts) on load and drop unreadable ones.

From TASK-3.2: shared writer storeAnswer(store, record) in src/storage/store-answer.ts (append record, then schedule read-modify-write under basic:<hand>) is already built; reuse it and add the retry skip and save-before-feedback on top. It reads the whole schedules store per answer; a single-key read may be wanted. StoredAnswersContext is not refreshed after lesson practice answers.

AC#4 reworded under Q-4 (autopilot, auto-accepted): an unlock applies from the next deck built in the same session, consistent with E07-S07 and TASK-7.6's deterministic resume.

Build: drill routes deal 20-card decks (useDeckRun), deck record + unfinished slot writes, storeSchedule split, StoredProgressProvider (answers + validated schedules refreshed per answer), save-before-feedback, rollover; 4 locked e2e re-pinned; one e2e (deck-storage); README; gate PASS; full e2e 48 s.

Follow-up: AC added to TASK-7.3 (lesson practice answers refresh session schedules). SC-3 already covered by TASK-9.5 AC#1/#4.

TASK-7.9 Q-1 (autopilot): locked test re-pinned to answer the new discard question with 'Yes, discard it'; no assertion dropped.

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.11 Q-6 (auto-accepted): src/ui/deck-drill.acceptance.test.tsx seed re-pinned for the edge-hand draw; every assertion kept, hidden precondition asserted explicitly.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Deck and answer storage built: Basic/Advanced drills deal 20-card decks, store a deck record and an unfinished-deck slot, save each answer with its deck id before feedback, then update the schedule in the background. Verified: npm test 448 pass, full e2e 300 pass, judge r1 PASS 21/21, security clean. Review assumptions A-1..A-11 and auto-accepted Q-1..Q-4 (record format, slot format, rollover to a new deck after card 20, AC#4 unlock applies from next deck); 4 locked e2e specs re-pinned (expected values only). Follow-ups: lesson practice does not refresh session schedules (TASK-7.3 AC); in-progress records remain until TASK-7.3/7.4.
<!-- SECTION:FINAL_SUMMARY:END -->
