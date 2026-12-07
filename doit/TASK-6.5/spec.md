# Spec: TASK-6.5 — Compare my answer with the chart answer and its also-OK alternative

Status: READY (approved 2026-12-06)
Task: TASK-6.5 · Parent/epic: TASK-6 (Learn from each answer) · Requirements: REQ-021.2, REQ-005.3, REQ-046.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Every answered Advanced card now shows two answer lines in its feedback: "Your answer" with the learner's action and
"Chart" with the chart's action, plus "<action> also OK" for a borderline cell, whatever the learner picked. The
chart action is the legal, displayed answer (`chartAnswer`), so the BB's call against limpers reads Check. The lines
reuse `Feedback`'s existing `lines` `<dl>` (used by Basic since TASK-6.1); measured on the longest card with the
longest reason, the answered screen ends at 535 px of 667, so no layout change beyond placing the lines is needed.

## 2. Scope
- In scope:
  - `src/core/answer/answer.ts`: new pure `chartAnswerText(spot, cell)` → `"Raise"` or `"Raise (Call also OK)"`.
  - `src/ui/AdvancedDrill.tsx`: pass `lines` (Your answer / Chart) to `Feedback`; read the cell once for both the
    lines and the reason.
  - `src/ui/Feedback.tsx`: render the `<dl>` before the reason paragraph (DOM order grade → lines → reason →
    Continue). Nothing else in the component changes.
  - `src/ui/app.css`: in the row layout the lines take their own full-width line under the badge/Continue row, the
    reason under them.
  - Tests: new unit `src/core/answer/chart-answer-text.test.ts`; new acceptance
    `src/ui/AdvancedDrill.compare.test.tsx`.
  - `e2e/layout-sweep.spec.ts` (locked, additive): one new state "Advanced drill feedback with answer lines,
    longest line".
  - README: one or two sentences in the Advanced feedback paragraph.
- Not doing:
  - The chart grid (REQ-021.4, TASK-6.4), Time's up feedback (TASK-6.8), Basic feedback changes (REQ-021.7 is
    already met by TASK-6.1; `BasicDrill.tsx` is not touched).
  - Any change to grading, `chartAnswer`, `answerFor`, the reason text, the grade badge, the answer record or
    storage.
  - Colour, icon or other styling on the answer lines beyond layout (words carry the meaning, A-3).
  - Changing `aria-describedby` order in `Feedback` (stays grade → reason → lines; a locked test pins it).
  - A new e2e spec file, npm script, CI job or slow test (Lean CI rule).
  - Edits to any locked test file other than the additive `e2e/layout-sweep.spec.ts` change.
