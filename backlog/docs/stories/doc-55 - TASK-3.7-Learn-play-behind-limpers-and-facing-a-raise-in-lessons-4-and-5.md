---
id: doc-55
title: 'TASK-3.7: Learn play behind limpers and facing a raise in lessons 4 and 5'
type: other
created_date: '2026-12-07T06:24:00Z'
updated_date: '2026-12-07T06:24:00Z'
---
# TASK-3.7: Learn play behind limpers and facing a raise in lessons 4 and 5

Status: Done (code) · Completed: 2026-12-06 · Epic: TASK-3 — Learn the chart · Milestone: m-1 · Requirements: REQ-012, REQ-013 (as cited in spec) · Branch: doit/TASK-3.7

> **AWAITING THE USER: DoD#1 (SPEC-11).** The user has not signed off the wording of lessons 4 and 5. The text was auto-accepted (Q-1) and is not approved. Please read both lessons in the app after merge. The judge reports SPEC-11 as FAIL only because this post-merge user item is not provable by design. There was no send-back.

## What was asked
Add lesson 4 "Behind limpers" and lesson 5 "Facing a raise" to the Learn screen. Each has 4 pages of text, then "Start practice" with 5 distinct Advanced cards. Lesson 4 practises limpers spots and lesson 5 practises raise and raise-and-calls spots. Practice must work with only level 1 unlocked. A BB limpers card offers Check and Raise, graded, recorded and scheduled like a drill card. AC#6 closes the TASK-3.6 follow-up: the layout-sweep lesson-feedback fixture now renders the real `AdvancedFeedback`. Spec: doit/TASK-3.7/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Scopes: `LESSON_PRACTICE_SITUATIONS[4]=['limpers']`, `[5]=['raise','raise-and-calls']`. Nothing else changes in `practice.ts` | yes | TASK-3.6 keyed scopes by lesson number, so Learn lights up with no UI code | Add a `practice` field on `Lesson` |
| A-2 | 4 pages per lesson. Practice records use `deckId: null` | yes | Matches lessons 2–3; the sweep helper expects "4 / 4"; `buildAnswerRecord` needs null for lesson mode | 3, 5 or 6 pages (sweep helper needs a page-count parameter) |
| A-3 | No BB limpers action example with chart action `call` | yes | `partText` prints the chart action ("Call") but the app answer there is Check. Lesson 4 explains Check in prose, and its BB example is a Raise | Make `partText` use `chartAnswerText` (re-pins a locked test, touches lessons 1–3) |
| A-4 | The free-text rule (no fold/call/raise words in prose) applies to lessons 4–5. Prose uses "opens for two bets", "opener", "come along", "let the hand go". "limper(s)", "check" and "complete" are allowed | yes | Same rule as TASK-3.6 A-5 | Relax the rule for these lessons |
| A-5 | Sweep gets 5 new states plus the re-pinned TASK-3.6 state. Fixtures are the measured worst cases (3-limper card, longest reasons). Feedback fixtures use grade wrong/major. No live practice-card state | yes | Lean CI; measured in Chromium and WebKit | A live state per lesson, or one per page |
| A-6 | One e2e journey: lesson 5 on a fresh profile. Read 4 pages, answer 5 cards, see the tick | yes | Proves "not blocked" in a real browser. Raise cards have the richest stories | Lesson 4, or sweep only |
| A-7 | The AC#5 card is QJs in BB limpers answered Check. Result: Acceptable, Chart "Raise (Check also OK)", box kept | yes | One card covers Check-only legal answers, the call→check mapping and a borderline cell | AJo answered Raise |
| A-8 | The fake "lesson with no practice" in two locked tests moves from lesson 4 to lesson 6 "Re-raises" | yes | Lesson 4 now has practice. Lesson 6 has none until TASK-3.8 | Delete those assertions |
| A-9 | The re-pinned sweep state keeps its name. Its card becomes SB unopened Q8s with Chart "Call", in place of the separate "Fold (Raise also OK)" | yes | With the real `AdvancedFeedback`, reason and Chart line come from one card. Measured heights are the same (535 px at 375, 612 px at 320), so the state is not loosened | UTG+1 KQo |

