# Build log — TASK-3.6

## BUILD
- Added the `seat` lesson part, lessons 2 and 3 (word counts 83/80/75/99 and 79/62/61/90, matching §5), the
  Advanced practice dealer and scope, `heading` + `AdvancedFeedback` in AdvancedDrill, a mode-aware
  LessonPractice with a shared `useLessonRun` hook, and `hasPractice` in Learn.
- Judgment call: the grade shown on a lesson card is `gradeAdvanced(spot, hand, pick)` (as the drill does) instead
  of re-assembling `{ grade: record.grade, major: record.major }`, which does not type-check against the `Grade`
  union. `buildAnswerRecord` grades with the same `gradeAdvanced`, so the two always agree (SPEC-05 checks the
  record and the status together).
- Re-pins applied exactly as in qa.md. Prettier wraps the re-pinned `Learn.test.tsx` list across lines (same values).
- layout-sweep: only added lines (separate import lines for `ADVANCED_FIXTURES`, `HandClass`, `SpotId`; two
  helpers; 4 entries appended). The fixture passes the longest unopened reason and Chart line through `Feedback`
  with AdvancedFeedback's props, on `AdvancedCardView` with `ADVANCED_FIXTURES.SB`, `heading: null`, `pick: 'fold'`.
- Commands:
  - `npm run typecheck` — exit 0.
  - `npm run lint` (eslint --max-warnings 0 + prettier --check) — exit 0.
  - `npm test` — 104 files, 398 tests passed; coverage all files 99.05% stmts / 99.72% lines.
  - `npx playwright test` (full e2e) — 228 passed, 22 skipped (probe-only projects), 0 failed; wall time 41 s.
  - `npm run format` — run before finishing.
- Scope: 15 files (budget 15); about 1,109 changed lines vs budget 1,000 (within the warn band).
