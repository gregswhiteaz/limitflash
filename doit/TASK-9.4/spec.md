# Spec: TASK-9.4 — See how well I recall cards I once missed

Status: READY (approved 2026-12-07)
Task: TASK-9.4 · Parent/epic: TASK-9 (Track mastery and rank) · Requirements: REQ-030.7, REQ-030.9, REQ-014.3, REQ-009 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
A new pure module computes "Missed-card recall". It looks at the first review of each card after a Wrong answer
and returns an `Accuracy` over those reviews. Progress shows this figure with its review count, the 80% target, and
a "Target met" or "Below target" mark. The figure is derived from the stored history, so nothing new is stored.

## 2. Scope
- In scope:
  - New `src/core/recall/recall.ts`: `missedCardRecall`, `recallTargetMark`, `reviewsText`, `RECALL_TARGET_PERCENT`.
  - `src/ui/Progress.tsx`: a "Missed-card recall" section between the Mastery table and Levels.
  - Tests: a new pure acceptance file, a new unit file and a new Progress acceptance file (happy-dom).
  - `e2e/layout-sweep.spec.ts`: an additive assertion in the existing state "Progress with seeded history".
  - README: the Progress paragraph.
- Not doing (owner in brackets):
  - Last-30-decks chart and totals [REQ-030.4/.5, other E09 stories]. Focus mode UI [TASK-9.11 and later].
  - Any change to `accuracy.ts`, `counted-answers.ts`, `schedule.ts`, `mastery.ts`, `rank.ts`, the record format,
    storage, dependencies, npm scripts or CI. No new e2e file and no new sweep state.
  - Any edit to the locked `src/ui/Progress.acceptance.test.tsx` [TASK-9.1], `src/ui/Progress.rank.acceptance.test.tsx`
    [TASK-9.2] or `src/ui/Progress.casino-ready.acceptance.test.tsx` [TASK-9.3]. None of them needs one (§10).
- Scope budget: files=7, lines=450

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Card identity is `cardKey(hand, spot)` (`src/core/schedule/schedule.ts:38-40`), which is the Leitner schedule's key. `mode` is not part of the key. A Basic answer and a lesson answer with `spot: null` on the same hand are the same card (AC#8). A lesson answer with a spot is the same card as the Advanced card with that hand and spot. | yes | The task says a card is a hand class (Basic) or hand + spot (Advanced). The schedule already uses this key (REQ-024.4). | Key by mode + hand + spot. |
| A-2 | Focus records (`mode: 'focus'`) are drill answers. They count as Wrong events and as reviews. Only retry records (neither) and lesson records (Wrong events only) are special. | yes | The description lists only retry and lesson as exceptions. No Focus UI ships yet. | Exclude Focus until TASK-9.11. |
| A-3 | "In time order" means the array order of `StoredAnswersContext`, which is oldest first (`src/ui/stored-answers.ts:4`). The history is not re-sorted by `answeredAt`. | yes | Mastery and rank read the same order. | Stable sort by `answeredAt`. |
| A-4 | A Wrong is `timedOut === true \|\| grade === 'wrong'`, the same test as `accuracyOf` (`src/core/accuracy/accuracy.ts:28`). "Target met" uses `meetsPercent(acc, 80)` (`src/core/rank/rank.ts:157-159`), which compares the raw ratio. | yes | Reuses the shipped rules. | — |
| A-5 | Sweep: no new state. The existing state "Progress with seeded history" (`e2e/layout-sweep.spec.ts:1522-1555`) gets 3 extra `expect`s in its `check`. Its history (10 timed-out AA BB-limpers answers on one card) gives "0.0% (0 Acceptable)", "9 reviews" and "Below target". The section has no control, so the 44 px check is unaffected. | yes | Lean CI: one sweep, and the change is additive. | Append a new sweep state. |

