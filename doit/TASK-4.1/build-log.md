
## BUILD — TASK-4.1
- Added `src/core/cards/cards.ts` (TLH card model port) and `src/core/deal/basic-deal.ts` (D-6 seeded suit draw), with tests for SPEC-01..04, 09, 10.
- Added `src/ui/BasicDrill.tsx` and registered it in `ROUTES` (`basic`, `/basic`, order 2); CSS for hole cards and the answer column. Tests for SPEC-05..08, 11 in `src/ui/BasicDrill.test.tsx`.
- Removed the TASK-2.2 stub (D-2): stub route file, build-flag d.ts, vite define, 4174 preview server, `dist-e2e-stub` ignores. Deleted the stale untracked `dist-e2e-stub/` build output (lint scanned it once the ignore was removed).
- Re-pinned `src/ui/App.test.tsx` (SPEC-13), `e2e/smoke.spec.ts` test 4 (SPEC-14), `e2e/pages-base-path.spec.ts` test 2 (SPEC-12); appended two sweep states (SPEC-15). Test counts per file kept.
- Sandbox copies `src/core`; coverage probe counts `src/ui` + `src/core` and is rescaled per spec §5 (D-5).
- README: Basic drill paragraph and the Home → Basic drill → Home sentence (SPEC-18 grep passes).
- Commands: `npm run format` ok; `npm run lint` 0 problems; `npm run typecheck` ok;
  `npm test` → 16 files, 71 tests passed, lines 100% (core and overall);
  `npx playwright test --list` → 72 tests in 4 files; `npm run e2e` → 54 passed, 18 skipped;
  `npm run test:tooling` → 6 files, 19 tests passed (no tooling test added or removed).
- Note: the judge-scenario grep (spec §10 step 6) still matches `STUB_ROUTES` in `src/ui/App.routing.test.tsx` (its own local test fixture, TASK-2.1, spec says unchanged) and `LIMITFLASH_E2E_STUB_ROUTES` in `tests/tooling/workflows.test.ts:135` (the spec says it stays). No app/config references remain.

## FIX round 1
- Item 1 (ac6-textcontent-word-boundary-blind-spot): fixed. `src/ui/BasicDrill.test.tsx` AC#6 test now also walks text nodes with `document.createTreeWalker(el, NodeFilter.SHOW_TEXT)`, joins them with a space and matches the same banned regex. The original `el.textContent` assertion, role=img and svg/img/canvas checks are kept; test count unchanged (5 in file).
  - Proof: a planted `<span>BTN</span>` after the h1, a `<span>Seat</span>` before the cards, and a sixth `Call` button after `Trash` each made the AC#6 test fail. Each plant was reverted, and `BasicDrill.tsx` matched its backup after every revert.
  - `npm test`: 16 files, 71 tests passed.
