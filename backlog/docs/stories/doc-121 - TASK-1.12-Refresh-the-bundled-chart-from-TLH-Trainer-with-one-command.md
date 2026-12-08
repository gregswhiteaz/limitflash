---
id: doc-121
title: 'TASK-1.12: Refresh the bundled chart from TLH Trainer with one command'
type: other
created_date: '2026-12-08T13:40:00Z'
updated_date: '2026-12-08T13:40:00Z'
---
# TASK-1.12: Refresh the bundled chart from TLH Trainer with one command

Status: Done · Completed: 2026-12-08 · Branch: doit/TASK-1.12
(Epic, milestone and requirement IDs: not recorded in the artifacts I was given.)

## What was asked
One command to refresh the bundled preflop chart and its manifest from a TLH Trainer checkout, refusing bad charts and leaving files unchanged on failure. Spec: doit/TASK-1.12/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Manifest `source` stays the fixed string `limitholdem/src/advice/charts/full-ring.json`. | yes | Matches the locked manifest test; keeps local paths out of git. | Use the basename of the given dir. |
| A-2 | Validate with the full `parseChart`, not only format/version. | yes | A chart failing `parseChart` would break the app at import. | Check only format/version. |
| A-3 | A relative path resolves against `INIT_CWD`, else `process.cwd()`. | yes | `npm run x -- ../dir` means what was typed. | Resolve against package root. |
| A-4 | Sources over 1 MiB are rejected before reading. | yes | Bounds memory; the chart is 75,072 bytes. | No cap. |
| A-5 | Exit codes: 0 success, 1 failure, 2 usage. | yes | Distinguishes misuse. | 1 for everything. |
| A-6 | Both files are always rewritten on success, even if the SHA is unchanged. | yes | Simplest, idempotent. | Skip and print "already up to date". |

## Clarifications and decisions
- Q-1: when a refresh changes the chart, `npm test` still fails until the pinned SHA and `full-ring.expected.tsv` are updated by hand. This is a deliberate review step, and the README explains it.

## What was built
- `npm run chart:refresh -- <path>` (`tools/chart/refresh.ts`, `resolve-ts.js`). It reads only `<path>/src/advice/charts/full-ring.json`, which must be a regular file of 1 MiB or less.
- It checks the chart with JSON.parse and then `parseChart` before writing. It writes through temp files and renames them. If the manifest rename fails, it restores the chart. Write targets are fixed from the tool's own location.
- `tests/tooling/chart-refresh.test.ts` runs in temp directories.
- The `chart.test.ts` skip-rule test now puts an invalid X in the skipped rows, so removing either skip fails it.
- README updates.

## How it was verified
- Judge r1 PASS. It ran the real command in a temp copy of the project for AC#1–3 and ran a mutation check for AC#4.
- The tooling test has 25 asserts. Branch CI and the Tooling workflow are green.
- Gate runs: 2.

## Review
No blocking findings. Review r1 had 1 MINOR and 2 NITs. Security review had 1 NIT.

### Non-blocking review notes
- MINOR: no test covers the restore after a failed manifest rename. The spec accepted this.
- NIT x2: details not recorded in this summary.
- Security NIT: symlinked sources are followed. The developer supplies the path.

## How to try it
`npm run chart:refresh -- ../limitholdem`, then `npm test`.

## Run metrics
Questions 0 asked (Q-1 is a design note) · assumptions 6 (state.json says 0) · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 382 against a budget of 300, largely Prettier re-padding the README table.

## Known limitations and follow-ups
Not tracked (infra/tooling, below the value bar), none of which caused a real failure:
- No test for the restore-after-failed-manifest-rename path.
- Symlinked sources are followed.
- The line budget was exceeded because of Prettier re-padding the README table.

## Lessons for the factory (proposals — not applied)
- The line budget does not account for Prettier table re-padding. Consider excluding formatting-only README changes.
- `state.json` shows `assumptions: 0` although the spec lists A-1 to A-6.