- Scope budget: files=8, lines=360   (answer.ts ~15; chart-answer-text.test ~70; Feedback.tsx ~10 moved; AdvancedDrill.tsx ~15; app.css ~8; AdvancedDrill.compare.test ~170; layout-sweep +~65; README ~5)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The line labels are the `<dt>` texts `Your answer` and `Chart` with no colon; the value is the `<dd>` (bold), as Basic's `Your pick` / `Hand's tier` | yes | Same component and look as Basic (`src/ui/BasicDrill.tsx:54-57`, `src/ui/app.css:133-145`); a screen reader reads "Your answer, Fold" from the `dt`/`dd` pair; the AC fixes the words, the story text's colon is descriptive | Labels `Your answer:` / `Chart:` (colon in the `dt`) |
| A-2 | Visual and DOM order of the row feedback: badge + Continue row, then the two answer lines, then the reason | yes | Learner first sees what they did vs. the chart, then why; DOM order matches the visual order of the lines and reason (WCAG 1.3.2); locked tests only require the reason after the status and inside the section (`src/ui/AdvancedDrill.reason.test.tsx:85-99`, `src/ui/Feedback.test.tsx:166-185`) | Reason first, lines last (no `Feedback.tsx` change, CSS only) |
| A-3 | The answer lines carry no colour of their own (inherit text colour); no icon for match/mismatch | yes | AC#5 asks for words; the grade badge already gives colour + icon + word (TASK-6.2); fewer contrast risks for axe | Green/red value text with an icon |
| A-4 | `chartAnswerText` lives in `src/core/answer/answer.ts` next to `chartAnswer` and is exported for TASK-6.8 (Time's up feedback shows the chart answer too) | yes | Pure module under the 90% coverage rule; one place builds the "also OK" text | A helper inside `AdvancedDrill.tsx` |

## 3. Current system
- Stack: React 19 + TypeScript, Vite, Vitest (Node and happy-dom), Playwright (Chromium + WebKit, 6 projects), ESLint
  with `--max-warnings 0`, Prettier (`package.json` scripts `test`, `lint`, `typecheck`, `format`, `e2e`).
- `Feedback` (`src/ui/Feedback.tsx:4-19`) already takes `lines: readonly FeedbackLine[]` (`{label, value}`) and renders
  them as `<dl class="feedback-lines" id=…>` with one `<div><dt/><dd/></div>` per line (`:116-125`); Continue's
  `aria-describedby` lists grade id, reason id, lines id (`:75-77`). Today the reason `<p>` renders before the `<dl>`
  (`:111-115`).
- `AdvancedDrill` passes `lines={[]}`, `layout="row"` and `reason={advancedReason(…, readCell(…))}` (`src/ui/AdvancedDrill.tsx:127-140`).
- `chartAnswer(spot, cell)` (`src/core/answer/answer.ts:44-48`) returns the displayed answer and the alternative,
  both mapped through `answerFor` (BB limpers fold/call → check) and with an equal alternative collapsed to null;
  `ANSWER_NAMES` (`:10-15`) gives the words Fold/Check/Call/Raise. `gradeAdvanced` uses the same function
  (`src/core/grade/grade.ts:57-75`), so the lines and the grade can never disagree.
- Chart cells for the ACs (checked with `readCell`, 2026-12-06): LJ unopened KQo `{raise, false, null}`; UTG+1 raise JJ
  `{raise, true, call}`; UTG unopened AJo `{raise, true, fold}`; BB limpers 72o `{call, false, null}`.
- Over all 47 × 169 drillable cells (`DRILLABLE_SPOTS` × `HAND_CLASSES`), `chartAnswer` gives: raise/null 616,
  fold/null 6414, call/null 671, check/null 151, fold/raise 15, raise/fold 18, fold/call 16, call/fold 25,
  raise/call 13, call/raise 2, raise/check 2 (BB limpers raise-also-call → "Raise (Check also OK)"). No borderline
  drillable cell collapses to a null alternative.
- BB limpers action lines never contain "call" (checked over `priorActionFor(BB limpers, createRandom(s))`, s=1…199,
  e.g. "BTN limps, SB completes. You're on the BB."); its reason reads "check" (TASK-6.3); its buttons are Check and
  Raise (`legalAnswers`).
- Row feedback CSS: `src/ui/app.css:158-179` (`.feedback-row` flex row with wrap; `.feedback-row .feedback-reason
  { order: 1; flex-basis: 100% }`). `.feedback-lines` (`:133-145`).
- Fit at 375 × 667, measured 2026-12-06 in Chromium and WebKit (scratch Playwright run with the real `app.css`,
  `#app-root` bottom; card `LAYOUT_FIXTURES['BB re-raise, three limpers']` answered Fold, table hidden, the longest
  reason, lines `Your answer Fold` / `Chart Raise (Call also OK)`, lines at `order:1; flex-basis:100%`, reason
  `order:2`):
  - today (reason only): 491 px; with the answer lines: **535 px — fits, 132 px to spare**; `<dl>` 36 px.
  - at 320 × 667: 610 px (reason wraps to 3 lines) — also fits.
  Identical in both engines. So the layout is decided from the codebase, not asked.
- Layout sweep: `SWEEP_STATES` (`e2e/layout-sweep.spec.ts:188-406`), `longestReason` (`:146-156`),
  `openReasonFixture` (`:158-187`), the state loop with axe, touch targets, horizontal scroll, fit and origin checks
  (`:408-425`). The real-app state "Advanced drill answered" (Raise on the first card) will now show the lines too.
