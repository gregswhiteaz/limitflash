---
id: TASK-7.4
title: See a summary of my deck when it ends
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-7.3
  - TASK-7.15
  - TASK-1.11
  - TASK-1.10
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-62
parent_task_id: TASK-7
priority: high
type: feature
ordinal: 52000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want a summary of how I did when my deck ends, so that I can review my mistakes and decide whether to keep going.

Shown when the last card's feedback is continued. Shows accuracy with its Acceptable count (E01-S09 formatter: (Correct + Acceptable) / answered, one decimal), counts of Correct, Acceptable, Wrong and Major, and the median answer time in seconds with one decimal place (median of an even count = mean of the two middle values). Lists every Wrong card: hand, spot (Advanced, '<seat> (<group>) <situation>'), the learner's answer and the chart answer (Basic: tiers). Offers 'Another deck' (same mode and filter) and 'Home'. Finishing the deck by its last card sets the deck record's status finished and its end time. Deck records are kept until a progress reset (the reset is E09's). Level unlock notice is E07-S07; rank change is E09.

## Requirements covered
- REQ-027 (Must): Deck summary — When a deck ends, the app shall show a summary of the deck.
- REQ-057 (Must): Stored deck record — When a deck starts, the app shall store a deck record on the device and update it when the deck ends.

Covers: REQ-027, REQ-057

## Notes
Compute the summary from the deck's stored answer records (by deck id) so a resumed deck's summary includes answers from before the restart.

Plan key: E07-S04 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a 20-card Advanced deck answered with 15 Correct, 2 Acceptable and 3 Wrong of which 1 is Major, When the summary shows, Then it reads accuracy "85.0%" with "2 Acceptable", Correct 15, Acceptable 2, Wrong 3 and Major 1 [REQ-027.1]
- [x] #2 Given a 10-card deck with answer times 1.0, 1.2, 1.4, 1.5, 1.6, 2.0, 2.2, 2.9, 3.1 and 4.0 s, When the summary shows, Then the median answer time reads "1.8 s" [REQ-027.1]
- [x] #3 Given an Advanced deck where KQo in LJ unopened was answered Call (chart Raise), When the summary shows, Then its Wrong list holds KQo, "LJ (Middle)" unopened, answer Call and chart answer Raise [REQ-027.2]
- [x] #4 Given a Basic deck where AA was answered Playable (chart Premium), When the summary shows, Then its Wrong list holds AA, answer Playable and chart answer Premium, with no spot [REQ-027.2]
- [x] #5 Given a deck with no Wrong answers, When the summary shows, Then no Wrong card is listed and Wrong and Major read 0 [REQ-027.1, REQ-027.2]
- [x] #6 Given the summary of an Advanced deck, When the learner picks "Another deck", Then a new Advanced deck starts at "0 / 20"; and When the learner picks "Home" instead, Then Home is shown [REQ-027.4]
- [x] #7 Given the last card of a deck is answered and continued, When the deck record is read, Then its status is finished and its end time is set [REQ-057.2]
- [x] #8 Given 40 finished deck records, When the app is closed and launched again and 3 more decks are played, Then all 43 deck records are still stored unchanged [REQ-057.3]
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
1. Pure summary computation (counts, accuracy, median, Wrong rows) from the deck's records
2. DeckSummary UI wrapping DeckComplete; Another deck (key bump, shared write chain) and Home; tap guard
3. Deck record finished + endedAt on the last Continue
4. Tests (acceptance AC#1-8, unit), one e2e (deck-summary), 2 sweep states, deck-end re-pin, README
5. Gates

Full spec: doit/TASK-7.4/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-7.3: replaces the minimal 'Deck complete' screen (src/ui/deck-view.tsx DeckComplete). Must re-pin e2e/deck-end.spec.ts, src/ui/deck-progress.acceptance.test.tsx and the basic-drill-seed deck-end steps. The deck record stays in-progress and the slot at position 20 until AC#7. Optional: at 320x667 the tallest Advanced card scrolls 24 px when the storage-failure notice shows (consider an AC).

AC#3 reworded under Q-3 (autopilot, auto-accepted): the bundled chart answers Raise for KQo in LJ unopened (full-ring.expected.tsv), so the AC now says chart answer Raise. AC order unchanged.

Build: summarizeDeck (core), DeckSummary UI (figures, Another deck/Home, Wrong list), finished record + endedAt, shared write chain across decks, tests, one e2e (deck-summary), 2 sweep states, deck-end re-pin, README; gate PASS; full e2e 51 s. Builder flagged a possible timing risk in locked deck-progress.acceptance (innerHTML snapshot vs 500 ms tap-guard attribute).

TASK-7.5 (auto-accepted): locked test(s) re-pinned for the retry flag (record v2 / DB v2) and retry play order, or a sweep state appended; no assertion dropped (see doit/TASK-7.5/qa.md).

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
Added the deck summary under 'Deck complete': accuracy with Acceptable count, Correct/Acceptable/Wrong/Major counts, median time, Wrong card list, Another deck and Home. The last Continue now stores the deck record as finished with endedAt. Verified: judge r1 PASS 17/17, all gates green, 2 review rounds (one MAJOR flake risk fixed), security clean. Review assumptions A-1..A-9 in doc-62 (esp. A-6 500 ms tap guard, A-8 scrolling summary); AC#3 reworded to chart Raise. Risks: SC-2 resume race noted on TASK-7.6; changed lines 1475 vs budget 1150.
<!-- SECTION:FINAL_SUMMARY:END -->
