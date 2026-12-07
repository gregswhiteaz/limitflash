# Spec: TASK-1.18 — Make the coverage-threshold tooling test finish within its time limit

Status: READY (approved 2026-12-07)
Task: TASK-1.18 · Parent/epic: TASK-1 · Requirements: REQ-048.2 (the requirement the test proves) · Dream: limit-flash

## 1. Summary
`tests/tooling/coverage.test.ts` runs the real `npm test` three times in a sandbox that holds a full copy of the
app (`src/ui`, `src/core`, `src/pwa`, `src/storage`), so each run executes the whole app unit suite. Its probes are
also sized from the app's line count. On CI it went from 17.4 s (green run 47676285361) to 272–285 s (runs
47888184843, 47914560864, 47922099135, 47917635125), well over the 180 s limit. The fix gives the coverage test a
sandbox that holds only the project config (`package.json`, `vite.config.ts` and the plugin dirs it imports) plus the
probes, and fixes the probe sizes. All three threshold cases and every assertion stay, and one assertion is added.
The two `npm test` cases in `tests/tooling/commands.test.ts` have the same cause (164.5–177.1 s and about 86 s on CI)
and get the same config-only sandbox (AC#4), with one passing probe test added where the sandbox would otherwise hold
no unit test. Their assertions are unchanged.

## 2. Scope
- In scope: an optional copy-dirs parameter on `runInSandbox`, with an exported config-only dir list, in
  `tests/tooling/support/sandbox.ts`. Re-pin the locked `tests/tooling/coverage.test.ts` to use it, with fixed probe
  sizes. Re-pin the locked `tests/tooling/commands.test.ts` so its two `npm test` cases ("npm test fails when a unit
  test fails", "npm test excludes tooling and slow tests and test:slow runs only slow tests") use it (AC#4).
- Not doing: changing `vite.config.ts`, `package.json` or the thresholds. No workflow changes (Lean CI). No change to
  `TOOLING_TIMEOUT_MS` or `RUN_TIMEOUT_MS`. No change to the other sandbox users (`pure-boundary.test.ts`, `seeded-random-lint.test.ts`,
  `e2e-projects.test.ts`) or to the lint, typecheck and e2e cases in `commands.test.ts`; they keep today's default
  dirs (see §3 for why). No change to `install-build.test.ts`, which builds from `REPO_ROOT` and uses no sandbox.
- Scope budget: files=3, lines=90   (sandbox.ts ~15; coverage.test.ts ~40 changed, mostly deletions;
  commands.test.ts ~25 changed)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The new parameter is a 5th positional `dirs: readonly string[] = SANDBOX_DIRS`, and the exported constant is `CONFIG_DIRS = ['tools/pwa', 'tools/privacy']`. `SANDBOX_DIRS` becomes `[...APP_DIRS, ...CONFIG_DIRS]` with the same order and contents as today | yes | Default unchanged, so the other 4 sandbox users need no edit. Positional matches the existing `args`/`env` style (`sandbox.ts:73-78`) | An options object (would change every call site); a separate `runInConfigSandbox` function (duplicates the body) |
| A-2 | The added assertion is `expect(met.output).toContain('Test Files  2 passed (2)')` (two spaces, as Vitest 5.1 prints it to a non-TTY) | yes | It proves that only the two probe test files ran, which pins AC#3 in the test itself. Checked against a real sandbox run of Vitest 5.1.0 | No added assertion; AC#3 is then shown only by the run time |

## 3. Current system
- `package.json:14` `"test": "vitest run --coverage"`. `vite.config.ts:38-47`: v8 coverage, `include: ['src/**/*.{ts,tsx}']`,
  `exclude` tests and `src/main.tsx`, thresholds `lines: 70` and `'src/core/**': { lines: 90 }`.
- `vite.config.ts:3-5` imports `tools/pwa/install-plugin`, `tools/pwa/precache-plugin` (→ `./app-icons`) and
  `tools/privacy/csp-plugin`. All three are `apply: 'build'` (`install-plugin.ts:47`, `precache-plugin.ts:71`,
  `csp-plugin.ts:28`). So under Vitest the precache plugin never reads `src/pwa/service-worker.js`
  (`precache-plugin.ts:79`), and a sandbox without `src/` loads the config fine. A prototype run confirmed this (§9).
- `tests/tooling/support/sandbox.ts:31-55`: `SANDBOX_FILES` (copied always) and `SANDBOX_DIRS` (4 app dirs, `e2e/support`,
  `tools/pwa`, `tools/privacy`); `runInSandbox` at `:73-113`. It is not locked. Its users are `coverage.test.ts`,
  `commands.test.ts`, `pure-boundary.test.ts`, `seeded-random-lint.test.ts` and `e2e-projects.test.ts`.
- `tests/tooling/coverage.test.ts` is LOCKED, owner TASK-1.1 (`doit/TASK-1.1/state.json:42`). The test computes
  `APP_LINES` (`:32-38`) and sizes the probes from it (`:44-46`, `:50`). `tests/` in the sandbox holds only probes,
  because `tests/privacy` is not copied, so the TASK-2.8 production builds do not run there.
  The slowness comes from the colocated `src/**/*.test.*` app suite (172 files).
- `tests/tooling/commands.test.ts` is LOCKED, owner TASK-1.1 (`doit/TASK-1.1/state.json:41`; snapshot 34 asserts at
  `:63-67`, which counts the `expect(` inside the `unitTest` template at `:13`). Its cases, with CI time in run
  47917635125 and local time before the change:
  - `:68-79` "npm test fails when a unit test fails": two full `npm test` runs in the default sandbox. CI 170.9 s
    (164.5–177.1 s across the four runs); local 39.6 s. Needs no app source: the probe lives in `tests/`. → switch.
  - `:132-154` "npm test excludes tooling and slow tests…": one `npm test` and two `npm run test:slow`. CI 86.4 s; local
    20.4 s. Needs no app source. In a config-only sandbox the two excluded probes would leave no unit test, and
    Vitest then exits 1 with "No test files found" (prototype, §9), so a passing `tests/probe.test.ts` probe is
    needed. → switch all three runs. `test:slow` also includes `src/**/*.slow.test.*` (`vite.config.ts:21`), so in the
    default sandbox `noSlowTests` would start running any slow app test a future story adds; config-only keeps
    "no slow tests" true by construction.
  - `:19-35`, `:37-48`, `:50-66`, `:105-122` (lint/typecheck): not `npm test`, outside AC#4. CI 9.7–18.2 s each. They
    lint and typecheck the whole sandbox, and `eslint.config.js`/`tsconfig.json` scope rules by `src/ui`/`src/core`
    paths, so they stay on the default dirs.
  - `:81-103` "npm run e2e fails…": Playwright's `webServer` runs `npm run build && npm run preview`
    (`playwright.config.ts:54`) and the probe loads `#app-root`, so it needs the app sources. Stays. CI 4.3 s.
  - `:124-130` tsconfig: no sandbox.
- `tests/tooling/e2e-projects.test.ts` (`:36`, `:69`, `:74`) runs `npm run e2e -- --list`, never `npm test`. It needs
  `e2e/smoke.spec.ts` and `e2e/support` (`e2e/smoke.spec.ts:2` imports `./support/axe`). CI 0.8 s and 1.5 s. Stays.
- `tests/tooling/install-build.test.ts:90-91` runs `npm run build` in `REPO_ROOT`, not a sandbox, and needs the app.
  Unchanged.
- Tooling tests: `npm run test:tooling` (`vite.config.ts:12-18`, one file at a time, 180 s per test).
- CI: `.github/workflows/tooling.yml` runs on push for `tests/tooling/**`, so a branch push of this change triggers it.
- Existing code to reuse:
  - `tests/tooling/support/sandbox.ts::runInSandbox` → the only sandbox runner; extend it, don't fork it.
  - `coverage.test.ts::module`, `::moduleTest` → probe generators, unchanged.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | The coverage sandbox copies only `SANDBOX_FILES` plus `CONFIG_DIRS` (no app sources or app tests). The probes are then the only files in `src/`, and the probe sizes are fixed (A = 0) | (a) Pass probe test paths to `npm test` as filters and keep the app: the app's unrun `src/**` files still count as 0% covered under `coverage.include` and fail the "met" case. Probes would then need to grow with the app, so AC#3 fails. (b) Raise the timeout: it still scales with the app and only hides the problem. (c) Opt in under SLOW_TESTS: the check would leave the Tooling workflow | It still proves REQ-048.2's mechanism: the project's own `npm test` script and its own `vite.config.ts` coverage config and thresholds are copied verbatim and run for real, and the exit code and threshold messages are asserted. The percentages are now exact (50/90, 100/45.45, 100/100) instead of worst-case bounds. What it no longer exercises is the app's own suite inside the sandbox. The unit job in `ci.yml` already runs that with the same thresholds on every push | yes | n/a (no change to what the test claims; see §11) |

## 5. Design

### Files to create / modify
- `tests/tooling/support/sandbox.ts` — split dirs into `APP_DIRS` + exported `CONFIG_DIRS`; add `dirs` parameter
- `tests/tooling/coverage.test.ts` — LOCKED (TASK-1.1), re-pin as listed below
- `tests/tooling/commands.test.ts` — LOCKED (TASK-1.1), re-pin as listed below

### Components, interfaces and data
- `sandbox.ts`:
  - `const APP_DIRS = ['src/ui', 'src/core', 'src/pwa', 'src/storage', 'e2e/support']`
  - `export const CONFIG_DIRS = ['tools/pwa', 'tools/privacy']`, commented: "Dirs that vite.config.ts imports; enough for a sandbox that holds only probe sources."
  - `const SANDBOX_DIRS = [...APP_DIRS, ...CONFIG_DIRS]` (same 7 entries and order as today; keep the existing comment)
  - `runInSandbox(files, script, args?, env = {}, dirs: readonly string[] = SANDBOX_DIRS)`; the copy loop iterates `dirs`.
    Update the JSDoc to say which dirs are copied.
- Locked re-pin of `coverage.test.ts` (unlock under TASK-1.1, reason: "TASK-1.18 D-1: config-only sandbox, fixed probe
  sizes; every assertion kept, one added"). The exact edits:
  1. Imports: drop `readdirSync, readFileSync` (`node:fs`), `join` (`node:path`) and `REPO_ROOT`. Import `CONFIG_DIRS`.
  2. Delete the `APP_LINES` JSDoc and constant (`:28-38`).
  3. Replace the comment and sizes at `:40-46` with:
     `// The sandbox holds only the project config and these probes; each probe function adds 2 coverage lines.`
     `// coreLow: src/core 50%, overall 90%. overallLow: src/core 100%, overall 45.45%. met: 100% and 100%.`
     `const CORE_FUNCTIONS = 10; const FILLER_FUNCTIONS = 40; const GAP_FUNCTIONS = 60;` (one per line)
  4. `CORE_HALF` test: `moduleTest('../src/core/probe', 5)` (was `5 + APP_LINES`).
  5. Each of the three `runInSandbox(…, 'test')` calls becomes `runInSandbox(…, 'test', undefined, {}, CONFIG_DIRS)`.
  6. Update the three per-case comments to the exact figures in item 3.
  7. Add after the `met` exit-code assertion: `expect(met.output).toContain('Test Files  2 passed (2)');`
  - Unchanged: the `describe`/`it` titles, `TOOLING_TIMEOUT_MS`, the `moduleTest` template's `expect(` string, and
    all 9 `expect` lines in the `it` with their exact arguments. The locked snapshot counts 10 asserts
    (`doit/TASK-1.1/state.json:68-71`), which becomes 11. Nothing is removed or loosened.
- Locked re-pin of `commands.test.ts` (unlock under TASK-1.1, reason: "TASK-1.18 AC#4: npm test cases use the
  config-only sandbox; one passing probe added; every assertion kept, assert count 34 unchanged"). The exact edits:
  1. Import: `import { CONFIG_DIRS, REPO_ROOT, runInSandbox, TOOLING_TIMEOUT_MS } from './support/sandbox';`
  2. "npm test fails when a unit test fails" (`:71`, `:75`): both calls gain `undefined, {}, CONFIG_DIRS` as the 3rd-5th
     arguments, files and script unchanged:
     `runInSandbox({ 'tests/probe.test.ts': unitTest('probe fails', 2) }, 'test', undefined, {}, CONFIG_DIRS)` and the
     same with `1` (Prettier wraps each call over several lines).
  3. "npm test excludes tooling and slow tests…": add `'tests/probe.test.ts': unitTest('unit probe', 1),` as the first
     entry of `probes` (`:135`). The calls at `:140`, `:145` and `:150` each gain `undefined, {}, CONFIG_DIRS`:
     `runInSandbox(probes, 'test', undefined, {}, CONFIG_DIRS)`, `runInSandbox(probes, 'test:slow', undefined, {},
     CONFIG_DIRS)`, `runInSandbox({}, 'test:slow', undefined, {}, CONFIG_DIRS)`.
  - Unchanged: every `it` title, `TOOLING_TIMEOUT_MS`, `unitTest`, `TYPE_ERROR`, `UNFORMATTED`, the six other cases
    and all 33 `expect` lines in the `it` bodies with their exact arguments. `grep -c "expect("` stays 34, the snapshot
    count. No assertion is added, removed or loosened. This exact diff was applied in a scratch copy, is
    Prettier-clean, and passed (§9).

### Rules and algorithms
- Coverage lines: probes only (src/main.tsx is excluded by config). Each function counts 2 lines.
  - coreLow: core 10 of 20 lines = 50% (< 90). Overall (10 + 80) / (20 + 80) = 90% (≥ 70). Only the src/core error shows.
  - overallLow: core 20 of 20 = 100%. Overall (20 + 80) / (20 + 80 + 120) = 45.45% (< 70). Only the global error shows.
  - met: 100% everywhere, exit 0, 2 test files.

### Error handling and configuration
- N/A. No runtime code changes.

## 6. Behaviour specification

### SPEC-01: The coverage test passes on the CI runner well inside its timeout
- Verifies: AC#1
- Behaviour: Given the branch is pushed, When the Tooling workflow runs `npm run test:tooling`, Then
  `coverage.test.ts › npm test enforces 90% lines in src/core and 70% overall` passes in ≤ 30 s (limit 180 s). The
  run ID and duration are recorded in the task notes.
- Verification: command `gh run watch <tooling-run-id> --exit-status && gh run view <tooling-run-id> --log | grep "enforces 90% lines"`

### SPEC-02: All three threshold cases keep their exit-code and output assertions
- Verifies: AC#2
- Behaviour: Given the config-only sandbox, When `npm test` runs with (a) coreLow, Then exit ≠ 0, output contains
  `src/core/**` and not `global threshold`. With (b) overallLow, exit ≠ 0, output contains `70%` and
  `global threshold` and not `src/core/**`. With (c) met, exit 0 and no `ERROR: Coverage`. The 9 existing `expect` lines
  are byte-identical to the base.
- Verification: acceptance `tests/tooling/coverage.test.ts::coverage thresholds via npm test > npm test enforces 90% lines in src/core and 70% overall`

### SPEC-03: Run time does not depend on the app's size or suite
- Verifies: AC#3
- Behaviour: Given any app size, When the coverage test runs, Then the sandbox runs exactly the 2 probe test files
  (`Test Files  2 passed (2)` in the met run), probe sizes are constants, and `coverage.test.ts` reads no app file.
- Verification: acceptance `tests/tooling/coverage.test.ts::coverage thresholds via npm test > npm test enforces 90% lines in src/core and 70% overall`; command `! grep -nE "APP_LINES|readdirSync|REPO_ROOT" tests/tooling/coverage.test.ts`

### SPEC-04: Other sandbox users are unaffected
- Verifies: AC#2, AC#4
- Behaviour: Given the default `dirs`, When the other tooling tests run, Then they copy the same 7 dirs as before and
  all pass.
- Verification: command `npm run test:tooling`

### SPEC-05: The commands.test.ts npm test cases run in the config-only sandbox and still prove their claims
- Verifies: AC#4
- Behaviour: Given the config-only sandbox (`SANDBOX_FILES` + `CONFIG_DIRS`, no app sources or app tests), When
  "npm test fails when a unit test fails" runs, Then the failing probe gives output containing `probe fails` and exit
  ≠ 0, and the same probe with `1` gives exit 0 (so the non-zero exit comes from the failing test, not from coverage
  or config). When "npm test excludes tooling and slow tests…" runs with a passing `tests/probe.test.ts`, a failing
  `tests/tooling/probe.test.ts` and a failing `tests/probe.slow.test.ts`, Then `npm test` exits 0 and its output
  contains neither `tooling probe` nor `slow probe`; `npm run test:slow` output contains `slow probe` and not
  `tooling probe` with exit ≠ 0; `npm run test:slow` with no probes exits 0. Each case takes ≤ 5 s locally, its run
  time does not depend on the app's suite, and on the CI runner each passes in ≤ 30 s (limit 180 s), with the run ID
  and durations recorded in the task notes. The 34-assert count is unchanged.
- Verification: acceptance `tests/tooling/commands.test.ts::npm commands > npm test fails when a unit test fails`;
  acceptance `tests/tooling/commands.test.ts::npm commands > npm test excludes tooling and slow tests and test:slow runs only slow tests`;
  command `test "$(grep -c 'expect(' tests/tooling/commands.test.ts)" -eq 34 && test "$(grep -c 'CONFIG_DIRS' tests/tooling/commands.test.ts)" -eq 6` (1 import + 5 calls);
  command `gh run view <tooling-run-id> --log | grep -E "npm test fails when a unit test fails|npm test excludes tooling"`

## 7. Edge cases
- The app grows: covered by SPEC-03, since nothing is sized from the app.
- A future plugin import added to `vite.config.ts` from a new dir: the sandbox config would fail to load, and the
  coverage test's met case would fail loudly (exit ≠ 0). The fix is to add the dir to `CONFIG_DIRS`. No SPEC needed.
- Vitest summary format change on upgrade: A-2's assertion fails loudly and gets a re-pin. Acceptable.
- Config-only `npm test` has no source under `src/` except the excluded `src/main.tsx`, so coverage is 0/0 lines.
  Vitest reports "Unknown%" and the thresholds pass (prototype: the passing probe exits 0). Coverage enforcement is
  proven by `coverage.test.ts`, not by these cases.
- A broken exclusion in `vite.config.ts` would let the failing tooling or slow probe run, so `npm test` exits ≠ 0 and
  the case fails. A script that swallowed failures would fail "npm test fails…". Both mutations were checked (§9).

## 8. Security considerations
N/A. Test-only change, no new dependencies, no untrusted input, no secrets.

## 9. Non-functional
- Before (measured 2026-12-07): local `npm run test:tooling -- coverage` = 65.5 s test, 65.8 s wall. CI 272–285 s
  (timeout at 180 s).
- Prototype of D-1 (manual config-only sandbox, same probes and config): each `npm test` ran in about 1 s with a
  Vitest duration under 100 ms, and gave the exact outputs and exit codes of §5.
- Targets: local test ≤ 10 s; CI test ≤ 30 s. The builder records the after-figures in the task notes.
- `commands.test.ts`, measured locally 2026-12-07 (`npm run test:tooling -- commands`):
  - Before: "npm test fails when a unit test fails" 39.6 s, "npm test excludes…" 20.4 s; file 90.6 s (wall 90.8 s).
  - After (the exact §5 diff applied in a scratch copy of the repo): 0.76 s and 0.94 s; file 32.2 s (wall 32.4 s).
    The other six cases were unchanged (8.6, 6.7, 4.5, 3.9, 6.7, 0 s).
  - CI before (run 47917635125): 170.9 s and 86.4 s. Targets for both cases: local ≤ 5 s, CI ≤ 30 s.
  - Mutation checks on the scratch copy: removing `'tests/tooling/**'` from the `vite.config.ts` exclude made
    "npm test excludes…" fail (tooling probe ran); changing the `test` script to `vitest run --coverage || true` made
    "npm test fails…" fail (`expected +0 not to be +0`).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run test:tooling -- coverage` and `npm run test:tooling -- commands` (record durations), then
  `npm run test:tooling`
- New tests: none. Re-pin of `tests/tooling/coverage.test.ts` → SPEC-02, SPEC-03 (+1 assertion). Re-pin of
  `tests/tooling/commands.test.ts` → SPEC-05 (assert count unchanged at 34; one probe file added).
- Expected counts: tooling tests 32 unchanged; `npm test` unchanged.
- Locked files to unlock (orchestrator only, before the build), both under TASK-1.1 with the reasons in §5:
  `tests/tooling/coverage.test.ts` and `tests/tooling/commands.test.ts`.
- Judge end-to-end: run `npm run test:tooling -- coverage` and confirm it passes in seconds. Then temporarily edit the
  sandbox copy of `vite.config.ts`, or check the three threshold outputs in the verbose log, to confirm each case
  still fails for its own reason. Run `npm run test:tooling -- commands` and confirm the two `npm test` cases pass in
  about a second each. Then check the pushed branch's Tooling run (SPEC-01, SPEC-05).

## 11. Open questions
- (none)

Note (no follow-up proposed): the lint and typecheck cases in `commands.test.ts` also copy the app, but they take
9.7–18.2 s on CI against 180 s and grow slowly, so they stay as they are.

## 12. Clarifications log
See `doit/TASK-1.18/qa.md`.