- Locked tests that read the answered Advanced state and still hold: `src/ui/AdvancedDrill.feedback.test.tsx`
  (text-node join must not match `/major/i` — the lines add only action words), `src/ui/AdvancedDrill.reason.test.tsx`
  (reason after status, inside section, in describedby), `src/ui/Feedback.test.tsx` (reason after status; exact
  describedby order unchanged), `src/ui/Feedback.grades.test.tsx`, `src/core/answer/answer.test.ts`,
  `src/core/answer/answer-rules.test.ts` (both locked: new tests go in a new file).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/ui/Feedback.tsx` → `lines` prop and its `<dl>` markup; no new prop.
  - `src/core/answer/answer.ts` → `chartAnswer`, `ANSWER_NAMES` (no new action-word table, no own BB-limpers rule).
  - `src/core/chart/full-ring.ts` → `readCell`.
  - `src/ui/AdvancedDrill.reason.test.tsx:17-80` → mount / click / query helpers and the `DealtAdvancedCard` fixture
    pattern (`makeCard`, `priorActionFor(spot, createRandom(1))`).
  - `e2e/layout-sweep.spec.ts:146-187` → `longestReason` and the reason fixture page pattern.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Keep the TASK-6.3 layout (table hidden once answered); add the two lines as a full-width block between the badge/Continue row and the reason. Measured 535 px on the longest case | Replace the answer row; scrolling feedback panel | Fits with 132 px to spare (section 3); no locked check changes | no (fits; follows the approved TASK-6.3 Q-1 layout) | n/a |
| D-2 | The "also OK" text is part of the Chart line's value: `Chart` → `Raise (Call also OK)` | Value `Raise, Call also OK`; a separate `<p>` "Call also OK" under the lines (new `Feedback` prop); a third `<dl>` row (cannot read "Call also OK") | Reuses `lines` unchanged; one line pairs the chart answer and its alternative; parentheses read naturally by screen readers | yes (user-visible text) | Q-1 (auto-accepted recommended) |

## 5. Design

### Files to create / modify
- `src/core/answer/answer.ts` — modify: add `chartAnswerText`.
- `src/core/answer/chart-answer-text.test.ts` — create: SPEC-06.
- `src/ui/AdvancedDrill.tsx` — modify: answer lines to `Feedback`.
- `src/ui/Feedback.tsx` — modify: render the lines `<dl>` before the reason `<p>`.
- `src/ui/app.css` — modify: row-layout placement of `.feedback-lines` and `.feedback-reason`.
- `src/ui/AdvancedDrill.compare.test.tsx` — create: SPEC-01 … SPEC-05.
- `e2e/layout-sweep.spec.ts` — modify (locked, additive): SPEC-07.
- `README.md` — modify: SPEC-09.

### Locked files this story must change (orchestrator unlocks under each owner, with the reason)
| File | Owner(s) (locked by) | Change | Test count |
|---|---|---|---|
| `e2e/layout-sweep.spec.ts` | TASK-2.1, TASK-2.7, TASK-2.9, TASK-3.1, TASK-4.1, TASK-5.8, TASK-6.1, TASK-6.2, TASK-6.3 | Additive only: one new `SWEEP_STATES` entry "Advanced drill feedback with answer lines, longest line", its fixture helper and the `chartAnswerText` import. No existing state, helper, probe or assertion is removed or loosened | 18 states → 19 (+6 generated tests) |
- Unchanged and must still pass: every other locked file, in particular those listed at the end of section 3.

### Components, interfaces and data
- `src/core/answer/answer.ts`
  ```ts
  /**
   * The chart answer as feedback text (REQ-021.2, REQ-005.3): ANSWER_NAMES of chartAnswer(spot, cell).answer, plus
   * " (<Alternative> also OK)" when chartAnswer gives a non-null alternative.
   * e.g. "Raise", "Raise (Call also OK)", BB limpers call → "Check".
   */
  export function chartAnswerText(spot: SpotId, cell: ChartCell): string;
  ```
- `src/ui/AdvancedDrill.tsx` (`AdvancedDrill` render, when `grade !== undefined`):
  ```ts
  const cell = readCell(drill.card.spot.seat, drill.card.spot.situation, drill.card.hand);
  lines = [
    { label: 'Your answer', value: ANSWER_NAMES[pick] },
    { label: 'Chart', value: chartAnswerText(drill.card.spot, cell) },
  ];
  reason = advancedReason(drill.card.spot, drill.card.hand, cell);
  ```
  `pick` is always defined when `grade` is (both set together in `answer`).
- `src/ui/Feedback.tsx`: JSX order becomes status `<p>` → `<dl>` (when lines) → reason `<p>` (when reason) →
  Continue. Ids, `aria-describedby` (grade, reason, lines), classes and handlers unchanged. Resulting Advanced
  markup:
  ```html
  <section class="feedback feedback-row" aria-label="Feedback">
    <p class="feedback-grade" id=":g:" role="status" data-grade="acceptable"><svg …/>Acceptable</p>
    <dl class="feedback-lines" id=":l:">
      <div><dt>Your answer</dt><dd>Fold</dd></div>
      <div><dt>Chart</dt><dd>Raise (Fold also OK)</dd></div>
    </dl>
    <p class="feedback-reason" id=":r:" data-part="reason">Unopened pot in UTG (Early), raise with ace-jack offsuit.</p>
    <button type="button" class="feedback-continue" aria-describedby=":g: :r: :l:">Continue</button>
  </section>
  ```
- `src/ui/app.css`:
  - `.feedback-row .feedback-lines { order: 1; flex-basis: 100%; }`
  - `.feedback-row .feedback-reason { order: 2; flex-basis: 100%; }` (was `order: 1`). These are exactly the rules
    behind the 535 px measurement. Stacked layout (Basic) unchanged.

### Rules and algorithms
- `chartAnswerText`: `{answer, alternative} = chartAnswer(spot, cell)`; `alternative === null` →
  `ANSWER_NAMES[answer]`; else `` `${ANSWER_NAMES[answer]} (${ANSWER_NAMES[alternative]} also OK)` ``.
- Worked examples (bundled chart):
  | Spot | Hand | Cell | Chart text |
  |---|---|---|---|
  | LJ unopened | KQo | raise | `Raise` |
  | UTG+1 raise | JJ | raise, also call | `Raise (Call also OK)` |
  | UTG unopened | AJo | raise, also fold | `Raise (Fold also OK)` |
  | BB limpers | 72o | call | `Check` |
  | BB limpers | a raise-also-call hand (2 exist) | raise, also call | `Raise (Check also OK)` |
- The "also OK" text depends only on the cell, never on the pick (story text: "whatever the learner answered").

### Error handling and configuration
- `chartAnswerText` has no error paths of its own (inputs are a `SpotId` and a decoded `ChartCell`). `readCell` errors
  cannot occur for dealt cards. No settings, scripts or storage changes.

## 6. Behaviour specification

Test conventions: `src/ui/AdvancedDrill.compare.test.tsx` starts with `// @vitest-environment happy-dom` and copies the
mount / click helpers of `src/ui/AdvancedDrill.reason.test.tsx:17-45`. It mounts `<AdvancedDrill seed={3}
card={C} />` with a fixed card `C = {spot, hand, cards, prior: priorActionFor(spot, createRandom(1))}` and clicks the
answer button whose text is the named action. "Feedback" is `section[aria-label="Feedback"]`; "lines" are the
`[dt, dd]` text pairs of `dl.feedback-lines` inside Feedback. Cards: KQo = `makeCard(11,3), makeCard(10,2)`;
JJ = `makeCard(9,3), makeCard(9,2)`; AJo = `makeCard(12,3), makeCard(9,2)`; 72o = `makeCard(5,3), makeCard(0,2)`.
One `it` per SPEC item, loops inside.

