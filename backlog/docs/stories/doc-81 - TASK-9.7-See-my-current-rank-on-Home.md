---
id: doc-81
title: 'TASK-9.7: See my current rank on Home'
type: other
created_date: '2026-12-07T17:41:00Z'
updated_date: '2026-12-07T17:41:00Z'
---
# TASK-9.7: See my current rank on Home

Status: Done · Completed: 2026-12-07 · Epic: TASK-9 — Track mastery and rank · Milestone: m-1 · Requirements: REQ-010 · Branch: doit/TASK-9.7

## What was asked
Home shows the player's current rank (Novice on a fresh install) and updates it as answers are recorded. Spec: doit/TASK-9.7/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Home computes the rank with `useMemo(() => rankOf(answers), [answers])`, as Progress does. | yes | Same input and memoisation as Progress. | Lift the rank into a shared context. |
| A-2 | No new CSS. A plain paragraph with a `home-rank` hook class. | yes | It wraps at 320 px; Progress is also unstyled. | Add a badge style. |
| A-3 | The rank shows in every StorageGate state that renders Home, including "Progress won't be saved". | yes | Home reads session answers there too. | Hide it when nothing is saved. |

## Clarifications and decisions
- Q-1, Q-2: auto-accepted. The rank sits under the title as "Current rank: X".
- D-2: resolves TASK-9.2 J-1-02. `data-part="rank"` is kept and tests scope it as `strong[data-part="rank"]`, so no locked tests needed re-pinning.

## What was built
- `src/ui/Home.tsx`: memoised `rankOf(answers)` and a non-interactive `p.home-rank` ("Current rank: <strong data-part="rank">…</strong>") under the h1.
- `src/ui/Home.rank.acceptance.test.tsx` (new): fresh install shows Novice; the 100th correct Basic answer in session, then End deck → Home, shows Apprentice; a Regular rank falling to 80% drops to Apprentice.
- `e2e/layout-sweep.spec.ts`: additive checks on the Home variants.
- `src/ui/App.test.tsx`: Home markup re-pinned. `README.md`: Home paragraph updated.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..03 | Novice, Apprentice promotion, 80% drop | Locked acceptance test (22 asserts) | Pass | Judge r1 |
| SPEC-04, 05 | Layout and real fresh install | Playwright: Chromium 375 and 320, WebKit 320 | Pass | axe 0 violations |
| SPEC-06 | Gates and re-pin | Gate runs (2) | Pass | gates/*.json |

Judge round 1: PASS, 6/6.

## Review
No blocking findings. Security review skipped (pure UI/logic).

### Non-blocking review notes
- NIT: the stub-state checks are in `open`. Not tracked.

## How to try it
`npm test`; `npm run e2e -- e2e/layout-sweep.spec.ts -g Home`.

## Run metrics
Questions 2 (auto-accepted) · assumptions 3 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0.

## Known limitations and follow-ups
None.

## Lessons for the factory (proposals — not applied)
None; the run was clean.
