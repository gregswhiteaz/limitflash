---
id: TASK-3.7
title: Learn play behind limpers and facing a raise in lessons 4 and 5
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-08T12:57:00Z'
labels:
  - dream-limit-flash
milestone: m-1
dependencies:
  - TASK-3.6
  - TASK-5.4
  - TASK-5.2
references:
  - dreams/limit-flash/requirements.md
documentation:
  - doc-1
  - doc-2
  - doc-55
parent_task_id: TASK-3
priority: high
type: feature
ordinal: 48000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
As a learner, I want to study lessons 4–5 on playing behind limps or a raise, each ending in 5 practice cards from its situations, so that I understand how earlier limps and raises change my play before drilling those spots.

Adds lessons 4 and 5 as data in the E03-S01 format, checked by the same content test. Practice scope (REQ-012.3 'that lesson's situations'): lesson 4 = limpers; lesson 5 = raise and raise-and-calls (the lesson title includes raise and callers). Cards are in drillable spots only (E01-S05), with prior actions from E05-S02 (limpers) and E05-S03 (raise, raise-and-calls); BB limpers cards offer Check and Raise (E01-S07). Drawn regardless of unlocked levels, no repeat within the 5; graded, recorded and scheduled as in E03-S06.

## Requirements covered
- REQ-012 (Must): Lessons — The app shall provide 7 short lessons, each ending in practice cards.
- REQ-013 (Should): Lesson examples match the chart — The app shall state in lessons only chart actions and tiers that match the bundled chart.
- REQ-014 (Should): Lessons never block drills — The app shall keep every drill available whether or not lessons are completed.

Covers: REQ-012, REQ-013, REQ-014

Plan key: E03-S07 · Dream: limit-flash
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given lessons 4 and 5, When the content test runs, Then each has 3 to 6 pages, no page over 120 words, at least one chart example, and every example is a structured reference whose stated action matches the chart [REQ-012.2, REQ-013.1, REQ-013.2]
- [x] #2 Given a fixed seed, When lesson 4's practice is run 1,000 times (property test), Then every run deals 5 Advanced cards, all in drillable limpers spots, with no card repeated within a run [REQ-012.3]
- [x] #3 Given a fixed seed, When lesson 5's practice is run 1,000 times (property test), Then every run deals 5 Advanced cards, all in drillable raise or raise-and-calls spots (never UTG raise, UTG raise-and-calls or UTG+1 raise-and-calls), and both situations appear across the runs [REQ-012.3]
- [x] #4 Given only level 1 unlocked, When lesson 5's practice runs, Then it deals raise and raise-and-calls cards and is not blocked [REQ-012.3]
- [x] #5 Given a lesson 4 practice card in BB limpers, When it is shown, Then the answers offered are Check and Raise, and the answer is graded, recorded with mode Lesson and lesson 4's id, and scheduled like an Advanced drill card [REQ-014.2]
- [x] #6 Given the layout-sweep lesson feedback state, When it renders, Then it uses the real AdvancedFeedback component (or a test fails if AdvancedFeedback's markup diverges from the fixture's Feedback props), so a markup change to lesson feedback is swept
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 The user has reviewed and signed off the text of lessons 4 and 5 (sign-off recorded in the story notes or PR)
- [x] #2 All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI
- [x] #3 Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- [x] #4 Pure-module coverage stays >= 90% lines and overall >= 70% [REQ-048.2]
- [x] #5 Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- [x] #6 Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- [x] #7 No new request to another origin is added [REQ-049.1]
- [x] #8 README or docs updated when a command, setting or behaviour visible to the user changes
- [x] #9 Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Lessons 4 and 5 as data; scopes 4: limpers, 5: raise + raise-and-calls
2. Property/acceptance tests; locked re-pins (Q-3)
3. Sweep: real AdvancedFeedback lesson fixture + 5 states; one e2e (lesson 5); README
4. Gates

Full spec: doit/TASK-3.7/spec.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC added from TASK-3.6 follow-up (doc-54): the TASK-3.6 sweep fixture passes AdvancedFeedback's props to Feedback and would stay green after an AdvancedFeedback markup change.

Build: lessons 4-5 data + scopes, property/acceptance tests, locked re-pins (Q-3), real AdvancedFeedback lesson sweep fixture + 5 states, one e2e (lesson 5), README; gate PASS; full e2e 42 s. Extra import line in layout-sweep (ANSWER_NAMES, legalAnswers, Answer) for the real-component fixture. DoD#1 pending user.

Judge r1: SPEC-01..10 PASS; SPEC-11 (DoD#1 user sign-off on lesson 4/5 text) NOT PROVEN by design (post-merge user item, spec §11). Verdict 'FAIL' is solely that item; no send-back. DoD#1 left unticked for the user.

TASK-3.8 Q-2 (auto-accepted): locked test(s) re-pinned for lessons 6-7 (7-lesson list / fake no-practice lesson -> 99 / sweep states appended); no assertion or state removed.

TASK-7.3 (auto-accepted): layout-sweep gained 3 appended states (deck progress / deck complete); nothing removed.

TASK-3.5 (auto-accepted): layout-sweep gained the 'Home, Start here' state; nothing removed.

TASK-7.4 (auto-accepted): layout-sweep gained 2 deck-summary states; nothing removed.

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
Lessons 4 (Behind limpers) and 5 (Facing a raise) added as 4-page lessons with Start practice (5 distinct Advanced cards each, level 1 only). Production change is lesson data plus two scope entries; the TASK-3.6 runner is reused. Sweep fixture now renders the real AdvancedFeedback (closes TASK-3.6 follow-up). Verified: npm test 405 pass, coverage 99.72%, lint/typecheck clean, Playwright sweep + new e2e 204 pass, judge r1 SPEC-01..10 PASS. AWAITING USER: DoD#1, sign-off on lesson 4/5 text (auto-accepted Q-1, not approved). Review assumptions A-1..A-9 (Q-2: lesson 5 spot uniform over 11 spots, raise about 54.5%; Q-3: locked re-pins). Risks: wording unapproved; two NITs untracked.
<!-- SECTION:FINAL_SUMMARY:END -->
