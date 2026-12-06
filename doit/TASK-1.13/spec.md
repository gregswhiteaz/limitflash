# Spec: TASK-1.13 — Keep the coverage tooling probe independent of app size

Status: READY (approved 2026-12-06 by orchestrator in autopilot; no ask items)
Task: TASK-1.13 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: n/a (infra follow-up from TASK-2.1 review round 2, MINOR) · Dream: limit-flash

## 1. Summary
`tests/tooling/coverage.test.ts` runs `npm test` three times in a sandbox that copies all of `src/ui`
(`tests/tooling/support/sandbox.ts:46`). The app's own `src/ui` lines therefore count towards the 70% overall
threshold. The "overall below 70%" probe stops failing once covered app UI code grows past a fixed size. The
"src/core below 90%" probe and the "all met" probe would fail too if the app's UI coverage dropped. This task sizes
the probe fixtures from the number of `src/ui` source lines, so every probe stays at least 10 points away from 70%
whatever the app size or app coverage. The comments are corrected to match. All assertions stay unchanged.

## 2. Scope
- In scope: `tests/tooling/coverage.test.ts` only. Add a measured upper bound on the lines the copied app adds
  (`APP_LINES`), size `UI_FILLER` and `src/ui/gap.ts` from it, and rewrite the three margin comments (lines 26, 44, 50)
  so they state the real bounds.
- Not doing: no change to `tests/tooling/support/sandbox.ts`, `vite.config.ts` (thresholds stay `lines: 70` and
  `'src/core/**': { lines: 90 }`), `package.json`, workflows or any other test file. No new script, CI job,
  dependency or `it`. No assertion is removed, loosened or reworded: all 10 `expect` calls stay exactly as they are,
  in the same order. No vitest CLI overrides (such as `--coverage.include`) passed to the sandbox run, because the
  test must keep exercising the real `npm test` config.
- Scope budget: files=1, lines=40

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The fixtures scale with `APP_LINES`, the physical line count of every `src/ui/**/*.{ts,tsx}` file except `*.test.*` in `REPO_ROOT`. A fixed large constant (for example `module(400)`) is not used | yes | The orchestrator brief asks for independence from app size. A constant only moves the cliff. Physical lines are an upper bound on the coverage lines a file can add, whether covered or not | `gap = module(400)` with a stated limit |
| A-2 | Sizing: `UI_FILLER` = `40 + 2·APP_LINES` functions, all called. `gap.ts` = `80 + 3·APP_LINES` functions, none called. Both formulas reduce to today's 40 and 80 when `APP_LINES = 0` | yes | Gives a worst-case overall ≥ 80% for the core-low and met probes and ≤ 46% for the overall-low probe (section 5). Today's sizes are 214 and 341 functions (`APP_LINES = 87`), well within the tooling time budget | Bigger multipliers (wider margins, larger fixtures) |
| A-3 | "Keep the check count" means the same 18 tooling tests and the same 10 `expect` calls in this file. No guard assertion on `APP_LINES` is added | yes | The brief says to keep the count. If the count is broken (0 lines), the fixtures fall back to today's sizes, and those still pass today | Add `expect(APP_LINES).toBeGreaterThan(0)` (changes the count) |

## 3. Current system
- `tests/tooling/coverage.test.ts:5-10` `module(count)` emits `count` functions. Each is 4 physical lines, but v8
  coverage counts **2 lines per function** (`const` and `return`). Measured in this task by running the current
  overall-low probe in the sandbox: `Lines : 42.44% ( 118/278 )`. That is probes 100 covered lines (50 functions × 2)
  plus gap 160 uncovered lines (80 × 2), plus the app's 18 counted lines, all of them covered.
- `tests/tooling/coverage.test.ts:26-38` the fixtures `CORE_HALF`, `CORE_FULL` and `UI_FILLER` (`module(40)`).
  `:45-62` holds three sandbox runs: coreLow, overallLow (`'src/ui/gap.ts': module(80)`) and met. Its 10 assertions
  must not change.
- `tests/tooling/support/sandbox.ts:24` exports `REPO_ROOT`. `:46` `SANDBOX_DIRS = ['src/ui', 'e2e/support']` is
  copied whole, so the app's UI files and their tests (`src/ui/*.test.tsx`) run and count in every sandbox `npm test`.
- `vite.config.ts:32-41` sets coverage `include: ['src/**/*.{ts,tsx}']` and excludes `src/**/*.test.{ts,tsx}` and
  `src/main.tsx`. Thresholds are `lines: 70` and `'src/core/**': { lines: 90 }`.
  `node_modules/vitest/dist/chunks/cli-api.COfZo8lK.js:7186` says "Global threshold is for all files, even if they
  are included by glob patterns", so the core probe lines also count towards the global figure.
- `src/ui` non-test sources today: `routes.ts` 29, `App.tsx` 36, `Home.tsx` 22, giving `APP_LINES = 87` physical
  lines (18 coverage lines). `src/ui/app.css` is not counted by coverage.
