---
id: TASK-7.1
title: Schedule each card in five Leitner boxes
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-1.4
  - TASK-1.8
  - TASK-1.6
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-46
parent_task_id: TASK-7
priority: high
type: task
ordinal: 16000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Enabler (pure scheduling module) for the deck stories E07-S02, E07-S03 and E07-S16. Learner benefit: cards answered Wrong return in the next deck and cards known wait up to 21 days; the learner observes this through E07-S03 (a card missed in one deck is dealt first in the next). Tested with an injectable fake clock for every transition (REQ-024 fit). A card is a hand class in Basic mode and a hand class in a drillable spot in Advanced mode (Focus cards are Advanced cards). First answer: Correct -> box 2, Acceptable or Wrong (including time-out) -> box 1. Later answers: Correct moves up one box (max 5), Acceptable keeps the box, Wrong moves to box 1. Due after: box 1 at once, box 2 after 1 day, box 3 after 3 days, box 4 after 7 days, box 5 after 21 days. Scheduling uses the device clock; a clock moved backwards never makes a card due earlier than it was. Retry cards (REQ-023.5, E07-S06) never change a box; the caller skips them. Grades come from E01-S04 / E01-S08; schedules are stored through E02-S04.

## Requirements covered
- REQ-024 (Must): Spaced-repetition schedule — The app shall schedule each card with 5 Leitner boxes.

Covers: REQ-024

## Notes
Compute the next due time from the later of now and the card's last answer time. Card key: 'basic:<class>' or 'adv:<seat>:<situation>:<class>'. Keep the module free of storage imports (REQ-048.1).

Plan key: E07-S01 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given a Basic card never answered, When it is answered Correct, Then it goes to box 2; and When a different never-answered card is answered Acceptable or Wrong, Then it goes to box 1 [REQ-024.1]
- [x] #2 Given a card in box 3, When it is answered Correct, Then it moves to box 4; Acceptable keeps it in box 3; Wrong moves it to box 1 [REQ-024.2]
- [x] #3 Given a card in box 5, When it is answered Correct, Then it stays in box 5 [REQ-024.2]
- [x] #4 Given a fake clock at 2026-01-10 12:00, When a card lands in box 1, 2, 3, 4 or 5, Then it is due at 2026-01-10 12:00, 2026-01-11 12:00, 2026-01-13 12:00, 2026-01-17 12:00 or 2026-01-31 12:00 respectively [REQ-024.3]
- [x] #5 Given a card in box 2 due 2026-01-11 12:00, When the fake clock reads 2026-01-11 11:59, Then the card is not due; and at 2026-01-11 12:00, Then it is due [REQ-024.3]
- [x] #6 Given AKs answered as a Basic card and AKs answered in HJ raise and in CO unopened as Advanced cards, When their schedules are read, Then there are three separate cards (Basic AKs, HJ raise AKs, CO unopened AKs), each with its own box and due time [REQ-024.4]
- [x] #7 Given a card answered Correct into box 3 at 2026-01-10 12:00 (due 2026-01-13 12:00), When the device clock is moved back to 2026-01-08 and the card is answered Correct again, Then it moves to box 4 with a due time no earlier than 2026-01-17 12:00 [REQ-024.5]
- [x] #8 Given stored schedules and the device clock moved back 5 days, When the due cards are listed, Then no card has a due time earlier than before the clock moved [REQ-024.5]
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
1. Pure src/core/schedule/schedule.ts: cardKey, scheduleAnswer(previous, grade, now), isDue, dueCards, isCardSchedule; 24h days; answeredAt never goes backwards
2. Acceptance tests (8 ACs with fake clock) and rules tests
3. Gates

Full spec: doit/TASK-7.1/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Build: pure schedule module (cardKey, scheduleAnswer, isDue, dueCards, isCardSchedule) with fake-clock tests; gate PASS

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
Added pure Leitner scheduling module src/core/schedule/schedule.ts (cardKey, scheduleAnswer, isDue, dueCards, isCardSchedule) for REQ-024: 5 boxes, 0/1/3/7/21-day intervals, clock-back safe via max(now, previous.answeredAt). Verified: 14 new tests, npm test 347 pass, coverage 99.67% (schedule.ts 100%), lint/typecheck clean, judge r1 PASS, code review clean. Assumptions to review: Q-1 persisted format {box,dueAt,answeredAt} with keys basic:<hand>/adv:<seat>:<situation>:<hand>, A-1 day = 24h (due shifts 1h across DST), A-2..A-7. Follow-ups: TASK-7.15 to validate schedules with isCardSchedule on load; TASK-7.2 may need parseCardKey. Low risk: isCardSchedule can throw on a throwing Proxy (unreachable from storage).
<!-- SECTION:FINAL_SUMMARY:END -->
