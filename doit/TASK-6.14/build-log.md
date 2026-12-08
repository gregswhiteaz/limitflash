# Build log — TASK-6.14

## BUILD
- CSS per spec §5 (Q-1 B, A-1, A-2). Sweep: `markerAt`, two entries, two re-pins. README `:129-130`, `:229`.
- New entries fail against the old CSS (checked: Basic at 560 dealt text on marker; Advanced at 375 dealt letter on marker).
- Measured `#app-root` bottom at 375 x 667 (Chromium and WebKit): Basic 622.375, Advanced 619.375. At 560/1280: Basic 584.375, Advanced 601.375.
- `npx playwright test e2e/layout-sweep.spec.ts`: 432 passed, 24 skipped.
- `npm test`: 176 files, 786 tests passed. `npm run lint`: 0 warnings. `npm run typecheck`: pass.
- `npx playwright test`: 518 passed, 28 skipped.
- `npm run format` run.
- Scope: 218 changed lines vs budget 170 (warn band; the helper plus two entries are ~150 lines).