- Tooling tests run with `npm run test:tooling` (`package.json`, `TOOLING_TESTS=1 vitest run`; `vite.config.ts:9-15`,
  one file at a time, 180 s timeout). They run in the Tooling workflow, not in `npm test`.
- Existing code to reuse:
  - `tests/tooling/support/sandbox.ts` → `REPO_ROOT` (import it; do not recompute the root)
  - `tests/tooling/coverage.test.ts` → `module()` and `moduleTest()` unchanged for every fixture
  - `node:fs` `readdirSync(dir, { recursive: true })` / `readFileSync` (Node ≥ 22.18 per `package.json` engines)

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Bound the app's contribution by its physical source lines, read from `REPO_ROOT/src/ui` at test-module load, the same directory the sandbox copies | Parse a coverage JSON from a baseline sandbox run (an extra ~10 s `npm test` and a new reporter flag); exclude the app via CLI flags (stops testing the real config) | No extra run, no config override, and the bound always holds, since counted lines ≤ physical lines | no | n/a |
| D-2 | Scale both the filler (protects coreLow and met when app coverage drops) and the gap (protects overallLow when covered app code grows) | Scale only the gap | The brief asks that the CORE_HALF "not global threshold" assertion stay robust the other way too | no | n/a |

## 5. Design

### Files to create / modify
- `tests/tooling/coverage.test.ts` — add `APP_LINES`, size `UI_FILLER` and the gap from it, and fix the comments.

### Components, interfaces and data
- `const APP_LINES: number` (module-level, not exported) is the sum, over every file `f` under `REPO_ROOT/src/ui`
  (recursive) whose name matches `/\.tsx?$/` and not `/\.test\.tsx?$/`, of
  `readFileSync(f, 'utf8').split('\n').length`. The doc comment says it is an upper bound on the coverage lines
  (covered or not) that the copied app adds to every sandbox run.
- `const FILLER_FUNCTIONS = 40 + 2 * APP_LINES` and `const GAP_FUNCTIONS = 80 + 3 * APP_LINES`.
- `UI_FILLER = { 'src/ui/filler.ts': module(FILLER_FUNCTIONS), 'tests/filler.test.ts': moduleTest('../src/ui/filler', FILLER_FUNCTIONS) }`.
- The overallLow run uses `'src/ui/gap.ts': module(GAP_FUNCTIONS)`.
- `CORE_HALF` and `CORE_FULL` stay unchanged (`module(10)`, calling 5 and 10 functions).

### Rules and algorithms
Let A = `APP_LINES`. Each probe function adds 2 coverage lines. The app adds `t ≤ A` lines, of which `c ≤ t` are
covered. F = 40 + 2A and G = 80 + 3A.
- coreLow: overall = (10 + 2F + c) / (20 + 2F + t) ≥ (90 + 4A) / (100 + 5A) (worst case c = 0, t = A), which is
  ≥ 80% for all A ≥ 0. src/core = 10/20 = 50% < 90%. So `src/core/**` fails and the global threshold does not.
- overallLow: overall = (20 + 2F + c) / (20 + 2F + 2G + t) ≤ (100 + 5A) / (260 + 11A) (worst case c = t = A),
  which is ≤ 100/260 = 38.5% at A = 0 and < 5/11 = 45.5% as A grows. So it is always < 46%. src/core = 100%.
- met: overall ≥ (100 + 4A) / (100 + 5A) ≥ 80%. src/core = 100%.
- Worked example (today, A = 87, measured t = c = 18): F = 214 and G = 341. coreLow = (10 + 428 + 18)/(20 + 428 + 18)
  = 97.9%. overallLow = (20 + 428 + 18)/(20 + 428 + 682 + 18) = 40.6%. met = 100%.
- Comments: line 26 states the three bounds above (≥ 80%, ≤ 46%, ≥ 80%) and that they hold for any app size and
  app coverage, because A bounds the app's lines. The per-run comments at lines 44 and 50 give that run's formula
  and bound. No comment may claim a bound the arithmetic above does not give.

### Error handling and configuration
- If `src/ui` is missing, `readdirSync` throws at module load and the tooling file fails loudly. This is correct,
  because the sandbox copy would fail anyway.
- No configuration changes.

## 6. Behaviour specification

### SPEC-01: Overall-low probe fails 70% regardless of app size
- Verifies: AC#1
- Behaviour: Given the sandbox copies all of `src/ui` and the gap is `module(80 + 3·APP_LINES)`, When the overallLow
  sandbox `npm test` runs, Then its output contains `70%` and `global threshold`, does not contain `src/core/**`, and
  the exit code is non-zero. This holds today, and it also holds with a temporary fully covered 1000-function
  `src/ui` module (see the Judge scenario, step 2).
- Verification: integration `tests/tooling/coverage.test.ts::npm test enforces 90% lines in src/core and 70% overall`

