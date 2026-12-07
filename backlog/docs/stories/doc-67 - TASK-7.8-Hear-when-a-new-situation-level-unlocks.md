---
id: doc-67
title: 'TASK-7.8: Hear when a new situation level unlocks'
type: other
created_date: '2026-12-07T12:00:00Z'
updated_date: '2026-12-07T12:00:00Z'
---
# TASK-7.8: Hear when a new situation level unlocks

Status: Done · Completed: 2026-12-07 · Epic: TASK-7 — Review the deck · Milestone: m-1 · Requirements: REQ-019.6, REQ-027.3 · Branch: doit/TASK-7.8

## What was asked
When an answer unlocks a situation level, its feedback shows "Level <n> unlocked: <situations>" (for example "Level 2 unlocked: limpers"). The deck summary names the level in the same words. Answers that unlock nothing show no notice. Retry answers never unlock. Spec: doit/TASK-7.8/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The notice shows only for an answer that was stored. If the write fails, or there is no StorageGate, no notice shows. | yes | Levels are replayed from stored answers, so an unsaved answer unlocks nothing in this or the next deck. | Compute from the in-memory record instead |
| A-2 | The summary lists one line per level unlocked by any answer with this deck's `deckId`, ascending. This includes answers stored before a relaunch of a resumed deck and an answer whose feedback End deck skipped. | yes | "Unlocked during the deck" means unlocked by the deck's answers. | Count only answers given in this mount |
| A-3 | Screen readers get the notice through Continue's `aria-describedby`. The notice has no `role="status"`. | yes | Matches how the grade, lines and reason already reach users. Locked tests find the grade with `[role="status"]`. | Add a second live region |
| A-4 | In the summary the notice is a plain paragraph per level, with no heading. | yes | It is one short line, in keeping with the figures block. | Add an "Unlocked" h2 |
| A-5 | The stream test hook (`AdvancedStream`, used only by tests) shows no notice. | yes | It stores nothing and is not a deck. | Add it there too |

## Clarifications and decisions
- Q-1 (placement and look of the notice in the feedback and summary) was auto-accepted with the recommended option.
- D-2: one replay. `levelUnlocks(history)` reports each unlocking answer with its levels, and `newestUnlockedLevel` is now derived from it. The rule lives once, so the feedback and the summary cannot disagree.
- D-4: the formatter prints raw situation ids ("re-raise, re-raise-not-mine"), as the rest of the UI does.
- D-5: no new e2e journey. jsdom acceptance tests plus two layout-sweep states cover it (Lean CI).

## What was built
- `src/core/level/level.ts` → `levelUnlocks`, `LevelUnlock` and `levelUnlockedText`, the one formatter.
- `src/ui/Feedback.tsx` → optional `notices` prop. It renders `p.feedback-notice[data-part="level-unlocked"]` and adds the ids to Continue's `aria-describedby`.
- `src/ui/AdvancedDrill.tsx` → `AdvancedFeedback` takes `unlocked`. `AdvancedDeck` memoises `levelUnlocks` over the session's stored answers. It passes the shown answer's levels to the feedback and the deck's levels (filtered by `deckId`) to the summary.
- `src/ui/deck-view.tsx` → `DeckSummary` takes an optional `unlocked` and renders one `p.level-unlocked` per level.
- `src/ui/app.css` → notice styles. `README.md` → one sentence on the notice.
- Tests: `src/core/level/level-unlocks.test.ts`, `src/ui/level-unlocked.acceptance.test.tsx` (locked), `src/ui/level-unlocked.test.tsx`, plus two appended states in `e2e/layout-sweep.spec.ts`.
- No new dependency, no change to the unlock rule or to any persisted format.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..05 | AC#1-4 (unlock at 45/50, summary line, level 5 text, no notice, retry never unlocks) | acceptance tests | PASS | `level-unlocked.acceptance.test.tsx`, 5 tests |
| SPEC-06 | `levelUnlocks`/`levelUnlockedText` | unit tests, incl. 200 seeded histories against an independent reference | PASS | `level-unlocks.test.ts` |
| SPEC-07 | rendering, failed write, End deck during save, no provider, foreign-deck unlock | unit tests (a-f) | PASS | `level-unlocked.test.tsx` |
| SPEC-08 | layout, axe, 44 px targets | layout sweep, 2 states | PASS | Chromium and WebKit |
| SPEC-09..11 | locked tests untouched, full suites, README | gate, diff, grep | PASS | `README.md:137` |

- At build: `npm test` 135 files, 600 tests passed. After the review fix: 601 tests. `npm run e2e` 384 passed, 22 skipped. Lint, typecheck and Prettier are clean. Gates: 4 runs, all PASS.
- Judge r1: PASS 11/11 with no findings. The end-to-end run passed.

## Review
- Round 1, MAJOR: the summary's `deckId` filter was untested (mutating it to `true` left all 30 tests green). Fixed by adding test (f), where an earlier deck's unlock must not appear in the new deck's summary. Round 2 mutated the filter and confirmed (f) fails, and found no findings.
- Security review: skipped (a pure UI and logic story, with no new input, storage or origin). The round files show no findings.

### Non-blocking review notes
None. There were no MINOR or NIT findings.

## How to try it
`npm test`, `npm run e2e`. In the app, answer 50 level-1 Advanced cards with at least 45 credited. The unlocking answer's feedback shows "Level 2 unlocked: limpers", and so does the deck summary.

## Run metrics
Questions 1 (auto-accepted) · assumptions 5 · review rounds 2 · judge rounds 1 · gate runs 4 · escalations 0 · changed lines 1025 (the spec budgeted about 820, and about 720 of that was tests).

## Known limitations and follow-ups
- Focus drills, Basic drills, lesson practice and the stream test hook show no notice (out of scope, A-5).
- Both items below are already in the "Not doing" list and are owned by planned stories. Neither meets the bar for a new AC (no bug, no user-visible gap in this story), so no AC is added.
  - TASK-7.12 (Focus decks) should reuse `levelUnlocks`, `AdvancedFeedback` and `DeckSummary`.
  - TASK-9.10's rank line must sit next to the `p.level-unlocked` notice in `DeckSummary`.

## Lessons for the factory (proposals — not applied)
- The spec said the `deckId` filter was covered by "no extra test", and the reviewer's mutation run found it was not. Proposal: when a spec adds a filter on user-visible output, the spec template should require a test that fails if the filter is removed.
- The build ran about 200 lines over the lines budget (1025 against 820), almost all of it tests. Proposal: have the spec budget estimate tests more carefully, or report them separately.
