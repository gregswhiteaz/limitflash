---
id: doc-41
title: 'TASK-5.7: Deal Advanced cards only from the levels I have unlocked'
type: other
created_date: '2026-12-07T01:12:00Z'
updated_date: '2026-12-07T01:12:00Z'
---
# TASK-5.7: Deal Advanced cards only from the levels I have unlocked

Status: Done · Completed: 2026-12-06 · Epic: TASK-5 — Drill Advanced: make the play · Milestone: m-1 · Requirements: REQ-002 (.2, .3), REQ-019 (.1-.3), REQ-048.3 · Branch: doit/TASK-5.7

## What was asked
Deal each Advanced card from a drillable spot whose situation is in a level the user has unlocked (replayed from stored answers, TASK-5.6). It must also take an optional `{group, level}` filter for the later Focus drill, and be seeded and deterministic. A fresh install (level 1 only) keeps dealing unopened spots. Two layout-sweep states (ACs 6 and 7) cover the longest raise line and the BB re-raise with three limpers. Spec: doit/TASK-5.7/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 (auto-accepted, option a) | `StorageGate` shares the answers it already loads at launch through a read-only `StoredAnswersContext` (default `[]`). `AdvancedDrill` calls `unlockedLevels(answers)`. No new IndexedDB call, write or stored format. | yes | Cheapest way to give the route the history. Stored records now drive dealing, so a security review ran (clean). | Alternatives: (b) `unlockedLevels([])` until the deck stories; (c) re-read storage on drill open, which is async and needs a loading state |
| A-1 | The sweep cards use the longest real lines, not the ACs' "e.g." lines. AC#6 is "UTG limps, UTG+1 limps, MP limps, CO raises. You're on the BTN." (63 chars). AC#7 is the BB re-raise with UTG+1 and an SB completion (83 chars; the spec says 84, see J-1-01) | yes | The ACs ask for the longest line. A unit test (SPEC-10) checks that no dealt card's line is longer | Use the AC's example lines word for word |
| A-2 | The sweep renders these cards on a server-rendered fixture page (`screenFixtureHtml`) with the back link and `AdvancedCardView`, not the live route | yes | The route seeds from the clock, so it can't deal one exact card | Seed IndexedDB and add a seed hook |
| A-3 | New `LAYOUT_FIXTURES` export; `ACTION_FIXTURES` unchanged | yes | A locked test pins `ACTION_FIXTURES` to 9 entries | Add to `ACTION_FIXTURES` and re-pin that test |
| A-4 | The filter is built now. `dealableSpots` returns `[]` when nothing matches (locked level, or Early + level 4). `dealLevelCard` then throws `RangeError('No drillable spot to deal')` | yes | Task notes want one dealer for Focus. TASK-10.6 shows "no spots" choices, so the list function must not throw | Leave the filter to TASK-10.1 |
| A-5 | Levels are worked out once per drill mount, from the answers loaded at launch | yes | Nothing writes answers during a session yet | Re-read storage on every card (TASK-7.15 AC#4) |
| A-6 | README: two stale sentences replaced with one on dealing from unlocked levels | yes | DoD#7 | n/a |

## Clarifications and decisions
- Q-1 (where the route gets the answer history): auto-accepted option (a), see above.
- No other questions asked. Spec assumptions A-1 to A-6 were logged in the spec.

## What was built
- `src/core/deal/level-deal.ts` (new, pure): `SpotFilter`, `dealableSpots(unlocked, filter?)`, `dealLevelCard(random, unlocked, filter?)`. It picks a spot from `DRILLABLE_SPOTS` whose `levelOf(situation)` is unlocked (and matches the filter), then reuses `dealAdvancedCard`, so hand, suits and prior action follow the existing rules.
- `src/ui/stored-answers.ts` (new): `StoredAnswersContext`, default `[]`.
- `src/ui/StorageGate.tsx`: wraps children in the provider with the loaded answers (`loaded` and `unavailable` views).
- `src/ui/AdvancedDrill.tsx`: deals with `dealLevelCard(createRandom(seed), unlockedLevels(answers))`.
- `src/ui/advanced-fixtures.ts`: `LAYOUT_FIXTURES` (BTN raise with three limpers; BB re-raise with three limpers).
- `e2e/layout-sweep.spec.ts`: two `SWEEP_STATES` entries. `app.css` unchanged, since both fit.
- `README.md`: Advanced drill paragraph updated.
- Tests: `level-deal.test.ts`, `level-deal-rules.test.ts`, `AdvancedDrill.levels.test.tsx`, `AdvancedDrill.levels-rules.test.tsx`.
- No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 to 05 | AC#1-5 | acceptance `level-deal.test.ts` (10,000 cards per level set; 45 of last 50 correct unlocks limpers; same seed gives same 100 cards) | pass | gates/build-1.json |
| SPEC-06, 07 | AC#1, AC#4 | acceptance `AdvancedDrill.levels.test.tsx` (fresh install and stored answers) | pass | gates |
| SPEC-08, 09 | AC#1, AC#3, DoD#3 | unit `level-deal-rules.test.ts` (matches unopened dealer at level 1; filter and empty throw) | pass | gates |
| SPEC-10 | AC#6, AC#7 | unit `AdvancedDrill.levels-rules.test.tsx` (fixtures dealable, longest lines) | pass | gates |
| SPEC-11 | AC#6, AC#7, DoD | `npx playwright test e2e/layout-sweep.spec.ts` | pass | gates |
| SPEC-12 | DoD#7 | README grep | pass | judge |

- Gates: `npm test && npm run e2e`, lint and typecheck pass. 535 changed lines against a budget of 680, and 11 files against 12.
- Judge round 1: PASS, with all ACs and DoD proven. No send-backs.

## Review
No blocking findings (code review round 1 clean; security review clean with no findings).

### Non-blocking review notes (deliberately not fixed)
- NIT, `src/ui/StorageGate.tsx:53`: the provider is wrapped in both the `loaded` and `unavailable` branches. Acceptable.
- Judge LOW J-1-01: the spec says the AC#7 line is 84 chars, but the true line is 83. This is spec wording only.

## How to try it
`npm test`, `npm run e2e`, `npx playwright test e2e/layout-sweep.spec.ts`. On a fresh install the Advanced drill deals unopened spots only.

## Run metrics
Questions 1 (auto-accepted) · assumptions 6 + Q-1 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 535.

## Known limitations and follow-ups
- Levels do not refresh after answers given in the same session; they are read once per drill mount. Already tracked as TASK-7.15 AC#4 (added).
- Deck building and the new-card mix (TASK-7.2), "Level n unlocked" (TASK-7.8) and the Focus screen (TASK-10.1, TASK-10.6) are owned elsewhere.

## Lessons for the factory (proposals — not applied)
None. The run had no send-backs or escalations. The only slip was a character count in the spec (84 vs 83), which is below the value bar.
