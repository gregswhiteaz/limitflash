# Spec: TASK-1.12 — Refresh the bundled chart from TLH Trainer with one command

Status: READY (approved 2026-12-08)
Task: TASK-1.12 · Parent/epic: TASK-1 · Requirements: REQ-056 · Dream: limit-flash

## 1. Summary
Adds `npm run chart:refresh -- <path to TLH Trainer>`. It reads `<path>/src/advice/charts/full-ring.json`, checks
it with the app's own `parseChart`, then replaces `src/core/chart/full-ring.json` with a byte-for-byte copy and
rewrites `full-ring.manifest.json` with version 1 and the new SHA-256. On any failure it leaves both files unchanged.
It also tightens the TASK-1.2 SPEC-11 test so the row-skip rule is pinned by invalid tokens (AC#4).

## 2. Scope
- In scope: `tools/chart/refresh.ts` (the command), `tools/chart/resolve-ts.js` (Node resolve hook), the
  `chart:refresh` script, a tooling test that runs the real command in a temp copy, the AC#4 change to the
  existing SPEC-11 unit test, and the README.
- Not doing: no change to `parseChart` or any `src/` runtime code (the skip rule already holds, §3). No CI or
  workflow change (tooling.yml already triggers on `tools/**`, `tests/tooling/**` and `package.json`). No update of
  `full-ring.expected.tsv` or of the SHA-256 constant pinned in `full-ring.manifest.test.ts` (see Q-1). No copy
  of the six-max or heads-up charts. No new dependency. No git operations. No change to `tests/tooling/support/sandbox.ts`.
- Scope budget: files=6, lines=300

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The manifest `source` stays the fixed string `limitholdem/src/advice/charts/full-ring.json`, not derived from the given path. | yes | Matches today's manifest and the locked test (`full-ring.manifest.test.ts:24-29`); keeps local paths out of a committed file. | Use the basename of the given dir. |
| A-2 | The tool validates the whole chart with `parseChart`, not only format/version. Any `ChartFormatError` aborts with its problem list. | yes | A chart that fails `parseChart` would break the app at import (`full-ring.ts:13`). | Check only `format`/`version`. |
| A-3 | A relative path is resolved against `INIT_CWD` (the shell's directory; npm runs scripts from the package root), else `process.cwd()`. | yes | `npm run x -- ../limitholdem` should mean what the developer typed. | Resolve against the package root. |
| A-4 | Source files over 1 MiB are rejected before reading. Today's chart is 75,072 bytes. | yes | Bounds memory for a wrong path; no real chart is near it. | No cap. |
| A-5 | Exit codes: 0 success, 1 any refresh failure, 2 missing/extra argument (usage). | yes | Same split as `doit`-style CLIs; distinguishes misuse. | 1 for everything. |
| A-6 | The tool always rewrites both files on success, even when the SHA-256 is unchanged. | yes | Simplest; idempotent output. | Skip and print "already up to date". |

## 3. Current system
- Bundled chart `src/core/chart/full-ring.json` (75,072 bytes, SHA-256 `985159dc…cf5`), Prettier-ignored
  (`.prettierignore`, line `src/core/chart/full-ring.json`). It equals TLH's `../limitholdem/src/advice/charts/full-ring.json` today (same SHA-256).
- Manifest `src/core/chart/full-ring.manifest.json`: `{source, format, version, sha256}`, 2-space JSON, trailing
  newline — i.e. `JSON.stringify(m, null, 2) + '\n'`. Imported for the version at `src/core/chart/full-ring.ts:10,16`.
- Checksum test `src/core/chart/full-ring.manifest.test.ts:5-30` (acceptance, locked by TASK-1.2 SPEC-01/02):
  pins `SHA256` as a constant (line 5) and the whole manifest object (lines 24-29), and checks chart SHA == manifest.
- `parseChart` `src/core/chart/chart.ts:148-179`; the format/version check throws
  `ChartFormatError(['Chart file: expected format "tlh-preflop-chart" version 1'])` (`chart.ts:149-151`), which
  names both the format and version 1 (AC#2, AC#3). `ChartFormatError.message` = `Invalid chart:\n- …` (`chart.ts:73-77`).
- Skip rule (TASK-1.2 SPEC-11) already holds: a grid with ≠13 rows records one problem and returns before any row
  (`chart.ts:120-124`); a row with ≠13 tokens records one problem and returns before its tokens (`chart.ts:127-132`).
  Gap: the test (`chart.test.ts:125-155`) fills those rows with `F` only, so it can't fail if a skip is removed.
- `chart.ts` imports `./hand-class` without an extension (`chart.ts:1`); `hand-class.ts` has no imports. Plain Node
  ESM can't load that, hence the resolve hook. TLH's hook: `../limitholdem/tools/playtest/resolve-ts.js` (18 lines,
  `registerHooks` from `node:module`), used as `node --import ./tools/playtest/resolve-ts.js <entry>.ts`.
  Node ≥22.18 (`package.json` engines, `.nvmrc` 22.18.0) strips types by default; `tsconfig.json` sets
  `erasableSyntaxOnly`, and `chart.ts` uses no enums/parameter properties. `@types/node` declares `registerHooks`
  (`node_modules/@types/node/module.d.ts:247`).
- `tools/` holds only Vite plugins today (`tools/pwa`, `tools/privacy`); `tsconfig.json` includes `tools`; ESLint
  covers it (`eslint.config.js`).
- Test groups (`vite.config.ts:11-27`): `npm test` runs `src/**` and `tests/**` except `tests/tooling/**`;
  `npm run test:tooling` (`TOOLING_TESTS=1`) runs only `tests/tooling/**`, one file at a time, 180 s timeout.
  `.github/workflows/tooling.yml:3-33` runs it on pushes/PRs touching `tools/**`, `tests/tooling/**`,
  `package.json` and configs, plus daily (`cron '0 6 * * *'`); `ci.yml` never runs it (`workflows.test.ts:219-220`).
  Coverage counts `src/**` only (`vite.config.ts:40`), so `tools/` doesn't affect DoD#4.
- `tests/docs.acceptance.test.ts:49-53` fails unless every `package.json` script is listed in the README as
  `` `npm run <name>` `` — so adding the script forces DoD#1.
- Existing code to reuse:
  - `src/core/chart/chart.ts` → `parseChart`, `ChartFormatError` for validation and messages.
  - `tests/tooling/support/sandbox.ts` → `REPO_ROOT`, `CONFIG_DIRS`, `sandboxEnv`, `TOOLING_TIMEOUT_MS`
    (import only; `runInSandbox` deletes its dir before results can be inspected, so it doesn't fit).
  - `../limitholdem/tools/playtest/resolve-ts.js` → copy its hook body verbatim into `tools/chart/resolve-ts.js`.
  - `node:crypto` `createHash('sha256')` as in `full-ring.manifest.test.ts:1,8`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Run with `node --import ./tools/chart/resolve-ts.js tools/chart/refresh.ts`; no new dependency. | `tsx`/`ts-node` dev dependency. | Matches TLH; Node 22.18 strips types. | no | n/a |
| D-2 | Validate everything in memory first; then write `<file>.<pid>.tmp` siblings and `renameSync` chart, then manifest. If the manifest rename fails, restore the old chart bytes (tmp + rename) and rethrow. Tmp files are removed in `finally`. | Write in place. | Atomic per file; nothing touched on any validation failure. | no | n/a |
| D-3 | Target paths come from the tool's own location (`new URL('../../src/core/chart/…', import.meta.url)`), never from cwd or the argument. | cwd-relative. | Can never write outside this project's chart dir. | no | n/a |
| D-4 | The tooling test builds its own temp project (not `runInSandbox`) and seeds it with a *stale* valid chart + matching manifest; the source is the repo's real chart. After refresh it runs the unchanged locked `full-ring.manifest.test.ts` in the temp project. | Source = a modified chart (would need the locked test's pinned SHA re-pinned). | Proves AC#1 "checksum test passes" with no locked-test change and a real byte change. | no | n/a |
| D-5 | Leave the pinned `SHA256` constant in the locked checksum test as is. A real refresh that changes the chart then fails `npm test` until the constant and `full-ring.expected.tsv` are updated — a deliberate review step, documented in the README. | Re-pin the test to read only the manifest. | Pending Q-1. | yes | Approved by Q-1 (auto-accepted, recommended) |

## 5. Design

### Files to create / modify
- `tools/chart/refresh.ts` — the command (new)
- `tools/chart/resolve-ts.js` — Node resolve hook for extensionless `.ts` imports (new, copy of TLH's)
- `package.json` — add `"chart:refresh": "node --import ./tools/chart/resolve-ts.js tools/chart/refresh.ts"`
- `README.md` — Commands table row + "Bundled chart" paragraph
- `tests/tooling/chart-refresh.test.ts` — tooling test, real command in a temp project (new)
- `src/core/chart/chart.test.ts` — AC#4: invalid `X` tokens in the skipped rows of the SPEC-11 test

### Components, interfaces and data
- `tools/chart/refresh.ts` exports `refreshChart(tlhRoot: string): { version: 1; sha256: string }` (throws
  `RefreshError` with the user message) and runs `main(process.argv.slice(2))` when it is the entry module
  (`import.meta.url === pathToFileURL(process.argv[1]).href`).
- Source: `resolve(process.env.INIT_CWD ?? process.cwd(), tlhRoot, 'src/advice/charts/full-ring.json')`. Only this
  file is read.
- Manifest written: `JSON.stringify({ source: 'limitholdem/src/advice/charts/full-ring.json', format:
  'tlh-preflop-chart', version: 1, sha256 }, null, 2) + '\n'` (key order fixed; Prettier-clean).

### Rules and algorithms
1. argv must be exactly one non-empty arg, else usage, exit 2.
2. `statSync(source)` (follows symlinks): must exist and be a regular file, size ≤ 1,048,576 bytes.
3. `bytes = readFileSync(source)` (Buffer). `JSON.parse(bytes.toString('utf8'))`; then `parseChart(json)`.
4. `sha256 = createHash('sha256').update(bytes).digest('hex')`.
5. Write and rename per D-2. Chart file content is exactly `bytes`.
6. stdout: `Bundled chart refreshed from <source>: version 1, SHA-256 <sha256>`, exit 0.

### Error handling and configuration
All to stderr, prefixed `chart:refresh: `, then on its own line `Bundled chart and manifest are unchanged.`, exit 1:
- missing / not a file: `cannot read <source> (expected TLH Trainer's src/advice/charts/full-ring.json)`
- too large: `<source> is larger than 1 MiB`
- bad JSON: `<source> is not valid JSON`
- `ChartFormatError`: its `message` (e.g. `Invalid chart:\n- Chart file: expected format "tlh-preflop-chart" version 1`)
- write/rename failure: `could not write the bundled chart: <error.message>`
Usage (exit 2): `Usage: npm run chart:refresh -- <path to TLH Trainer>`.

## 6. Behaviour specification

### SPEC-01: Refresh copies the chart and updates the manifest
- Verifies: AC#1, DoD#2
- Behaviour: Given a temp project (package.json, vite.config.ts, tsconfig.json, `CONFIG_DIRS`, `tools/chart`,
  `src/core/chart`, `node_modules` symlink) whose `full-ring.json` is a stale valid v1 chart (the real chart with
  top-level `justification` + `" (old)"`, re-serialised) and whose manifest records that stale chart's SHA-256, and
  a temp TLH dir whose `src/advice/charts/full-ring.json` is a copy of the repo's real chart, When `npm run
  chart:refresh -- <tlh dir>` runs there, Then it exits 0, stdout contains `SHA-256 985159dc`, the temp
  `full-ring.json` equals the real chart's bytes, the temp manifest equals `{source:
  'limitholdem/src/advice/charts/full-ring.json', format: 'tlh-preflop-chart', version: 1, sha256: <real sha>}`
  with text `JSON.stringify(…, null, 2) + '\n'`, no `*.tmp` file is left in its `src/core/chart`, and `npx vitest
  run src/core/chart/full-ring.manifest.test.ts` in the temp project (env from `sandboxEnv({})`) exits 0. The
  repo's own chart and manifest bytes are unchanged afterwards.
- Verification: acceptance `tests/tooling/chart-refresh.test.ts::refresh copies TLH Trainer's chart byte for byte and records version 1 and its SHA-256`

### SPEC-02: Wrong format is rejected and nothing changes
- Verifies: AC#2
- Behaviour: Given the temp project of SPEC-01 and a TLH source chart equal to the real chart with `format`
  set to `"other-chart"`, When the command runs, Then it exits non-zero, its output contains
  `expected format "tlh-preflop-chart"` and `Bundled chart and manifest are unchanged.`, and the temp chart and
  manifest bytes and the `src/core/chart` file list are identical to before.
- Verification: acceptance `tests/tooling/chart-refresh.test.ts::a source chart of another format is rejected and the bundled chart and manifest are unchanged`

### SPEC-03: Version 2 is rejected and nothing changes
- Verifies: AC#3
- Behaviour: As SPEC-02 with `version` set to `2` (format unchanged); output contains `version 1`.
- Verification: acceptance `tests/tooling/chart-refresh.test.ts::a version 2 source chart is rejected and the bundled chart and manifest are unchanged`

### SPEC-04: Bad path, bad JSON and missing argument fail cleanly
- Verifies: AC#2
- Behaviour: Given the temp project of SPEC-01, When the command runs (a) with no argument, Then exit code 2 and
  output contains `Usage: npm run chart:refresh -- <path to TLH Trainer>`; (b) with a dir lacking
  `src/advice/charts/full-ring.json`, Then exit 1 and output contains `cannot read`; (c) with a source file
  containing `{not json`, Then exit 1 and output contains `is not valid JSON`. In each case the temp chart and
  manifest bytes and the `src/core/chart` file list are unchanged.
- Verification: unit `tests/tooling/chart-refresh.test.ts::a missing argument, missing chart file or invalid JSON leaves the bundled chart and manifest unchanged`

### SPEC-05: Skipped rows report only their row-count problem (skip rule pinned)
- Verifies: AC#4
- Behaviour: Given `syntheticChart()` with the SPEC-11 changes, where the 12-token MP raise row 5 is
  `X` followed by 11 `F` tokens, and the 12-row HJ limpers grid has row 0 = `X` followed by 12 `F` tokens (other
  rows `ALL_FOLD_ROW`), When `parseChart` runs, Then `problems` (sorted) equals exactly the same 5 strings as today
  (`chart.test.ts:141-147`), so no `invalid cell "X"` problem is reported for MP raise or HJ limpers. Removing
  either `return` at `chart.ts:123` or `chart.ts:131` makes the test fail.
- Verification: acceptance `src/core/chart/chart.test.ts::parseChart lists every malformed grid and cell problem`

### SPEC-06: README documents the command
- Verifies: DoD#1, DoD#8
- Behaviour: Given the README, Then the Commands table has a row `` `npm run chart:refresh -- <path>` `` and the
  "Bundled chart" section says the command copies `<path>/src/advice/charts/full-ring.json`, writes the version and
  SHA-256 to the manifest, refuses any chart that is not `tlh-preflop-chart` version 1 (leaving both files
  unchanged), and that a changed chart then fails `npm test` until the pinned SHA-256 in
  `full-ring.manifest.test.ts` and `full-ring.expected.tsv` are updated (wording per Q-1).
- Verification: acceptance `tests/docs.acceptance.test.ts::every package.json script is listed in the README`

### SPEC-07: Checks pass, coverage holds, no UI and no network
- Verifies: DoD#2, DoD#3, DoD#4, DoD#5, DoD#6, DoD#7, DoD#9
- Behaviour: Given the change, When the checks run, Then lint (zero warnings, Prettier), typecheck, `npm test`
  (coverage thresholds 90 % `src/core/**`, 70 % overall) and `npm run test:tooling` exit 0; the diff touches no
  `src/ui`, `src/main.tsx`, `index.html`, `e2e` or `.github` file (no screen or control, so axe/layout sweep/44 px
  are N/A); and `grep -rnE "fetch|https?://|node:https?|node:net" tools/chart` finds nothing.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run test:tooling && test -z "$(git diff --name-only main -- src/ui src/main.tsx index.html e2e .github)" && ! grep -rnE "fetch|https?://|node:https?|node:net" tools/chart`

## 7. Edge cases
- Wrong format / version: SPEC-02, SPEC-03. Other malformed chart: rejected by `parseChart` (A-2), same path as SPEC-02.
- Missing arg, missing file, directory instead of file, invalid JSON: SPEC-04. Over 1 MiB: A-4 (not tested; one `if`).
- Interruption between the two renames / disk full: D-2 rollback; not tested (can't be forced portably).
- Identical source (no change): A-6, succeeds.
- Line endings / BOM: bytes copied verbatim; SHA-256 over those bytes, so the checksum test stays consistent.
- Concurrency: N/A — a developer command, run once by hand. Permissions: a read-only target surfaces as the write error.

## 8. Security considerations
- Trust boundary: the path argument and the file it points to. Only `<path>/src/advice/charts/full-ring.json` is
  read (fixed suffix, `statSync` regular-file check, 1 MiB cap); the content goes through `JSON.parse` and
  `parseChart` (which echoes untrusted text truncated to 20 chars, `chart.ts:94-96`). No `eval`, no shell, no
  child process. Writes go only to the two fixed files under the tool's own project (D-3).
- Manifest records a fixed `source` (A-1), so no local path leaks into a committed file.
- No secrets, no network (SPEC-07), no new dependency, no randomness.

## 9. Non-functional
- The command finishes in < 2 s for the 75 KB chart (one read, one hash, two writes). Not measured in CI.
- Tooling test stays within `TOOLING_TIMEOUT_MS` (180 s) per test.

## 10. Test plan
- Test command: `npm test && npm run test:tooling`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run chart:refresh -- ../limitholdem`
- New tests: `tests/tooling/chart-refresh.test.ts` → SPEC-01..04; `src/core/chart/chart.test.ts` (changed) → SPEC-05.
  Each tooling test makes its own `mkdtemp` project and TLH dir under `os.tmpdir()` and removes them in `finally`;
  it asserts the repo's real chart and manifest bytes are unchanged after the run. It never passes a repo path as
  the target.
- Judge end to end: in a scratch clone, `npm run chart:refresh -- ../limitholdem` → exit 0, `git status` clean
  (same chart today); copy TLH to a temp dir, set `"version": 2` in its chart, rerun → exit 1, message names
  version 1, `git status` still clean.

## 11. Open questions
None — Q-1 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-1.12/qa.md`.
