---
id: TASK-7.3
title: Play a 20-card deck with a progress count
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-7.15
  - TASK-7.2
  - TASK-7.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-59
parent_task_id: TASK-7
priority: high
type: feature
ordinal: 46000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want each Basic or Advanced drill dealt as a 20-card deck with my progress shown, so that I practise in short sessions with a clear end in sight.

A deck started from Home (E07-S16 stores it and its answers) is dealt card by card; its default size is 20 (E07-S11 reads the Settings size in M2). The progress indicator reads '<answered> / <total>', where total is the deck size plus the extra retry cards added so far (retry cards are E07-S06). Due cards come first (E07-S02 composition: up to 60% of the deck, rounded down). Each answer updates the card's box (E07-S01): first answer Correct -> box 2 due in 1 day, otherwise box 1 due at once; so a card missed in one deck is dealt among the due cards of the next deck. After the last card the summary follows (E07-S04).

## Requirements covered
- REQ-023 (Must): Decks — When the user starts a drill, the app shall deal a deck of the chosen size and end it with a summary.
- REQ-024 (Must): Spaced-repetition schedule — The app shall schedule each card with 5 Leitner boxes.
- REQ-025 (Must): Deck composition — When the app builds a deck, the app shall fill it with due cards first and then new cards.

Covers: REQ-023, REQ-024, REQ-025

Plan key: E07-S03 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a fresh install with no deck size stored, When the learner starts a Basic drill, Then a deck of 20 Basic cards is dealt and the progress indicator reads "0 / 20" [REQ-023.1, REQ-023.2]
- [x] #2 Given an Advanced deck of 20, When the learner has answered 7 cards, Then the progress indicator reads "7 / 20" [REQ-023.2]
- [x] #3 Given 4 Basic cards are due, When the learner starts a Basic drill, Then the first 4 cards dealt are those 4 due cards, oldest due first, and the other 16 are new cards [REQ-025.1, REQ-025.2]
- [x] #4 Given a Basic card never answered before, When it is answered Correct in a deck, Then the stored schedule puts it in box 2 due 1 day later [REQ-024.1, REQ-024.3]
- [x] #5 Given a Basic card answered Wrong in a finished deck, When the learner starts the next Basic drill straight away, Then that card is dealt among the due cards at the start of the deck [REQ-024.1, REQ-024.3]
- [x] #6 Given a deck in progress, When the learner continues after the 20th card's feedback, Then no further card is dealt and the deck ends [REQ-023.1]
- [x] #7 Given a card answered in lesson practice, When the next deck in the same session is built, Then that card is not dealt as a new card (lesson practice answers refresh the session's stored answers and schedules like drill answers do)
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
1. Progress line (DeckProgress) and deck end (DeckComplete) in src/ui/deck-view.tsx; remove rollover in useDeckRun
2. Lesson practice refreshes the session (recordAnswer) — AC#7
3. Acceptance tests AC#1-7, lesson-session unit tests, one e2e (deck-end), 3 sweep states, basic-drill-seed re-pin, README
4. Gates

Full spec: doit/TASK-7.3/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-3.2: shared writer storeAnswer(store, record) in src/storage/store-answer.ts (append record, then schedule read-modify-write under basic:<hand>) is already built; reuse it and add the retry skip and save-before-feedback on top. It reads the whole schedules store per answer; a single-key read may be wanted. StoredAnswersContext is not refreshed after lesson practice answers.

AC added from TASK-7.15 follow-up (doc-58, SC-1): lesson practice answers don't refresh the StoredProgressProvider session.

Build: progress line + Deck complete end screen (deck-view.tsx), rollover removed in useDeckRun, lesson practice refreshes session (AC#7), acceptance/unit tests, one e2e (deck-end), 3 sweep states, basic-drill-seed re-pin, README; gate PASS; full e2e 49 s.

TASK-7.4 (auto-accepted): deck-end.spec re-pinned — the end screen now has the 'Another deck' button (toHaveText(['Another deck']) instead of toHaveCount(0)).

TASK-7.5 (auto-accepted): locked test(s) re-pinned for the retry flag (record v2 / DB v2) and retry play order, or a sweep state appended; no assertion dropped (see doit/TASK-7.5/qa.md).

TASK-5.12 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains an 'Advanced drill, keyboard only' state; existing states unchanged.

TASK-6.9 Q-2 (auto-accepted): e2e/layout-sweep.spec.ts gains a motion check in the shared loop, a drill motion test and a probe; existing assertions unchanged.

TASK-7.11 Q-6 (auto-accepted): src/ui/deck-progress.acceptance.test.tsx seed re-pinned for the edge-hand draw; every assertion kept, hidden precondition asserted explicitly.

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added a progress line (n / 20) to the Basic and Advanced drills and a real deck end: Continue after card 20 shows a minimal 'Deck complete' screen and deals no further card (the 7.15 rollover is removed). Lesson practice answers now refresh the session's answers and schedules, so the next deck sees them. Verified: judge r1 PASS 17/17, npm test 459 passed, e2e 320 passed. Assumptions A-1..A-9 and Q-1..Q-3 (auto-accepted) are in doc-59 for review. Risks: locked tests (layout-sweep, basic-drill-seed) re-pinned additively; TASK-7.4/7.5 must re-pin; at 320x667 the tallest Advanced card scrolls 24 px when the storage-failure notice shows.
<!-- SECTION:FINAL_SUMMARY:END -->
