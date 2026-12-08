---
id: TASK-9.5
title: See my last 30 decks and my totals on Progress
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-9.1
  - TASK-7.4
  - TASK-7.7
  - TASK-7.5
  - TASK-7.9
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-80
parent_task_id: TASK-9
priority: high
type: feature
ordinal: 71000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to see a line chart of my recent deck scores with my lifetime totals, so that I can see whether I am improving over time.

REQ-030.4: a line chart shows the accuracy of each of the last 30 decks. REQ-030.5: totals show cards answered and decks finished. Deck records (REQ-057, written by E07-S03/S04/S05/S09) hold id, mode, filter, size, start/end time and status (in progress, finished, discarded); answers carry their deck id (REQ-042.4). The chart plots finished decks only (a discarded deck ends without a summary, an in-progress deck has no result), oldest to newest by start time; a deck's accuracy is computed like its summary (E07-S04): non-retry answers with that deck id, E01-S09 accuracy. Decks finished = deck records with status finished. Cards answered = answer records that are neither retry-flagged nor mode Lesson (REQ-014.3); answers of discarded decks stay recorded and count (REQ-028.3). Retry answers are left out of the cards-answered total (REQ-023.7).

## Requirements covered
- REQ-023 (Must): Decks — When the user starts a drill, the app shall deal a deck of the chosen size and end it with a summary.
- REQ-030 (Must): Progress screen — When the user opens Progress, the app shall show accuracy by mode, seat group and level, the levels unlocked and the rank.

Covers: REQ-023, REQ-030

## Notes
Draw the chart with inline SVG (no chart library request to another origin). A finished deck with zero answered cards (End deck at once) has accuracy "—" and plots no point.

Plan key: E09-S02 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given 35 finished decks with known accuracies, When Progress opens, Then the line chart has 30 points, one for each of the 30 most recently started finished decks, in start order from oldest to newest, and the first point is the 6th deck's accuracy [REQ-030.4]
- [x] #2 Given 3 finished decks scoring 80.0%, 90.0% and 100.0% in that order, When Progress opens, Then the chart shows exactly 3 points with those values in that order [REQ-030.4]
- [x] #3 Given a finished 10-card deck with 9 Correct and 1 Wrong whose retry card was answered Wrong, When Progress opens, Then that deck's point reads 90.0% [REQ-030.4]
- [x] #4 Given 2 finished decks, 1 discarded deck and 1 deck in progress, When Progress opens, Then the chart has 2 points and decks finished reads 2 [REQ-030.4, REQ-030.5]
- [x] #5 Given 120 Basic and Advanced non-retry answers across finished, discarded and in-progress decks plus 3 retry answers and 5 lesson practice answers, When Progress opens, Then cards answered reads 120 [REQ-030.5, REQ-023.7]
- [x] #6 Given a fresh install, When Progress opens, Then the chart shows no points, cards answered reads 0 and decks finished reads 0 [REQ-030.4, REQ-030.5]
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
1. Session deck records: StoredDecksContext, provider decks prop + recordDeck, StorageGate passes loaded decks (validated, invalid skipped), finish() mirrors the finished record (D-1)
2. Pure deck-history functions: last 30 finished decks by start, per-deck accuracy (countedAnswers), totals
3. Progress 'Decks' section after Levels: totals, inline SVG line chart + hidden table, empty state (Q-1..Q-3)
4. Tests, seedDecks helper + one sweep state, README; gates

Full spec: doit/TASK-9.5/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1..Q-3 auto-accepted (recommended), see doit/TASK-9.5/qa.md. Deck records now kept in the session (storage read path) — security review will run.

Build: deck records in session (validated, invalid skipped; finish mirrors finished record), deck-history.ts, DeckChart (inline SVG + hidden table), Progress Decks section, seedDecks + sweep state, README; gate PASS. Deviation: hidden points table wrapped in div.deck-points (relative, overflow hidden) — it caused horizontal scroll at 320 px.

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
Progress now has a Decks section: a line chart of accuracy for the 30 most recently started finished decks (oldest to newest) plus Cards answered and Decks finished totals. Deck records are kept in the session and validated; invalid ones are skipped. Verified: judge r1 PASS 12/12, branch CI 47875974701 green, Chromium and WebKit e2e (new deck appears without reload, 35 seeded decks match an independent calculation, 7 malformed record kinds ignored), axe 0 violations. Review assumptions A-1..A-5 (empty decks get no point, even spacing, plain integers). Deviation: div.deck-points wrapper fixes a 320px overflow. Scope 943 lines vs 850 budget. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
