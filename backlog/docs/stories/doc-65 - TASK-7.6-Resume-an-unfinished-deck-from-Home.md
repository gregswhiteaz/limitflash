---
id: doc-65
title: 'TASK-7.6: Resume an unfinished deck from Home'
type: other
created_date: '2026-12-07T11:07:00Z'
updated_date: '2026-12-07T11:07:00Z'
---
# TASK-7.6: Resume an unfinished deck from Home

Status: Done · Completed: 2026-12-07 · Epic: TASK-7 — Review the deck · Milestone: m-1 · Requirements: REQ-010.3, REQ-028.1, REQ-028.2 · Branch: doit/TASK-7.6

## What was asked
A learner who closes the app mid-deck sees "Resume deck" on Home with the deck's mode and cards remaining. Picking it continues at the next unanswered card of the same deck. Earlier answers stay recorded, retry cards keep their place, and the end summary covers every answer. A finished deck, or no deck, shows no entry. Spec: doit/TASK-7.6/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The deck seed used for later retries is parsed from the record id `deck-<startedAt>-<seed>`; its startedAt must equal the record's | yes | The id already carries the seed, so no format change | Store the seed in the slot (format change) |
| A-2 | The launch load also reads `decks`; a rejected read makes the load `unreadable`, as for every other store | yes | One rule for all stores | Hide Resume only |
| A-3 | Resumed cards get `origin: 'resumed'` (new `DeckCardOrigin` member). Retries also get `'resumed'`, not their base card's origin (code review NIT). Nothing but tests reads origin | yes | Honest value, no format change | Reuse `'new'` |
| A-4 | Resume is the hash route `#/resume` (`RESUME_HREF`), handled in `App` before the route table. With nothing to resume it renders Home | yes | Keeps the locked route-table and Home tests valid | Query string on the mode route |
| A-5 | A resumed deck writes nothing at mount; later writes are as before | yes | Idempotent; does not reorder the TASK-7.4 write chain | Re-put record and slot |
| A-6 | Slot prior-action rule (see DEV-1 for what shipped instead) | yes | Safe rendering | n/a |
| A-7 | An invalid slot logs one fixed `console.error('Unfinished deck could not be resumed')` per launch, with no value echoed. A finished or not-started slot logs nothing | yes | Diagnosable without leaking data | Silent |

## Clarifications and decisions
All three questions were auto-accepted at the recommended option; none was put to the user.
- Q-1: Home gets a line between the h1 and the Activities list with link "Resume deck", described by "<Mode> · <n> cards left" ("1 card left"). It sits outside the Activities nav and its name avoids "Basic drill" / "Advanced drill", because locked tests count those links.
- Q-2: Resume is offered only for a valid slot whose record is in-progress with 1 <= position < total. Invalid or stale slots show no entry. Nothing is deleted or rewritten.
- Q-3: Starting a new deck replaces the slot, as today (TASK-7.15 A-9). The old record stays in-progress and its answers stay counted. The discard choice belongs to TASK-7.9.
- D-4: `useDeckRun` tells the session about the deck with the same state it writes to the slot, so Home is right after Back to Home. This tolerates the SC-2 write race.
- D-5: Validation is one pure function, `resumableDeck(slot, decks)`, called once per load.
- DEV-1 (recorded deviation): the prior-action check is structural only. A prior is up to 12 exact `{seat, kind}` objects with a known seat and kind, and Basic cards need `[]`. There is no ordering rule. The spec's A-6 rule (at most 9 entries, ascending seats) would have blocked real BB re-raise decks, whose prior has 12 entries with repeating seats, from resuming.

