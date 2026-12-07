# Build log — TASK-4.4

## BUILD
- Added `src/ui/keys.ts`, the 1–5 listener and button attributes in `TierAnswers`, the Feedback modifier guard, the CSS badge, the acceptance test file, the sweep state and the README sentence.
- `npx vitest run src/ui/BasicDrill.keys.acceptance.test.tsx` → 7/7 pass (first run failed on deck progress: a Wrong pick queues a retry, so the total becomes 21; the test now expects `1 / 21` for Wrong picks and `1 / 20` otherwise).
- `npx playwright test layout-sweep -g "keyboard only"` → 6/6 pass (chromium + webkit, 3 viewports). The UA focus ring is non-none everywhere, so A-4's CSS rule was not added.
- `npm run format`, `npm run lint` (0 warnings), `npm run typecheck` → clean.
- `npm test` → 176 files, 786 tests pass; coverage 99.2% statements overall; wall 18 s.
- `npx playwright test` (full e2e) → 500 passed, 28 skipped; wall 81 s (1.3 m reported).
- Note on SPEC-08: `grep -c "1 Premium, 2 Strong, 3 Playable, 4 Speculative, 5 Trash" README.md` returns 2, not 1. The README already had the phrase at the Tiers view paragraph (pre-existing line, "(the Basic shortcuts)"); the new sentence adds the second. The behaviour (README names the shortcuts and the Ctrl/Cmd/Alt rule) is met; the expected count in the spec did not account for the existing line.
- Trimmed the acceptance file (dropped the separate `hasCommandModifier` unit test; covered by SPEC-03/04) and the sweep helper to stay nearer the scope budget. Changed lines are about 346 against the 300 budget (gate warns, does not fail); the e2e state and SPEC-01..06 coverage ran longer than the spec's estimate.
- Final: `npm run format`, `npm run lint`, `npm run typecheck` clean. `npm test` → 176 files, 785 tests pass, wall 19 s. `npx playwright test` → 500 passed, 28 skipped, wall 78 s.
