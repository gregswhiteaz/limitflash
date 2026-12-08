---
id: TASK-7.12
title: Play Focus drills as decks
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-10.1
  - TASK-7.9
  - TASK-7.2
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-97
parent_task_id: TASK-7
priority: high
type: feature
ordinal: 99000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want a Focus drill to deal a deck limited to my chosen focus, so that my reviews and new cards target the area I want to work on.

Starting a Focus drill (E10-S05 chooser) starts a deck like Basic/Advanced (size, progress, retry, End deck, summary, resume, discard prompt). Composition per E07-S02 with the Focus filter: due Advanced cards count only if in an unlocked level and passing the filter (seat group, level); new cards pick a drillable spot uniformly from the allowed levels that pass the filter. Focus cards share Advanced cards' schedules (a Focus card is a hand class in a drillable spot). The deck record has mode Focus and the filter. 'Another deck' on the summary starts a Focus deck with the same filter.

## Requirements covered
- REQ-010 (Must): Home screen — When the app opens, the app shall show Home with an entry to each activity.
- REQ-025 (Must): Deck composition — When the app builds a deck, the app shall fill it with due cards first and then new cards.
- REQ-027 (Must): Deck summary — When a deck ends, the app shall show a summary of the deck.
- REQ-057 (Must): Stored deck record — When a deck starts, the app shall store a deck record on the device and update it when the deck ends.

Covers: REQ-010, REQ-025, REQ-027, REQ-057

## Notes
Use E10-S05's optional filter on E05-S07's dealer and apply the same filter in the deck builder's due-card query.

Plan key: E07-S12 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given levels 1 to 3 unlocked and Advanced cards due in BTN raise, CO limpers and UTG+1 raise, When a Focus deck for Late + level 3 is built, Then BTN raise due cards are included and CO limpers and UTG+1 raise due cards are not [REQ-025.1]
- [x] #2 Given levels 1 and 2 unlocked, an empty history and a fixed seed, When 1,000 Focus decks for Late + Any unlocked level are built, Then every new card is in CO or BTN unopened or limpers, and each of those 4 spots is picked within 20% of the uniform share [REQ-025.5]
- [x] #3 Given a Focus deck for Late + level 2 starts, When its deck record is read, Then mode is Focus, the Focus filter is Late and level 2, and status is in progress [REQ-057.1]
- [x] #4 Given the summary of a Focus deck for Late + level 2, When the learner picks "Another deck", Then a new Focus deck for Late + level 2 starts [REQ-027.4]
- [x] #5 Given an unfinished Focus deck closed after 3 answers, When Home opens, Then "Resume deck" shows mode Focus and the cards remaining [REQ-010.3]
- [x] #6 Given a stored Focus filter whose seat group is not one of SEAT_GROUPS (for example '__proto__' or 'Early'), When the filter is read back, Then it is rejected and treated as no seat-group filter, and the app does not crash
- [x] #7 Given an unfinished deck with at least 1 answer and a card left, When the learner starts a Focus drill, Then "Discard the unfinished deck?" is asked before any card is dealt, Yes discards the old deck and starts the Focus deck, and No goes Home with Resume deck still offered [REQ-057.2]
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
1. DeckMode adds focus; Focus deck records carry filter; isDeckRecord/resumableDeck/focusFilterFrom validate (AC#6)
2. buildAdvancedDeck takes optional filter for due and new cards
3. AdvancedDecks/AdvancedDeck parameterised for Focus (mode, heading, filter); Start plays a deck; FocusRun removed; discard prompt after Start; Resume deck for Focus; Another deck keeps filter
4. Progress launch reader counts Focus decks; re-pin Q-8
5. Tests: 1,000-deck statistical test, happy-dom AC#3/5/7, one sweep entry; README

Full spec: doit/TASK-7.12/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC#14 added from TASK-1.10 follow-up (seatGroupOf uses a plain object lookup; validate stored groups; doc-18).

From TASK-10.1 Q-3: Focus answer records currently store deckId focus-<startedAt>-<seed> (one per Start, no deck record). Decide how real Focus decks replace it.

Autopilot: Q-1..Q-8 auto-accepted (recommended), see doit/TASK-7.12/qa.md.

Build: Focus decks on the Advanced deck screen (mode focus + filter, resume, discard after Start, Another deck keeps filter, Progress counts them); FocusRun removed; Q-8 re-pin. Recorded deviation: app.css h1:has(+ .deck-progress){margin-bottom:4px} (outside spec file list) so the card with the progress line fits (WebKit 628.9 -> 611.4 worst case); also tightens the heading gap on Basic/Advanced deck screens and the summary. Gate PASS (warn: 19 files / ~900 lines).

Branch CI 47971166771 failed the locked TASK-10.1 card fit (<= 625) at 626.4 on Linux fonts in 2 projects (two-line action line). Fix brief F-1: reclaim >= 12 px more on the deck card below 560 px (recorded deviation).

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
Focus Start now plays a real deck (Settings size, progress, retries, End deck, summary, resume, discard prompt) with due and new cards limited to the filter. Records use mode focus with the filter, Another deck keeps it, and a tampered filter reads as Any with no crash. No schema change. Verified: judge r1 PASS 11/11 in Chromium and WebKit, CI run 47972730831 green, Focus card fit 595.4 (limit 625). Review: 2 NITs, security clean. Assumptions A-1..A-5 to review (doc). Risks: two app.css tweaks outside the file list tighten every deck card (J-1-01 LOW); about 915 lines vs 800 budget. Mastery/rank for Focus answers stay with TASK-9.11.
<!-- SECTION:FINAL_SUMMARY:END -->
