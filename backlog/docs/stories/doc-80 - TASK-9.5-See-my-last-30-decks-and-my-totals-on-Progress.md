---
id: doc-80
title: 'TASK-9.5: See my last 30 decks and my totals on Progress'
type: other
created_date: '2026-12-07T17:22:00Z'
updated_date: '2026-12-07T17:22:00Z'
---
# TASK-9.5: See my last 30 decks and my totals on Progress

Status: Done · Completed: 2026-12-07 · Epic: TASK-9 — Track mastery and rank · Milestone: m-1 · Requirements: REQ-030.4, REQ-030.5, REQ-023.7 · Branch: doit/TASK-9.5

## What was asked
Progress gets a "Decks" section: a line chart of accuracy for the 30 most recently started finished decks (oldest to newest), plus two totals, cards answered and decks finished. Discarded and in-progress decks never plot or count. Retry and lesson answers are not counted as cards answered. A fresh install shows an empty chart and zeros. Spec: doit/TASK-9.5/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The window is the last 30 finished decks by `startedAt`, ties broken by `id`. A finished deck with 0 counted answers keeps its slot but has no point, and the line joins its neighbours. | yes | REQ-030.4 says "each of the last 30 decks"; the notes say an empty deck "plots no point". | Leave empty decks out of the window. |
| A-2 | Stored deck records that fail `isDeckRecord` are skipped silently. Progress still loads. | yes | Decks load unvalidated from storage; a bad record shouldn't block the app. | Treat as unreadable progress. |
| A-3 | The session gains a deck only when `finish()` has stored its finished record. Started and discarded records are not mirrored. | yes | Only finished decks matter to the chart and totals. | Mirror every `putDeck`. |
| A-4 | Totals are plain integers with no thousands separator. | yes | The app has no locale formatting. | `toLocaleString()`. |
| A-5 | Points are spread evenly over the window's slots (x = 40 + slot·272/(slots−1), or 176 for one slot). y uses the raw ratio. Both are rounded to 0.1. | yes | Fills the chart width for any deck count. | Fixed 30 slots, points left-aligned. |

## Clarifications and decisions
- Q-1 (chart size, axes, labels, placement), Q-2 (empty text "Finish a deck to see its accuracy here.") and Q-3 (totals "Cards answered: N" and "Decks finished: N") were all auto-accepted at the recommended answer. The chart is an inline SVG (320×160 viewBox, up to 480 px wide) with a visually hidden table of the points.
- D-1: deck records are kept in the session (`StoredDecksContext`, `recordDeck`) and validated once. Progress doesn't read them from the store when it opens. This is synchronous, like the answers, so there is no race with the queued finish write.
- Recorded deviation: a `div.deck-points` wrapper (positioned, overflow hidden) clips the hidden table. Without it the table's min-content width caused horizontal scroll at 320 px.

## What was built
- `src/core/deck/deck-history.ts` (new): `isDeckRecord`, `deckRecordsFrom`, `recentDeckChart`, `deckTotals`, `RECENT_DECKS`. These are pure functions.
- `src/ui/stored-answers.ts`: adds `StoredDecksContext`. `src/ui/stored-progress.tsx`: `decks` prop, session records, `recordDeck`. `src/ui/StorageGate.tsx` passes `view.progress.decks`. `src/ui/deck-run.ts`: `finish()` calls `recordDeck` after the finished record is stored.
- `src/ui/DeckChart.tsx` (new): the SVG chart, hidden table and empty text. `src/ui/Progress.tsx`: the Decks section after Levels. `src/ui/app.css`: `.deck-chart` and `.deck-points`.
- Tests: `deck-history.acceptance.test.ts`, `deck-history.test.ts`, `Progress.decks.acceptance.test.tsx`, `Progress.decks.test.tsx`. `e2e/support/seed-answers.ts` gains `seedDecks`. `e2e/layout-sweep.spec.ts` gains one additive state, "Progress with 30 finished decks".
- `README.md`: Progress paragraph describes the Decks section. No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..06 | AC 1-6, window, values, retry handling, finished-only, totals, fresh install | `deck-history.acceptance.test.ts` | pass | judge r1 |
| SPEC-07 | Progress shows the Decks section | `Progress.decks.acceptance.test.tsx` | pass | judge r1 |
| SPEC-08, 09 | Unit edges, geometry, session refresh, invalid records | unit tests | pass | judge r1 |
| SPEC-10 | Layout sweep, axe, touch targets, origins | shared layout sweep in Chromium and WebKit | pass | axe 0 violations |
| SPEC-11, 12 | Gates, locked tests, README | gates; judge | pass | branch CI run 47875974701 green |

- Judge round 1: PASS, 12/12, with no send-backs. 2 gate runs.
- End to end in Chromium and WebKit: a real deck appeared in the session without a reload. 35 seeded decks matched an independent calculation. Seven kinds of malformed records were ignored.

## Review
Security: no findings. Code: no blocking findings. Scope: 943 changed lines against a budget of 850 (warning level only).

### Non-blocking review notes (deliberately not fixed)
- MINOR: the new layout-sweep entry imports `seedDecks` dynamically rather than statically. This was deliberate, to keep the change additive.
- NIT: no test covers a failed `putDeck` during `finish()`.

## How to try it
`npm test` for unit tests. `npm run e2e` for the browser checks, including the layout sweep. Finish a deck, then open Progress.

## Run metrics
Questions: 3 (all auto-accepted) · assumptions: 5 · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0 · changed lines: 943.

## Known limitations and follow-ups
None. The two review notes are not tracked.

## Lessons for the factory (proposals — not applied)
None. The run was clean. The scope was slightly over budget (943 vs 850) at warning level only.
