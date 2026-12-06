# Build log — TASK-1.2

## BUILD
- Copied the TLH chart with `cp`; `shasum -a 256` = 985159dcadaa124f6abd45b1eb0cc90be4ead99472f9e2a544685c86e40edcf5, `cmp` silent.
- Generated `full-ring.expected.tsv` with the §5 generator (scratchpad, deleted afterwards) via TLH's `resolve-ts.js`:
  8,789 lines, 98 `true` rows, row 2 = `UTG unopened AA raise false none`.
- Wrote `hand-class.ts`, `chart.ts`, `full-ring.ts` and the three test files; added README section, readme test case, `.prettierignore` line.
- `npm run format` — chart copy checksum unchanged afterwards.
- `npm run lint` — exit 0 (ESLint 0 warnings, Prettier check clean).
- `npm run typecheck` — exit 0.
- `npm test` — 5 files, 16 passed (2 existing + 14 new). Coverage `src/core`: 100% lines, 92.15% branches.
- Spec §10 step 4 grep for `fetch|XMLHttpRequest|import(` in non-test chart sources — no matches.
- Not run: push/CI (SPEC-15) and `npm run e2e`/backlog note (SPEC-16) — orchestrator steps; no UI/e2e/package files touched.
