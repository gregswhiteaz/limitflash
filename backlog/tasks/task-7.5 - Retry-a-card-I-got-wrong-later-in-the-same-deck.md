---
id: TASK-7.5
title: Retry a card I got wrong later in the same deck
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
  - TASK-5.6
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-63
parent_task_id: TASK-7
priority: high
type: feature
ordinal: 53000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want a card I answered Wrong to come back once later in the same deck, so that I correct a mistake while it is still fresh.

A card answered Wrong (including a time-out) comes back once in the same deck after 3 other cards (REQ-023.4), or at the end of the deck when fewer than 3 cards are left (REQ-023.6), as an extra retry card; a deck has at most 5 retry cards. The same hand (and spot) is shown again; suits may differ. Adding a retry card raises the progress total by one ('<answered> / <total>'). A retry card is itself never retried. A retry card is graded and shown with its feedback, and is listed in the summary marked 'Retry'. It does not change accuracy (deck summary and everywhere else), mastery, levels, rank or the card's box: its answer record is stored with a retry flag, and every accuracy, level (E05-S06), mastery and rank computation (E09) excludes retry-flagged records. The summary's accuracy and grade counts cover non-retry cards only. Retry cards are left out of the summary's Correct/Acceptable/Wrong/Major counts, accuracy, median answer time and the cards-answered total (Progress, E09-S02), and are listed separately marked 'Retry' (REQ-023.7). This story adds the retry exclusion to the level-unlock window built in E05-S06 (which predates retry records) and routes summary accuracy through one shared counted-answers selector (see DoD) that E09 and E03-S12 also read through; E03-S12 adds the mode Lesson exclusion. A retry card answered Wrong is not retried again: REQ-023.4 says a Wrong card comes back once.

## Requirements covered
- REQ-019 (Must): Situation levels — The app shall deal Advanced cards only from unlocked levels, unlocking levels in order.
- REQ-023 (Must): Decks — When the user starts a drill, the app shall deal a deck of the chosen size and end it with a summary.
- REQ-027 (Must): Deck summary — When a deck ends, the app shall show a summary of the deck.

Covers: REQ-019, REQ-023, REQ-027

## Notes
Extend E01-S10's record with an optional retry flag (schema migration via E02-S05 if records already exist). Export the counted-answers selector from one module; E05-S06 level unlocking, E09 and E03-S12 consume it.

Plan key: E07-S06 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a 10-card deck, When card 2 is answered Wrong and the other cards Correct (e2e), Then 11 cards are dealt before the summary, the retry of card 2 appears as card 6 (after 3 other cards), and the progress reads "2 / 11" after card 2 [REQ-023.4, REQ-023.2]
- [x] #2 Given a 10-card deck, When card 9 is answered Wrong (1 card left), Then its retry is dealt as card 11, at the end of the deck after card 10, and the summary follows it [REQ-023.4, REQ-023.6]
- [x] #3 Given a 20-card deck, When 7 different cards in the first 12 are answered Wrong, Then exactly 5 retry cards are added and the progress total stops at 25 [REQ-023.4]
- [x] #4 Given a retry card, When it is answered Wrong again, Then it does not come back a second time [REQ-023.4]
- [x] #5 Given a retry card, When it is answered, Then its grade feedback is shown and the summary lists it marked "Retry" with its grade [REQ-023.5]
- [x] #6 Given a 10-card deck with 9 Correct and 1 Wrong whose retry is answered Wrong in 9.0 s while every other answer takes 1.0 s, When the summary shows, Then accuracy reads "90.0%", Correct 9, Acceptable 0, Wrong 1, Major 0 and median answer time "1.0 s", and the retry is listed separately marked "Retry" [REQ-023.5, REQ-023.7, REQ-027.1]
- [x] #7 Given a card that went to box 1 when answered Wrong, When its retry is answered Correct, Then the card stays in box 1 with the same due time [REQ-023.5]
- [x] #8 Given level 1 is newest with 45 counted level-1 answers all Correct, When a deck's level-1 card 1 is answered Wrong, cards 2-4 Correct and its level-1 retry Correct, Then the retry answer is stored with the retry flag, it does not move the level-unlock window (49 counted answers), level 2 stays locked and the next Advanced deck still deals only level-1 cards [REQ-019.3, REQ-023.5]
Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]

