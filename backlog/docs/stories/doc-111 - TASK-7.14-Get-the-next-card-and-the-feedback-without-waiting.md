---
id: doc-111
title: 'TASK-7.14: Get the next card and the feedback without waiting'
type: other
created_date: '2026-12-08T09:56:00Z'
updated_date: '2026-12-08T09:56:00Z'
---
# TASK-7.14: Get the next card and the feedback without waiting

Status: Done · Completed: 2026-12-08 · Epic: TASK-7 — Review the deck · Milestone: m-2 · Requirements: REQ-044 · Branch: doit/TASK-7.14

## What was asked
Measure, in a 50-card deck, the time from the player's input to the first painted frame for two actions. The first is Continue to the next card. The second is answer to feedback. p95 must stay at or under 100 ms locally and 500 ms in CI, in Chromium and WebKit. CI must run the measurement. Spec: doit/TASK-7.14/spec.md.

The app already met the target, so no product code changed. This story adds the measurement and the guard.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Measured deck is Basic (`#/basic`), size 50 chosen in Settings by the test. | yes | Default deck; no seeding helper needed. | Add Advanced deck to the spec. |
| A-2 | Every card is answered correctly (tier from `data-card` codes), so the deck is exactly 50 cards: 50 answer samples, 49 Continue samples. | yes | Retries would lengthen the deck. | Count the first 50 samples of each. |
| A-3 | p95 is nearest-rank: element `ceil(0.95n)-1` of the sorted samples. | yes | Simple, no interpolation. | Switch to interpolation. |
| A-4 | Bound is 500 ms when `CI` is set, else 100 ms. | yes | Same signal `playwright.config.ts` uses. | Use a dedicated env var. |
| A-5 | Report is one `console.log` line per browser, printed before the assertions. The line also includes the bound (a deviation, see below). | yes | Mirrors `offline-launch.slow.spec.ts`. | Use a Playwright annotation. |
| A-6 | The spec also checks that only the app's own origin is requested. | yes | Privacy check at almost no cost. | Drop the check. |

## Clarifications and decisions
All four questions were auto-accepted at the recommended answer (see qa.md).
- Q-1 / D-1: CI runs only `e2e/card-speed.slow.spec.ts`, as the last step of the existing `e2e` job. The step has `if: github.event_name == 'push' && github.ref == 'refs/heads/main'`. There is no new job and the cost lands on main only.
- Q-2 / D-2: "Painted" is measured from the capture-phase keydown timestamp to a `requestAnimationFrame` followed by a `MessageChannel` message, which runs after the frame is painted. Performance marks are set by the test, so there is no app code.
- Q-3 / D-3: Input is the keyboard (1–5, Enter). Clicks wait out the 500 ms tap guard (84 s against 3 s).
- Q-4 / D-4: The 150 ms fade is not counted. The span ends at the first painted frame containing the new card or feedback.

Deviations recorded at build time:
- The deck-size retry picks 50 again after each reload, because a reload can cancel the Settings save that is still in flight. The first version (reload until it reads back checked) failed once in Chromium.
- Both bound checks are `expect.soft`, so a slow run names both metrics. The test still fails.
- The report line includes the bound.

## What was built
- `e2e/card-speed.slow.spec.ts` (new): plays the 50-card Basic deck by keyboard in the 375×667 Chromium and WebKit projects. A page-side probe marks `lf-input` and `lf-painted`, and `performance.measure` gives each span. It logs both p95 values and fails above the bound. Test timeout is 60 s.
- `.github/workflows/ci.yml`: one last step in the `e2e` job, running `npm run e2e:slow -- e2e/card-speed.slow.spec.ts` on a push to main only.
- `tests/tooling/card-speed-ci.test.ts` (new): asserts the step, its `if:`, that it comes after `npm run e2e`, and that no other job runs `e2e:slow`.
- `README.md` "Test groups": CI runs the card-speed spec on a push to main with a 500 ms bound, and what `npm run e2e:slow` reports.
- No change under `src/`. No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | `e2e:slow` card-speed spec, Continue p95 | PASS | Chromium 14 ms, WebKit 14 ms (n=49) |
| SPEC-02 | AC#2 | Same spec, answer-to-feedback p95 | PASS | Chromium 33 ms, WebKit 17 ms (n=50); "Deck complete" reached |
| SPEC-03 | AC#1–3 | Bound set to 1 ms: 2 failures naming each metric. `CI=1`: 2 passed, bound 500. | PASS | build-log.md |
| SPEC-04 | AC#3 | `tests/tooling/card-speed-ci.test.ts` | PASS | Guard test, 7 asserts |
| SPEC-05 | DoD | Origin check; no diff under `src/`; `npm run e2e` | PASS | 592 passed, 68 skipped |
| SPEC-06 | DoD | lint, typecheck, tests, README grep | PASS | `npm test`: 190 files, 846 tests, coverage 99.6% lines. Tooling: 37 tests. |

- Judge round 1: PASS, 6/6, no unproven AC or DoD. The holdout scenario added a 150 ms busy-wait, and answer-to-feedback failed at 163 ms as expected.
- AC#3 on branch CI: the step was skipped there, as designed. The live run on main happens after the merge. The orchestrator will confirm it and note it on the task.

## Review
Round 1: no blocking findings. The security review was clean (no interpolation, no new secrets or permissions, step gated to main pushes).

### Non-blocking review notes (deliberately not fixed)
- NIT: `holeCodes`/`before` are computed in feedback mode but only used in card mode (`e2e/card-speed.slow.spec.ts:28`).
- NIT: the `toPass` retry has no explicit timeout, so it is bounded by the 60 s test timeout. A failure reports a test timeout, not the deck-size cause (`:93`).

## How to try it
- `npm run e2e:slow -- e2e/card-speed.slow.spec.ts` (100 ms bound; reads one report line per browser)
- `CI=1 npm run e2e:slow -- e2e/card-speed.slow.spec.ts` (500 ms bound)
- `npm run test:tooling` (the CI step guard)

## Run metrics
Questions: 4 (all auto-accepted) · assumptions: 6 · review rounds: 1 (2 NITs) · judge rounds: 1 · gate runs: 2 · escalations: 0 · send-backs: 0.

## Known limitations and follow-ups
- Only the Basic deck is measured (A-1). Advanced and Focus decks are not.
- Wall-clock spans include the awaited IndexedDB save, as intended.
- [trainer] Confirm the first push-to-main CI run executes the card-speed step and passes. This belongs on TASK-7.14 itself (AC#3), so no new task.
- Not tracked (infra, below the value bar): the `toPass` timeout NIT. It would not cause a real failure, only a less specific message.

## Lessons for the factory (proposals — not applied)
- A reload-until-checked step failed once because the reload cancelled an in-flight write. A spec probe step could check "write in flight" cases, such as reloads after a Settings save, before it is approved.