## What was built
- `src/core/deck/resume.ts` (new, pure): `resumableDeck` validates the raw slot and its deck record, then rebuilds the deck without re-dealing. `resumableOf` and `cardsLeft` are also exported. It never throws.
- Launch load: `LoadedProgress.decks` in `src/storage/app-storage.ts`. `StorageGate` validates once. `StoredProgressProvider` tracks `unfinished` and `noteDeck`.
- `src/ui/deck-run.ts`: a `resume` option starts at the stored position with the stored retries, with no mount writes. It calls `noteDeck` after each stored answer, and `noteDeck(null)` when a new deck starts.
- `BasicDrill` and `AdvancedDrill` take a `resume` prop for the screen's first deck only. `src/ui/ResumeDeck.tsx` is the `#/resume` screen, and `App` and `routes.ts` handle the route.
- `Home.tsx` and `app.css` (`.resume-deck`, link >= 44 x 44) hold the entry. `DeckCardOrigin` gains `'resumed'`. README has a resume paragraph.
- No new dependency, no storage format or schema change, no new store method.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..05 | AC#1–#5 | `src/ui/deck-resume.acceptance.test.tsx` (locked) | pass | judge r1 |
| SPEC-06 | AC#1, #2 e2e | `e2e/deck-resume.spec.ts` (close and reopen, Chromium and WebKit) | pass | 14 tampered-slot cases pass |
| SPEC-07 | validation | `src/core/deck/resume.test.ts` (every R1 violation, DEV-1 real BB re-raise prior, arbitrary JSON never throws) | pass | |
| SPEC-08, 09 | resume in the drill; launch load | `deck-drill.test.tsx`, `app-storage.test.ts` | pass | |
| SPEC-11 | layout, 44 px | "Home, Resume deck" state in the shared layout sweep | pass | |
| SPEC-12 | docs | README | done | |
- Final build run: lint and typecheck clean. `npm test` had 131 files and 576 tests passing (99.12% statements, 99.66% lines). `npm run e2e` had 360 passed, 22 skipped and 0 failed.
- Gates: 2 runs (build-1, fix-2). Judge round 1: PASS, 12/12, no unproven AC or DoD.
- During the build, the e2e journey failed once ("Advanced · 16 cards left") because the page closed before the background slot write landed. The journey now polls the raw `progress` store until the slot holds position 5 (10/10 passed with `--repeat-each 5`).
- The layout-sweep state answers the shown hand's tier instead of pressing Premium as SPEC-11 said. Without a fixed clock, Premium is sometimes Wrong, which adds a retry and changes the text to "20 cards left". The sweep state is additive only.

## Review
No blocking findings. Security review: no findings. The judge's one LOW finding (J-1-01) is that the retry origin is `'resumed'`, which is harmless.

### Non-blocking review notes (deliberately not fixed)
- NIT `resume.ts:84`: retries get `'resumed'`, not their base card's origin (A-3 wording). No code reads origin.
- NIT `resume.ts:150`: retry indexes are checked for range and ascent only, not re-derived from `addRetry`'s placement. This matches the spec, and rendering is safe for any in-range index.
- LOW J-1-01: same as the first NIT.

## How to try it
`npm test` · `npm run e2e -- e2e/deck-resume.spec.ts`. By hand: start a deck, answer a few cards, close the tab, reopen, then press "Resume deck" on Home.

## Run metrics
Questions asked: 0 (3 auto-accepted) · assumptions: 7 · review rounds: 1 · judge rounds: 1 · gate runs: 2 · sendbacks: 0 · escalations: 0 · changed lines (src, e2e, README): +1369 / -31 across 20 files. The spec budget was about 1250 lines.

## Known limitations and follow-ups
- [trainer] Replaced decks stay 'in-progress' forever under Q-3. Owner: TASK-7.9 (discard choice). It already owns this, so no new AC is needed.
- [trainer] The launch now reads every deck record (`LoadedProgress.decks`). TASK-9.5 (last 30 decks) may want a bounded read. This is not a failure today, so no AC is added.
- Resume is not offered for lesson practice or test-hook stream drills (out of scope).

## Lessons for the factory (proposals — not applied)
- The spec's A-6 prior rule (at most 9 entries, ascending seats) was wrong for BB re-raise priors, which have 12 entries. It was caught only at build. When a spec invents a validation rule for generated data, require a check against the real generator output.
- SPEC-11 prescribed "press Premium" in a state with no fixed clock. A spec for sweep states should say "answer the shown tier".
