## Build (BUILD mode)
- Added `unfinishedDeckText` (resume.ts, Home uses it), `discardDeck` (deck-run.ts), `DiscardGate`/`DiscardQuestion`
  (new DiscardDeck.tsx) wrapping the first deck of `BasicDecks`/`AdvancedDecks`, first-card guard after Yes
  (`guardFirst`), `.discard-actions` guard CSS, README paragraph.
- Tests: new `deck-discard.acceptance.test.tsx` (6, SPEC-01..06), new `deck-discard.test.tsx` (`discard gate`, 7 cases,
  SPEC-07), `resume.test.ts` `unfinishedDeckText` case (SPEC-08), one appended sweep state (SPEC-10).
- SPEC-09 re-pins: one "Yes, discard it" step each in `e2e/drills-without-lessons.spec.ts` (press('Enter')),
  `deck-drill.acceptance.test.tsx`, `deck-retry.acceptance.test.tsx`; two in `deck-drill.test.tsx` plus the comment.
  `git diff -U0 <base> -- <locked files> | grep '^-[^-]'` prints nothing.
- `npm run format`, `npm run lint` (0 warnings), `npm run typecheck`: clean.
- `npm test`: 137 files, 615 tests passed; wall 14.95 s. Coverage lines 99.74%.
- `npm run e2e`: 390 passed, 22 skipped (probe-only); wall 54.8 s.
