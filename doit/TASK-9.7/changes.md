# Changes — TASK-9.7

- `src/ui/Home.tsx` — modified: memoised `rankOf(answers)` and a non-interactive `p.home-rank` "Current rank: <strong data-part="rank">…</strong>" directly under the h1 (SPEC-01..03).
- `src/ui/Home.rank.acceptance.test.tsx` — created: SPEC-01 (fresh install Novice, placement), SPEC-02 (100th Correct Basic in session → End deck → Home shows Apprentice), SPEC-03 (Regular falling to 80.0% → Apprentice).
- `e2e/layout-sweep.spec.ts` — modified (additive only, no existing line changed): new `check` on "Home" (rank text Novice, visible, rank and entries in view at every width); rank text + `expectInView` appended to the "Home with seven stub activities" `open` (its one-line `check` left byte-identical); rank and entries `expectInView` appended to the "Home, Resume deck" `check` (SPEC-04, SPEC-05).
- `src/ui/App.test.tsx` — modified: re-pin of the exact Home markup with the rank paragraph; title names "the rank Novice" (spec §10).
- `README.md` — modified: Home paragraph names the rank line.

No new dependencies.
