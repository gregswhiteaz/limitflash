# Spec: TASK-7.14 — Get the next card and the feedback without waiting

Status: READY (approved 2026-12-08)
Task: TASK-7.14 · Parent/epic: TASK-7 · Requirements: REQ-044.1–.3 · Dream: limit-flash

## 1. Summary
Adds the REQ-044 card-speed measurement: one slow Playwright spec plays a 50-card Basic deck in Chromium and WebKit,
times every answer-to-feedback and Continue-to-card span from the input event to the first painted frame
(Performance marks), reports both p95 values and fails above 100 ms locally or 500 ms in CI. CI runs it on a push to
main. A local probe (§3) suggests the app already meets 100 ms, so no product code change is planned.

## 2. Scope
- In scope: `e2e/card-speed.slow.spec.ts`; one main-only step in the existing `e2e` job of `ci.yml` (Q-1); a tooling
  test for that step; README lines for the measurement and for CI running it.
- Not doing: any change under `src/` (no product, screen, control or style change; the 150 ms fade of TASK-6.9 stays);
  `playwright.config.ts` and `vite.config.ts`; the Advanced or Focus decks (A-1); running
  `e2e/offline-launch.slow.spec.ts` in CI; the Event Timing API; new CI jobs; new dependencies.
- Scope budget: files=4, lines=220

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The measured deck is the Basic drill route (`#/basic`) with deck size 50 chosen on the Settings screen in the test. | yes | Basic is the default deck; Settings already offers 50 (`src/core/settings/settings.ts:14`); no seeding helper needed. | Advanced deck (heavier screen, needs a legal-answer oracle); both (2× run time). |
| A-2 | Every card is answered with its correct tier, computed in the test from the two `data-card` codes (`src/ui/cards/PlayingCard.tsx:89`) and `tierOf` (`src/core/tier/tier.ts`), so no retries are added and the deck is exactly 50 cards: 50 answer samples, 49 Continue-to-card samples (the 50th Continue opens the summary, not a card). | yes | AC "50-card deck"; retries (TASK-7.5) would make the deck longer. | Answer anything and count the first 50 of each. |
| A-3 | p95 is the nearest-rank percentile: sort ascending, take element `ceil(0.95·n) − 1` (n=50 → 48th value, n=49 → 47th). | yes | Standard, no interpolation, simple to check. | Linear interpolation. |
| A-4 | The bound is 500 ms when `process.env.CI` is set (GitHub Actions sets `CI=true`), else 100 ms. | yes | Same signal `playwright.config.ts` already uses for `forbidOnly`; "the same measurement" in CI. | A dedicated env var. |
| A-5 | The report is one `console.log` line per browser: `card speed <project>: Continue-to-card p95 <x> ms (n=49), answer-to-feedback p95 <y> ms (n=50)`, printed before the assertions, so a failing run still reports. | yes | Mirrors `e2e/offline-launch.slow.spec.ts:24`. | A Playwright annotation / attachment. |
| A-6 | The spec also records request origins and expects only the app's own (`recordRequestOrigins`/`expectOnlyOrigin`, `e2e/support/layout.ts:198,204`). | yes | DoD#6 at almost no cost. | Rely on `e2e/privacy.spec.ts`. |

## 3. Current system
- AC → code, smallest gap:
  - AC#1/AC#2: `npm run e2e:slow` = `SLOW_TESTS=1 playwright test --pass-with-no-tests` (`package.json`); under
    `SLOW_TESTS=1` only the 375×667 projects run, and only `**/*.slow.spec.ts` (`playwright.config.ts:20-25`), in
    Chromium and WebKit (`playwright.config.ts:9-12`). The only slow spec today is `e2e/offline-launch.slow.spec.ts`
    (2 s launch bound). Gap: a new `card-speed.slow.spec.ts`; nothing in config.
  - Answer path: `TierAnswers` keys 1–5 / click → `onAnswer` (`src/ui/BasicDrill.tsx:240-268`) → `run.answer` →
    awaits the REQ-028.1 `store.addAnswer` on the serial chain, then `show()` sets the pick; schedule and slot writes
    follow after the feedback (`src/ui/deck-run.ts:196-218`). Already off the paint path except the REQ-028.1 save.
  - Continue path: `Feedback` section click / Enter (`src/ui/Feedback.tsx:102-127`) → `run.next` = `setIndex(index+1)`
    (`src/ui/deck-run.ts:234-242`). The deck is built once at mount (`deck-run.ts:108-117`), so the next card is
    already built; nothing to precompute.
  - Tap guard: pointer taps on new answers and on new feedback are ignored for 500 ms
    (`src/ui/tap-guard.ts`, `src/ui/Feedback.tsx:40,94-100`); keyboard activation never is.
  - Fade: `.hole-cards > li` and `.feedback` fade in over 150 ms unless reduced motion (`src/ui/app.css:1013-1027`).
  - AC#3: `ci.yml` `e2e` job runs `npm run e2e` in the Playwright container on every push and PR
    (`.github/workflows/ci.yml:47-65`); no slow group runs in CI (README "Test groups"). The locked
    `tests/tooling/workflows.test.ts` (TASK-1.1/TASK-2.2) fixes the job list (`:70-77`) and forbids a job-level `if:`
    on `e2e` (`:84`); a step-level `if:` is allowed. Gap: one step.
