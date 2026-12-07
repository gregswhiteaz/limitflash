# Build log — TASK-3.7

## BUILD
- Added the `example` helper and lessons 4–5 exactly as spec §5 (word counts 86/71/73/116 and 77/86/94/110,
  11 action examples each, matching §5), and the two `LESSON_PRACTICE_SITUATIONS` entries. No other production code.
- Test-only `LESSON_FIXTURES` per the §5 fixture table (suits from `makeCard`).
- Re-pins applied exactly as qa.md Q-3 (5-lesson lists; fake no-practice lesson 4 → 6 "Re-raises").
- layout-sweep: `openLessonFeedbackFixture` (answered: real `AdvancedFeedback`, grade wrong/major, exact
  feedback lines and reason = advancedReason; unanswered: 9 seats and every legal answer visible). The re-pinned
  state keeps all its old assertions (h1, 5 / 5, status, Continue, feedback-lines visible, reason = longest
  unopened, visible). 5 states appended. `Feedback` import stays (used by non-lesson states).
- New tests: SPEC-02 content, SPEC-03/04 property (1,000 runs each, bare `}, 30_000);`), SPEC-09 unit,
  SPEC-01/05/06 UI acceptance, SPEC-07 e2e (answers with `press('Enter')`).
- Commands:
  - `npm run format` — clean.
  - `npm run lint` — exit 0, `npm run typecheck` — exit 0.
  - `npm test` — 107 files, 405 tests passed; coverage lines 99.72 %.
  - `npx playwright test e2e/lesson-facing-raise.spec.ts e2e/layout-sweep.spec.ts` — 204 passed, 20 skipped (35 s).
  - `npx playwright test` (full e2e) — 260 passed, 22 skipped, exit 0, wall 42 s.
- Scope: 13 files; ~890 added lines (budget 900 lines; the UI acceptance file is ~228 lines vs ~190 estimated).
