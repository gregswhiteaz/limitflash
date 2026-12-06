# TASK-3.1 build log

## BUILD
- Implemented the spec: pure `src/core/lesson/lesson.ts` + `lessons.ts` (lesson 1, 4 pages, 67–78 words a page,
  5 tier examples, 4 action examples, all five definitions as references), the `Learn` screen, its `ROUTES` entry,
  CSS, README "Lessons" section, and the three Q-3 locked-test edits (only the lines named in the spec table;
  `layout-sweep.spec.ts` diff is append-only).
- `freeTextProblems` reports matches in reading order within a text run (banned words and hand classes merged by index).
- The "Hand tiers last page" sweep state waits for the position text to change after each Next click, so the
  remaining-Next count never races the re-render.
- Commands:
  - `npm run format` — done; `npm run lint` — pass (0 warnings); `npm run typecheck` — pass.
  - `npm test` — 46 files, 193 tests passed; coverage all files 99.56% lines; `src/core/lesson/*` 100% lines.
  - `npm run e2e` — 116 passed, 22 skipped (existing probe skips); the 4 new sweep states pass in all 6 projects.
  - `! grep -rnE "https?://" src/core/lesson src/ui/Learn.tsx` — no match.
- Scope: 13 files (budget 13); about 980 changed lines vs budget 900 (warn level; mostly test fixtures).