- Probe (2026-12-08, this Mac, `vite preview` of the current build, Basic deck of 50, method of D-2):
  | Browser | Input | answer-to-feedback p95 / max | Continue-to-card p95 / max | Test time |
  |---|---|---|---|---|
  | Chromium | keys | 34.1 / 34.5 ms | 13.9 / 14.7 ms | 3.0 s |
  | Chromium | clicks | 34.8 / 35.1 ms | 17.0 / 17.5 ms | 84 s |
  | WebKit | keys | 17.0 / 18.0 ms | 14.0 / 16.0 ms | — |
  | WebKit | clicks | 20.0 / 26.0 ms | 17.0 / 18.0 ms | — |

  All spans are well under 100 ms, so only the measurement is missing; no product change is planned. The answer span
  includes the awaited IndexedDB `addAnswer` (REQ-028.1). Clicks cost ~0.8 s per tap waiting out the tap guard.
- Existing code to reuse:
  - `e2e/support/layout.ts` `recordRequestOrigins`, `expectOnlyOrigin` → DoD#6.
  - `src/core/tier/tier.ts` `tierOf`, `TIERS`, `tierNumber`, `TIER_NAMES` → the correct answer and its key/button.
  - `e2e/offline-launch.slow.spec.ts` → slow-spec shape and report line.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | CI runs `npm run e2e:slow -- e2e/card-speed.slow.spec.ts` as a last step of the existing `e2e` job, step `if: github.event_name == 'push' && github.ref == 'refs/heads/main'` (Q-1). | separate main-only job; every push; whole `e2e:slow` | See Q-1 | yes | pending Q-1 |
| D-2 | "Painted": before each input the test arms a page-side probe; a capture-phase `keydown`/`pointerdown` listener marks `lf-input` at the event's `timeStamp`; a `MutationObserver` waits for the target state (feedback section present / feedback gone and hole cards shown); then `requestAnimationFrame` → `MessageChannel` message (runs after that frame is painted) marks `lf-painted`; `performance.measure` gives the span (Q-2). | app-side marks in `src/`; Event Timing API; Playwright wall clock | See Q-2 | yes | pending Q-2 |
| D-3 | Input: the keyboard — key 1–5 for the correct tier, Enter for Continue (Q-3). | pointer clicks after the 500 ms tap guard clears | See Q-3 | yes | pending Q-3 |
| D-4 | The span ends at the first painted frame that contains the new card / feedback, with default motion; the 150 ms fade is not waited for (Q-4). | end of the fade; reduced-motion emulation | See Q-4 | yes | pending Q-4 |

## 5. Design

### Files to create / modify
- `e2e/card-speed.slow.spec.ts` — new: the 50-card measurement (SPEC-01..03, SPEC-05).
- `.github/workflows/ci.yml` — one step at the end of the `e2e` job (D-1).
- `tests/tooling/card-speed-ci.test.ts` — new: asserts that step (SPEC-04).
- `README.md` — "Test groups": slow specs are opt-in, except the card-speed spec, which CI runs on a push to main
  with a 500 ms bound; one sentence on what `npm run e2e:slow` reports (SPEC-06).

### Components, interfaces and data
- `e2e/card-speed.slow.spec.ts`: one `test('a 50-card deck shows each next card and each feedback within the p95 bound')`,
  run per project (chromium-375x667, webkit-375x667). Steps: open `#/settings`, check "50 cards", reload until it
  reads back checked (the write is async); open Basic drill; for each of 50 cards: arm probe `feedback`, press the
  correct tier's key (A-2, D-3), read the span; unless last, arm probe `card`, press Enter, read the span; after the 50th
  Continue expect heading "Deck complete". Then log (A-5) and `expect(p95, label).toBeLessThanOrEqual(BOUND_MS)`
  for each metric, label naming the metric, project and value. `test.setTimeout(60_000)`.
- Page-side probe (D-2) passed through `page.evaluate` with a mode string, no `eval`/`new Function` (the build's
  CSP; config sets `bypassCSP` anyway). Performance entry names: `lf-input`, `lf-painted`, measure `lf-span`.

### Rules and algorithms
- p95 (A-3): `[10..59]` (n=50) → sorted index 47 → 57. Bound (A-4): CI → 500, else 100.

### Error handling and configuration
- A span that never paints fails the test by timeout (default expect / evaluate timeout); no retries (`retries: 0`).

