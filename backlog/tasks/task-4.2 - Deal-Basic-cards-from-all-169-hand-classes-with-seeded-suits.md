---
id: TASK-4.2
title: Practise every one of the 169 hand classes in the Basic drill
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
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
  - doc-29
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
- [x] #1 Given the Basic card set, When it is listed, Then it contains exactly 169 distinct hand classes: 13 pairs, 78 suited and 78 offsuit, and each class's tier is defined [REQ-015.4]
- [x] #2 Given a fixed seed, When 10,000 Basic cards are dealt across all 169 hand classes (property test), Then every deal has two distinct cards with the class's ranks, suited classes share one suit, offsuit classes and pairs use two different suits, and each of the 4 suits appears as the first card's suit in every family (pair, suited, offsuit) [REQ-015.1]
- [x] #3 Given the Basic drill opened with a fixed test seed (e2e), When the learner answers and continues through 30 cards, Then every card shown is one of the 169 classes and the 30 cards are exactly the sequence that seed yields, which includes at least one pair, one suited and one offsuit class [REQ-015.4]
- [x] #4 Given the same seed twice, When 100 Basic cards are dealt each time, Then both sequences of hand classes and suits are identical [REQ-048.3]
- [x] #5 Given seeded Basic deals of offsuit hands and pairs, When many cards are dealt per class family, Then all 12 ordered (first, second) suit pairs occur, and for suited hands all 4 suits occur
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

Correction (doc): "fast-check is available" above is wrong; fast-check is not installed and was not added (see spec A-1). "AC#13 added from TASK-4.1 follow-up" should read AC#5.

Follow-ups (Step 6a): none.

TASK-6.10 Q-1 (auto-accepted): e2e/basic-drill-seed.spec.ts gains test.setTimeout(60_000) because the Feedback tap guard slows its 30 Continue clicks; no assertion changed.

TASK-6.11 Q-1 (auto-accepted): locked e2e click(s) right after Continue switched to press('Enter') so the answer tap guard adds no CI time; no assertion changed.

TASK-7.15 (auto-accepted): locked e2e re-pinned to deck-order expected values (drill routes now deal 20-card decks); no assertion removed.

TASK-7.3 (auto-accepted): basic-drill-seed e2e re-pinned for the deck end after card 20 (asserts Deck complete, reopens drill); expected codes and every assertion kept.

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
Added BASIC_CARD_SET (the 169 hand classes, same array as HAND_CLASSES) as the Basic deal default, and proved it: set equals an independent 169-class reference with a tier each; 10,000 seeded deals keep the suit rule and use every first suit and all 12 ordered suit pairs; the same seed gives the same 100 cards; one e2e fixes the page clock and checks 30 answered cards equal that seed's sequence. No screen or dependency change. Verified: npm test 198 passed, e2e 118 passed, CI run 47697808470 green, judge round 1 PASS on all 9 SPEC items, review no blocker or major. Assumptions to review: A-1 no fast-check (not installed), A-2 e2e seed via page.clock, A-3..A-5 in doc. Pre-existing, not from this story: classes are dealt uniformly over the 169, so pairs are about 7.7% of cards vs about 5.9% in real deals (TASK-4.1 D-1, never user-approved). No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
