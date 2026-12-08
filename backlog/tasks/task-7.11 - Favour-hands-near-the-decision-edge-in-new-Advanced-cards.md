---
id: TASK-7.11
title: Favour hands near the decision edge in new Advanced cards
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T15:46:00Z'
labels:
  - dream-limit-flash
milestone: m-2
dependencies:
  - TASK-7.2
  - TASK-1.3
  - TASK-5.11
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-110
parent_task_id: TASK-7
priority: medium
type: feature
ordinal: 88000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want new Advanced cards to favour hands near the spot's decision edge, so that I spend my reps on real decisions instead of trivial folds.

Replaces E07-S02's uniform hand pick for new Advanced and Focus cards (REQ-025.5 'then a hand class by REQ-026'). In a spot, an edge hand has chart action call or raise, or its tier (E01-S03) is the weakest tier the spot plays (weakest tier among hands with call/raise) or one tier weaker. Every other hand in the spot is an obvious fold. Obvious folds are at most 20% rounded down of the deck's new Advanced cards (20 new -> max 4; 8 new -> max 1; 4 new -> 0). Edge hands are drawn uniformly within the spot. Fit: seeded test over 1,000 decks. For re-raise spots, both edge and fold picks are drawn only from the reachable hands E05-S11 exposes (REQ-018).

## Requirements covered
- REQ-018 (Should): Reachable hands in re-raise spots — When the app deals a re-raise card, the app shall deal only a hand that the user's earlier raise could have come from.
- REQ-026 (Should): Advanced new-card mix — When the app picks a hand class for a new Advanced card, the app shall favour hands near the spot's decision edge.

Covers: REQ-018, REQ-026

## Notes
Pick a spot first (REQ-025.5), then draw edge vs fold under the remaining fold budget.

Plan key: E07-S13 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given the CO unopened spot, When its hands are classified, Then every hand whose action is call or raise is an edge hand, every folded hand whose tier is the weakest tier CO unopened plays or one tier weaker is an edge hand, and every other hand is an obvious fold [REQ-026.1, REQ-026.2]
- [x] #2 Given UTG unopened (raises only Premium and Strong), When its hands are classified, Then folded Playable hands are edge hands and folded Speculative and Trash hands are obvious folds [REQ-026.1, REQ-026.2]
- [x] #3 Given a fixed seed and all levels unlocked, When 1,000 Advanced decks are built from an empty history, Then in every deck obvious folds are at most 20% (rounded down) of its new Advanced cards [REQ-026.3]
- [x] #4 Given a deck with 4 new Advanced cards, When it is built, Then none of them is an obvious fold [REQ-026.3]
- [x] #5 Given a fixed seed, When 100,000 new edge-hand picks are made in BTN unopened, Then every edge hand of that spot is picked and each within 20% of the uniform share [REQ-026.4]
- [x] #6 Given a fixed seed and all levels unlocked, When deck building picks 10,000 new Advanced cards in re-raise spots, Then every hand class picked for UTG to BTN or SB is one whose action is raise in that seat's unopened spot, and every hand class picked for BB is one whose action is raise in the BB limpers spot [REQ-018.1, REQ-018.2]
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
1. src/core/deal/edge-hands.ts: spotHands(spot) -> {edge, folds} (cached)
2. deck.ts: plan N new cards, fold budget floor(N/5), spread fold draws; re-raise lists filtered by reRaiseHands; few-edge fallback to soonest-due
3. Acceptance tests (classification, 1,000 decks, 4-card deck, 100k BTN picks, 10k re-raise)
4. Re-pins: TASK-7.3, TASK-7.15 seeds; TASK-7.9 case (e)

Full spec: doit/TASK-7.11/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-6 auto-accepted (recommended), see doit/TASK-7.11/qa.md. Q-5 flagged for user review: literal edge rule leaves 21 spots (25 incl. re-raise) with no obvious folds.

Build: edge-hands.ts spotHands; deck.ts plans N new cards with fold budget floor(N/5) spread through the deck, re-raise lists via reRaiseHands, few-edge fallback to soonest-due; acceptance tests; re-pins per Q-6 (deck-drill also got a bounded while guard so it fails instead of hanging). Gate PASS.

Follow-up: TASK-7.18 (spike: user decides whether to narrow the edge rule, Q-5).

TASK-7.17 Q-3 (auto-accepted): e2e/layout-sweep.spec.ts gains a 'Basic drill, updated in another window' state; existing entries unchanged.

TASK-10.3 Q-2 (auto-accepted): layout-sweep Settings checked-radio query narrowed to deck-size; one timer-restart state appended; no assertion dropped.

TASK-10.4 Q-2: append 3 countdown/timed-out sweep states; no existing entry changed (auto-accepted).

TASK-10.6 Q-3: append one Focus chooser sweep entry (Blinds, levels 1-2 unlocked); no existing entry changed (auto-accepted).

TASK-9.12 Q-3: append two Settings reset sweep states; no existing entry changed (auto-accepted).

TASK-7.19: re-pin edge/fold sets to REQ-026.1 as narrowed by TASK-7.18 (folding Trash never edge; user Q-1 2026-12-08); expected values only, no assertion dropped.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
New Advanced/Focus deck cards now favour edge hands: obvious folds capped at floor(N/5), re-raise cards only from reRaiseHands, fewer new cards plus soonest-due fill when edges run out. Added spotHands (src/core/deal/edge-hands.ts), acceptance tests, README line; re-pinned three other-story UI tests with all assertions kept. Verified: judge r1 10/10, review r1 1 MINOR, branch CI green. Review: assumptions A-1..A-5 and auto-accepted Q-1..Q-6; especially Q-5, where the literal rule leaves 21 spots (25 with re-raise, incl. CO/BTN unopened) with no folds, so the feature is a no-op there; narrowing is a requirement change. Risk: none known.
<!-- SECTION:FINAL_SUMMARY:END -->
