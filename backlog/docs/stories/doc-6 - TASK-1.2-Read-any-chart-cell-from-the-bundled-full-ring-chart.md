---
id: doc-6
title: 'TASK-1.2: Read any chart cell from the bundled full-ring chart'
type: other
created_date: '2026-12-06T06:46:00Z'
updated_date: '2026-12-06T06:46:00Z'
---
# TASK-1.2: Read any chart cell from the bundled full-ring chart

Status: Done · Completed: 2026-12-05 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-0 · Requirements: REQ-001.1–REQ-001.5 · Branch: doit/TASK-1.2

## What was asked
Bundle a byte-for-byte copy of TLH Trainer's full-ring preflop chart (format `tlh-preflop-chart`, version 1, 52 spots of 13x13 tokens). Record its source, format, version and SHA-256 in a manifest, and fail a test if the file's checksum differs. Provide a pure reader (no UI) that returns, for any seat, situation and hand class, the action, the borderline flag and the alternative (or none). All later tiers, grading, lessons and chart views read the chart through this module. Spec: doit/TASK-1.2/spec.md.

Acceptance criteria: (1) format, version, SHA and manifest match; (2) a one-byte change fails the checksum test; (3) all 8,788 cells match an expected-values fixture; (4) `R*/F` reads as raise, borderline, alternative fold; (5) `R` and `F` read as plain with no alternative; (6) no network request while loading and reading everything.

## Assumptions made without asking — please review
Autopilot run: no questions were asked and no ask items arose. All are reversible.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Files live in `src/core/chart/` (copy, manifest, fixture, `chart.ts`, `hand-class.ts`, `full-ring.ts`) | yes | `src/core/**` is the pure-module folder with the lint boundary and the 90% coverage threshold | move the folder and update imports |
| A-2 | Manifest is JSON with exactly four keys in order: `source`, `format`, `version`, `sha256` | yes | AC#1 names these fields | change the file and test |
| A-3 | Reader API uses requirements vocabulary (`seat`, `situation`, `hand`) with TLH's string values; "no alternative" is `null` | yes | Matches the glossary in the requirements | rename in `chart.ts` / `full-ring.ts` |
| A-4 | Token grammar is strict: only `X` and `X*/Y` (Y differs from X). TLH's `X*` and `X/Y` are rejected, as they do not occur in v1 | yes | The requirements define only these two forms | relax the regex in `parseChart` |
| A-5 | `parseChart` validates the whole structure and throws one `ChartFormatError` listing every problem. TLH's justification word counts and the BB-limpers-no-fold rule are not ported | yes | Malformed charts can only appear through a refresh; justification text is not kept | add the checks later |
| A-6 | Fixture is a tab-separated file (`seat situation hand action borderline alternative`), 8,788 rows plus a header | yes | Human-diffable, trivial to parse | change format and test |
| A-7 | `.prettierignore` gets `src/core/chart/full-ring.json` | yes | `npm run format` must never alter the copy's bytes | remove the line |
| A-8 | README gets a "Bundled chart" section, plus one README test case | yes | Tells a developer why a hand edit fails the checksum | remove section and case |
| A-9 | No `Object.freeze` on parsed cells; immutability by `readonly` types only | yes | Same as TLH | deep-freeze `FULL_RING_CHART` |

## Clarifications and decisions
No questions (Q-n). Decisions from the spec:
- D-1: parse once at module load (`FULL_RING_CHART = parseChart(raw)`), so a malformed bundled chart fails at first import.
- D-2: the checksum check runs inside Vitest with `node:fs` and `node:crypto`. There is no new script or CI job (Lean CI rule).
- D-3: the fixture was generated once with TLH Trainer's own parser and `HAND_CLASSES`, as an independent oracle. The generator is not committed.
- D-4: spot lookup uses a `Map` keyed `"<seat> <situation>"`, and cells use `Map<HandClass, ChartCell>`. This avoids prototype-key problems such as `'toString'` as a hand.

## What was built
- `src/core/chart/full-ring.json`: byte-for-byte TLH copy, SHA-256 `985159dcadaa124f6abd45b1eb0cc90be4ead99472f9e2a544685c86e40edcf5`.
- `src/core/chart/full-ring.manifest.json`: source path, format, version, SHA-256.
- `src/core/chart/full-ring.expected.tsv`: 8,788 expected rows (98 borderline).
- `src/core/chart/hand-class.ts`: `HandClass`, `handClassAt(row, col)`, `HAND_CLASSES` (169, grid order), ported from TLH.
- `src/core/chart/chart.ts`: chart types, `SEATS`, `SITUATIONS`, `CHART_SPOTS` (52, chart order), `ChartFormatError`, `parseChart`, `chartCell` (throws `RangeError` for an absent spot or unknown hand).
- `src/core/chart/full-ring.ts`: static JSON import, `FULL_RING_CHART`, `readCell(seat, situation, hand)`. It returns the action (fold/call/raise), a borderline flag and an alternative or `null`.
- Tests: `full-ring.manifest.test.ts`, `full-ring.test.ts` (acceptance), `chart.test.ts` (unit), and one new case in `tests/readme.test.ts`.
- `README.md` "Bundled chart" section and the `.prettierignore` line.
- No UI, e2e, CI or `package.json` change, and no new dependency.