### SPEC-02: Core-low and met probes do not depend on app UI coverage
- Verifies: AC#1
- Behaviour: Given the filler is `module(40 + 2·APP_LINES)`, all called, When the app's UI coverage is anything from
  0% to 100%, Then coreLow output contains `src/core/**`, does not contain `global threshold`, and exits non-zero.
  The met run exits 0 without `ERROR: Coverage`. This is checked today and with a temporary uncovered 1000-function
  `src/ui` module (Judge scenario, step 3).
- Verification: integration `tests/tooling/coverage.test.ts::npm test enforces 90% lines in src/core and 70% overall`

### SPEC-03: Comments state the real bounds
- Verifies: AC#1
- Behaviour: Given the edited file, When a reviewer reads lines around `CORE_HALF`, the coreLow run and the
  overallLow run, Then each margin comment matches section 5 ("Rules and algorithms"): coreLow and met ≥ 80%, overallLow < 46%,
  and they hold whatever the app size. No comment says "whatever the App lines add" without the scaling that makes
  it true.
- Verification: manual read `tests/tooling/coverage.test.ts` comments against section 5

### SPEC-04: No assertion weakened, all tooling tests green
- Verifies: AC#2
- Behaviour: Given the change, When `git diff` of `tests/tooling/coverage.test.ts` is inspected, Then all 10 `expect`
  lines are byte-identical and in the same order, the single `it` keeps its name and `TOOLING_TIMEOUT_MS`, and no
  other file changes. When `npm run test:tooling` runs locally and in the Tooling workflow, Then 18 passed, 0 failed.
  `npm test` still shows 58 passed.
- Verification: command `npm run test:tooling` (expect 18 passed) and `git diff --stat` (1 file) and `npm test` (58 passed)

## 7. Edge cases
- App grows large (covered): SPEC-01 and Judge step 2.
- App UI coverage drops or new uncovered UI code: SPEC-02 and Judge step 3.
- No app UI source (A = 0): the fixtures are today's 40/80. Bounds 90% / 38.5% / 100% (section 5). This cannot
  happen in practice, because `App.tsx` exists.
- Nested `src/ui` directories (future screens): covered by the recursive `readdirSync`.
- `*.slow.test.tsx` in `src/ui`: excluded by `/\.test\.tsx?$/`, matching the coverage exclude `src/**/*.test.{ts,tsx}`.
- Very large app (fixture size): at A = 3000 the filler is 6040 functions (~24k lines) and the gap 9080. This is a
  generated-text transform only. Runtime is checked in section 9.
- Concurrency, permissions, interruption: N/A. The tooling tests run serially (`vite.config.ts:13`) and only read the repo.

## 8. Security considerations
N/A. This is a test-only change. It reads repo files the sandbox already copies, adds no new input, dependency,
secret or randomness.

## 9. Non-functional
- The duration of `tests/tooling/coverage.test.ts` stays within +10% of the pre-change local time, and well under
  `TOOLING_TIMEOUT_MS` (180 s). The builder records both times in `changes.md`. Under the slow-tests rule, no new
  slow test and no new `it`.
- Lean CI: no workflow, job or script changes. The Tooling workflow is the existing one.

## 10. Test plan
- Test command: `npm test` (58 passed, unchanged) and `npm run test:tooling` (18 passed)
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run test:tooling -- tests/tooling/coverage.test.ts`
- New tests: none. The modified `tests/tooling/coverage.test.ts` → SPEC-01, SPEC-02, SPEC-03, SPEC-04 (still 1 `it`).
- End-to-end scenario for the Judge:
  1. `npm run test:tooling -- tests/tooling/coverage.test.ts` is green (1 test). Then `npm run test:tooling` is green
     with 18 passed.
  2. Covered-growth check: temporarily add `src/ui/zz-big.ts` with 1000 functions in `module()` form (shape:
     `export function fN(): number {\n  const n = N;\n  return n;\n}`), and `src/ui/zz-big.test.ts` calling all 1000.
     Rerun step 1's single-file command. It must stay green. For contrast, revert only the gap size to `module(80)`
     and see the test fail on `global threshold`, then restore it. Delete both temp files.
  3. Uncovered-growth check: temporarily add only `src/ui/zz-big.ts` (no test). Rerun the single-file command. It
     must stay green, because coreLow still shows no `global threshold` and met still exits 0. Delete it.
  4. `git status` shows only `tests/tooling/coverage.test.ts` modified. `npm run lint && npm run typecheck && npm test`
     are green (58).
- Orchestrator-only steps (not for the builder):
  - Before the build: unlock `tests/tooling/coverage.test.ts` (locked under TASK-1.1), giving the reason "TASK-1.13:
    size probe fixtures from app size. Assertions unchanged (strengthen-only)". Re-lock it after the green build.
  - Push, then record the green CI and Tooling workflow run ids for the head commit.
  - Backlog notes: on TASK-1.1, record the unlock and its reason. On TASK-1.13, record the run ids. Check AC#1 and AC#2.

## 11. Open questions
(none)

## 12. Clarifications log
See `doit/TASK-1.13/qa.md`.
