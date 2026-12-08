---
id: TASK-7.13
title: Get decks of the size I chose in Settings
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-10.2
  - TASK-7.3
  - TASK-7.15
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-87
parent_task_id: TASK-7
priority: high
type: feature
ordinal: 78000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want each new deck to use the deck size from Settings, so that I can match a session to the time I have.

Wires E10-S01's deck-size setting (Settings ships in M2 with E10-S01) into deck start. Deck size 10, 20 (default), 30 or 50 is read when a deck starts and kept for that deck, so a change applies from the next deck (REQ-033). The deck record stores the size used. Due-card cap follows E07-S02 (60% rounded down: 10 -> 6, 30 -> 18, 50 -> 30). The answer-timer snapshot is E07-S15 (M3).

## Requirements covered
- REQ-023 (Must): Decks — When the user starts a drill, the app shall deal a deck of the chosen size and end it with a summary.
- REQ-025 (Must): Deck composition — When the app builds a deck, the app shall fill it with due cards first and then new cards.
- REQ-057 (Must): Stored deck record — When a deck starts, the app shall store a deck record on the device and update it when the deck ends.

Covers: REQ-023, REQ-025, REQ-057

Plan key: E07-S11 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given Settings deck size 10, When the learner starts a Basic drill, Then the deck has 10 cards, progress reads "0 / 10" and the deck record's size is 10 [REQ-023.1, REQ-057.1]
- [x] #2 Given Settings deck size 50 and 40 Advanced cards due, When an Advanced deck starts, Then it has 50 cards of which the first 30 are due cards [REQ-023.1, REQ-025.1]
- [x] #3 Given a 20-card deck in progress, When the learner changes deck size to 30 in Settings and returns to the deck, Then the deck still totals 20; and the next deck has 30 cards [REQ-023.1]
- [x] #4 Given Settings deck size 30, When the learner starts an Advanced drill, Then the progress reads "0 / 30" and the deck ends after the 30th card (plus any retry cards) [REQ-023.1, REQ-023.2]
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
1. useDeckRun reads useSettings().deckSize at deck mount (deckSize prop still wins)
2. Acceptance tests AC#1-4 (size 10/50 due cap/mid-deck change/30), unit tests, one additive sweep state
3. README update; gates

Full spec: doit/TASK-7.13/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: no ask items.

Build: useDeckRun size = options.deckSize ?? useSettings().deckSize at mount; acceptance AC#1-4, 2 unit tests, one additive sweep state, README; gate PASS.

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
A new deck now takes its size from Settings (10/20/30/50, default 20) via one change in useDeckRun; the deck is fixed at that size, so a change applies from the next deck and a resumed deck keeps its stored size. Verified: judge r1 PASS 9/9; Chromium and WebKit e2e 8/8; holdout due caps 6/12/18/30 and invalid settings fall back to 20; axe 0; npm test, lint, typecheck pass. Assumptions to review: A-1 deckSize prop stays a test hook and wins over Settings; A-2 size read once per deck mount; A-3 one additive layout-sweep state. Risks: none known; 1 README line-length NIT left unfixed. No follow-ups.
<!-- SECTION:FINAL_SUMMARY:END -->
