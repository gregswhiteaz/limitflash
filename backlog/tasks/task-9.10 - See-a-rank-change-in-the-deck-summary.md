---
id: TASK-9.10
title: See a rank change in the deck summary
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-9.2
  - TASK-7.4
  - TASK-7.7
  - TASK-7.8
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-84
parent_task_id: TASK-9
priority: high
type: feature
ordinal: 76000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want the deck summary to name any rank change during the deck, so that I notice the moment I move up or slip down.

REQ-027.3: the summary (E07-S04, also after End deck E07-S05) names any level unlocked (E07-S07) and any rank change during the deck. The rank is re-evaluated after every answer (REQ-031); every change of the current rank caused by an answer in the deck is named in order, as from-rank and to-rank. Retry answers never change the rank (REQ-023.5).

## Requirements covered
- REQ-027 (Must): Deck summary — When a deck ends, the app shall show a summary of the deck.

Covers: REQ-027

## Notes
Record the rank before and after each counted answer of the deck (or recompute from the deck's answers in history order) so a resumed deck's summary still names changes made before the restart.

Plan key: E09-S09 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given 95 Basic answers all Correct and a current rank of Novice, When the learner plays a 20-card Basic deck all Correct, Then the summary names the rank change from Novice to Apprentice [REQ-027.3]
- [x] #2 Given a current rank of Regular, When an Advanced deck brings the last 100 Advanced cards below 85.0%, Then the summary names the rank change from Regular to Apprentice [REQ-027.3]
- [x] #3 Given an answer in the deck raises the rank from Novice to Apprentice and a later answer in the same deck drops it back to Novice, When the summary shows, Then it names both changes, Novice to Apprentice then Apprentice to Novice [REQ-027.3]
- [x] #4 Given a deck during which the rank does not change, When the summary shows, Then it names no rank change [REQ-027.3]
- [x] #5 Given an answer raises the rank from Novice to Apprentice, When the learner picks End deck after it, Then the summary names the rank change from Novice to Apprentice [REQ-027.3]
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
1. rank.ts: shared rule-evaluation helper; rankChanges(history, deckId) in one pass (counted answers only)
2. useDeckRun exposes rankChanges once ended; BasicDeck/AdvancedDeck pass it to DeckSummary
3. DeckSummary: 'Rank: X → Y' lines after level notices (Q-1, Q-2)
4. Tests (AC#1-5, retry, property vs rankOf), one sweep state, README; gates

Full spec: doit/TASK-9.10/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-2 auto-accepted (recommended), see doit/TASK-9.10/qa.md. No locked re-pins.

Build: evaluateRules shared helper, rankChanges one pass, useDeckRun.rankChanges once ended, DeckSummary 'Rank: X → Y' lines, tests (incl. property test vs rankOf), one sweep state, README; gate PASS.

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
Deck summary now names every rank change caused by the deck's answers, in order, as 'Rank: X → Y' after level notices (REQ-027.3). Implemented via single-pass rankChanges sharing an evaluateRules helper with evaluateRank, computed in useDeckRun once ended. Verified: judge r1 PASS 10/10; Chromium and WebKit e2e (12 runs) with axe 0 violations and actions fitting; property test 200 histories (141 with changes) matching prefix-by-prefix rankOf. Assumptions A-1..A-4 to review (stored answers only, deck-id naming, no heading/live region, compute only when ended). Risks: one NIT (identity match); scope about 965 lines, mostly tests. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
