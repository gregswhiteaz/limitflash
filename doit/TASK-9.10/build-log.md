## BUILD (TASK-9.10)
- Moved the RANK_RULES evaluation into one internal `evaluateRules` helper used by both `evaluateRank` and `rankChanges` (D-3). `rankChanges` walks the counted answers once, growing the pools and following one `levelUnlocks` call by identity.
- Wired `rankChanges` through `useDeckRun` (useMemo on `ended`, session, deck id) into `DeckSummary` for Basic and Advanced decks; CSS, README.
- Tests: `src/core/rank/rank-changes.test.ts` (7), `src/ui/rank-change.acceptance.test.tsx` (5), `src/ui/rank-change.test.tsx` (5), one appended layout-sweep state (6 projects).
- `npm run format`, `npm run lint`, `npm run typecheck`: clean.
- `npm test`: 167 files, 735 tests passed, wall 18 s; coverage all files 99.18% statements / 99.72% lines, rank.ts 100% lines.
- `npm run e2e`: 454 passed, 26 skipped, wall 72 s.
- SPEC-09 `git diff --stat <base> -- <locked acceptance + e2e, excluding sweep>`: empty. Sweep diff is additions only.
