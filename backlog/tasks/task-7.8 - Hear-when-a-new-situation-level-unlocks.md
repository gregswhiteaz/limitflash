---
id: TASK-7.8
title: Hear when a new situation level unlocks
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
  - TASK-6.2
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-67
parent_task_id: TASK-7
priority: high
type: feature
ordinal: 65000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to be told when my answers unlock a new situation level, so that I know new kinds of spots will now appear in my decks.

Level rules are E05-S06 (levels: 1 unopened; 2 limpers; 3 raise; 4 raise-and-calls; 5 re-raise and re-raise-not-mine; 6 blind-defence-early and blind-defence). When an answer unlocks a level, that answer's feedback shows 'Level <n> unlocked: <situations>' and the deck summary names it the same way. Retry answers never unlock (E07-S06). Unlocks take effect from the next deck built.

## Requirements covered
- REQ-019 (Must): Situation levels — The app shall deal Advanced cards only from unlocked levels, unlocking levels in order.
- REQ-027 (Must): Deck summary — When a deck ends, the app shall show a summary of the deck.

Covers: REQ-019, REQ-027

## Notes
Situation names as used elsewhere in the UI (E05-S09 / E08-S01); keep one formatter.

Plan key: E07-S07 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given level 1 is newest with 49 answered level-1 cards of which 44 are Correct, When the learner answers a level-1 card Correct in a deck, Then the feedback shows "Level 2 unlocked: limpers" [REQ-019.6]
- [x] #2 Given level 2 unlocked during a deck, When the deck's summary shows, Then it shows "Level 2 unlocked: limpers" [REQ-019.6, REQ-027.3]
- [x] #3 Given an answer unlocks level 5, When its feedback shows, Then it reads "Level 5 unlocked: re-raise, re-raise-not-mine" [REQ-019.6]
- [x] #4 Given an answer that does not unlock a level, When its feedback and the deck summary show, Then neither shows a level-unlocked notice [REQ-019.6]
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
1. levelUnlocks (pure) + levelUnlockedText formatter in level.ts
2. AdvancedDeck replay over session answers; notice in AdvancedFeedback (Q-1) and DeckSummary
3. Acceptance AC#1-4 + retry threshold, unit tests, two sweep states, README
4. Gates

Full spec: doit/TASK-7.8/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Autopilot: Q-1 auto-accepted (recommended), see doit/TASK-7.8/qa.md. Sweep append unlocked under its owners. AC#1 arithmetic verified (45/50 ≥ 90%).

Build: levelUnlocks + levelUnlockedText (level.ts), notice in Advanced feedback (Continue's description) and deck summary (Q-1), acceptance/unit tests, two sweep states, README; gate PASS.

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
Level-unlocked notice: an answer that unlocks a level now shows 'Level <n> unlocked: <situations>' in its feedback, and the deck summary names each level unlocked by the deck's answers. One replay (levelUnlocks in level.ts) now backs both the notice and newestUnlockedLevel, with one formatter. Verified: judge r1 PASS 11/11, npm test 601 passed, e2e 384 passed (Chromium and WebKit), lint, typecheck and Prettier clean. Review r1 had one MAJOR (the summary deckId filter was untested), fixed with test (f). Assumptions A-1..A-5 are in doc-67: no notice for unsaved answers, no role=status on the notice, summary line has no heading, no notice in the stream test hook. Follow-ups, already owned: TASK-7.12 reuses levelUnlocks/AdvancedFeedback/DeckSummary, and TASK-9.10's rank line sits next to the notice.
<!-- SECTION:FINAL_SUMMARY:END -->
