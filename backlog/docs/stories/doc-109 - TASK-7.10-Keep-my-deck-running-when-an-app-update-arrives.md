---
id: doc-109
title: 'TASK-7.10: Keep my deck running when an app update arrives'
type: other
created_date: '2026-12-08T08:29:00Z'
updated_date: '2026-12-08T08:29:00Z'
---
# TASK-7.10: Keep my deck running when an app update arrives

Status: Done · Completed: 2026-12-08 · Epic: TASK-7 — Review the deck · Milestone: m-2 · Branch: doit/TASK-7.10

## What was asked
When a new app build arrives while a deck is in progress, the deck must keep running: no self-reload, the deck finishes on the old build, Home then offers the update, and every route still loads without errors. Spec: doit/TASK-7.10/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | "Finds N+1" is driven by `registration.update()` from the mid-deck window (as in TASK-2.10 A-6). | yes | Deterministic in WebKit. | Wait for the browser's own check (flaky). |
| A-2 | "No reload" is proved by a `__deckWindow` marker on `window` that survives to the end; the `limitflash-e2e-build` meta stays absent. | yes | A reload resets globals; hash routing never does. | Count `load` events. |
| A-3 | "Every screen" means Home plus every `ROUTES` entry (`src/ui/routes.ts`), opened from Home after the deck ends, each showing its level-1 heading. | yes | These are all screens reachable without a navigation. | Only Home. |
| A-4 | The deck is a default 20-card Basic deck; "card 5" is progress `4 / 20`. | yes | Reuses `e2e/deck-end.spec.ts` answer loop. | Advanced deck. |

## Clarifications and decisions
- Q-1: service worker left unchanged; a single-bundle guard was added.
- Q-2: deferred. A DB version bump in N+1 would silently drop the mid-deck window's answer writes. Follow-up TASK-7.17 was created.
- Q-3: the locked `e2e/update.spec.ts` was appended to; TASK-2.10's existing test is unchanged.

## What was built
No `src` change: the app already met all three ACs.
- `e2e/update.spec.ts`: one journey appended. Window A, mid-deck, survives an update and window B's Reload. A finishes on build N, Home offers the update, and every route loads with no errors.
- A single-bundle guard. It is the only check that catches code splitting, which AC#3 depends on.
- README: one sentence added.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..06 | AC#1-3 | e2e journey and bundle guard | Pass 6/6 | judge/round-1 |
- Mutation checks fail as expected: a forced reload trips the `__deckWindow` marker; a lazy chunk trips the bundle guard.
- Judge round 1 passed. Branch CI is green.

## Review
Round 1: no blocking findings. The security review was skipped (no src change).

### Non-blocking review notes (deliberately not fixed)
- MINOR: `classOf` is duplicated across 5 e2e specs. Below the value bar, not tracked.

## How to try it
`npx playwright test e2e/update.spec.ts`

## Run metrics
Questions 3 · assumptions 4 · review rounds 1 · judge rounds 1 · gate runs 2 · sendbacks 0 · escalations 0.

## Known limitations and follow-ups
- [trainer] TASK-7.17: handle a DB version bump in N+1 so the mid-deck window's answer writes are not silently dropped (created).

## Lessons for the factory (proposals — not applied)
None. The run was clean.