- [x] #9 Given 6 time-out answers and 44 Correct answers as the last 50 cards on the newest level, When the unlocked levels are computed, Then the next level stays locked (time-outs count as Wrong even if a record carries a credited grade) [REQ-019.2]
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 Every accuracy, level-unlock, mastery, rank and cards-answered computation reads answers through one shared counted-answers selector that drops retry-flagged records; a unit test shows it returns no retry-flagged record [REQ-023.5]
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
1. Record retry flag: schemaVersion 2 + DB v2 migration (Q-1); counted-answers selector
2. Retry placement in useDeckRun (A-1), seeded suits (A-2), slot retries (Q-3), no schedule change
3. Summary excludes retries, 'Retry cards' section (Q-5); levels via selector; AC#9 pin
4. Tests (deckSize test hook, Q-2), one e2e (deck-retry), sweep state, locked re-pins, README
5. Gates

Full spec: doit/TASK-7.5/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-1.9 (Q-1/Q-5): answer records (src/core/record/answer-record.ts, schemaVersion 1) always carry every key, with null for missing values. Adding a retry flag needs an always-present boolean and a schemaVersion bump with a migration (default false), or readers that explicitly treat a missing value as false.

AC added from TASK-5.6 follow-up (judge J-1-01 / code review MINOR): TASK-5.6's time-out test passes whether time-outs count as Wrong or credited; this AC pins the 5-vs-6 time-out boundary in src/core/level.

From TASK-7.3: progress total = deck.cards.length (useDeckRun total), so retries appended to the card list grow it. Must re-pin src/ui/deck-progress.acceptance.test.tsx and e2e/deck-end.spec.ts, which assume 20 / 20.

AC#8 reworded under Q-4 (autopilot, auto-accepted): as written it could not happen (the Wrong answer that creates the retry is itself counted, so 49 Correct + 1 fills the window and unlocks level 2); precondition is now 45 counted Correct. AC order unchanged.

Recorded deviation DEV-1 (autopilot): retry list uses class 'retry-cards' only (not 'wrong-cards retry-cards' as R3 said), so locked Wrong-row selectors (ul.wrong-cards li) keep matching only Wrong rows; CSS shared. See doit/TASK-7.5/fix-brief.md.

Build: retry flag (record v2, DB v2 migration), countedAnswers selector, retry placement/cap/seeded suits, slot retries, summary 'Retry cards', levels via selector, deckSize test hook, locked re-pins, one e2e (deck-retry), sweep state, README; DEV-1 applied; gate PASS; full e2e 52 s. basic-drill-seed re-pin also walks deck 2's retry (deck 2's first card is Wrong under the tier cycle) — expected values only.

TASK-7.9 Q-1 (autopilot): locked test re-pinned to answer the new discard question with 'Yes, discard it'; no assertion dropped.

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
Wrong deck cards (time-outs included) now return once as a retry after 3 other cards or at the end, max 5 per deck, never a retry of a retry; total grows; retries are stored with retry:true, never touch the Leitner box, and are excluded from every counted figure via one countedAnswers selector. Summary lists them under 'Retry cards'. Verified: npm test 512/512, e2e 352 passed/0 failed, judge r1 PASS 20/20, v1->v2 browser migration kept all data. Review: 1 NIT, security none. Assumptions to review: Q-1 record v2 plus IndexedDB v2 (the DB version cannot be lowered), Q-2 deckSize test hook, Q-3 slot retries format, Q-4 AC#8 reworded, Q-5 Retry cards section; DEV-1 retry list uses class retry-cards only. Risks: TASK-7.6 must validate slot retries on read; e2e uses 20-card deck until TASK-7.13.
<!-- SECTION:FINAL_SUMMARY:END -->