### SPEC-01: KQo in LJ unopened answered Call shows Call vs Raise and no "also OK"
- Verifies: AC#1
- Behaviour: Given the card KQo in `{seat:'LJ', situation:'unopened'}` (precondition: `readCell` gives
  `{action:'raise', borderline:false}`), When the learner clicks Call, Then the lines are exactly
  `[['Your answer','Call'],['Chart','Raise']]` and Feedback's `textContent` does not contain `also OK`.
- Verification: acceptance `src/ui/AdvancedDrill.compare.test.tsx::KQo in LJ unopened answered Call shows Your answer Call, Chart Raise and no also OK`

### SPEC-02: JJ in UTG+1 facing a raise shows "Call also OK" whatever was answered
- Verifies: AC#2
- Behaviour: Given the card JJ in `{seat:'UTG+1', situation:'raise'}` (precondition: cell
  `{action:'raise', borderline:true, alternative:'call'}`), When the learner clicks Raise, Then the lines are exactly
  `[['Your answer','Raise'],['Chart','Raise (Call also OK)']]` and Feedback's text contains `Call also OK` exactly
  once. And after remounting the same card and clicking Fold, the lines are
  `[['Your answer','Fold'],['Chart','Raise (Call also OK)']]`.
- Verification: acceptance `src/ui/AdvancedDrill.compare.test.tsx::JJ in UTG+1 facing a raise shows Chart Raise and Call also OK whatever was answered`

