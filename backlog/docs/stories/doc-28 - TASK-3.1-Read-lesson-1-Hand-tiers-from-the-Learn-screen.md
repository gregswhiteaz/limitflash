---
id: doc-28
title: 'TASK-3.1: Read lesson 1 Hand tiers from the Learn screen'
type: other
created_date: '2026-12-06T20:17:00Z'
updated_date: '2026-12-06T20:17:00Z'
---
# TASK-3.1: Read lesson 1 Hand tiers from the Learn screen

Status: In Progress (awaiting user sign-off of DoD#1; judge PASS, branch CI green) · Completed: 2026-12-06 (build) · Epic: TASK-3 — Learn the chart · Milestone: m-1 · Requirements: REQ-004.8, REQ-010.1, REQ-012.1, REQ-012.2, REQ-013.1, REQ-013.2, REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1 · Branch: doit/TASK-3.1

## What was asked
Add the first lesson slice. Home gets a Learn entry as its first item. The Learn screen lists lessons in number order. Lesson 1 "Hand tiers" opens at page 1 ("1 / 4") and the learner moves with Previous and Next. Lesson content is data made of text and structured references (tier example, action example, tier definition), and a content test fails when a reference disagrees with the bundled chart or tiers, when a lesson has fewer than 3 or more than 6 pages, when a page has more than 120 words, or when a lesson has no chart example. Lesson 1 states the five REQ-004.8 tier definitions word for word. Spec: doit/TASK-3.1/spec.md.

## Needs your sign-off (DoD#1 is unchecked; task stays In Progress)
1. Read the lesson 1 text below (the prose is the builder's draft). Record sign-off or changes in the task notes.
2. Two fixed REQ-004.8 definition strings may not match the chart. Any change belongs in REQ-004.8 and the tier definitions (`src/core/tier/tier.ts`), not in the lesson data.
   - "Trash: folds everywhere" is wrong against the chart: 105 trash-tier cells are Call (at BB, or behind limpers), 72o among them.
   - "Playable: opens from the middle seats" depends on reading. The code reviewer found A9s, KTs and KQo first open at UTG+1, an Early seat. The judge notes all 21 Playable hands do open from a middle seat. So the line is true if it means "opens at least from the middle seats" and false if it means "only from".
   - The lesson prose was written to avoid contradicting the chart (round 1 and round 2 fixes), but the definitions are fixed text and appear on pages 2 to 4 as the chart-independent REQ-004.8 strings.

## Assumptions made without asking — please review
Spec writer's assumptions:

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Lesson data is TypeScript in `src/core/lesson/lessons.ts`, not JSON | yes | `tsc` catches a bad seat, situation, tier or action; module stays pure | Move to JSON plus a runtime validator |
| A-2 | One route `/learn` (order 1). Open lesson and page are component state, not URL state, so Back or reload returns to Home or the Learn list | yes | `routeForHash` is exact-match and locked `routes.test.ts` requires `#/basic/` to be unknown | Add `#/learn/<n>/<page>` sub-routes (router change) |
| A-3 | A page is a list of paragraphs; a paragraph is a list of parts (string or reference); parts join verbatim | yes | Pages need several paragraphs | Flat parts with break markers |
| A-4 | A word is a whitespace-separated token with at least one letter or digit; paragraphs join with a newline; title, position and buttons are not counted | yes | Task says count rendered words, examples included | Count every token |
| A-5 | An action example matches only the cell's `action`; matching only a borderline `alternative` is a mismatch | yes | REQ-013 asks for chart actions | Accept the alternative too |
| A-6 | `lessonProblems` also reports duplicate id, duplicate number, number outside 1-7 and a title differing from REQ-012.1 | yes | Lessons 2-7 will be added by other stories | Drop the extra checks |
| A-7 | Lesson 1 has 4 pages with at least one tier and one action example. Builder drafts the prose; user signs off | yes | Makes the AC#5 mutation test exercise real lesson data | 3, 5 or 6 pages |
| A-8 | `lessonsInOrder` sorts by number, stable, no mutation. `Learn` takes an optional `lessons` prop (default `LESSONS`) | yes | Lets a screen test show ordering before lessons 2-7 exist | Test ordering only in the pure module |
| A-9 | Four sweep states: "Learn", "Hand tiers page 1", "Hand tiers page 2", "Hand tiers last page" | yes | Each control set is its own screen state | List, first and last page only |

Questions auto-accepted in autopilot (recommended answers, NOT user decisions):

| ID | Answer taken | Flag | Reversible? | To reverse |
|---|---|---|---|---|
| Q-1 | Reference and screen text (D-2, D-3): "AKs is Premium", "AQs at UTG, unopened: Raise", "Strong: opens from under the gun"; list "Learn", "1 Hand tiers", "1 / 4", Previous/Next hidden at the ends, "All lessons" | user-visible | yes | Edit `partText` and `Learn.tsx` and their tests |
| Q-2 | Free-text rule (D-4): in lesson 1 text runs, no tier name or fold/call/raise form as a whole word (case-insensitive) and no hand class (case-sensitive) | none | yes | Edit `freeTextProblems` |
| Q-3 | Cross-story locked-test edits (D-6) to `e2e/layout-sweep.spec.ts`, `e2e/smoke.spec.ts`, `src/ui/BasicDrill.test.tsx`, unlocked under TASK-2.1, 2.7, 2.9, 4.1, 6.1, 1.1, 2.2. No assertion removed or loosened | locked tests | yes | Revert the three edits (Learn would then have to leave production `ROUTES`) |
| Q-4 | Lesson id `lesson-<number>` (D-5), matching the storage fixture | persisted (answer records, lesson ticks in later stories) | hard once data is stored | Change before TASK-3.2/3.3 persist it |
| Q-5 | Build with draft prose; show full lesson 1 text here; DoD#1 left for the user; branch may merge before sign-off | none | yes | n/a |

Run state shows `questions: 0, assumptions: 0` because everything above was recorded in the spec, not through the question tool.

## Lesson 1 text, as the learner sees it (src/core/lesson/lessons.ts at 6d0e691)
Title: "Hand tiers". Rendered with the production formats; word counts per page 88 / 67 / 69 / 70 (limit 120).

### Page 1 / 4
Every starting hand belongs to one of five tiers. A tier tells you, in one word, how much the chart likes a hand.

Tiers come straight from the chart. Hands the chart opens from the first seat sit in the top two tiers, and hands it plays only from late seats or behind other players sit lower.

Learn the five tiers and you know the shape of the whole chart before you learn a single seat. The next pages give each tier its one-line definition and an example.

### Page 2 / 4
The top two tiers are the hands you are glad to play from any seat.

Premium: re-raises even an early raise.

For example, AKs is Premium. These hands put in more money even after an early player has already opened.

Strong: opens from under the gun.

For example, AQs is Strong. In the first seat, with nobody in yet, the chart says AQs at UTG, unopened: Raise.

### Page 3 / 4
The middle tiers need help from your seat or from the players already in.

Playable: opens from the middle seats.

For example, A9s is Playable. In a middle seat the chart opens it: A9s at HJ, unopened: Raise.

Speculative: plays only from late seats or behind limpers.

For example, 76s is Speculative. It wants a cheap look at the flop from a good seat: 76s at BTN, limpers: Call.

### Page 4 / 4
The bottom tier holds every hand left over.

Trash: folds everywhere.

For example, 72o is Trash. In the first seat the chart says 72o at UTG, unopened: Fold.

To sum up: the five tiers run from the top of the chart to the bottom, and hands the chart opens from earlier seats tend to sit in higher tiers. In the Basic drill you name the tier of a dealt hand.

## Clarifications and decisions
- D-1 three reference kinds (tier example, action example, definition); definitions render from `TIER_DEFINITIONS`, never typed in data.
- D-2 / D-3 text formats (Q-1). D-4 free-text rule (Q-2). D-5 lesson id (Q-4). D-6 locked-test edits (Q-3).
- D-7 no new e2e journey; the four sweep states walk Home, Learn, lesson in Chromium and WebKit (Lean CI rule).
- Q-1 to Q-5 all auto-accepted (see table above). See doit/TASK-3.1/qa.md.

## What was built
- `src/core/lesson/lesson.ts` (pure): types, `LESSON_TITLES`, `partText`, `paragraphText`, `pageText`, `pageWordCount`, `chartExamples`, `lessonsInOrder`, `lessonProblems` (content check against chart and tiers), `freeTextProblems`.
- `src/core/lesson/lessons.ts`: `LESSONS` holding lesson 1.
- `src/ui/Learn.tsx`: lesson list, then reader with position, Previous, Next, All lessons. Opening a lesson starts at page 1. No persistence.
- `src/ui/routes.ts`: Learn entry at order 1. `src/ui/app.css`: 44 px control styles.
- Tests: `lesson.test.ts`, `lessons.content.test.ts`, `Learn.test.tsx`; four appended sweep states; Home expectations updated in `smoke.spec.ts`, `BasicDrill.test.tsx`, `App.test.tsx`.
- `README.md`: "Lessons" section. No new dependency.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..03 | AC#1, AC#2 | `Learn.test.tsx`, smoke e2e, `lesson.test.ts` | PASS | Home order, 1 / 4 paging, number order |
| SPEC-04..06 | AC#3, AC#4, AC#5 | content test, free-text and mutation tests | PASS | Judge mutated a tier and an action example; failures named lesson, page and reference |
| SPEC-07, 08 | AC#6, AC#7 | boundary tests, content test | PASS | 2/3/6/7 pages, 120/121 words |
| SPEC-09 | AC#8 | content test and screen test | PASS | five definitions word for word |
| SPEC-10, 11 | AC#3, AC#4, AC#6 | unit tests | PASS | |
| SPEC-12 | DoD#5-7, 9 | layout sweep, 6 projects | PASS | axe clean, 44 px controls, no horizontal scroll 320-1440 |
| SPEC-13..16 | DoD#2-4, 7, 8 | grep, lint, typecheck, tests, README check | PASS | |
| SPEC-17 | DoD#1 | manual user sign-off | OPEN | waiting on the user |

- `npm test`: 46 files, 193 tests pass. Lint and typecheck clean. `npm run e2e`: 116 passed, 22 skipped (existing probe and deployed skips). Coverage 99.56% lines overall; lesson module and `Learn.tsx` 100%.
- Branch CI run 47695953687 green on 6d0e691.
- Gates: 7 runs (build plus 6 fix), all PASS.
- Judge round 1: PASS on all 17 SPEC items and all 8 ACs; DoD 2-9 ticked. LOW findings J-1-01 (show full lesson text; done here) and J-1-02 (definitions vs chart; see sign-off notes).

## Review
- Round 1 MAJOR: page 4 said 72o folds in every seat; fixed (now claims only the first seat). MINOR on seat-vs-tier wording on page 1 and the recap; fixed.
- Round 2 MAJOR: page 3 implied A9s is not opened before the middle seats (it opens at UTG+1); fixed. The builder then audited every prose claim against the chart (build-log.md).
- Round 3: clean. Security: no findings in any round.

### Non-blocking review notes (deliberately not fixed)
- `defaultSource` in `lesson.ts` (about line 133) is a lazily filled module-level cache.
- The content test checks action parts with `every(Boolean)`.
- A rethrow test exists only for coverage.
- Scope: about 985 changed lines vs a 900 budget (warn level, mostly test fixtures).

## How to try it
`npm run dev`, open http://localhost:5173/limitflash/, Learn, 1 Hand tiers, page through. Checks: `npm test`, `npm run lint`, `npm run typecheck`, `npm run e2e`.

## Run metrics
Questions asked 0 (5 auto-accepted) · assumptions 9 in spec · review rounds 3 · judge rounds 1 · gate runs 7 · escalations 0 · changed lines about 985.

## Known limitations and follow-ups
- Requirements-level choice for you at sign-off: reword the REQ-004.8 Trash and Playable definitions, or accept them as-is. Not turned into a task here.
- Out of scope by design: practice cards (TASK-3.2), ticks (TASK-3.3), replay rules (TASK-3.4), Start here (TASK-3.5), lessons 2-7 (TASK-3.6 to 3.8), lesson or page URLs, remembered page.
- The free-text rule is generic but only lesson 1 is checked; later lesson stories must add their lessons to it.

### Not tracked (below the value bar)
- The three code MINOR/NIT items above (cache, `every(Boolean)`, coverage-only rethrow test). None caused or would plausibly cause a failure.

## Lessons for the factory (proposals — not applied)
- Two MAJOR review rounds were prose claims the chart contradicted, which the content check cannot catch. Proposal: when a story has builder-drafted prose about chart behaviour, have the builder run a prose-vs-chart audit (as done after r2) before the first review, so it happens in the build step rather than review rounds 1 and 2.
- The fixed REQ-004.8 definitions contradicting the chart was known at spec time only as a build-log note. Proposal: have the spec check fixed requirement strings against the data they describe and raise it as a question.
- Run state counted 0 questions and 0 assumptions because auto-accepts were logged only in the spec. Proposal: have autopilot record auto-accepted questions in state.json.
