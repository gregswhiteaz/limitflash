---
id: TASK-1.9
title: Build the answer record for every answered card
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-1.8
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-21
parent_task_id: TASK-1
priority: high
type: task
ordinal: 17000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want every answered card captured with everything needed to measure my progress, so that mastery, rank and summaries can be computed from my history.

Pure record builder (storage is E02). Fields: time, mode (Basic, Advanced, Focus, Lesson), hand class, concrete cards, spot (Advanced and Focus only), the learner's answer, grade, Major flag, answer time in ms, timed-out flag, chart version used, and the id of the deck or lesson it was answered in. A timed-out card is recorded Wrong, not Major, with answer "Time-out" (the timer itself is E10; its feedback is E06). Enabler (pure logic, no UI): the learner sees this through E02-S04, E03-S02, E05-S06, E06-S08, E07-S03, E10-S03; learner benefit: mastery, rank and summaries can be computed from my history.

## Requirements covered
- REQ-008 (Should): Timed-out cards — If the answer timer runs out before the user answers, then the app shall grade the card Wrong and not Major.
- REQ-042 (Must): Stored answer record — When a card is answered, the app shall store an answer record on the device.

Covers: REQ-008, REQ-042

## Notes
Chart version comes from the manifest (E01-S02). Storage round-trip of 1,000 records is E02's (REQ-043). Keep the type versioned for REQ-043.3 migrations.

Plan key: E01-S10 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given an Advanced card AhKh in HJ raise (chart v1 cell raise) answered Raise in 1,840 ms in deck D, When its record is built, Then it holds the time, mode Advanced, hand class AKs, cards Ah Kh, spot HJ raise, answer Raise, grade Correct, Major false, answer time 1840, timed-out false, chart version 1 and deck id D [REQ-042.1, REQ-042.2, REQ-042.4]
- [x] #2 Given a Basic card answered with a tier in deck D, When its record is built, Then mode is Basic, there is no spot, and the answer is the picked tier [REQ-042.1]
- [x] #3 Given a Focus card answered in a Focus deck F, When its record is built, Then mode is Focus, the spot is set and the deck id is F [REQ-042.1, REQ-042.4]
- [x] #4 Given a lesson practice card in CO unopened answered in lesson L, When its record is built, Then mode is Lesson, the spot is CO unopened and the record holds lesson id L [REQ-042.1, REQ-042.4]
- [x] #5 Given an Advanced card AA in UTG unopened that times out, When its record is built, Then the answer is "Time-out", the grade is Wrong, Major is false and timed-out is true [REQ-008.1]
- [x] #6 Given a Basic card that times out, When its record is built, Then the answer is "Time-out", the grade is Wrong, Major is false and timed-out is true [REQ-008.1]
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
1. src/core/record/answer-record.ts: AnswerRecord (14 keys, schemaVersion 1, extends GradedAnswer) and buildAnswerRecord(card)
2. Grade through gradeBasic/gradeAdvanced; a time-out is answer 'Time-out', Wrong, not Major
3. Caller passes in the clock and the ids; check mode, spot and deckId/lessonId agree
4. Export FULL_RING_CHART_VERSION from full-ring.ts
5. Acceptance tests, property test over the whole chart, rejection-path tests

Full spec: doit/TASK-1.9/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
From TASK-1.11 (spec A-2): name the answer record's fields grade and timedOut so records can be passed to accuracyOf (src/core/accuracy) without conversion.

Build: src/core/record/answer-record.ts (AnswerRecord schemaVersion 1, 14 keys; buildAnswerRecord grades via gradeBasic/gradeAdvanced; time-out = 'Time-out'/Wrong/not Major); FULL_RING_CHART_VERSION exported. Gate PASS. SPEC-10: branch CI 47643295346 green on c0147b6. SPEC-11: scope/network/clock check exit 0.

Step 6a: TASK-2.7 AC#9 added (revalidate records read back from storage); TASK-7.5 note added (retry flag + schemaVersion). Unknown mode, echo cut, check order and answerMs bounds are below the bar (doc-21).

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
Added src/core/record/answer-record.ts: buildAnswerRecord grades each answered card against the bundled chart and returns a fixed 14-key persisted record (time-out = 'Time-out', Wrong, not Major). Exports FULL_RING_CHART_VERSION. Verified: judge PASS 11/11, 9 new tests (about 24,500 cases), all 7 mutants caught, CI run 47643295346 green. Review: nothing blocking. To review: Q-1..Q-6 record format (persisted data, auto-accepted) and A-1..A-11. Follow-ups: TASK-7.5 retry flag needs schemaVersion bump; TASK-2.7 must revalidate records on read.
<!-- SECTION:FINAL_SUMMARY:END -->
