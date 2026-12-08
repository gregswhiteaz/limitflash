---
id: TASK-7.2
title: Build a deck with due cards first, then new cards
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-7.1
  - TASK-4.2
  - TASK-5.7
  - TASK-5.6
  - TASK-1.5
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-57
parent_task_id: TASK-7
priority: high
type: task
ordinal: 38000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Enabler (seeded deck builder) for E07-S03, E07-S16, E07-S11 and E07-S12; the learner sees its output as the cards dealt in a deck (E07-S03 AC3: due cards dealt first). Seeded deck builder (E01-S12's seeded source) over the stored schedules (E07-S01) and answer history. Due cards of the deck's mode, oldest due first, fill up to 60% of the deck rounded down (20 -> 12, 10 -> 6, 30 -> 18, 50 -> 30); for Advanced decks only cards in unlocked levels (E05-S06) count. New cards fill the rest. Basic new cards are drawn uniformly from hand classes never answered in Basic (E04-S02 card set). Advanced new cards pick a drillable spot (E01-S05) uniformly from the unlocked levels, then a hand class; in M2 the hand class is drawn uniformly from the spot's never-answered classes, and E07-S13 (M3) replaces that with the REQ-026 edge mix and limits re-raise spots to reachable hands (REQ-018, a Should delivered in M3). When new cards run out, cards due soonest fill the remainder. No card appears twice in a deck (retry cards of REQ-023.4 excepted). Concrete suits and prior actions come from E04-S02 / E05-S07's dealer for the chosen card. Same seed and same stored state give the same deck.

## Requirements covered
- REQ-025 (Must): Deck composition — When the app builds a deck, the app shall fill it with due cards first and then new cards.

Covers: REQ-025

## Notes
Build the card list first (keys), then ask the dealers for concrete cards so seeds stay stable. Seed comes from the clock in the app and is fixed in tests.

Plan key: E07-S02 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given 15 Basic cards due and a deck size of 20, When a Basic deck is built, Then its first 12 cards are due cards in order of due time, oldest first, and the other 8 are new cards [REQ-025.1, REQ-025.2]
- [x] #2 Given 4 Basic cards due and a deck size of 20, When a Basic deck is built, Then it holds those 4 due cards and 16 new cards [REQ-025.1, REQ-025.2]
- [x] #3 Given Advanced cards due in levels 1 and 3 while only levels 1 and 2 are unlocked, When an Advanced deck is built, Then no due level-3 card is in the deck, and Basic due cards are never in an Advanced deck [REQ-025.1]
- [x] #4 Given 160 of the 169 hand classes already answered in Basic and none due, When a 20-card Basic deck is built, Then it holds the 9 never-answered classes followed by the 11 cards due soonest [REQ-025.2, REQ-025.4]
- [x] #5 Given a fixed seed and an empty Basic history, When 10,000 Basic decks of 20 are built (property test, 200,000 new-card draws), Then no deck repeats a card and each of the 169 hand classes is drawn as a new card within 20% of the uniform share (1,183 draws, so between 947 and 1,420) [REQ-025.3, REQ-025.4]
- [x] #6 Given levels 1 and 2 are unlocked, an empty history and a fixed seed, When 1,000 Advanced decks are built, Then every new card is in a drillable unopened or limpers spot, each of those spots is picked within 20% of the uniform share, and no deck repeats a card [REQ-025.5, REQ-025.3]
- [x] #7 Given the same seed and the same stored schedules and history, When a deck is built twice, Then both decks hold the same cards with the same suits and prior actions in the same order; and a different seed gives a different deck [REQ-025.6]
- [x] #8 Given a fixed seed, no due cards and exactly 30 Basic hand classes never answered, When 3,000 Basic decks of 10 are built from that same stored state, Then every new card is one of those 30 classes, no already-answered class is drawn as a new card, and each of the 30 classes is drawn within 20% of the uniform share (1,000 draws, so between 800 and 1,200) [REQ-025.4]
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
1. parseCardKey in schedule.ts
2. src/core/deck/deck.ts: buildBasicDeck / buildAdvancedDeck / dueShare (keys first, then concrete dealing)
3. Acceptance + property tests (AC#5/6/8 in normal suite, bare 30_000 timeouts)
4. Gates

Full spec: doit/TASK-7.2/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-7.1: schedule keys are 'basic:<hand>' / 'adv:<seat>:<situation>:<hand>'. There is no parseCardKey yet; add it (key to hand and spot) in this task if deck building needs concrete cards from due keys.

Build: src/core/deck/deck.ts (buildBasicDeck, buildAdvancedDeck, dueShare; keys first then dealing on one stream), parseCardKey in schedule.ts, acceptance/property/rules tests (AC#5 0.8 s, AC#6 0.3 s, AC#8 0.2 s under coverage); gate PASS.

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
Added the pure seeded deck builder src/core/deck/deck.ts (buildBasicDeck, buildAdvancedDeck, dueShare) and parseCardKey in schedule.ts. Due cards come first (oldest first, capped at 60% rounded down), then uniform new cards, then soonest-due fill. The same seed and state give the same deck. Verified: judge round 1 PASS 16/16, 426 tests, deck.ts 100% coverage, 550-state oracle comparison and a 5-mutant check. Code review found nothing. Assumptions to review: A-1..A-9 in doc-57. Q-2: never answered means no schedule, so cards answered in today's non-deck drills still count as new. Not wired into the UI: TASK-7.3, 7.15, 7.12, 7.5 and 7.11 own that.
<!-- SECTION:FINAL_SUMMARY:END -->