Example: `readCell('UTG', 'unopened', 'AJo')` returns raise, borderline, alternative fold.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | Manifest test checks literal SHA, format, version and manifest fields | PASS | judge round 1 |
| SPEC-02 | AC#2 | One-byte mutation test; judge also flipped a real grid cell (3 tests failed, then restored) | PASS | judge round 1 |
| SPEC-03 | AC#3 | All 8,788 cells compared with the fixture | PASS | judge also regenerated the fixture with TLH's parser (empty diff) |
| SPEC-04/05 | AC#4, AC#5 | AJo `R*/F`; AA `R`; 72o `F` | PASS | judge round 1 |
| SPEC-06 | AC#6 | `fetch`/`XMLHttpRequest` stubbed to fail; load and read all cells | PASS | grep of non-test sources for network calls: no matches |
| SPEC-07..13 | Unit | Hand classes, spots, token forms, format/version rejection, malformed grids, spot errors, `chartCell` errors | PASS | `chart.test.ts` |
| SPEC-14 | DoD#7 | README test case | PASS | |
| SPEC-15 | DoD#2, #3 | Lint, typecheck, `npm test` with coverage; CI run 47619284481 on commit cbd37ca | PASS | `src/core/chart` 100% lines, 92.15% branches |
| SPEC-16 | DoD#4, #5, #8 | No screen or control changed | PASS | `npm run e2e` 24 passed |

- Suite: `npm test` runs 5 files, 16 tests, all passing (2 existing plus 14 new). Gate runs: build-1, fix-2 and fix-3, all PASS.
- Judge round 1: PASS, with no failed items and no unproven AC or DoD. It confirmed the diff is the 12 spec'd files, there is no special-casing, and an independent per-token decode matches `readCell`.

## Review
Round 1: code reviewer and security reviewer. No BLOCKER or MAJOR findings. Security: no findings (anchored token regex with no ReDoS risk, no I/O or network at runtime, no new dependency).

### Non-blocking review notes (deliberately not fixed)
- MINOR `src/core/chart/chart.test.ts:126`: the SPEC-11 test builds the 12-token row and the 12-row grid from all-`F` tokens, which are valid. A parser that failed to skip those cells would produce the same 5 problems, so the test cannot fail for the skip rule it claims to pin. Fix: put an invalid token (e.g. `X`) in the short MP raise row and in one HJ limpers row.
- NIT `chart.ts:127`: the row rank char comes from `handClassAt(r, r).charAt(0)`. Suggest exporting a grid-ranks constant.
- NIT `chart.ts:171`: a module-level `WeakMap` caches the spot index because `Chart` holds only a spots array. It matches D-4, and a linear `find` would be simpler.

## How to try it
- `npm test` runs all tests, including checksum and fixture.
- `npm run lint && npm run typecheck`.
- To see the checksum fail, change one grid character in `src/core/chart/full-ring.json`, then run `npm test`. Restore the file afterwards.

## Run metrics
Questions asked: 0 · assumptions logged: 9 · review rounds: 1 · judge rounds: 1 · gate runs: 3 (all PASS) · escalations: 0 · sendbacks: 0 · changed lines: 10,401 across 12 files (data is about 9,800 of them).

## Known limitations and follow-ups
- [trainer] Pin the SPEC-11 skip rule: change the `chart.test.ts` SPEC-11 case to use invalid tokens (`X`) in the short row and short grid, so the exact 5-problem assertion fails if skipped cells are parsed. This is a test that cannot fail for what it claims, so it is tracked. Owner: no open task owns it. Suggested home is TASK-1.12 (chart refresh), whose malformed-chart handling relies on it, or a small standalone task.
- The chart refresh command (`npm run chart:refresh`) stays with TASK-1.12.
- Windows `core.autocrlf` checkouts would change the chart's bytes and fail the checksum. CI and dev are Linux/macOS, and no `.gitattributes` was added.

Not tracked (infra, below the value bar):
- None.

## Lessons for the factory (proposals — not applied)
- The run was clean: no sendbacks and no escalations. The only defect, the SPEC-11 test using valid inputs where invalid ones were needed, was caught by the code reviewer. Proposal: add a spec-writer rule that "skip"/"only reports X" behaviours must name an invalid-but-skipped input in the test description, so the builder cannot satisfy it with valid data.
- `state.json` shows `assumptions: 0` although the spec lists A-1..A-9. The counter was not updated by autopilot, so metrics under-report assumptions.
