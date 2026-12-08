---
id: doc-114
title: 'TASK-10.3: Choose an answer timer in Settings'
type: other
created_date: '2026-12-08T10:56:00Z'
updated_date: '2026-12-08T10:56:00Z'
---
# TASK-10.3: Choose an answer timer in Settings

Status: Done · Completed: 2026-12-08 · Epic: TASK-10 — Tune the drills · Milestone: m-2 · Requirements: REQ-033.2, REQ-033.3 · Branch: doit/TASK-10.3

## What was asked
Settings gets an "Answer timer" choice (Off, 3 s, 5 s, 10 s; default Off). A pick is saved at once with no Save step and survives a relaunch. Nothing reads the timer yet. The countdown is TASK-10.4. Spec: doit/TASK-10.3/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | `setTimer` behaves like `setDeckSize`: updates the session at once, writes `{deckSize, timer}`, skips no-op picks, logs failed writes. | yes | Same contract as TASK-10.2. | Use a generic `update(patch)`. |
| A-2 | "Reloads the app" (AC#4) is proven by a unit-level relaunch (new `StorageGate` on the same fake-indexeddb). Only AC#3 gets an e2e sweep state. | yes | Lean CI; TASK-10.2 pattern. | Add a second sweep reload state. |
| A-3 | The save-on-immediate-reload race (TASK-7.14) is a test artefact, not a user bug. The e2e state polls the stored value before reloading. | yes | The write commits in the same task as the tap; only a reload within a few ms cancels it, which a person can't do. | Show the pick only after the write commits (adds lag on every pick). |

## Clarifications and decisions
- Q-1 (auto-accepted, recommended): a second fieldset "Answer timer" under Deck size, vertical 44 px radios, "Changes apply from your next deck." stays last.
- Q-2 (auto-accepted, recommended): narrow two locked radio queries to `[name="deck-size"]`: `src/ui/Settings.acceptance.test.tsx:90` and `e2e/layout-sweep.spec.ts:2330` (owner TASK-10.2). No assertion dropped.
- D-3: no change to the stored format (`'off'|'3s'|'5s'|'10s'`, approved in TASK-2.7 D-7).

## What was built
- `src/core/settings/settings.ts`: exports `ANSWER_TIMERS`; `parseSettings` unchanged.
- `src/ui/stored-settings.tsx`: `setTimer` added; deck size and timer share one save path.
- `src/ui/Settings.tsx`: "Answer timer" fieldset (`name="answer-timer"`).
- `src/ui/Settings.timer.acceptance.test.tsx` (new, SPEC-01..04) and `src/ui/stored-settings.test.tsx` (SPEC-05).
- `e2e/layout-sweep.spec.ts`: one new state, "Settings, deck size 30 and timer 3 s after relaunch", plus the Q-2 re-pin.
- `README.md`: Answer timer sentence.
- Net: 8 files, +267/−15 lines. No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..04 | AC#1–4 | Acceptance tests in the new file; real-Chromium holdout for AC#1–4 | Pass | judge/verdict-1.json |
| SPEC-05 | AC#2 | Unit test of `setTimer` | Pass | judge round 1 |
| SPEC-06 | AC#1, AC#3, DoD#4–6, 8 | `npx playwright test e2e/layout-sweep.spec.ts -g "Settings"` | Pass | gates, judge |
| SPEC-07 | DoD#1–3 | test, lint, typecheck, build | Pass | gates/build-1.json, fix-2.json |
| SPEC-08 | DoD#7 | `grep -n "Answer timer" README.md` | Pass | judge |

Judge round 1: PASS, 8/8, no unproven AC or DoD. Branch CI green.

## Review
Round 1: no blocking findings. Security review clean.

### Non-blocking review notes
- NIT `src/ui/stored-settings.test.tsx:114`: one test bundles ordering, no-op skip, failure logging and the no-provider default. The spec names a single test, so it is allowed. Optionally split it.

## How to try it
`npm run dev`, then Home → Settings. Pick 30 cards and 3 s, reload, and both stay selected. Tests: `npm test`, `npx playwright test e2e/layout-sweep.spec.ts -g Settings`.

## Run metrics
Questions 2 (auto-accepted) · assumptions 3 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines +267/−15.

## Known limitations and follow-ups
- The timer is stored but not used. The countdown is TASK-10.4. Per-deck timer is TASK-7.16. Pause when hidden is TASK-10.5. Reset is TASK-9.12.
- Not tracked (infra, below the value bar): test-integrity reports a false positive on `e2e/deployed.spec.ts` for older owners. It caused no failure here.

## Lessons for the factory (proposals — not applied)
- None from this run beyond the infra note above.
