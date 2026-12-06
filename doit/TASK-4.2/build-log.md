
## BUILD (TASK-4.2)
- Added `BASIC_CARD_SET` in `src/core/deal/basic-deal.ts` as `dealRandomBasicCard`'s default; `BasicDrill.tsx` uses it (both `hands ??` sites); `HAND_CLASSES` import dropped there.
- New `src/core/deal/basic-card-set.test.ts` (5 tests, SPEC-01..05) and `e2e/basic-drill-seed.spec.ts` (SPEC-06; `page.clock.setFixedTime` worked in Chromium and WebKit, no fallback needed). README paragraph (SPEC-09).
- `npm run format`, `npm run lint`, `npm run typecheck`: clean.
- `npm test`: 47 files, 198 tests passed; coverage all files 99.11% statements / 99.56% lines.
- `npx playwright test --list`: 140 tests in 8 files. `npm run e2e`: 118 passed, 22 skipped.
- Mutation check: removing the `setFixedTime` line made SPEC-06 fail (chromium); restored.
