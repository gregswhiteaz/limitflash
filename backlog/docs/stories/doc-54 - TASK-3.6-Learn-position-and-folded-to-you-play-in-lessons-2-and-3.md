---
id: doc-54
title: 'TASK-3.6: Learn position and folded-to-you play in lessons 2 and 3'
type: other
created_date: '2026-12-07T05:53:00Z'
updated_date: '2026-12-07T05:53:00Z'
---
# TASK-3.6: Learn position and folded-to-you play in lessons 2 and 3

Status: Done (DoD#1 open, see below) · Completed: 2026-12-07 · Epic: TASK-3 — Learn the chart · Milestone: m-1 · Requirements: REQ-012, REQ-013, REQ-014, REQ-042 · Branch: doit/TASK-3.6

> **AWAITING THE USER: DoD#1 is NOT ticked.** The text of lessons 2 and 3 was auto-accepted by autopilot (Q-1) and has not been reviewed or signed off by the user. The shipped text matches the spec §5 draft exactly (page word counts: lesson 2 = 83/80/75/99, lesson 3 = 79/62/61/90). Please read lessons 2 and 3 in the Learn screen (or spec.md §5) and sign off or request edits. Same pattern as earlier user-review items.

## What was asked
Add lessons 2 "Position and seat groups" and 3 "Folded to you" to Learn. Each is 4 short pages with chart-checked examples, ending in 5 Advanced practice cards in unopened spots (every earlier seat folded). Cards are graded with Advanced feedback, recorded as mode Lesson with the lesson id, scheduled like Advanced drill cards, and completing them gives the lesson a tick. Spec: doit/TASK-3.6/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The practice scope is a constant in practice.ts keyed by lesson number: { 2: ['unopened'], 3: ['unopened'] }. A lesson with neither Basic practice (lesson 1) nor a scope shows no Start practice | yes | The task Notes say "give it the list of allowed situations per lesson". REQ-012.3 fixes the scope by lesson number, just as hasBasicPractice does (src/core/lesson/practice.ts:10-12). Lesson data and... | A practice field on Lesson (touches lesson 1's data and type) |
| A-2 | "No card repeated within the 5" means no two cards share a schedule key cardKey(hand, spot) (adv:<seat>:<situation>:<class>). The same class at the same spot with other suits counts as a repeat | yes | It is the card's identity for scheduling (src/core/schedule/schedule.ts:37-39). Lesson 1 uses the same rule (no hand class repeated, practice.ts:14) | Distinct concrete cards only |
| A-3 | The dealer calls dealAdvancedCard(random, spots) on the drillable spots in the scope's situations and redraws the whole card when its key was already dealt, until 5. Levels are never read. The scope must give at least 5 possible... | yes | It reuses the E05 builders exactly as the Notes ask (spot uniform, then hand, suits and prior action, src/core/deal/advanced-card.ts:143-150). It is deterministic per seed | Partial Fisher–Yates over the (spot, class) pairs (bounded, but a different draw order from the... |
| A-4 | Lesson text names seats with a new structured part { kind: 'seat', seat } that renders seatLabel(seat), e.g. "UTG+1 (Early)". It is not a chart example | yes | It holds the REQ-003.2 form through the existing helper (src/core/seat/seat-group.ts:33-36), so the text cannot drift from the app's seat names | Typing "UTG+1 (Early)" as free text |
| A-5 | The TASK-3.1 D-4 free-text rule (freeTextProblems, src/core/lesson/lesson.ts:179-200) also applies to lessons 2 and 3. Prose never types fold/call/raise words, tier names or hand classes, so lesson 3 says "nobody has come in"... | yes | REQ-013.1 asks that every chart action is a reference, and D-4 is the project's mechanical test for it. The title "Folded to you" is not a text run | Relax D-4 for "folded" |
| A-6 | The practice screen is h1 "<title> practice", then "n / 5", then the Advanced card with no "Advanced drill" heading, then the Advanced feedback | yes | It matches lesson 1's practice (src/ui/LessonPractice.tsx:98-99) and keeps one h1 per screen. Measured with the real app.css (SB fixture, longest unopened reason and Chart line): scrollHeight 667 =... | Keep the "Advanced drill" h1 too (two h1s) |
| A-7 | Tap guards match lesson 1 and the drill: answers on card 1 are guarded when Start practice was a pointer click (TASK-6.12), and every card after a Continue is guarded (TASK-6.11) | yes | Same double-tap risk. It uses AdvancedCardView guardAnswers (src/ui/AdvancedDrill.tsx:31-32,43) | No guard on lesson cards |
| A-8 | Four new sweep states: the last page of each lesson (with Start practice), the live lesson 2 practice card, and a fixture for the answered lesson card with the longest unopened reason. Lesson 2–3 middle pages are not added | yes | Middle pages use the same controls and CSS as lesson 1's swept "page 2" state, and text wraps (#app-root overflow-wrap: anywhere, src/ui/app.css:17). Lean CI | One state per page |
| A-9 | Each lesson has 4 pages. Practice records use deckId: null, as lesson 1's do | yes | Within REQ-012.2's 3–6. buildAnswerRecord requires it for mode lesson (src/core/record/answer-record.ts:100-103) | 3 or 5 pages |
| A-10 | Locked Learn.practice.test.tsx:83-87, which proves "a lesson without practice shows no Start practice" with a fake lesson 3, is re-pinned to a fake lesson 4 "Behind limpers" | yes | Lesson 3 now has practice. Lesson 4 has no scope until TASK-3.7, so the test keeps its meaning | Delete the assertion |

## Clarifications and decisions
- Q-1 (text of lessons 2 and 3): auto-accepted as drafted (recommended). User sign-off still outstanding (DoD#1).
- Locked-test re-pins, auto-accepted (qa.md): `Learn.test.tsx` :101/:124 now expect the three-lesson list; `Learn.practice.test.tsx` :83-87 fake "no practice" lesson renamed from 3 to 4 "Behind limpers" (both expects intact); `e2e/layout-sweep.spec.ts` gets 4 additive states. The judge confirmed nothing was loosened (additions-only diff for the sweep).
- Questions asked: 0. Assumptions logged: 10 (A-1..A-10, above).

## What was built
- Lesson data: lessons 2 and 3 in `src/core/lesson/lessons.ts`; new structured `seat` part in `lesson.ts` that renders `seatLabel(seat)` (e.g. "UTG+1 (Early)").
- `src/core/lesson/practice.ts`: per-lesson practice scope, `hasPractice`, `practiceSituations`, and an Advanced practice dealer (5 distinct cardKeys, levels ignored, RangeError when no drillable spot).
- `src/ui/AdvancedDrill.tsx`: `heading` prop and extracted `AdvancedFeedback`, reused by the lesson practice.
- `src/ui/LessonPractice.tsx`: mode-aware (Basic for lesson 1 unchanged, Advanced for 2-3) with a shared `useLessonRun` hook; `src/ui/Learn.tsx` uses `hasPractice`.
- Tests: content, dealer property (2 x 1,000 runs), unit, component, one e2e journey, 4 layout-sweep states. README Lessons section updated.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC1 | Acceptance test + judge holdout + e2e | PASS | Learn lists the 3 lessons in order (Chromium, WebKit) |
| SPEC-02 | AC2 | Content test incl. per-example mutation; holdout vs TSV | PASS | 18 action examples match the chart; text equals spec §5; DoD#1 sign-off not proven |
| SPEC-03 | AC3 | Property test 2 x 1,000 seeds; holdout 3,000 more seeds | PASS | 5 distinct unopened cards, all-fold prior, never BB |
| SPEC-04 | AC4 | Acceptance test with level 1 only; e2e fresh profile | PASS | Unopened cards dealt, not blocked |
| SPEC-05 | AC5 | AJo UTG test: grade, lines, reason, record, schedule | PASS | Record mode lesson/lesson-3, key adv:UTG:unopened:AJo |
| SPEC-06 | AC6 | e2e journey | PASS | Tick on lesson 2 after 5 cards |
| SPEC-07 | DoD axe/layout/44px | Layout sweep, 4 new states, all projects | PASS | 667/667 tall, 375 wide, no scroll |
| SPEC-08 | lint, typecheck, coverage, README | `npm run lint`, `typecheck`, `npm test` | PASS (manual sign-off part NOT met) | 398 tests, 99.72% lines |
| SPEC-09 | seat label | Unit test | PASS | "UTG+1 (Early)", "SB (Blinds)" |
| SPEC-10 | dealer determinism/scope | Unit test | PASS | RangeError on empty scope |
| SPEC-11 | tap guards | Acceptance test | PASS | Matches lesson 1 behaviour |

- Gates: build gate PASS on run 1, fix gate run 2 (2 gate runs). `npm test` 104 files / 398 tests; Playwright 204 passed, 20 skipped (self-test meta checks), 0 failed. Manual end-to-end in Chromium and WebKit at 375x667 confirmed the IndexedDB records and `adv:` schedules.
- Judge round 1: PASS, no blocking findings; one LOW (J-1-01) = the DoD#1 sign-off gap above.

## Review
No blocking findings. Security review skipped (no storage code, network, URL parsing or HTML rendering changed).

### Non-blocking review notes (deliberately not fixed)
- MINOR: the lesson feedback sweep fixture renders `Feedback` with `AdvancedFeedback`'s props (to inject the longest reason) instead of `AdvancedFeedback`, so a later markup change in `AdvancedFeedback` would not be swept. Accepted as AdvancedFeedback is a thin wrapper; the tracking decision is in the follow-ups.
- NIT: the card grade shown is `gradeAdvanced(...)` recomputed on render, not the record's grade. Same function as `buildAnswerRecord`, so no divergence.

## How to try it
`npm run dev`, open Learn, pick "2 Position and seat groups" or "3 Folded to you", read the 4 pages, Start practice. `npm test`; `npx playwright test e2e/lesson-advanced-practice.spec.ts e2e/layout-sweep.spec.ts`.

## Run metrics
Questions 0 · assumptions 10 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · sendbacks 0 · changed lines 1,109 (budget 1,000, warn band; 15 files, budget 15), mostly tests and data.

## Known limitations and follow-ups
- **[user] Review and sign off the text of lessons 2 and 3 (DoD#1 on TASK-3.6, left open).**
- [trainer] Make the lesson feedback layout-sweep state render the real `AdvancedFeedback` (or add a test that fails if it diverges from the fixture's `Feedback` props), because the current fixture could stay green after a markup change. Owner: TASK-3.7 (add as an AC; TASK-3.8 reuses the same state).
- Lessons 4-7 and their practice scopes remain with TASK-3.7 and TASK-3.8.

## Lessons for the factory (proposals — not applied)
- Autopilot cannot satisfy a "user signs off the text" DoD item. Proposal: when a story has such an item, have the spec phase mark it as a post-merge user-review item up front so the judge does not raise it as a finding each time.
- The build ran 1,109 changed lines against a 1,000 budget. Proposal: when a story adds data plus a UI mode plus sweep states, split the spec earlier or raise the budget for test-heavy stories.
