# Changes — TASK-1.2

## Created
- `src/core/chart/full-ring.json` — byte-for-byte copy of TLH's `src/advice/charts/full-ring.json` (SHA-256 985159dc…40edcf5)
- `src/core/chart/full-ring.manifest.json` — source path, format, version, SHA-256 (A-2)
- `src/core/chart/full-ring.expected.tsv` — expected-values fixture, 8,788 rows, generated once with TLH's own parser (D-3)
- `src/core/chart/hand-class.ts` — `HandClass`, `handClassAt`, `HAND_CLASSES` (ported from TLH)
- `src/core/chart/chart.ts` — chart types, `SEATS`, `SITUATIONS`, `CHART_SPOTS`, `ChartFormatError`, `parseChart`, `chartCell`
- `src/core/chart/full-ring.ts` — static JSON import, `FULL_RING_CHART`, `readCell`
- `src/core/chart/full-ring.manifest.test.ts` — acceptance SPEC-01, SPEC-02
- `src/core/chart/full-ring.test.ts` — acceptance SPEC-03..SPEC-06
- `src/core/chart/chart.test.ts` — unit SPEC-07..SPEC-13

## Modified
- `tests/readme.test.ts` — new case for the README chart section and `.prettierignore` line (SPEC-14)
- `README.md` — "Bundled chart" section (A-8)
- `.prettierignore` — `src/core/chart/full-ring.json` so formatting never rewrites the copy (A-7)

## New dependencies
- None.

## SPEC-15 CI (orchestrator)
- Build commit cbd37ca pushed to doit/TASK-1.2; CI run 47619284481: success.
