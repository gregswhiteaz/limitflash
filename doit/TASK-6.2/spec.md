# Spec: TASK-6.2 — See the grade of an Advanced answer with colour, icon and Major flag

Status: READY (approved 2026-12-06)
Task: TASK-6.2 · Parent/epic: TASK-6 (Learn from each answer) · Requirements: REQ-021.1, REQ-021.6, REQ-046.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1; palette source REQ-050.1) · Dream: limit-flash

## 1. Summary
An Advanced answer now gets feedback, and every grade (Basic and Advanced) gets a visual grade. The shared
`Feedback` component's grade line becomes a grade badge: the unchanged grade text (`Correct`, `Acceptable`, `Wrong`,
`Wrong — Major`) plus a colour and an inline-SVG icon per grade, the icon carrying a text alternative. After an
Advanced pick the answered card stays on screen with the picked button marked (TASK-5.10), and the feedback appears
below it; Continue, a tap on the feedback, or Enter or Space deals the next Advanced card from the screen's seeded
stream. Nothing advances on a timer.

## 2. Scope
- In scope:
  - `src/ui/Feedback.tsx`: grade badge (`data-grade`, colour via CSS, icon with a text alternative), a `layout` prop
    (`'stacked'` default = today's Basic layout; `'row'` = badge and Continue in one row for Advanced), no `<dl>` when
    `lines` is empty.
  - `src/ui/AdvancedDrill.tsx`: one seeded stream per screen open; after a pick render `Feedback` (row layout, no
    lines) below the answered card; Continue deals the next card with `dealLevelCard`; the answer timer restarts per card.
  - `src/ui/app.css`: grade colours and badge, row layout.
  - Tests: new acceptance `src/ui/AdvancedDrill.feedback.test.tsx`, new acceptance `src/ui/Feedback.grades.test.tsx`;
    one unit test added to each of `src/ui/Feedback.test.tsx` and `src/ui/AdvancedDrill.answer-rules.test.tsx`.
  - `e2e/layout-sweep.spec.ts`: the existing state "Advanced drill answered" also waits for the feedback; one new state
    "Advanced drill feedback, longest line" whose `check` covers every grade on both layouts in greyscale.
  - README: Advanced feedback and the grade badge.
- Not doing:
  - "Your answer" / "Chart answer" / "also OK" lines (TASK-6.5), the reason (TASK-6.3, TASK-6.6), chart grids
    (TASK-6.4, TASK-6.7), Time's up (TASK-6.8), motion (TASK-6.9), keyboard answer shortcuts (TASK-5.12, TASK-4.4).
  - The app-wide TLH palette, background, font and token file (TASK-2.15). Only the three grade colours are added.
  - Storing answer records or decks (TASK-7.x); `onAnswered` stays a hand-off.
  - Any change to the grade text strings, `src/core/**`, `BasicDrill.tsx`, `AdvancedCardView`'s markup, the locked
    TASK-4.1/TASK-5.x/TASK-6.1 test files other than `e2e/layout-sweep.spec.ts` (section 5, "Locked files").
  - A new e2e spec file, npm script, CI job or slow test (A-4). No real-time waits (AC#6 uses fake timers).
- Scope budget: files=9, lines=720   (Feedback.tsx ~55; AdvancedDrill.tsx ~40; app.css ~50; AdvancedDrill.feedback.test ~240; Feedback.grades.test ~130; Feedback.test +~45; answer-rules.test +~45; layout-sweep +~100; README ~12)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The Advanced screen keeps one `Random` stream per open: `createRandom(seed ?? clockSeed())`. The first card is the `card` test hook if given, else the stream's first `dealLevelCard`; each Continue deals the stream's next `dealLevelCard(random, unlockedLevels(answers))`, reading the stored answers from context at that moment, in the event handler (never in a state updater) | yes | Same pattern as Basic (TASK-6.1 A-2, `src/ui/BasicDrill.tsx:19-31`); the first routed card for a seed is unchanged, so locked `src/ui/AdvancedDrill.levels.test.tsx:127` (`dealLevelCard(createRandom(s), levels)`) still holds | A fresh `clockSeed()` per card; `seed + n` per card |
| A-2 | The answer timer restarts for each card: `shownAt` is set in an effect keyed on the shown card, so a record's `answerMs` never includes time spent on the previous card's feedback | yes | `src/ui/AdvancedDrill.tsx:82-85` sets it once per mount; with a next card that would inflate `answerMs` (TASK-1.9 field, used later by E07/E09) | Keep the mount-only timer until TASK-10.4 |
| A-3 | After Continue, focus is not moved (Continue unmounts, focus returns to the document), as on Basic | yes | TASK-6.1 A-4; keyboard answering is TASK-5.12's | Focus the first answer button |
| A-4 | No new e2e journey. Advanced behaviour is covered in happy-dom; the real-browser Enter/click path of the shared `Feedback` is already exercised by the Basic journey (`e2e/pages-base-path.spec.ts:69-85`); colours, greyscale, axe, fit and touch targets are sweep registrations | yes | Lean CI rule (at most one journey; detail in component tests; visual checks in the sweep) | Extend `e2e/advanced-answers.spec.ts` with an answer + Continue round |
| A-5 | The three grade colours live in `src/ui/app.css` as `.feedback-grade[data-grade=…]` rules (the file header comment is updated to say grade colours are the only colours); TASK-2.15 moves them to its token file | yes | TASK-2.15 (palette tokens file) has not landed (`src/ui/app.css:1`); a TS colour table would be a second place for colours | CSS custom properties in a new `palette.css` now |
| A-6 | Every card of one Advanced screen open keeps deck id `advanced-${seed}` | yes | TASK-5.10 A-1 ties the deck id to the screen open; decks are TASK-7.x | A deck id per card |
| A-7 | `Feedback` gets `layout?: 'stacked' \| 'row'` (default `'stacked'`). When `lines` is empty the `<dl>` is not rendered and Continue's `aria-describedby` names only the grade line | yes | Basic markup stays exactly as TASK-6.1 shipped it; an empty `<dl>` would add a flex gap and an empty description target | Always render the `<dl>`; a separate `AdvancedFeedback` component |

## 3. Current system
- Stack: React 19 + Vite, TypeScript, Vitest (happy-dom per file via `// @vitest-environment happy-dom`,
  `createRoot` + `act`), Playwright with 6 projects (Chromium/WebKit × 375×667, 390×844, 1280×800); only
  `smoke.spec.ts` and `layout-sweep.spec.ts` run in all 6 (`playwright.config.ts:4,13-33`). Coverage thresholds
  70% overall / 90% `src/core/**` (`vite.config.ts`). Today: `npx vitest run` → `Test Files 76 passed (76)`,
  `Tests 302 passed (302)`; `npx playwright test --list` → `Total: 174 tests in 13 files` (2026-12-06).
- `src/ui/Feedback.tsx:9-74`: props `{grade, lines, onContinue}`; `gradeText` (`:18-22`) gives `Correct`,
  `Acceptable`, `Wrong`, `Wrong — Major`; grade line `<p class="feedback-grade" role="status">` (`:53-55`); `<dl>`
  of lines (`:56-63`); Continue focused on mount (`:29-31`), `aria-describedby` = grade + lines (`:68`); one click
  handler on the `<section aria-label="Feedback">` (`:52`); document keydown for Enter/Space, ignoring repeats and
  keys on other controls (`:33-48`).
- `src/ui/AdvancedDrill.tsx`: `AdvancedCardView` (`:29-60`) renders h1, hole cards, table, action line and the
  "Your action" group with `aria-pressed`/`aria-disabled` once answered; `AdvancedDrill` (`:71-110`) resolves one card
  per mount (`:74-80`), times from a mount effect (`:82-85`), grades/builds the record in the click handler and calls
  `onAnswered` once (`:88-107`). Comment at `:73` says feedback and the next card come with TASK-6.2.
- `src/ui/BasicDrill.tsx:53-60` renders `Feedback` after a pick (stacked, two lines).
- Grades for the ACs (codebase, `src/core/grade/grade-advanced.test.ts`): AA UTG unopened Raise → Correct (`:25-35`);
  JJ UTG+1 raise Call → Acceptable (`:37-45`); KQo LJ unopened Call → Wrong, not Major (`:58-69`); AA UTG unopened
  Fold → Wrong, Major (`:71-76`). Basic: AA Premium → Correct, JJ Strong → Acceptable, AA Strong → Wrong, AA Playable
  → Wrong Major (`doit/TASK-6.1/spec.md` SPEC-01..03).
- TLH palette (`~/Documents/claudeworkspaces/limitholdem/src/ui/styles.css:1750-1769`, used by
  `src/ui/table/ReviewPanel.tsx:84`): `.grade-badge` pill, white text, `data-grade` correct `#2f6fe0`, minor
  `#9a5b00`, major `#a3151c`. TLH has no grade icons. White text contrast on these: 4.70, 5.43, 7.83 (all ≥ 4.5).
  LimitFlash has no colours yet (`src/ui/app.css:1`); TASK-2.15 is To Do.
- Fit at 375×667 (measured 2026-12-06 with the real app.css in Chromium and WebKit, `#app-root` bottom):
  answered Advanced card without feedback 577 px (CO unopened) / 595 px (longest line,
  `LAYOUT_FIXTURES['BB re-raise, three limpers']`); with today's stacked feedback below the answers 678 / 696 px (does
  not fit); with a one-row feedback (badge + Continue, 8 px gap above) 629 / 647 px (fits); at 320 px the row wraps
  to two lines without horizontal scroll.
- Layout sweep: `e2e/layout-sweep.spec.ts:58-258` (`SWEEP_STATES`, `drillCard`, `check`), state
  "Advanced drill answered" (`:221-233`, real route, clicks Raise, waits for `aria-pressed="true"`),
  fixture helper `openAdvancedFixture` (`:33-56`), `screenFixtureHtml` (`e2e/support/home-fixture.ts:9-18`), axe
  helper `e2e/support/axe.ts`. Touch targets cover every `button` (`e2e/support/layout.ts:7-22`).
- Locked tests that read the post-answer / grade state and still hold unchanged under this design: status text
  exactly `Correct`/`Wrong`/`Wrong — Major` (`src/ui/BasicDrill.test.tsx:136-146`,
  `src/ui/BasicDrill.feedback.test.tsx:111-141`), joined text nodes contain only the two tiers and no "Major"/"also
  ok" (`BasicDrill.feedback.test.tsx:86-141`; icons add no text nodes), the e2e status regex
  (`e2e/pages-base-path.spec.ts:69`), the Advanced pick marks and single hand-off
  (`src/ui/AdvancedDrill.answers.test.tsx:81-115`), first routed card per seed (`src/ui/AdvancedDrill.levels.test.tsx:94-127`).
- Existing code to reuse:
  - `src/ui/Feedback.tsx` → the whole feedback block (tap, keys, focus); extend, do not fork.
  - `src/core/deal/level-deal.ts:27` `dealLevelCard`, `src/core/level/level.ts:61` `unlockedLevels`,
    `src/core/random/random.ts` `createRandom`, `clockSeed` → the next card.
  - `src/ui/advanced-fixtures.ts` → `ADVANCED_FIXTURES`, `LAYOUT_FIXTURES['BB re-raise, three limpers']`;
    `priorActionFor(spot, createRandom(n))` for raise spots (`src/core/deal/advanced-card.ts:111`); `makeCard`.
  - `src/ui/AdvancedDrill.answers.test.tsx:13-49` and `src/ui/Feedback.test.tsx:10-62` → mount / click / key helper
    pattern (copy into new files; no cross-test imports).
  - `e2e/layout-sweep.spec.ts:33-56` → fixture page pattern; `e2e/support/axe.ts` `expectNoAxeViolations`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | After an Advanced pick the answered card stays (picked button marked, answers locked, as TASK-5.10) and the feedback appears below the answer row as one row: grade badge on the left, Continue on the right (wrapping at narrow widths). No answer lines yet | (b) Replace the answer row with the Basic-style stacked feedback plus a "Your answer: Raise" line (fits: 652 px measured) — re-pins locked `AdvancedDrill.answers.test.tsx` test 3 (pressed marks) and the sweep wait; (c) stacked feedback below the row (does not fit 375×667: 696 px) | Keeps every locked check unchanged; the marked button already shows the pick; fits with 20 px to spare on the longest line | yes (user-visible UX) | Q-1 (option a) |
| D-2 | Grade badge look: TLH grade-badge colours as background with white text and white icon — Correct `#2f6fe0`, Acceptable `#9a5b00`, Wrong (Major or not) `#a3151c`; pill (border-radius 16 px, padding 4px 12px), 20×20 inline SVG icon before the word: Correct = tick, Acceptable = tilde (wavy line), Wrong = cross; icon text alternatives `Tick`, `Tilde`, `Cross`; grade text unchanged (`Wrong — Major` keeps "Major" next to "Wrong") | Coloured text and icon on the page background (no pill); Unicode glyphs ✓ ~ ✗ instead of SVG; icon alternatives equal to the grade word ("Correct") or `aria-hidden` icons; a different Acceptable icon (exclamation, half circle) | TLH is the palette source (REQ-050.1) and has exactly this badge for three grades; white-on-colour passes AA on any page background, so it survives TASK-2.15's dark theme; SVG draws identically in Chromium/WebKit with no font dependency; shape names as alternatives avoid "Correct Correct" | yes (user-visible colour/icon/text) | Q-2 |
| D-3 | Grade text strings stay exactly as TASK-6.1 approved (`src/ui/Feedback.tsx:18-22`) and the icon adds no text node (`aria-label` on the `<svg role="img">`, no `<title>`), so `[role=status]` `textContent` is unchanged | Split "Major" into its own styled element with different text | Locked assertions pin the exact status text (`src/ui/BasicDrill.test.tsx:136-146`, `src/ui/BasicDrill.feedback.test.tsx:111-141`, `e2e/pages-base-path.spec.ts:69`) | no | n/a (codebase) |
| D-4 | Continue on Advanced uses the shared `Feedback` handlers unchanged (tap area = feedback section only; Enter/Space when no other control has focus; repeats ignored; focus on Continue) | Advanced-specific handlers | AC#6 "as on Basic"; TASK-6.1 Q-2 | no | n/a (TASK-6.1 Q-2) |

## 5. Design

### Files to create / modify
- `src/ui/Feedback.tsx` — modify: grade badge with `data-grade` and `GradeIcon`; `layout` prop; omit `<dl>` when no lines.
- `src/ui/AdvancedDrill.tsx` — modify: stream + card state, `Feedback` after a pick, Continue deals the next card, per-card timer.
- `src/ui/app.css` — modify: badge, grade colours, row layout; header comment.
- `src/ui/AdvancedDrill.feedback.test.tsx` — create: acceptance, happy-dom (SPEC-01, SPEC-02, SPEC-03, SPEC-06, SPEC-07).
- `src/ui/Feedback.grades.test.tsx` — create: acceptance, happy-dom (SPEC-04, SPEC-05).
- `src/ui/Feedback.test.tsx` — modify: one unit test added (SPEC-08); existing tests unchanged.
- `src/ui/AdvancedDrill.answer-rules.test.tsx` — modify: one unit test added (SPEC-10); existing tests unchanged.
- `e2e/layout-sweep.spec.ts` — modify (locked, additive): SPEC-09.
- `README.md` — modify: SPEC-12.

### Locked files this story must change (orchestrator unlocks under each owner, with the reason)
| File | Owner(s) (locked by) | Change | Test count |
|---|---|---|---|
| `e2e/layout-sweep.spec.ts` | TASK-2.1, TASK-2.7, TASK-2.9, TASK-3.1, TASK-4.1, TASK-5.8, TASK-6.1 | Additive only: in "Advanced drill answered" `open`, after the existing `aria-pressed` wait, add waits for the feedback status and the Continue button; append one new `SWEEP_STATES` entry "Advanced drill feedback, longest line" (+ its fixture helper). No existing assertion is removed or loosened | 16 states → 17 (+6 generated tests) |
- Unchanged and must still pass: all other locked files, in particular `src/ui/BasicDrill.test.tsx`,
  `src/ui/BasicDrill.feedback.test.tsx`, `e2e/pages-base-path.spec.ts`, `src/ui/AdvancedDrill.answers.test.tsx`,
  `src/ui/AdvancedDrill.levels.test.tsx`, `src/ui/AdvancedDrill.test.tsx`, `e2e/advanced-answers.spec.ts`.

### Components, interfaces and data
- `src/ui/Feedback.tsx`
  ```ts
  export interface FeedbackProps {
    readonly grade: Grade;
    readonly lines: readonly FeedbackLine[];      // may be empty: no <dl> rendered (A-7)
    readonly onContinue: () => void;
    /** 'stacked' (default): grade, lines, full-width Continue. 'row': grade badge and Continue in one row. */
    readonly layout?: 'stacked' | 'row';
  }
  /** Icon and its text alternative per grade word (D-2, approved by Q-2). */
  export const GRADE_ICONS: Readonly<Record<Grade['grade'], { readonly label: string; readonly path: string }>>;
  ```
  Markup (row layout, Wrong Major):
  ```html
  <section class="feedback feedback-row" aria-label="Feedback">            <!-- onClick={onContinue} -->
    <p class="feedback-grade" id=":g:" role="status" data-grade="wrong">
      <svg class="grade-icon" role="img" aria-label="Cross" viewBox="0 0 20 20" width="20" height="20"
           focusable="false"><path d="M5 5 15 15M15 5 5 15"/></svg>Wrong — Major
    </p>
    <button type="button" class="feedback-continue" aria-describedby=":g:">Continue</button>
  </section>
  ```
  The stacked layout is today's markup plus `data-grade` and the icon (class `feedback` only). The SVG has no child
  text, no `<title>`; `path` uses `fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"
  stroke-linejoin="round"`. Icon paths (recommended): tick `M4 10.5 8 14.5 16 5.5`; tilde
  `M3 11c2.3-3 4.7-3 7 0s4.7 3 7 0`; cross `M5 5 15 15M15 5 5 15`.
- `src/ui/AdvancedDrill.tsx`
  - State: `const [drill, setDrill] = useState(() => { const resolvedSeed = seed ?? clockSeed(); const random = createRandom(resolvedSeed); return { seed: resolvedSeed, random, card: card ?? dealLevelCard(random, unlockedLevels(answers)) }; })`;
    `pick: Answer | undefined`; `grade: Grade | undefined` (the grade computed in the click handler, kept for render).
  - `shownAt` ref set in `useEffect(() => { shownAt.current = performance.now(); }, [drill.card])` (A-2).
  - Answer handler as today, plus `setGrade(grade)`.
  - `onContinue`: `const next = dealLevelCard(drill.random, unlockedLevels(answers)); setDrill({ ...drill, card: next }); setPick(undefined); setGrade(undefined);` — in the event handler (A-1).
  - Render: `<AdvancedCardView card={drill.card} pick={pick} onAnswer={answer} />` then, when `pick !== undefined`,
    `<Feedback grade={grade} lines={[]} layout="row" onContinue={onContinue} />`.
  - Update the `card`/`seed` prop docs and remove the `:73` "come with TASK-6.2" comment.
- `src/ui/app.css`
  - `.feedback-grade { display: inline-flex; align-items: center; align-self: flex-start; gap: 6px; padding: 4px 12px; border-radius: 16px; color: #ffffff; }` (keeps `margin: 0; font-size: 1.25rem; font-weight: bold`).
  - `.feedback-grade[data-grade='correct'] { background: #2f6fe0; }`, `[data-grade='acceptable'] { background: #9a5b00; }`, `[data-grade='wrong'] { background: #a3151c; }`.
  - `.grade-icon { flex: none; width: 20px; height: 20px; }`.
  - `.feedback-row { flex-direction: row; flex-wrap: wrap; align-items: center; justify-content: space-between; margin-top: 8px; }`, `.feedback-row .feedback-grade { align-self: center; }`, `.feedback-row .feedback-continue { width: auto; min-width: 44px; }`.

### Rules and algorithms
- `data-grade` = `grade.grade` (`correct` | `acceptable` | `wrong`); Major does not change colour or icon, only the
  text (`Wrong — Major`).
- Worked examples (Advanced, row layout):
  - AA (As Ah) UTG unopened, Raise → status `Correct`, `data-grade="correct"`, icon `Tick`.
  - JJ (Js Jh) UTG+1 raise, Call → `Acceptable`, `acceptable`, `Tilde`.
  - AA UTG unopened, Fold → `Wrong — Major`, `wrong`, `Cross`.
  - KQo (Ks Qh) LJ unopened, Call → `Wrong`, `wrong`, `Cross`, no "Major" anywhere in the screen's text.
- Next card: for `<AdvancedDrill seed={S} />` (no `card`), with `twin = createRandom(S)` and
  `L = unlockedLevels([])`, the n-th shown card is the n-th `dealLevelCard(twin, L)`. With `card={C}` the first card
  is `C` and the n-th (n ≥ 2) is the (n−1)-th twin deal.
- Continue paths are `Feedback`'s (TASK-6.1 SPEC-12): click on Continue or anywhere in the section, non-repeat
  Enter/Space keydown whose target is not a control. Never a timer.

### Error handling and configuration
- `dealLevelCard` throws `RangeError('No drillable spot to deal')` only for an empty level list; `unlockedLevels`
  always includes level 1 (`src/core/level/level.ts:61-64`), so it cannot happen. No new errors, settings or scripts.

## 6. Behaviour specification

Test conventions: both new files start with `// @vitest-environment happy-dom` and copy the mount / click / key
helpers of `src/ui/Feedback.test.tsx:10-62`. "Status" is `[role="status"]`; "icon" is the `svg[role="img"]` inside
the status; "codes" are the `data-card` values in `ul[aria-label="Hole cards"]`; "joined text" is the container's
text nodes joined with `' '`. Fixture cards: `AA_UTG` (As Ah, UTG unopened, `priorActionFor`), `JJ_UTG1_RAISE`
(`makeCard(9,3)`, `makeCard(9,2)`, `{seat:'UTG+1', situation:'raise'}`, `priorActionFor(spot, createRandom(1))`),
`KQO_LJ` (`makeCard(11,3)`, `makeCard(10,2)`, LJ unopened). One `it` per SPEC item, loops inside, no `it.each`.

### SPEC-01: AA in UTG answered Raise shows Correct with its colour and icon
- Verifies: AC#1
- Behaviour: Given `<AdvancedDrill seed={1} card={AA_UTG} />`, When the learner clicks Raise, Then a section named
  "Feedback" is shown below the "Your action" group, the status `textContent` is exactly `Correct`, it has
  `data-grade="correct"`, it contains exactly one icon with `aria-label` `Tick` (Q-2), the only buttons outside
  the answer group are `Continue`, and Raise keeps `aria-pressed="true"`.
- Verification: acceptance `src/ui/AdvancedDrill.feedback.test.tsx::AA in UTG answered Raise shows Correct with the Correct colour and icon`

### SPEC-02: JJ in UTG+1 facing a raise answered Call shows Acceptable
- Verifies: AC#2
- Behaviour: Given `<AdvancedDrill card={JJ_UTG1_RAISE} />`, When the learner clicks Call, Then the status is exactly
  `Acceptable`, `data-grade="acceptable"`, one icon labelled `Tilde`.
- Verification: acceptance `src/ui/AdvancedDrill.feedback.test.tsx::JJ in UTG+1 facing a raise answered Call shows Acceptable with its colour and icon`

### SPEC-03: AA in UTG answered Fold is Wrong with Major; KQo in LJ answered Call is Wrong without Major
- Verifies: AC#3
- Behaviour: Given `<AdvancedDrill card={AA_UTG} />`, When the learner clicks Fold, Then the status is exactly
  `Wrong — Major`, `data-grade="wrong"`, one icon labelled `Cross`. Given a fresh `<AdvancedDrill card={KQO_LJ} />`,
  When the learner clicks Call, Then the status is exactly `Wrong`, `data-grade="wrong"`, icon `Cross`, and the
  joined text does not match `/major/i`.
- Verification: acceptance `src/ui/AdvancedDrill.feedback.test.tsx::AA in UTG answered Fold is Wrong with Major and KQo in LJ answered Call is Wrong without Major`

### SPEC-04: three grades, three colours and three icons on Basic and Advanced
- Verifies: AC#4
- Behaviour: Given Basic (`<BasicDrill hands={['AA']} />` picked Premium → Correct; `hands={['JJ']}` picked Strong →
  Acceptable; `hands={['AA']}` picked Playable → Wrong Major) and Advanced (SPEC-01..03 cards: Raise, Call, Fold), When
  each feedback is shown, Then per card type the three statuses have the `data-grade` values `correct`, `acceptable`,
  `wrong` (three distinct values), the three icons have three distinct `aria-label`s and three distinct `path` `d`
  values, and the Basic and Advanced icon for the same grade are identical (same label and `d`). And `app.css` (read
  as text) has one `.feedback-grade[data-grade='<g>']` rule per grade whose `background` values are pairwise
  different (`#2f6fe0`, `#9a5b00`, `#a3151c`, Q-2).
- Verification: acceptance `src/ui/Feedback.grades.test.tsx::Basic and Advanced feedback use three distinct colours and icons for Correct, Acceptable and Wrong`

### SPEC-05: the grade is text and every icon has a text alternative
- Verifies: AC#5
- Behaviour: Given `<Feedback>` rendered for each of `{correct}`, `{acceptable}`, `{wrong,false}`, `{wrong,true}` in
  both layouts, Then the status's text nodes contain the grade word (`Correct`/`Acceptable`/`Wrong`), plus `Major`
  exactly when Major; the icon has `role="img"`, a non-empty `aria-label`, no `aria-hidden`, and no descendant text
  node or `<title>`; Continue's `aria-describedby` ids all resolve to existing elements, one of them the status.
- Verification: acceptance `src/ui/Feedback.grades.test.tsx::the grade word and Major are text and each grade icon has a text alternative`

### SPEC-06: Advanced feedback never advances on its own
- Verifies: AC#6
- Behaviour: Given `vi.useFakeTimers()` and `<AdvancedDrill seed={S} />` with Raise clicked, When
  `vi.advanceTimersByTime(10_000)` and then a further `50_000` run inside `act`, Then the status text, the codes and the
  action line are unchanged, Raise is still `aria-pressed="true"` and Continue is shown. Real timers restored.
- Verification: acceptance `src/ui/AdvancedDrill.feedback.test.tsx::Advanced feedback stays and no new card is dealt after 10 seconds with no input`

### SPEC-07: Continue, a tap on the feedback, Enter or Space shows the next Advanced card
- Verifies: AC#6
- Behaviour: For each action in [click Continue, click the status, click the section, keydown `Enter` on
  `document.body`, keydown `' '` on `document.body`], Given a fresh `<AdvancedDrill seed={S} onAnswered={spy} />`
  (S fixed; precondition: twin deals 1, 2 and 3 differ in codes or spot) with its first answer button clicked, When the
  action happens once, Then the codes and action line equal twin deal 2's, there is no status and no Continue, the
  "Your action" group shows `legalAnswers(deal2.spot)` with no `aria-pressed`/`aria-disabled`; clicking its first
  answer then calls `spy` a second time with `card` equal to twin deal 2 and shows feedback again; one more Continue
  shows twin deal 3. Given `<AdvancedDrill card={AA_UTG} seed={S} />` answered, When Continue is clicked, Then the
  codes equal twin deal 1's. A click on the h1 or a hole card while feedback is shown changes nothing.
- Verification: acceptance `src/ui/AdvancedDrill.feedback.test.tsx::Continue, a tap on the feedback, Enter or Space deals exactly the next Advanced card`

### SPEC-08: Feedback row layout and empty lines
- Verifies: AC#1, AC#6
- Behaviour: Given `<Feedback grade={{grade:'correct',major:false}} lines={[]} layout="row" onContinue={spy} />`, Then
  the section has classes `feedback feedback-row`, there is no `dl`, Continue is the only button, is focused, and its
  `aria-describedby` is exactly the status id; a click on Continue calls `spy` once. Given the default layout with two
  lines, Then the section class is exactly `feedback` and the `dl` is present (today's markup).
- Verification: unit `src/ui/Feedback.test.tsx::row layout with no lines renders the badge and Continue only and describes Continue by the grade`

### SPEC-09: the Advanced feedback states pass the layout sweep, with every grade checked in greyscale
- Verifies: AC#4, AC#5, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: In `e2e/layout-sweep.spec.ts`: (1) "Advanced drill answered" additionally waits until
  `getByRole('status')` and the Continue button are visible. (2) New state "Advanced drill feedback, longest line"
  (`drillCard: true`): `open` sets a fixture page with the back link, `AdvancedCardView` for
  `LAYOUT_FIXTURES['BB re-raise, three limpers']` with `pick: 'fold'` and `<Feedback grade={{grade:'wrong',major:true}} lines={[]} layout="row" onContinue={() => {}} />`,
  then waits for the status and Continue. Its `check`: for each layout (`row` with that card, `stacked` with Basic-style
  lines `Your pick`/`Hand's tier`) and each grade of Correct, Acceptable, Wrong — Major, set the fixture page, run
  `expectNoAxeViolations`, record the status's computed `background-color` and the icon's `d`, then add
  `html { filter: grayscale(1) }` and assert the status `toHaveText` the exact grade text, is visible, and
  `getByRole('img', { name: <label> })` inside it is visible; finally assert per layout three distinct
  background colours and three distinct icon `d`s, equal across layouts. When the sweep runs in all 6 projects, Then
  both states pass axe with 0 violations, every visible control (back link, answer buttons, Continue) is ≥ 44×44 CSS
  px, no horizontal scroll at 320–1440 px, the page fits 375×667 without vertical scroll, and no request leaves the
  app origin.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Advanced drill feedback, longest line passes the layout sweep`, acceptance `e2e/layout-sweep.spec.ts::Advanced drill answered passes the layout sweep`

### SPEC-10: one hand-off per card and a fresh timer per card
- Verifies: AC#6
- Behaviour: Given `performance.now` stubbed with `vi.spyOn` (returns 1000 at the first card's mount effect) and
  `<AdvancedDrill seed={S} onAnswered={spy} />`, When the learner answers at 1500, continues at 9000 (the next card's
  effect reads 9000) and answers the second card at 9400, Then `spy` was called twice, the records' `answerMs` are
  500 and 400, both have `deckId` `advanced-${S}`, and the second record's `hand`/`spot` match twin deal 2.
- Verification: unit `src/ui/AdvancedDrill.answer-rules.test.tsx::each Advanced card hands over one record timed from when that card was shown`

### SPEC-11: lint, typecheck, Prettier, all suites and coverage pass
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: When CI's commands run, Then lint (ESLint `--max-warnings 0` + Prettier check) and typecheck exit 0;
  `npm test` reports `Test Files 78 passed (78)` and `Tests 311 passed (311)` (302 + 5 + 2 + 1 + 1) with coverage
  ≥ 90% lines in `src/core/**` and ≥ 70% overall; `npm run e2e` lists 180 tests (174 + 6) and passes all
  non-skipped ones; `npm run test:tooling` passes with its pre-change count (counts read from runner summaries).
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e && npm run test:tooling`

### SPEC-12: README describes Advanced feedback and the grade badge
- Verifies: DoD#7
- Behaviour: Given `README.md`, Then the Advanced paragraph no longer says feedback is not shown yet and says a pick
  shows the feedback below the answers with Continue (tap, Enter or Space; never a timer) dealing the next card; the
  Basic feedback paragraph says each grade shows its word with a colour and an icon (Tick/Tilde/Cross, Q-2)
  and that "Major" follows "Wrong" for a Major mistake.
- Verification: command `! grep -q "Feedback and the next card are not shown yet" README.md && grep -q "next Advanced card" README.md && grep -q "colour and an icon" README.md`

## 7. Edge cases
- Major vs not Major (same colour and icon, text differs) — SPEC-03, SPEC-05.
- BB limpers card (two answers) answered then continued — covered by SPEC-07's legal-answer check on whatever twin
  deal 2 is; the row layout is independent of the answer count. No extra SPEC.
- Clicking the locked answer buttons while feedback is shown: outside the feedback section, no continue, no second
  hand-off — TASK-5.10 SPEC-05 (unchanged) and SPEC-07 (h1/hole-card click).
- Key press that answered (held Enter/Space) must not continue — `Feedback` behaviour unchanged, TASK-6.1 SPEC-08/12;
  Advanced answers by click only until TASK-5.12.
- Same spot and hand dealt twice in a row: "next card" is proven by the twin stream, not by a different card — SPEC-07.
- StrictMode double initialiser: each call builds its own stream + first card, so kept card and stream match; Continue
  deals in the event handler (A-1). No SPEC (dev-only).
- Narrow 320 px: the row wraps (badge above Continue) with no horizontal scroll — SPEC-09.
- Unmount while feedback shown (Back to Home): `Feedback` removes its listener (TASK-6.1 SPEC-12).
- Storage, network, permissions, concurrency: N/A — nothing stored or fetched.

## 8. Security considerations
- No new trust boundary: inputs are clicks and key events; shown values come from `gradeAdvanced`/`gradeBasic` and
  constants. No new dependency, request (SPEC-09 origin check), secret or logging. Randomness: the existing seeded
  stream (not a CSPRNG) per TASK-1.5; ESLint still bars other random sources.

## 9. Non-functional
- Fit 375×667: longest-line Advanced card with feedback measured at 647 px (SPEC-09 enforces ≤ 667).
- Contrast: white on `#2f6fe0` 4.70, `#9a5b00` 5.43, `#a3151c` 7.83 (≥ 4.5, enforced by axe in SPEC-09).
- Next card: one synchronous deal and render. Test cost: +9 happy-dom tests, +6 sweep tests (≈ 6 axe runs each).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview`, open `http://localhost:4173/limitflash/`, choose "Advanced drill", tap an answer, read the grade badge, then Continue (or tap the feedback, or press Enter/Space); also `npm run e2e -- e2e/layout-sweep.spec.ts`
- New tests (path → SPEC ids):
  - `src/ui/AdvancedDrill.feedback.test.tsx` → SPEC-01, SPEC-02, SPEC-03, SPEC-06, SPEC-07 (acceptance)
  - `src/ui/Feedback.grades.test.tsx` → SPEC-04, SPEC-05 (acceptance)
  - `src/ui/Feedback.test.tsx` → SPEC-08 (unit, added test)
  - `src/ui/AdvancedDrill.answer-rules.test.tsx` → SPEC-10 (unit, added test)
  - `e2e/layout-sweep.spec.ts` → SPEC-09 (registration; locked, additive change)
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test && npm run e2e && npm run test:tooling` are green.
  2. `npm run build && npm run preview`; at 375×667 open Advanced drill, tap Raise: the card stays, Raise is marked,
     below it a coloured badge with icon and grade word and a Continue button, all without scrolling. Wait 15 s →
     nothing changes. Continue → a new card with live answers. Answer again, tap the badge → new card. Answer, press
     Enter → new card; answer, press Space → new card.
  3. Basic drill: pick tiers until Correct, Acceptable (e.g. JJ Strong) and Wrong appear: each has its own colour and
     icon; in DevTools apply `filter: grayscale(1)` to `html` → words and icon shapes still tell them apart.
  4. Mutations (each must fail a listed test, then revert): give Wrong the Correct icon (SPEC-04/09); drop `data-grade`
     (SPEC-01..04); put a `<title>` in the icon (SPEC-05, locked Basic text tests); deal the next card with a fresh
     `createRandom(clockSeed())` (SPEC-07); keep the mount-only timer (SPEC-10); render the stacked layout for
     Advanced (SPEC-09 fit on the longest line).
- Orchestrator-only steps (not for the builder): already done before the build — unlocked `e2e/layout-sweep.spec.ts` under each owner
  (TASK-2.1, TASK-2.7, TASK-2.9, TASK-3.1, TASK-4.1, TASK-5.8, TASK-6.1) with the reason "TASK-6.2 registers the
  Advanced feedback states; additive, no check removed"; re-lock after the first green build.

## 11. Open questions
None. Q-1 answered (option a: one-row feedback below the answered card, D-1); Q-2 answered as recommended (D-2).

## 12. Clarifications log
See `doit/TASK-6.2/qa.md`.
