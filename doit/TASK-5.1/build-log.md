## BUILD (2026-12-06)
- Wrote `situation-parity.tsv` from spec §5 (67 lines, 3 TAB columns each), then ran the spec's `gen-situations.ts` (scratchpad, uncommitted) from the TLH root with `node --import ./tools/playtest/resolve-ts.js`: all 66 rows replayed legally; `cmp` of TLH output vs fixture → identical. TLH `git status` clean before and after.
- Implemented `classifyPriorAction` per §5 rules 1–4; wrote 6 acceptance + 5 unit tests.
- `npm run format` (Prettier reflowed the two test files); `npm run lint` exit 0; `npm run typecheck` exit 0; `npm test` → 50 files, 212 tests passed; coverage all files 99.15% lines, `prior-action.ts` 100% (hidden by skipFull).
- SPEC-12 scope check: no diff under src/ui, e2e, src/pwa, .github. SPEC-13 README greps pass.
