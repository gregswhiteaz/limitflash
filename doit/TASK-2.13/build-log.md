## BUILD

- Extracted `checkScreens` in `e2e/support/layout.ts`; `expectTouchTargetsOnScreens` rebuilt on it. `expectNoAxeViolations` returns passed rule ids; added `expectNoAxeViolationsOnScreens` in `e2e/support/axe.ts`.
- Sweep (additive): header comment line, `appVisit`, four axe tests. README sentence updated.
- AC#2 shown failing as intended (temporary log line, removed): message was `axe on Bad stub (#/bad):` / `axe: 1 violation(s)` / `- button-name (critical): Buttons must have discernible text — button`, in Chromium and WebKit.
- Judge scenario: temporary empty `<button type="button"></button>` under the Settings h1 made the real-route test fail with `axe on Settings (#/settings):` / `- button-name (critical): ...`. Settings.tsx restored.
- `npx playwright test e2e/layout-sweep.spec.ts --project=chromium-375x667 --project=webkit-375x667 -g "axe|touch"`: 18 passed (incl. the unchanged TASK-2.12 touch tests).
- `npm run lint`: clean. `npm run typecheck`: clean. `npm test`: 184 files, 819 tests passed. `npm run e2e`: 578 passed, 60 skipped (probes outside 375x667). `npm run format` run.