### SPEC-03: AJo in UTG unopened answered Fold shows "Fold also OK"
- Verifies: AC#3
- Behaviour: Given the card AJo in `{seat:'UTG', situation:'unopened'}` (precondition: cell
  `{action:'raise', borderline:true, alternative:'fold'}`), When the learner clicks Fold, Then the lines are exactly
  `[['Your answer','Fold'],['Chart','Raise (Fold also OK)']]`.
- Verification: acceptance `src/ui/AdvancedDrill.compare.test.tsx::AJo in UTG unopened answered Fold shows Your answer Fold, Chart Raise and Fold also OK`

### SPEC-04: 72o in BB limpers shows the chart's call as Check and never the word Call
- Verifies: AC#4
- Behaviour: Given the card 72o in `{seat:'BB', situation:'limpers'}` (precondition: cell `{action:'call'}`), When
  the learner clicks Raise, Then the lines are exactly `[['Your answer','Raise'],['Chart','Check']]`, and the whole
  mounted screen's `textContent` does not match `/\bcall/i` (Feedback, reason, action line and buttons included).
- Verification: acceptance `src/ui/AdvancedDrill.compare.test.tsx::72o in BB limpers answered Raise shows Chart Check and the word Call nowhere`

### SPEC-05: the answers are words, in order, and part of what a screen reader hears with Continue
- Verifies: AC#5
- Behaviour: Given each of the four cards and picks of SPEC-01 … SPEC-04, When answered, Then: `dl.feedback-lines` is
  inside Feedback, follows the status and precedes the reason in document order; every `dd` text matches
  `/^(Fold|Check|Call|Raise)( \((Fold|Check|Call|Raise) also OK\))?$/`; no `dt`/`dd` has a `style` attribute or a
  `data-grade` attribute; and Continue's `aria-describedby` split on spaces contains the `dl`'s id (alongside the
  status id and the reason id).
- Verification: acceptance `src/ui/AdvancedDrill.compare.test.tsx::the answer lines are action words after the grade and before the reason and describe Continue`

### SPEC-06: chartAnswerText for every drillable cell
- Verifies: AC#1, AC#2, AC#3, AC#4, DoD#3
- Behaviour: Given every spot of `DRILLABLE_SPOTS` × every hand of `HAND_CLASSES` with `readCell`, When
  `chartAnswerText(spot, cell)` is built, Then with `{answer, alternative} = chartAnswer(spot, cell)` it equals
  `ANSWER_NAMES[answer]` if `alternative === null`, else `` `${ANSWER_NAMES[answer]} (${ANSWER_NAMES[alternative]} also OK)` ``;
  it contains `also OK` exactly when `cell.borderline` is true; in BB limpers it never contains `Call` or `Fold`;
  the five worked examples of section 5 hold exactly (the BB limpers raise-also-call case found by loop gives
  `Raise (Check also OK)`); and the counts of texts containing `also OK` is 91 (15+18+16+25+13+2+2).
- Verification: unit `src/core/answer/chart-answer-text.test.ts::chartAnswerText names the chart answer and its also-OK alternative for every drillable cell`

