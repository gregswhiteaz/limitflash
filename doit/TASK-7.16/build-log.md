## BUILD (TASK-7.16)
- Added the optional `timer` field to the unfinished-deck slot and `ResumableDeck` (validated against `ANSWER_TIMERS`), and made `useDeckRun` keep a resumed deck's stored timer and pass the deck's timer to every slot write and `noteDeck`. Updated the README Settings paragraph.
- New tests: `src/core/deck/slot-timer.test.ts` (SPEC-04) and `src/ui/deck-timer-fixed.acceptance.test.tsx` (SPEC-01..03). With the deck-run change reverted, SPEC-01 and SPEC-02 fail, as they should. SPEC-03 passes either way because it only checks behaviour that already worked.
- `npm test`: 199 files, 878 tests passed; coverage 99.61% lines overall. `npm run lint`: 0 problems. `npm run typecheck`: clean. `npm run format`: applied.
- `npm run build`: ok. `npx playwright test` deck-resume, deck-end, deck-retry, deck-storage, deck-summary, answer-timer, privacy: 16 passed. Layout sweep `-g "Basic drill"` on chromium-375x667: 11 passed.
- `grep -n "keeps its timer" README.md`: line 311.
- No locked tests were edited or re-pinned.
