---
id: TASK-4.2
title: Practise every one of the 169 hand classes in the Basic drill
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-06T20:28:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-4.1
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
parent_task_id: TASK-4
priority: high
type: feature
ordinal: 22000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want the Basic drill to deal hands from all 169 hand classes, so that I practise every starting hand I can be dealt, not a fixed few.

The Basic card set is exactly the 169 hand classes: 13 pairs, 78 suited, 78 offsuit (REQ-015.4). E04-S01 deals one card with the suit rule shown by example; this story widens the drill to the full set and proves the suit rule for every class. Every random choice (which class, which suits) goes through E01-S12's seeded random source so deals are reproducible in tests. Deck composition (which classes are due, how many per deck) belongs to E07; this story supplies the card set, the seeded deal and the drill dealing from the full set.

## Requirements covered
- REQ-015 (Must): Basic card — While a Basic deck is running, the app shall show each card as two hole cards and five tier answers.
- REQ-048 (Should): Testable pure logic — The app shall keep chart reading, tiers, grading, prior-action generation, scheduling, deck building, mastery and rank in pure modules with no DOM or storage imports.

Covers: REQ-015, REQ-048

## Notes
fast-check is available for the property test.

Plan key: E04-S02 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given the Basic card set, When it is listed, Then it contains exactly 169 distinct hand classes: 13 pairs, 78 suited and 78 offsuit, and each class's tier is defined [REQ-015.4]
- [ ] #2 Given a fixed seed, When 10,000 Basic cards are dealt across all 169 hand classes (property test), Then every deal has two distinct cards with the class's ranks, suited classes share one suit, offsuit classes and pairs use two different suits, and each of the 4 suits appears as the first card's suit in every family (pair, suited, offsuit) [REQ-015.1]
- [ ] #3 Given the Basic drill opened with a fixed test seed (e2e), When the learner answers and continues through 30 cards, Then every card shown is one of the 169 classes and the 30 cards are exactly the sequence that seed yields, which includes at least one pair, one suited and one offsuit class [REQ-015.4]
- [ ] #4 Given the same seed twice, When 100 Basic cards are dealt each time, Then both sequences of hand classes and suits are identical [REQ-048.3]
- [ ] #5 Given seeded Basic deals of offsuit hands and pairs, When many cards are dealt per class family, Then all 12 ordered (first, second) suit pairs occur, and for suited hands all 4 suits occur
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [ ] #2 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [ ] #3 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [ ] #4 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [ ] #5 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [ ] #6 No new request to another origin is added [REQ-049.1]
- [ ] #7 README or docs updated when a command, setting or behaviour visible to the user changes
- [ ] #8 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Export BASIC_CARD_SET (= HAND_CLASSES) as the default card set for dealRandomBasicCard and BasicDrill
2. Unit tests: every class in the set; 10,000 seeded deals cover all 169 classes with valid suits (plain Vitest loop)
3. One e2e journey: fixed clock seed, deal and answer cards, each card's class in HAND_CLASSES
4. README paragraph

Full spec: doit/TASK-4.2/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC#13 added from TASK-4.1 follow-up (review MINOR: second-suit distribution untested; doc-13).

Build: BASIC_CARD_SET default for dealRandomBasicCard/BasicDrill, seeded 10,000-deal coverage tests, one seeded e2e journey (page.clock), README; gate PASS (186 lines)
<!-- SECTION:NOTES:END -->