## 3. Current system
- React 19 + Vite + TS, tested with vitest (happy-dom per file). `npm test` = `vitest run --coverage`. Coverage:
  `src/core/**` ≥ 90% lines, overall ≥ 70%.
- Progress (`src/ui/Progress.tsx:10-56`): h1, two notices, Rank, Mastery table (`tr[data-category]`), Levels list.
  Figures are memoized per `answers` (`:12-14`). There are no targets on Progress yet, so REQ-030.9 is the first.
- Accuracy: `accuracyOf` (`accuracy.ts:23-45`), `formatAccuracy` → "50.0% (0 Acceptable)", "— (0 Acceptable)" at zero
  (`:48-65`). The deck summary uses `formatAccuracy` unconditionally (`src/ui/deck-view.tsx:75`).
- Retry flag: `AnswerRecord.retry` (`src/core/record/answer-record.ts:56`). `isCounted` drops retry and lesson
  records (`src/core/record/counted-answers.ts:9-11`), and its comment says recall reads the full history (`:14-15`).
  Recall can't use `countedAnswers`, because lesson Wrongs must count.
- Time-outs are stored as `grade: 'wrong', timedOut: true` (`answer-record.ts:51`).
- A Basic Acceptable needs a boundary hand answered one tier off (`src/core/grade/grade.ts:52-58`, `boundaryHands()`).
- Locked tests that touch Progress:
  - `Progress.acceptance.test.tsx` reads `tr[data-category]` rows and uses `toContain` on the notices.
  - `Progress.rank.acceptance.test.tsx:134-143,202` checks one h1, rank before the Mastery h2, and 12
    `tr[data-category]`.
  - `Progress.casino-ready…` reads `strong[data-part="rank"]` only.
  - A new section after the Mastery table with no `tr[data-category]` breaks none of them.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/schedule/schedule.ts:38` `cardKey` → card identity.
  - `src/core/accuracy/accuracy.ts` `accuracyOf`, `formatAccuracy` → the figure and its text.
  - `src/core/rank/rank.ts:157` `meetsPercent` → the target test.
  - `src/ui/Progress.rank.acceptance.test.tsx:40-115` → copy the `mount`/`cardsOf`/`record` helpers into the new UI
    test. A locked file can't be imported from.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Track one pending flag per card key (Set). A non-lesson, non-retry answer of a pending card is a review and clears the flag. Any non-retry Wrong (lesson included) then sets it. So one answer is at most one review. | One pending count per Wrong event, which double-counts one review | Matches every AC. See Q-2. | yes | Approved by Q-2 (auto-accepted, recommended) |
| D-2 | Text and placement of the section (§5). | Table row in Mastery; a section above Mastery | See Q-1. | yes | Approved by Q-1 (auto-accepted, recommended) |

## 5. Design

### Files to create / modify
- `src/core/recall/recall.ts` — new: recall rule, target mark, reviews text
- `src/core/recall/recall.acceptance.test.ts` — new: AC#1–AC#8 on the pure function
- `src/core/recall/recall.test.ts` — new: unit edges
- `src/ui/Progress.tsx` — Missed-card recall section
- `src/ui/Progress.recall.acceptance.test.tsx` — new (happy-dom): AC#1, AC#2, AC#7 on Progress
- `e2e/layout-sweep.spec.ts` — additive: 3 `expect`s in the "Progress with seeded history" `check` (A-5)
- `README.md` — Progress paragraph (`README.md:219-233`)

### Components, interfaces and data
```ts
// src/core/recall/recall.ts — REQ-030.7, REQ-030.9, REQ-014.3
export const RECALL_TARGET_PERCENT = 80;
/** One answer as recall reads it. An AnswerRecord fits. */
export interface RecallAnswer extends GradedAnswer {
  readonly mode: string;
  readonly hand: HandClass;
  readonly spot: SpotId | null;
  readonly retry?: boolean;
}
/** Accuracy over the first reviews of missed cards; answered = number of reviews. Pure; history oldest first. */
export function missedCardRecall(history: Iterable<RecallAnswer>): Accuracy;
/** 'Target met' | 'Below target'; null when acc.answered === 0. */
export function recallTargetMark(acc: Accuracy): 'Target met' | 'Below target' | null;
/** "0 reviews", "1 review", "2 reviews". */
export function reviewsText(reviews: number): string;
```
Progress markup is inserted after `</table>` and before `<h2>Levels</h2>` (Q-1 recommended):
```tsx
<h2>Missed-card recall</h2>
<p>Accuracy on the first review of each card after you answered it Wrong.</p>
<p>
  <strong data-part="recall">{formatAccuracy(recall)}</strong> based on{' '}
  <span data-part="recall-reviews">{reviewsText(recall.answered)}</span>