### SPEC-07: the Advanced feedback with answer lines passes the layout sweep
- Verifies: AC#5, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: In `e2e/layout-sweep.spec.ts` a new state "Advanced drill feedback with answer lines, longest line"
  (`drillCard: true`): `open` sets a fixture page with the back link, `AdvancedCardView` for
  `LAYOUT_FIXTURES['BB re-raise, three limpers']` with `pick: 'fold'`, and `<Feedback grade={{grade:'wrong',
  major:true}} layout="row" reason={longestReason()} lines={[{label:'Your answer', value:'Fold'}, {label:'Chart',
  value: L}]} onContinue={() => {}} />` where `L` is the first longest `chartAnswerText` over `DRILLABLE_SPOTS` ×
  `HAND_CLASSES` (contains `also OK`); waits until the status, Continue, the reason and `dl.feedback-lines` are
  visible. Its `check` asserts the table count is 0, then adds `html { filter: grayscale(1) }` and asserts the `dl`
  shows the texts `Your answer`, `Fold`, `Chart` and `L` (visible). When the sweep runs in all 6 projects, Then it
  passes axe with 0 violations, every visible control (back link, answer buttons, Continue) is ≥ 44 × 44 CSS px,
  there is no horizontal scroll at 320–1440 px, the page fits 375 × 667 without vertical scroll (measured 535 px),
  and no request goes to another origin.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Advanced drill feedback with answer lines, longest line passes the layout sweep`

### SPEC-08: the project gates stay green
- Verifies: DoD#1, DoD#2, DoD#3, DoD#6
- Behaviour: When CI's commands run, Then lint (ESLint `--max-warnings 0`, incl. the pure-module rule on
  `src/core/**`), typecheck, Prettier check, all Vitest tests with coverage (pure ≥ 90% lines, overall ≥ 70%) and
  all Playwright tests pass; no new `fetch`/URL to another origin is added (`git diff` adds no `http` URL in `src/`).
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e`

### SPEC-09: README describes the answer lines
- Verifies: DoD#7
- Behaviour: Given the README's Advanced feedback paragraph (`README.md:108-119`), Then it states that the feedback
  shows "Your answer" and "Chart" lines built with `chartAnswerText` in `src/core/answer/answer.ts`, that a
  borderline cell adds "<action> also OK", and gives the example `Raise (Call also OK)`.
- Verification: command `grep -q "chartAnswerText" README.md && grep -q "Raise (Call also OK)" README.md`

## 7. Edge cases
- Non-borderline cell: no "also OK" — SPEC-01, SPEC-06.
- Borderline, learner picked the main action / the alternative / the third action — SPEC-02, SPEC-03.
- BB limpers call → Check; BB limpers raise-also-call → "Raise (Check also OK)"; a borderline alternative equal to
  the main answer after mapping collapses to none (`chartAnswer`; none exist in the bundled drillable cells) —
  SPEC-04, SPEC-06.
- Narrow 320 px: lines and reason wrap with no horizontal scroll — SPEC-07.
- Empty / invalid input, concurrency, storage, network: N/A — pure text from a dealt card; no I/O.
- Continue then next card: `Feedback` unmounts on Continue (unchanged, covered by locked
  `src/ui/AdvancedDrill.feedback.test.tsx`); the lines are recomputed from the shown card on each answer.

## 8. Security considerations
- No untrusted input: spot, hand and cell come from the bundled chart; text is rendered by React (escaped).
- No authn/authz, secrets, logs, new dependencies, randomness or network requests (SPEC-07 origin check).

## 9. Non-functional
- Fit 375 × 667: 535 px on the longest line + longest chart text + longest reason (SPEC-07 enforces ≤ 667).
- Accessibility: WCAG 2.1 AA via axe (SPEC-07); text, not colour (SPEC-05, SPEC-07 greyscale).
- Test cost: +6 Vitest tests in `npm test` (the 7,943-cell loop is fast pure code, ~ms), +6 sweep tests. No slow
  tests.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview`, open `http://localhost:4173/limitflash/`, choose "Advanced drill", tap an answer and read "Your answer" and "Chart" under the grade badge; also `npm run e2e -- e2e/layout-sweep.spec.ts`
- New tests (path → SPEC ids):
  - `src/ui/AdvancedDrill.compare.test.tsx` → SPEC-01, SPEC-02, SPEC-03, SPEC-04, SPEC-05 (acceptance)
  - `src/core/answer/chart-answer-text.test.ts` → SPEC-06 (unit)
  - `e2e/layout-sweep.spec.ts` → SPEC-07 (registration; locked, additive change)
- End-to-end scenario for the Judge: preview the build at 375 × 667, open Advanced drill, answer cards until one
  shows "also OK" (or run the sweep state); check the grade row, then "Your answer <pick>", "Chart <action>"
  (with "(<alt> also OK)" on borderline cells), then the reason, all without scrolling; on a BB-vs-limpers card the
  chart reads Check.
- Orchestrator-only steps (not for the builder): `e2e/layout-sweep.spec.ts` is already unlocked under all 9 owners
  listed in section 5 (per Q-1, noted on each owner); it re-locks at the next green gate.

## 11. Open questions
- None. Q-1 answered (recommended: "Raise (Call also OK)" inside the Chart line value, D-2).

## 12. Clarifications log
See `doit/TASK-6.5/qa.md`.