## Clarifications and decisions
No questions went to the user (autopilot). Three were auto-accepted at the recommended answer. See qa.md.
- Q-1 (auto-accepted): lesson text as drafted in spec §5. 4 pages each, 86/71/73/116 and 77/86/94/110 words, 11 chart-matched action examples per lesson. **Not user-approved (DoD#1).**
- Q-2 (auto-accepted): lesson 5 draws the spot uniformly over the 11 drillable spots, as `dealAdvancedPractice` does today. Raise is about 54.5%, and 931 of 1,000 runs contain both situations. The alternative was a 50/50 situation draw first.
- Q-3 (auto-accepted): locked-test re-pins, all listed in qa.md. No assertion or sweep state was removed.
  - `Learn.test.tsx`, `Learn.advanced-practice.test.tsx`: five-lesson lists.
  - `Learn.practice.test.tsx`, `advanced-practice.test.ts`: fake lesson 4 → 6.
  - `layout-sweep.spec.ts`: real `AdvancedFeedback` fixture, `ADVANCED_FIXTURES` → `LESSON_FIXTURES`, 5 states appended. It also gained an extra import line for `AdvancedFeedback`, `Situation`, `ANSWER_NAMES`, `legalAnswers` and `Answer`.
- D-1: the only production changes are lesson data and two scope entries. The TASK-3.6 runner, dealer, card view, feedback and save path are reused unchanged.

## What was built
- `src/core/lesson/lessons.ts`: `example` helper, lessons 4 and 5 as data, `LESSONS` now has five entries.
- `src/core/lesson/practice.ts`: scopes `4: ['limpers']`, `5: ['raise','raise-and-calls']`.
- `src/ui/advanced-fixtures.ts` (test-only): `LESSON_FIXTURES` (SB unopened Q8s, BTN limpers with 3 limpers, SB limpers KQo, BTN raise-and-calls AQs).
- New tests: `lessons-4-5.content.test.ts`, `limpers-raise-practice.test.ts`, `Learn.limpers-raise-practice.test.tsx`, `e2e/lesson-facing-raise.spec.ts`.
- Modified: `e2e/layout-sweep.spec.ts` (new `openLessonFeedbackFixture`, which renders the real `AdvancedFeedback` with an exact feedback-lines check, plus 5 states), four re-pinned locked tests, and README (five lessons, practice, content test).
- No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | Five lessons listed in order; 4–5 offer Start practice | UI test | PASS | `Learn.limpers-raise-practice.test.tsx` |
| SPEC-02 | Content rules; every example matches the chart | Content test | PASS | `lessons-4-5.content.test.ts` |
| SPEC-03 | 1,000 seeded runs of lesson 4 deal 5 distinct drillable limpers cards | Property test | PASS | `limpers-raise-practice.test.ts` |
| SPEC-04 | 1,000 runs of lesson 5 deal raise or raise-and-calls cards, both situations seen | Property test | PASS | same |
| SPEC-05 | Lesson 5 works with level 1 only | UI test | PASS | UI test file |
| SPEC-06 | BB limpers card offers Check and Raise; graded, recorded, scheduled | UI test | PASS | UI test file |
| SPEC-07 | Fresh-profile journey ticks lesson 5 | E2E | PASS | `lesson-facing-raise.spec.ts` |
| SPEC-08 | Sweep renders the real `AdvancedFeedback`; new states pass | Playwright sweep (Chromium, WebKit) | PASS | `layout-sweep.spec.ts` |
| SPEC-09 | Lesson scopes and practice availability | Unit test | PASS | `limpers-raise-practice.test.ts` |
| SPEC-10 | Lint, typecheck, coverage, README | `npm test`, lint, typecheck | PASS | gates/fix-2.json |
| SPEC-11 | User signs off lessons 4–5 text | Post-merge user item | **NOT PROVEN (awaits user)** | judge/verdict-1.json |

- `npm test`: 107 files, 405 tests passed. Line coverage 99.72% (thresholds met). Lint and typecheck exit 0.
- Sweep plus new e2e: 204 passed, 20 skipped (existing probe-only skips). Full e2e: 260 passed, 22 skipped.
- Judge's scripted run in Chromium and WebKit at 375x667: all cards and feedback fit, including live 3-limper cards. Lesson 4 BB cards show exactly Check and Raise. Lesson 5 never deals UTG raise or UTG/UTG+1 raise-and-calls. Ticks and IndexedDB records are correct.
- Gate runs: 2, both PASS. Judge rounds: 1. Item failures: only SPEC-11 (by design).

## Review
Code review round 1: no blocking findings. Security review skipped (no new input, storage or dependency surface).

### Non-blocking review notes (deliberately not fixed)
- NIT: the `example` helper in `lessons.ts:83` overlaps the unopened helper. The spec forbade touching lessons 2–3.
- NIT: README line 142 is long.

## How to try it
`npm run dev`, open Learn, read lessons 4 and 5 (the DoD#1 sign-off), then Start practice. Tests: `npm test`; `npx playwright test e2e/lesson-facing-raise.spec.ts e2e/layout-sweep.spec.ts`.

## Run metrics
Questions asked 0 (3 auto-accepted) · assumptions 9 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 937 (14 files, per gate; spec budget about 900).

## Known limitations and follow-ups
- [trainer] Lesson 4/5 wording awaits user sign-off (DoD#1, SPEC-11). It is the owner's item on TASK-3.7. Apply any text edits in `lessons.ts`; `lessons-4-5.content.test.ts` will catch rule breaks.
- Lesson 6 "Re-raises" has no scope or practice yet. This is TASK-3.8's work.
- Not tracked (below the bar): the two NITs above.

## Lessons for the factory (proposals — not applied)
- Nothing went wrong or slow in this run. The gate budget was exceeded slightly (937 lines against about 900, because the UI acceptance file ran longer than the spec's estimate). If this repeats, the spec could state the budget per file.
