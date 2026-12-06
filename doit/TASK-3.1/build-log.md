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

## FIX (review round 1)
- Item 1 [MAJOR] lessons.ts page 4 "as in every other" — fixed: text now reads ". In the first seat the chart says " + the UTG/unopened action ref; no claim about other seats. Note for DoD#1 sign-off: the fixed REQ-004.8 definition "Trash: folds everywhere" still differs from the chart, where 105 trash-tier cells (72o among them) are call at BB/limpers.
- Orchestrator-requested MINOR (seat-vs-tier rule on page 1 and page 4 recap) — fixed: page 1 now says "Broadly, hands the chart opens from early seats sit in the higher tiers, and hands it plays only from late seats or behind other players sit lower."; recap says "hands the chart opens from earlier seats tend to sit in higher tiers". No banned words or hand classes in free text; word limits hold.
- Commands: `npm run format` done; `npm test` 46 files, 193 tests passed; `npm run lint` pass; `npm run typecheck` pass.