</p>
<p data-part="recall-target">
  Target: {RECALL_TARGET_PERCENT}%{mark !== null && <>. <strong data-part="recall-mark">{mark}</strong></>}
</p>
```
- `recall` is `useMemo(() => missedCardRecall(answers), [answers])`.

### Rules and algorithms
```
pending = Set<string>; reviews = []
for a of history (in order):
  if a.retry === true: continue                        // neither event nor review
  key = cardKey(a.hand, a.spot)
  if a.mode !== 'lesson' && pending.has(key): reviews.push(a); pending.delete(key)
  if a.timedOut === true || a.grade === 'wrong': pending.add(key)
return accuracyOf(reviews)
```
Worked check of every AC (C = Correct, A = Acceptable, W = Wrong, r = retry, L = lesson):
- AC#1: AKo W,C → review C. 72o W,W → review W. Result: 1/2 = "50.0% (0 Acceptable)", 2 reviews. ✓
- AC#2: W, rC (skipped) → 0 reviews, "—". ✓
- AC#3: W,C,C → only the first C is a review (the flag is cleared). 1 review. ✓
- AC#4: W,W,C → the 2nd W is review 1 (wrong) and sets the flag again. C is review 2. 1/2 = "50.0%". ✓
- AC#5: `adv:LJ:unopened:KQo` ≠ `adv:CO:unopened:KQo` → 0 reviews. ✓
- AC#6: card 1 W → A. Card 2 time-out → C. (1+1)/2 = "100.0% (1 Acceptable)", 2 reviews. ✓
- AC#7: 8/10 → ratio 0.8 ≥ 0.8 → "80.0%", "Target met". 7/10 → "70.0%", "Below target". 0 → "—", mark null. ✓
- AC#8: L-W (flag set), L-C (lesson: not a review, not Wrong), Basic W (review, wrong; sets the flag again) →
  0/1 = "0.0%", 1 review. ✓ This works only because A-1 keys lesson `spot: null` and Basic on the same `basic:AKo`.
- Q-2 case: W, L-W, C → D-1 gives 1 review (C). The per-event reading would give 2.

### Error handling and configuration
- `accuracyOf` throws `RangeError('Unknown grade …')` on a bad grade. That can't happen for validated stored records.
  `cardKey` never throws.

## 6. Behaviour specification
The pure tests use hand-built `RecallAnswer`s (`grade`, `mode`, `hand`, `spot`, optional `retry`/`timedOut`).

### SPEC-01: Two missed cards, one recalled
- Verifies: AC#1, DoD#1
- Behaviour: Given Basic AKo W, 72o W, AKo C, 72o W, When `missedCardRecall` runs, Then it returns `answered 2,
  correct 1, acceptable 0`, `formatAccuracy` gives "50.0% (0 Acceptable)" and `reviewsText` gives "2 reviews".
- Verification: acceptance `src/core/recall/recall.acceptance.test.ts::a recalled and a re-missed card give 50.0% over 2 reviews`

### SPEC-02: Retry answers are neither events nor reviews
- Verifies: AC#2, DoD#1
- Behaviour: Given Basic AKo W then AKo C with `retry: true`, When recall runs, Then `answered` is 0 and
  `formatPercent` is "—". Given only a retry-flagged W followed by a plain C, Then `answered` is still 0.
- Verification: acceptance `src/core/recall/recall.acceptance.test.ts::a retry card answered Correct is not a review`

### SPEC-03: Only the first answer after a Wrong is a review
- Verifies: AC#3, AC#4, DoD#1
- Behaviour: Given W, C, C on one card, Then `answered` is 1 (correct 1). Given W, W, C on one card, Then
  `answered` is 2, correct 1, and the percent is "50.0%".
- Verification: acceptance `src/core/recall/recall.acceptance.test.ts::the next answer after each Wrong is its first review`

### SPEC-04: A different spot is a different card
- Verifies: AC#5, DoD#1
- Behaviour: Given Advanced KQo in LJ unopened W, then KQo in CO unopened C, Then `answered` is 0.
- Verification: acceptance `src/core/recall/recall.acceptance.test.ts::the same hand in another spot is another card`

### SPEC-05: Acceptable reviews and time-outs
- Verifies: AC#6, DoD#1
- Behaviour: Given card X W then X Acceptable, and card Y timed out (`grade: 'wrong', timedOut: true`) then Y C, Then
  the result is `answered 2, acceptable 1` and reads "100.0% (1 Acceptable)".
- Verification: acceptance `src/core/recall/recall.acceptance.test.ts::an Acceptable review and a timed-out card count`

### SPEC-06: Target mark at 80%
- Verifies: AC#7, DoD#1
- Behaviour: Given 10 distinct cards, each W and then reviewed with 8 C and 2 W, Then the result reads "80.0%" and
  `recallTargetMark` is "Target met". With 7 C and 3 W, Then it reads "70.0%" and the mark is "Below target". For
  `[]`, Then it reads "—" and the mark is `null`. `RECALL_TARGET_PERCENT` is 80.
- Verification: acceptance `src/core/recall/recall.acceptance.test.ts::the 80% target is met at 8 of 10 reviews`

### SPEC-07: Lesson Wrongs count, lesson answers never review
- Verifies: AC#8, DoD#1
- Behaviour: Given AKo `mode: 'lesson', spot: null` W, then lesson C, then Basic AKo W, Then the result is `answered
  1, correct 0` and reads "0.0%". Given an Advanced lesson W in a spot followed by an Advanced C in the same spot,
  Then `answered` is 1 and `correct` is 1.
- Verification: acceptance `src/core/recall/recall.acceptance.test.ts::a lesson Wrong counts and its review is the next drill answer`

### SPEC-08: Unit edges
- Verifies: DoD#1, DoD#3
- Behaviour: Given hand-built histories, When the recall functions run, Then:
  - `reviewsText(0|1|2)` gives "0 reviews" / "1 review" / "2 reviews".
  - A Focus W followed by an Advanced C on the same hand and spot is 1 review (A-2).
  - D-1: W, lesson W, C on one card is 1 review.
  - A Wrong with no later answer is no review. An empty history gives `ratio null`.
  - The input array is not mutated, and a generator input works.
  - `recallTargetMark` at 4/5 (0.8 exactly) is "Target met". At 79/100 it is "Below target".
- Verification: unit `src/core/recall/recall.test.ts::recall edges, reviews text and target mark`

### SPEC-09: Progress shows the figure, count and target
- Verifies: AC#1, AC#2, AC#7, DoD#1
- Behaviour: Given `<Progress />` inside `StoredAnswersContext` with records built by `buildAnswerRecord`
  (grade asserted), all of the following hold:
  - For the AC#1 history: `strong[data-part="recall"]` is "50.0% (0 Acceptable)", `[data-part="recall-reviews"]` is
    "2 reviews", and `[data-part="recall-target"]` is "Target: 80%. Below target".
  - For 8 of 10 recalled: the figure is "80.0% (0 Acceptable)" and the mark is "Target met".
  - For the AC#2 history (W then retry C): the figure is "— (0 Acceptable)", the count is "0 reviews", the target
    text is exactly "Target: 80%", and there is no `[data-part="recall-mark"]`.
  - An h2 "Missed-card recall" follows the Mastery table and precedes the h2 "Levels".
- Verification: acceptance `src/ui/Progress.recall.acceptance.test.tsx::Progress shows missed-card recall with its reviews and 80% target`

### SPEC-10: Layout sweep, axe, touch targets, origins
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given the built app, When the existing state "Progress with seeded history" runs, Then axe reports 0
  violations, only the app origin is requested, there is no horizontal scroll at 320–1440 px and controls are
  ≥ 44×44. The added check passes: `[data-part="recall"]` = "0.0% (0 Acceptable)", `[data-part="recall-reviews"]` =
  "9 reviews", `[data-part="recall-mark"]` = "Below target".
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "Progress with seeded history"`