## 6. Behaviour specification

### SPEC-01: Continue-to-card p95 reported and bounded
- Verifies: AC#1, DoD#1
- Behaviour: Given a 50-card Basic deck at 375×667 in Chromium and in WebKit, When `npm run e2e:slow` runs without
  `CI`, Then each project logs `Continue-to-card p95 <x> ms (n=49)` and fails if x > 100.
- Verification: acceptance `e2e/card-speed.slow.spec.ts::a 50-card deck shows each next card and each feedback within the p95 bound`

### SPEC-02: Answer-to-feedback p95 reported and bounded
- Verifies: AC#2, DoD#1
- Behaviour: Given the same run, When it finishes, Then each project logs `answer-to-feedback p95 <y> ms (n=50)` and
  fails if y > 100; the deck ends with "Deck complete" after exactly 50 cards.
- Verification: acceptance `e2e/card-speed.slow.spec.ts::a 50-card deck shows each next card and each feedback within the p95 bound`

### SPEC-03: The bound fails a slow run
- Verifies: AC#1, AC#2, AC#3
- Behaviour: Given the spec with the bound temporarily set to 1 ms (local) / with `CI=1` and the bound at 500, When it
  runs, Then it fails naming the metric and its p95 (1 ms) and passes (500 ms, given the probe values).
- Verification: manual — edit `BOUND_MS` to 1 in a scratch copy and run `npm run e2e:slow -- e2e/card-speed.slow.spec.ts`
  (expect 2 failures); revert; run `CI=1 npm run e2e:slow -- e2e/card-speed.slow.spec.ts` (expect 2 passed, log shows bound 500).

### SPEC-04: CI runs the measurement on a push to main
- Verifies: AC#3, DoD#1
- Behaviour: Given `.github/workflows/ci.yml`, Then the `e2e` job's last step runs
  `npm run e2e:slow -- e2e/card-speed.slow.spec.ts` with step-level
  `if: github.event_name == 'push' && github.ref == 'refs/heads/main'`, after the `npm run e2e` step, and no other
  job runs `e2e:slow`; the locked `workflows.test.ts` still passes.
- Verification: acceptance `tests/tooling/card-speed-ci.test.ts::ci.yml runs the card-speed measurement in the e2e job only on a push to main`

### SPEC-05: No new origin, no screen change
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given the run, Then every request goes to the app's origin; and the diff changes no file under `src/`,
  so no screen, state or control changes and the shared sweep/axe need no new registration.
- Verification: command `git diff --stat $(git merge-base HEAD main) -- src/` prints nothing, and `npm run e2e` passes

### SPEC-06: Checks and docs
- Verifies: DoD#2, DoD#3, DoD#7
- Behaviour: lint, typecheck and Prettier pass with zero warnings; coverage thresholds hold; README "Test groups"
  states that CI runs `e2e/card-speed.slow.spec.ts` on a push to main with a 500 ms p95 bound and that
  `npm run e2e:slow` reports the Continue-to-card and answer-to-feedback p95 (100 ms bound).
- Verification: command `npm run lint && npm run typecheck && npm test && npm run test:tooling && grep -n "card-speed" README.md`

## 7. Edge cases
- Deck-size write not yet stored when the drill opens → reload-until-checked step (seen in the probe: Chromium dealt
  a 20-card deck without it). Wrong answers / retries → avoided by A-2. Last card → no Continue-to-card sample.
- Parallel projects (Chromium and WebKit workers at once) add noise → accepted; the CI bound is 500 ms.
- Storage failure, interruption, concurrency: N/A (no product change).

## 8. Security considerations
N/A — test and CI step only; no new input, origin, secret, permission or dependency. The CI step adds no
`permissions:` and runs in the existing pinned container.

## 9. Non-functional
- REQ-044: p95 ≤ 100 ms local, ≤ 500 ms CI, both metrics, both browsers, measured as D-2.
- CI cost: the step runs only on a push to main; estimated ≈ 20–40 s on main only (two ~3 s tests in parallel plus the three `webServer` builds, ~0.2 s each, and preview start-up).
- Normal `npm test` / `npm run e2e` unchanged (the spec is `*.slow.spec.ts`, ignored there: `playwright.config.ts:37`).

## 10. Test plan
- Test command: `npm test && npm run e2e && npm run e2e:slow && npm run test:tooling`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run e2e:slow -- e2e/card-speed.slow.spec.ts`
- New tests: `e2e/card-speed.slow.spec.ts` → SPEC-01, SPEC-02, SPEC-05; `tests/tooling/card-speed-ci.test.ts` → SPEC-04.
- Judge scenario: run `npm run e2e:slow`, read the two report lines per browser, confirm both p95 ≤ 100; then SPEC-03.

## 11. Open questions
None — Q-1..Q-4 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-7.14/qa.md`.
