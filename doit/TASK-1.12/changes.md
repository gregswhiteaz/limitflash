# Changes — TASK-1.12

- `tools/chart/refresh.ts` (new) — the `chart:refresh` command: reads `<path>/src/advice/charts/full-ring.json`, validates it with `parseChart`, then atomically replaces the bundled chart and rewrites the manifest (version 1, SHA-256); any failure leaves both unchanged.
- `tools/chart/resolve-ts.js` (new) — Node resolve hook (copy of TLH's) so plain Node loads the extensionless `.ts` imports of `src/core/chart/chart.ts`.
- `package.json` — adds the `chart:refresh` script.
- `README.md` — Commands table row and "Bundled chart" paragraph documenting the command and the follow-up after a changed chart (Q-1).
- `tests/tooling/chart-refresh.test.ts` (new) — tooling test (SPEC-01..04): runs the real command in temp projects and temp TLH dirs; checks the repo's chart and manifest are unchanged.
- `src/core/chart/chart.test.ts` — SPEC-05 / AC#4: skipped MP raise row and HJ limpers row now hold an invalid `X`, pinning the skip rule.

No new dependency. `src/core/chart/full-ring.json` and `full-ring.manifest.json` are untouched.
