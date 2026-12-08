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

## FIX r1
- Item 1 [MAJOR] fixed: the TASK-6.13 entry's inline page.evaluate (unclear, dealt-cell check, all-169 loop, restore, bottom) replaced by `markerAt(page, w, ['.chart-hand', '.chart-tier'])`, reading `result.dealt`, `result.hands`, `result.bottom`; assertion messages and the final data-hand check kept; `expect(` count unchanged at 348. File 2823 -> 2773 lines.
- Optional NIT: stale `src/ui/app.css` comment over the `max-width: 559px` block reworded (the bars rule now sits outside it).
- Commands: `npm run format`, lint, typecheck clean; `npx playwright test e2e/layout-sweep.spec.ts` 432 passed, 24 skipped; `npm test` 786 passed (176 files); `npm run e2e` 518 passed, 28 skipped.
