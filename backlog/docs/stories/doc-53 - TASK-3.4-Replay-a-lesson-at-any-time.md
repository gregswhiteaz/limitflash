---
id: doc-53
title: 'TASK-3.4: Replay a lesson at any time'
type: other
created_date: '2026-12-07T05:17:00Z'
updated_date: '2026-12-07T05:17:00Z'
---
# TASK-3.4: Replay a lesson at any time

Status: Done · Completed: 2026-12-06 · Epic: TASK-3 — Learn the chart · Milestone: m-1 · Requirements: REQ-012, REQ-014 · Branch: doit/TASK-3.4

## What was asked
A learner can reopen and replay any lesson, completed or not. A replay starts at page 1 and ends with 5 fresh practice cards from a new seed. Those answers are recorded with the lesson id. A completed lesson keeps its tick whether or not the replay is finished. Spec: doit/TASK-3.4/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | "New seed from the seeded random source" means a seed from the app's clock-based seed source, strictly different from the previous one (`t = max(now, last + 1)`). This is auto-accepted Q-1. | yes | `clockSeed` repeats within the same millisecond. | Use a session seed stream, or plain `clockSeed()`. |
| A-2 | The seed is drawn in Learn's Start practice click handler and kept in `open` state. `LessonPractice` is unchanged. | yes | It runs once per click, so StrictMode is safe. | Draw inside `LessonPractice`. |
| A-3 | The existing `seed` hook on Learn still fixes the seed. A new `seeds` hook (default `nextAppSeed`) is used only when `seed` is absent. | yes | Locked tests rely on `seed`. | n/a |
| A-4 | `nextAppSeed` is module-level state, one per app load. | yes | Learn unmounts on every trip Home. | Use a per-mount ref. |

## Clarifications and decisions
- Q-1 (per-replay seed source) was auto-accepted with the recommended option (A-1..A-4).
- D-1: `createSeedSource(now)` and `nextAppSeed`. D-2: no e2e and no layout-sweep entry, because there is no new screen or control.

## What was built
Most replay behaviour already worked. Learn always opens a lesson at page 1, records carry the lesson id, and the first tick is kept. That covers AC#1–4. This story adds the missing seed provenance (AC#5) and the acceptance tests.
- `src/core/random/random.ts` → `createSeedSource(now)` and `nextAppSeed`. The clock is read late-bound, so a replaced `Date` is honoured.
- `src/ui/Learn.tsx` → `seeds` test hook. Start practice draws one seed, stores it in `open.seed` and passes it to `LessonPractice`.
- `src/core/random/seed-source.test.ts` → unit tests for the seed source.
- `src/ui/Learn.replay.test.tsx` → acceptance tests SPEC-01..05.
- `README.md` → Lessons section describes replay.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..05 | AC#1–5 | acceptance `Learn.replay.test.tsx` | PASS | judge r1 |
| SPEC-06 | AC#5 | unit `seed-source.test.ts` | PASS | judge r1 |
| SPEC-07 | DoD#1–3 | `npm test`, lint, typecheck | PASS | gates/build-1.json (coverage 99.71% lines) |
| SPEC-08 | DoD#4–6, 8 | no change to `e2e/`, `app.css` or requests | PASS | judge r1 |
| SPEC-09 | DoD#7 | README read | PASS | judge r1 |

Judge round 1 gave PASS on all ACs and DoD items with no findings. Gate runs: 2, both pass (scope-lines warn).

## Review
No blocking findings. Security review was skipped (no new input, storage or network).

### Non-blocking review notes (deliberately not fixed)
- NIT: `createSeedSource` defaults the clock to `() => Date.now()`. This is an accepted deviation from the spec's `Date.now`, and it is what makes frozen-`Date` tests work.
- NIT: the change is 335 lines against a budget of 300 (the hard limit is 600). It is almost entirely tests.

## How to try it
`npm test`. Or `npm run build && npm run preview -- --port 4173`, then open Learn → 1 Hand tiers, finish the practice, and open it again. It opens at page 1 / 4, and the "Completed" tick stays.

## Run metrics
Questions asked: 1 (auto-accepted) · assumptions logged: 4 · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0 · changed lines: 335.

## Known limitations and follow-ups
- None. `BasicDrill` and `AdvancedDrill` still seed from plain `clockSeed()`. This was out of scope and is not a reported defect.

## Lessons for the factory (proposals — not applied)
- None. The run went smoothly.
