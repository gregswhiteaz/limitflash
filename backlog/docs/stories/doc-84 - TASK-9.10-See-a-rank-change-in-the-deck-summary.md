---
id: doc-84
title: 'TASK-9.10: See a rank change in the deck summary'
type: other
created_date: '2026-12-07T19:10:00Z'
updated_date: '2026-12-07T19:10:00Z'
---
# TASK-9.10: See a rank change in the deck summary

Status: Done · Completed: 2026-12-07 · Epic: TASK-9 — Track mastery and rank · Milestone: m-1 · Requirements: REQ-027 (27.3) · Branch: doit/TASK-9.10

## What was asked
When a deck ends (or the learner uses End deck), the summary names every rank change caused by an answer in that deck, in order, as from-rank and to-rank (REQ-027.3, REQ-031). Retry answers never change rank (REQ-023.5). Spec: doit/TASK-9.10/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Only stored answers count. The replay reads the session history (`StoredAnswersContext`). An answer whose write failed names no change. Outside a StorageGate nothing is named | yes | Home and Progress compute rank from stored answers; naming a change for an unsaved answer would be false | Compute from in-memory `run.answers` |
| A-2 | A change is named when a counted answer with this deck's `deckId` caused it. This includes answers stored before a relaunch of a resumed deck and the answer End deck skipped feedback for. A counted answer from another tab moves the "from" rank but is not named | yes | "Caused by an answer in the deck" (REQ-027.3); matches TASK-7.8 A-2 | Name every change in the deck's time span |
| A-3 | No heading and no live region. One plain bold paragraph per change, `data-part="rank-change"`, styled like `.level-unlocked` | yes | Same as the level notice (TASK-7.8 A-4) | Add a "Rank" h2 or `role="status"` |
| A-4 | Changes are computed only once `ended === true`, and again if the session changes afterwards (a held write landing after End deck) | yes | Keeps per-answer feedback free of extra work (REQ-044.2) | Track before/after on each answer |

## Clarifications and decisions
- Q-1 (wording): auto-accepted the recommendation, "Rank: Novice → Apprentice" using `RANK_NAMES`.
- Q-2 (placement): auto-accepted. One line per change, in order, after the level-unlocked lines and before the actions.
- D-3: `rankChanges` walks the history once. It uses a shared internal `evaluateRules` helper, the same one `evaluateRank` now uses, so results cannot drift from `rankOf`. This replaced 25 full `rankOf` prefix calls. The spec measured one `rankOf` at 0.9–4.5 ms over 20 000 answers, against 24 ms for 25 prefix calls.
- D-4: computed in `useDeckRun` with `useMemo` and returned as `run.rankChanges`, so both decks share it and `DeckSummary` stays a plain props component.
- D-5: no new e2e journey (Lean CI). jsdom tests seed history directly, plus one additive sweep state.

## What was built
- `src/core/rank/rank.ts`: internal `evaluateRules(pools, newest)` (pure move out of `evaluateRank`), plus exports `RankStep`, `RankChange`, `rankChanges(history, deckId)` and `rankChangeText(step)`.
- `src/ui/deck-run.ts`: `useDeckRun` returns `rankChanges` (empty until `ended`).
- `src/ui/deck-view.tsx`: `DeckSummary` takes an optional `rankChanges` prop and renders one `<p class="rank-change" data-part="rank-change">` per step. Markup is unchanged when absent or empty.
- `src/ui/BasicDrill.tsx`, `src/ui/AdvancedDrill.tsx`: pass `rankChanges={run.rankChanges}`.
- `src/ui/app.css`: `.level-unlocked, .rank-change` share one rule.
- Tests: `src/core/rank/rank-changes.test.ts`, `src/ui/rank-change.acceptance.test.tsx` (locked), `src/ui/rank-change.test.tsx`. `e2e/layout-sweep.spec.ts` gets one appended state.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..05 | Rank up, rank down, rise then fall, no change, End deck | Locked jsdom acceptance tests | Pass | `rank-change.acceptance.test.tsx` |
| SPEC-06 | `rankChanges` / `rankChangeText` | Unit tests plus holdout property test: 200 histories, 141 with changes, matching prefix-by-prefix `rankOf` | Pass | `rank-changes.test.ts` |
| SPEC-07 | Rendering and session edge cases | jsdom tests | Pass | `rank-change.test.tsx` |
| SPEC-08 | Layout, tallest summary | Layout sweep plus e2e in Chromium and WebKit (12 runs: rank up, rank down, no change, End deck, resumed deck); axe 0 violations; actions fit | Pass | e2e run, `gates/` |
| SPEC-09, 10 | No locked test edited except the additive sweep entry; suites, lint, typecheck, Prettier, coverage, README | Gates (2 runs) | Pass | `gates/build-1.json`, `gates/fix-2.json` |

Judge round 1: PASS 10/10, no failures or send-backs.

## Review
Code review round 1: all rubric items passed, no blocking findings. Security review skipped (pure-logic story).

### Non-blocking review notes (deliberately not fixed)
- NIT `src/core/rank/rank.ts:255`: `levelUnlocks` entries are matched to counted answers by object identity, which would mis-step only if the same object appeared twice in history. Histories are built from distinct stored records and the property test covers it. Not tracked.

## How to try it
Run `npm test` for the unit and jsdom tests. Run the layout sweep and e2e suites with the project's Playwright scripts. In the app, finish or End a deck whose answers cross a rank threshold, and the summary shows "Rank: X → Y" after any level notices.

## Run metrics
Questions asked: 2 (both auto-accepted) · assumptions logged: 4 · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0 · changed lines: about 965 (mostly tests; over the scope budget, a warning only).

## Known limitations and follow-ups
None.

## Lessons for the factory (proposals — not applied)
None. The run had no failures or slowdowns beyond the scope-size warning, which comes from test volume.
