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

## FIX (review round 2)
- Item 1 [MAJOR] lessons.ts page 3 "Once you reach the middle seats" — fixed: now ". In a middle seat the chart opens it: " + the HJ/unopened A9s action ref; no claim about earlier seats (chart: A9s unopened UTG fold, UTG+1..SB raise).
- Prose audit (orchestrator request): throwaway vitest file over FULL_RING_CHART / chartCell / computeTiers, deleted after use. Claims checked (REQ-004.8 definition strings excluded):
  - P1 "Every starting hand belongs to one of five tiers" — confirmed: 169 classes, each in TIERS (6/14/21/32/96).
  - P1 "Broadly, hands the chart opens from early seats sit in the higher tiers" — not exact: UTG/UTG+1 openers are premium 6, strong 14, playable 3 (A9s, KTs, KQo). Narrowed to "Hands the chart opens from the first seat sit in the top two tiers" — confirmed: UTG unopened raisers are exactly the 20 premium + strong hands.
  - P1 "hands it plays only from late seats or behind other players sit lower" — confirmed: hands with no non-fold at UTG..HJ unopened but some non-fold elsewhere are speculative 32 + trash 96; none in the top three tiers.
  - P1 "The next pages give each tier its one-line definition and an example" — confirmed: pages 2–4 hold all five definitions, each with a tier example.
  - P2 "The top two tiers are the hands you are glad to play from any seat" — confirmed: all 20 premium/strong hands are non-fold at every unopened seat (UTG..BTN, SB) and at BB limpers; every one of the 9 seats has a non-fold spot.
  - P2 "These hands put in more money even after an early player has already opened" (premium) — confirmed: all 6 premium hands raise in all 7 facing-a-raise spots.
  - P2 "In the first seat, with nobody in yet" / P4 "In the first seat" — match their own UTG/unopened refs.
  - P3 "The middle tiers need help from your seat or from the players already in" — confirmed: all 21 playable and 32 speculative hands fold at UTG unopened.
  - P3 "In a middle seat the chart opens it" — confirmed by its own HJ ref (also MP, LJ raise).
  - P3 76s "a cheap look at the flop from a good seat" — matches its BTN/limpers ref (call; 76s limpers fold UTG+1..HJ, call CO/BTN/SB/BB).
  - P4 "The bottom tier holds every hand left over" — confirmed: trash = the 96 hands no tier rule matches (6+14+21+32+96 = 169).
  - P4 "hands the chart opens from earlier seats tend to sit in higher tiers" — confirmed: first unopened raise seat is UTG for premium and strong, UTG+1..HJ for playable, CO/BTN for speculative, never for trash (non-decreasing by tier).
  - P1 "you know the shape of the whole chart" and P4 "the five tiers run from the top of the chart to the bottom" — framing, no checkable chart claim.
- Commands: `npm run format` (prettier on lessons.ts); `npm test` 46 files, 193 tests passed; `npm run lint` pass; `npm run typecheck` pass.