### SPEC-11: Quality gates and locked tests
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: When the suite, lint and typecheck run, Then all pass with 0 warnings and coverage holds. The three
  locked Progress acceptance files are byte-identical and pass.
- Verification: command `npm test && npm run lint && npm run typecheck`

### SPEC-12: README documents recall
- Verifies: DoD#7
- Behaviour: The README Progress paragraph describes "Missed-card recall":
  - what counts as a review, and that retry answers are left out and lesson Wrongs count;
  - the review count;
  - the 80% target with "Target met" / "Below target";
  - "—" with no mark at 0 reviews.
- Verification: command `grep -n "Missed-card recall" README.md`

## 7. Edge cases
- Empty history and a Wrong with no later answer (SPEC-06, SPEC-08). Exactly 80% (SPEC-06, SPEC-08).
- Retry records (SPEC-02). Lesson records as events and non-reviews (SPEC-07). Wrongs stacked before a review
  (SPEC-03, SPEC-08 / Q-2). Same hand in another spot (SPEC-04). Time-out (SPEC-05). Focus (SPEC-08).
- Corrupt records: N/A. StorageGate validates them. Concurrency: N/A, because this is a read-only derivation.

## 8. Security considerations
N/A. No new input, request, storage, dependency or randomness. The input is the validated stored history, and React
escapes the text.

