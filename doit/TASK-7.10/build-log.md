# Build log — TASK-7.10

## BUILD
- Appended the mid-deck update journey to `e2e/update.spec.ts` (reuses serial mode, `beforeEach`, helpers; `classOf` copied from `e2e/deck-end.spec.ts`; waits only on observable state via `expect`/`expect.poll`; answers and Continue use `locator.press('Enter')`). README sentence added. No `src/` change (Q-1 a).
- `npm run build`, then `npx playwright test e2e/update.spec.ts --project=chromium-375x667 --project=webkit-375x667` x3: 4 passed each run (new journey ~1.6 s WebKit, ~2.9 s Chromium).
- Guard can fail: temporarily added `src/zz-lazy-probe.ts` plus `void import('./zz-lazy-probe')` in `src/main.tsx`; the journey failed at the guard (Received `["index-*.js", "zz-lazy-probe-*.js"]`). Reverted both; `git status` shows only README.md and e2e/update.spec.ts; rebuilt.
- `npm run format`, `npm run lint` (0 warnings), `npm run typecheck`: pass. `npm test`: 188 files, 838 tests passed.
- SPEC-06 greps match README lines 528-529.
