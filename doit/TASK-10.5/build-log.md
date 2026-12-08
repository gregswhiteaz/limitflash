
## BUILD (builder)
- Implemented the pause: `Clock.hidden?()`/`onVisibilityChange?()` + `BROWSER_CLOCK` over `document`; `useCountdown` `paused`; `useDeckRun` tracks `pausedMs`/`hiddenSince` (timer on only), shifts `startedAt`, and `elapsed()` leaves out hidden time (Q-1). No re-pins (Q-2).
- Checked the D-3 emulation early: `e2e/answer-timer-hidden.spec.ts` passes in Chromium and WebKit with `page.clock`, and fails in both against the pre-change `src` (status shown while hidden).
- New jsdom tests: 4 acceptance (SPEC-01..04), 3 unit (SPEC-05..07); 6 of 7 fail against the pre-change `deck-run.ts` (the BROWSER_CLOCK one needs only countdown.ts).
- `npm test`: 202 files, 887 tests passed; coverage all files 98.97% stmts / 99.62% lines.
- `npm run lint`: 0 problems, Prettier clean. `npm run typecheck`: clean. `npm run format` run.
- `npm run build`: ok.
- `npx playwright test e2e/answer-timer.spec.ts e2e/answer-timer-hidden.spec.ts`: 4 passed (Chromium + WebKit).
- `npx playwright test e2e/layout-sweep.spec.ts e2e/privacy.spec.ts -g "countdown|origin"`: 12 passed, 4 skipped (the origin self-test outside 375x667, existing).
- README: `grep -n "pauses while the app is hidden" README.md` matches line 311.