## 9. Non-functional
`missedCardRecall` is O(n) with one Set, memoized per `answers` array on Progress. No heavy loops, so no test needs
the `}, 30_000);` timeout.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then open Home → Progress ("Missed-card recall" section under Mastery)
- New tests:
  - `src/core/recall/recall.acceptance.test.ts` → SPEC-01–07
  - `src/core/recall/recall.test.ts` → SPEC-08
  - `src/ui/Progress.recall.acceptance.test.tsx` → SPEC-09
- Re-pins:
  - Locked `Progress.acceptance.test.tsx` [TASK-9.1], `Progress.rank.acceptance.test.tsx` [TASK-9.2] and
    `Progress.casino-ready.acceptance.test.tsx` [TASK-9.3]: none (§3). If one fails, the builder stops and
    reports it.
  - `e2e/layout-sweep.spec.ts` (locked by the sweep owners; this state is owned by TASK-9.1): additive only. Append 3
    `expect`s to the `check` of "Progress with seeded history". No existing line is changed or removed. Unlock with
    `doit.py unlock TASK-9.4 e2e/layout-sweep.spec.ts --reason "additive recall check (A-5)"`.
- Slow checks: none added. No new e2e file.
- End-to-end scenario for the Judge:
  - Run `npm test -- src/core/recall src/ui/Progress.recall`.
  - Run `npm run dev` and open Progress on a fresh install. It shows "Missed-card recall", "— (0 Acceptable) based
    on 0 reviews" and "Target: 80%" with no mark.
  - Play a Basic deck and miss a card. After a later non-retry answer of that card, the count reads "1 review".

## 11. Open questions
None — Q-1..Q-2 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-9.4/qa.md`.
