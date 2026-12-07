# Build log — TASK-7.6

## BUILD
- Implemented `src/core/deck/resume.ts` per R1/R2 with DEV-1 (fix-brief): a prior is valid when it is an array of
  at most 12 exact `{seat, kind}` objects with seat in SEATS and kind in ACTION_KINDS, no ordering rule; a Basic
  card's prior must be `[]`. SPEC-07's "seat out of order" case is replaced by unknown seat / unknown kind / extra
  key / missing key / non-object entry / 13 entries; added `DEV-1: a real BB re-raise prior of more than 9 entries
  with seats repeating validates` (prior from `priorActionFor(BB re-raise)`, 12 entries, seats not ascending).
- A-7 split: an invalid slot logs `Unfinished deck could not be resumed` once; nothing stored, position 0,
  position = total, and finished / discarded records return null silently.
- Launch load reads `decks`; StorageGate validates once per load; provider tracks `unfinished`; `useDeckRun`
  `resume` option and `noteDeck` calls; drills' `resume` prop (first deck only); `#/resume` screen; Home entry; CSS.
- React-compiler lint flagged reading a ref inside the chain-writing effect, so the "resumed" flag lives on the
  deck state object (`deck.resumed`) instead of a ref.
- SPEC-11 sweep state: SPEC-11 says "press Premium", but the sweep has no fixed clock, so Premium is Wrong for
  some first cards; that adds a retry and the description reads "Basic · 20 cards left" (seen failing). The state
  answers the shown hand's tier (existing `TIER_NAMES`/`tierOf` imports, `press('Enter')`) so it always reads
  "Basic · 19 cards left". Additive only: 27 added lines, 0 removed.
- SPEC-08: after "Another deck" on the resume screen the new deck uses the app seed source (the resume screen
  mounts the drill without test seeds), so the test checks the slot id by start time and position 0.
- Commands: `npm run lint` clean; `npm run typecheck` clean; `npm test` 131 files / 576 tests passed (coverage
  all files 99.12% statements / 99.66% lines); targeted e2e `deck-resume.spec.ts` 2 passed, sweep "Home, Resume
  deck" 6 passed (x3 runs).
- First full e2e run: the journey failed once with "Advanced · 16 cards left": the page closed before the
  background slot write after answer 5 landed. The journey now polls the raw `progress` store until the slot
  holds position 5 before closing (`--repeat-each 5`: 10/10 passed).
- Final: `npm run lint` clean, `npm run typecheck` clean, `npm test` 131 files / 576 tests passed in 14 s wall;
  `npm run e2e` 360 passed, 22 skipped (projects outside the probe/journey sets), 0 failed in 52 s wall.
