# Spec: TASK-6.1 — See my Basic answer graded with the hand's tier, then continue

Status: READY (approved 2026-12-06 — Q-1, Q-2 auto-accepted in autopilot, recommended options; not approved by the user; D-3, D-4 accepted by the orchestrator)
Task: TASK-6.1 · Parent/epic: TASK-6 (Learn from each answer) · Requirements: REQ-021.1, REQ-021.2, REQ-021.6, REQ-021.7 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This is the last walking-skeleton story. On the Basic drill, a pick now shows feedback in place of the answer buttons:
the grade line (unchanged from TASK-4.1: `Correct`, `Acceptable`, `Wrong`, `Wrong — Major`), the learner's picked
tier and the hand's tier, and a Continue button. The next card is dealt only when the learner continues: Continue,
a tap anywhere on the feedback, or Enter or Space. Nothing advances on a timer. The feedback is one reusable
component, `src/ui/Feedback.tsx`, that takes the shared `Grade` object `{grade, major}` plus labelled answer lines, so
the Advanced feedback (TASK-6.2) reuses it. The existing production-build journey (`e2e/pages-base-path.spec.ts`
test 2) is extended to Continue; no new e2e file is added.

## 2. Scope
- In scope:
  - `src/ui/Feedback.tsx`: the reusable feedback block (grade line, answer lines, Continue, tap and key handling).
  - `src/ui/BasicDrill.tsx`: one seeded stream per screen open; after a pick render `Feedback`; Continue deals the next
    card from the same stream and shows the five answers again.
  - `src/ui/app.css`: feedback layout (Continue full width, at least 44 px tall).
  - New happy-dom tests: `src/ui/BasicDrill.feedback.test.tsx` (acceptance) and `src/ui/Feedback.test.tsx` (unit).
  - Re-pins of three locked tests that assert the TASK-4.1 post-pick state (section 5, "Locked files"), keeping each
    file's test count.
  - README: one paragraph on the feedback and Continue.
- Not doing:
  - Grade colour, icon, the visual Major flag (TASK-6.2); the reason sentence (TASK-6.6); the tier grid (TASK-6.7);
    "also OK" for Advanced (TASK-6.5); Time's up (TASK-6.8); motion (TASK-6.9).
  - Number-key answers and shortcut labels (TASK-4.4); focusing an answer button after Continue.
  - Decks, progress count, answer records, storage (E07); the e2e seed hook and the 30-card sequence (TASK-4.2).
  - Any change to `e2e/deployed.spec.ts` (D-3), `e2e/smoke.spec.ts`, `src/ui/App.routing.test.tsx`, `src/core/**`.
  - A new e2e spec file, npm script, CI job or slow test. No real-time wait in any test (AC#4 uses fake timers).
- Scope budget: files=9, lines=560   (Feedback ~70 + test ~110; BasicDrill ~30; BasicDrill.feedback.test ~260; BasicDrill.test re-pin ~2; app.css ~30; pages-base-path ~25; layout-sweep ~2; README ~6)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | `role="status"` stays on the grade line only (`<p role="status">`), not on the whole feedback | yes | Keeps the locked TASK-4.1 assertions (status text exactly `Wrong` etc.) and the e2e regex unchanged; the answer lines are reachable through Continue's `aria-describedby` (D-2) | Status on the whole block (status text would then include the answer lines) |
| A-2 | The screen keeps one `Random` stream per open, created from `seed ?? clockSeed()` in the lazy `useState` initialiser together with the first deal. Continue deals the next card from that same stream inside the event handler (not in a state updater, which StrictMode calls twice) | yes | The first card for a seed is unchanged from TASK-4.1 (its locked tests still hold), and the n-th card is reproducible from a twin stream, which is how the tests prove "exactly one new card" | A new seed per card (`seed + n`); a fresh `clockSeed()` per card |
| A-3 | The answer lines are a `<dl>` of `<div><dt>label</dt><dd>value</dd></div>` rows; each row is a flex row with an 8 px gap, the value in bold. No colon is added | yes | Stable test hook (dt/dd pairs) and valid axe structure; TASK-6.5 adds a third "also OK" row the same way | Plain `<p>` lines "Your pick: Strong" |
| A-4 | After Continue, focus is not moved (the Continue button is removed, so focus returns to the document) | yes | Keyboard answering comes with TASK-4.4; moving focus to Premium now would make Enter pick Premium by accident | Focus the first answer button |
| A-5 | `e2e/layout-sweep.spec.ts` keeps the state name `Basic drill graded`; its `open` also waits for the Continue button. No new state is added: the feedback is the graded state, and the next card is the existing `Basic drill card` state | yes | Registers the feedback state with the same check count (7 states × 6 projects) and keeps TASK-4.1's test names | Rename to `Basic drill feedback`; add a third state after Continue |
| A-6 | Feedback has `cursor: pointer` on the whole block so the tap area reads as tappable; no other styling (no colour) | yes | Palette and grade colours are TASK-2.15/TASK-6.2 | No cursor change |

## 3. Current system
- Basic drill screen: `src/ui/BasicDrill.tsx:56-85`. The deal happens once per mount in a lazy `useState`
  (`:57-59`); a pick sets `pick` (`:60`) and replaces the answer group with `<p role="status">{gradeText(...)}</p>`
  (`:72-83`). `gradeText` maps `Grade` to `Correct` / `Acceptable` / `Wrong` / `Wrong — Major` (`:36-40`). Test props
  `seed` and `hands` (`:9-14`).
- Grade: `Grade = {grade:'correct'|'acceptable', major:false} | {grade:'wrong', major:boolean}` and
  `gradeBasic(hand, pick)` (`src/core/grade/grade.ts:9-11,33-48`). AA is Premium and not a boundary hand; JJ is Premium
  and a boundary hand; AA+Strong = Wrong (not Major), AA+Playable = Wrong Major, JJ+Strong = Acceptable
  (`src/core/grade/grade.test.ts:14-51`). `tierOf` and `TIER_NAMES` (`src/core/tier/tier.ts:8-16`).
- Deal and random: `dealRandomBasicCard(random, hands)` draws the class then the suits from one stream
  (`src/core/deal/basic-deal.ts`, TASK-4.1 spec D-1/D-6); `createRandom`, `clockSeed` (`src/core/random/random.ts:44-98`).
- Shell: `App` renders "Back to Home" (`<a class="back-link" href="#/">`) above the routed screen inside `<main>`
  (`src/ui/App.tsx:21-29`). `main.tsx` renders inside `<StrictMode>` (`src/main.tsx:10-14`).
- Unit tests: Vitest, `environment: 'node'`; DOM tests opt in with `// @vitest-environment happy-dom` and use
  `createRoot` + `act` (`src/ui/BasicDrill.test.tsx:1-47`). happy-dom has no keyboard activation behaviour (Enter or
  Space on a button does not synthesise a click; checked in `node_modules/happy-dom/lib/nodes/html-element/HTMLElement.js`),
  so component tests dispatch `KeyboardEvent`s and clicks explicitly. Coverage: 70% overall, 90% `src/core/**`
  (`vite.config.ts:34-43`). Today `npx vitest run` → `Test Files 16 passed (16)`, `Tests 71 passed (71)` (runner
  summary, 2026-12-06).
- E2E: one preview server, production build at `http://localhost:4173/limitflash/` (`playwright.config.ts:45-54`).
  `smoke.spec.ts` and `layout-sweep.spec.ts` run in all 6 projects; other specs only at 375×667
  (`playwright.config.ts:4,13-33`). Today `npx playwright test --list` → `Total: 72 tests in 4 files`; TASK-4.1's run
  was 54 passed, 18 skipped.
- The one journey: `e2e/pages-base-path.spec.ts:42-76` (test 2). After the pick it asserts the status regex and
  `getByRole('button')` count 0 (`:68-70`) — the count breaks once Continue exists.
- Layout sweep: `SWEEP_STATES` in `e2e/layout-sweep.spec.ts:22-49`; state `Basic drill graded` (`:39-48`) clicks Premium
  and waits for the status. Checks: origin, axe, 44 × 44 targets, horizontal scroll at 7 widths, 375 × 667 fit
  (`e2e/layout-sweep.spec.ts:51-67`, `e2e/support/layout.ts:3-123`). The touch-target selector covers `button`
  (`e2e/support/layout.ts:7-22`), so Continue is measured automatically.
- Locked TASK-4.1 assertion that breaks: `src/ui/BasicDrill.test.tsx:134` (`expect(buttons(el)).toHaveLength(0)` after
  the pick). The rest of that test (status text exactly `Wrong` / `Correct` / `Wrong — Major`, no `Major` for AA+Strong)
  still holds with A-1 and the Q-1 texts.
- Deployed smoke: `e2e/deployed.spec.ts:5-16` checks only the Home heading on the live site.
- Lint: `eslint-plugin-react-hooks` recommended (v7) on `src/ui/**` (`eslint.config.js:67`); no jsx-a11y plugin.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/ui/BasicDrill.tsx:36-40` → `gradeText`; move it into `Feedback.tsx` (no second copy).
  - `src/core/grade/grade.ts` → `Grade`, `gradeBasic`; `src/core/tier/tier.ts` → `tierOf`, `TIER_NAMES` (no new tier strings).
  - `src/core/deal/basic-deal.ts` → `dealRandomBasicCard`; `src/core/random/random.ts` → `createRandom`, `clockSeed`.
  - `src/ui/BasicDrill.test.tsx:12-61` → the mount / settle / click / query helper pattern (copy into the new test files).
  - `src/ui/BasicDrill.test.tsx:117-121` → text-node join with a separator for "must not contain" checks.
  - `e2e/pages-base-path.spec.ts:5-28` → `recordTraffic` / `expectAllUnder`, unchanged.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Feedback text: grade line unchanged (`Correct`, `Acceptable`, `Wrong`, `Wrong — Major`); two answer lines labelled `Your pick` and `Hand's tier` with the tier names as values; button text `Continue`; the block is a `<section aria-label="Feedback">`. Approved by Q-1 (auto-accepted in autopilot, recommended option). | `You picked` / `Chart tier`; `Your answer` / `Chart answer` (the Advanced wording, TASK-6.5); a sentence "You picked Strong; AA is Premium"; `Next` instead of `Continue` | "Hand's tier" is the task's own wording; Advanced passes its own labels to the same component; keeping the grade line keeps TASK-4.1's locked assertions | yes (user-visible text) | auto-accepted (Q-1, autopilot) |
| D-2 | Feedback interaction: the tap area is the feedback block only (grade line, answer lines, Continue), not the heading, hole cards or Back to Home; when feedback appears, focus moves to Continue, and Continue's `aria-describedby` points at the grade line and the answer lines; Enter or Space continues when focus is anywhere except on another control (a focused link or button keeps its own Enter/Space behaviour, so Enter on a focused Continue continues once through its native click); key repeats from a held key are ignored; nothing continues on a timer. Approved by Q-2 (auto-accepted in autopilot, recommended option). | Tap area = the whole screen below Back to Home (cards included); leave focus where it falls (the body); continue on keyup instead of keydown | Matches REQ-021.6 ("anywhere on the feedback"); moving focus keeps keyboard and screen-reader users on the new control instead of the body; ignoring repeats is what makes a held Enter that answered not also continue | yes (user-visible UX) | auto-accepted (Q-2, autopilot) |
| D-3 | AC#8 "deployed preview build (e2e smoke)" is the production build served by `vite preview` under `/limitflash/`: extend the existing single journey `e2e/pages-base-path.spec.ts` test 2 (same name, same count) with Continue and one keyboard round. `e2e/deployed.spec.ts` (live site) is not changed and stays a Home-heading check | A new e2e file; also walk the drill on the live site in `deployed.spec.ts` | Lean CI: one journey, no new e2e file; the preview build is the exact bundle that deploys (TASK-2.2/TASK-4.1 D-2); the live smoke only proves the deploy landed | no | accepted by orchestrator (qa.md) |
| D-4 | `Feedback` props: `{ grade: Grade; lines: readonly FeedbackLine[]; onContinue: () => void }` with `FeedbackLine = { label: string; value: string }`. One click handler on the `<section>`; Continue has no handler of its own (its click bubbles), so one click never continues twice | Continue `onClick` + `stopPropagation`; Basic-specific props (`picked: Tier`, `answer: Tier`) | Advanced (TASK-6.2/6.5) passes action names and a third "also OK" line without changing the component; a single handler makes "exactly once" structural | no | accepted by orchestrator (qa.md) |

## 5. Design

### Files to create / modify
- `src/ui/Feedback.tsx` — create: `Feedback`, `FeedbackProps`, `FeedbackLine`; `gradeText` moved here.
- `src/ui/Feedback.test.tsx` — create: unit tests, happy-dom (SPEC-11, SPEC-12).
- `src/ui/BasicDrill.tsx` — modify: stream + card state (A-2), render `Feedback` after a pick, `onContinue` deals the next card.
- `src/ui/BasicDrill.feedback.test.tsx` — create: acceptance tests, happy-dom (SPEC-01 … SPEC-08).
- `src/ui/BasicDrill.test.tsx` — modify (re-pin, owner TASK-4.1): one assertion in the AA grading test (SPEC-09).
- `src/ui/app.css` — modify: `.feedback`, `.feedback-lines`, `.feedback-continue` rules.
- `e2e/pages-base-path.spec.ts` — modify (re-pin, owners TASK-2.2 and TASK-4.1): test 2 extended (SPEC-10).
- `e2e/layout-sweep.spec.ts` — modify (owners TASK-2.1 and TASK-4.1): `Basic drill graded` waits for Continue (SPEC-13).
- `README.md` — modify: feedback paragraph (SPEC-15).

### Locked files this story must change (orchestrator unlocks under each owner, with the reason)
| File | Owner(s) (locked by) | Change | Test count |
|---|---|---|---|
| `src/ui/BasicDrill.test.tsx` | TASK-4.1 | In `picking a tier grades it against the hand tier: AA picked Strong is Wrong and not Major`, line 134 `expect(buttons(el)).toHaveLength(0)` becomes `expect(buttons(el).map((b) => b.textContent)).toEqual(['Continue'])` (no answer button remains; the only button is Continue). Nothing else changes | 5 → 5 |
| `e2e/pages-base-path.spec.ts` | TASK-2.2 and TASK-4.1 | Test 2 keeps its name; after the pick, `toHaveCount(0)` becomes "the only button is Continue", then the Continue and keyboard steps of SPEC-10 are added before Back to Home. Test 1 and helpers unchanged | 2 → 2 |
| `e2e/layout-sweep.spec.ts` | TASK-2.1 and TASK-4.1 | In `Basic drill graded`'s `open`, add `await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();` after the status wait. Nothing else changes | 7 states → 7 states (42 generated tests unchanged) |
- Unchanged and must still pass: `e2e/smoke.spec.ts` (Home only), `e2e/deployed.spec.ts`, `src/ui/App.routing.test.tsx`,
  `src/ui/App.test.tsx`, `src/core/deal/basic-deal.test.ts`, the other 4 tests of `src/ui/BasicDrill.test.tsx`.

### Components, interfaces and data
- `src/ui/Feedback.tsx`
  ```ts
  export interface FeedbackLine {
    readonly label: string;   // e.g. 'Your pick'
    readonly value: string;   // e.g. 'Strong'
  }
  export interface FeedbackProps {
    readonly grade: Grade;                    // from src/core/grade/grade.ts
    readonly lines: readonly FeedbackLine[];  // shown in order
    readonly onContinue: () => void;          // called exactly once per continue action
  }
  export function Feedback({ grade, lines, onContinue }: FeedbackProps): JSX.Element;
  ```
  Markup (texts per Q-1; ids from `useId()`):
  ```html
  <section class="feedback" aria-label="Feedback">            <!-- onClick={onContinue} -->
    <p class="feedback-grade" id=":g:" role="status">Wrong — Major</p>
    <dl class="feedback-lines" id=":l:">
      <div><dt>Your pick</dt><dd>Playable</dd></div>
      <div><dt>Hand's tier</dt><dd>Premium</dd></div>
    </dl>
    <button type="button" class="feedback-continue" aria-describedby=":g: :l:">Continue</button>  <!-- focused on mount -->
  </section>
  ```
  Key handling: while mounted, one `keydown` listener on `document` (added in `useEffect`, removed on unmount):
  1. Ignore keys other than `Enter` and `' '` (Space; `event.key === ' '`).
  2. If `event.repeat` is true: `preventDefault()` and stop (held key; also suppresses a native repeat click on Continue).
  3. If the event target is inside `a[href], button, input, select, textarea, summary` : stop (that control's own
     Enter/Space behaviour applies; for Continue that is its native click, which bubbles to the section once).
  4. Otherwise `preventDefault()` (no page scroll on Space) and call `onContinue()`.
  Focus: Continue receives focus on mount (`autoFocus` or a ref + `focus()` in an effect).
- `src/ui/BasicDrill.tsx`
  - State: `const [drill, setDrill] = useState(() => { const random = createRandom(seed ?? clockSeed()); return { random, card: dealRandomBasicCard(random, hands ?? HAND_CLASSES) }; })`
    and `const [pick, setPick] = useState<Tier | undefined>()`.
  - `onContinue`: `const card = dealRandomBasicCard(drill.random, hands ?? HAND_CLASSES); setDrill({ random: drill.random, card }); setPick(undefined);`
    — called from the event, never inside a state updater (A-2).
  - After a pick: `<Feedback grade={gradeBasic(card.hand, pick)} lines={[{ label: 'Your pick', value: TIER_NAMES[pick] }, { label: "Hand's tier", value: TIER_NAMES[tierOf(card.hand)] }]} onContinue={…} />`
    in place of the answer group. Heading and hole cards stay above it.
  - Only these two lines are passed; no other tier and no "also OK" line for any hand (REQ-021.7).
- `src/ui/app.css` additions: `.feedback { display: flex; flex-direction: column; gap: 8px; cursor: pointer; }`,
  `.feedback-grade { margin: 0; font-size: 1.25rem; font-weight: bold; }`, `.feedback-lines { margin: 0; }`,
  `.feedback-lines div { display: flex; gap: 8px; }`, `.feedback-lines dd { margin: 0; font-weight: bold; }`,
  `.feedback-continue { width: 100%; min-height: 44px; padding: 8px 16px; font: inherit; }`.
  Height at 375 × 667 (estimate): padding 32 + back link 44 + h1 ~80 + cards ~80 + feedback ~30 + 2 × 24 + 44 + 3 × 8 ≈ 350 px; fits.

### Rules and algorithms
- Grade text (moved, unchanged): `correct` → `Correct`; `acceptable` → `Acceptable`; `wrong` + `major:false` → `Wrong`;
  `wrong` + `major:true` → `Wrong — Major` (U+2014 with spaces).
- Lines for a Basic card: `[['Your pick', TIER_NAMES[pick]], ["Hand's tier", TIER_NAMES[tierOf(hand)]]]`.
  Example: JJ, pick Strong → grade line `Acceptable`, lines `Your pick` `Strong`, `Hand's tier` `Premium`.
- Deal sequence (A-2): with `twin = createRandom(s)`, the screen mounted with `seed={s}` shows
  `dealRandomBasicCard(twin)` first; after one Continue it shows the twin's second deal; after two, the third.
  "Exactly one new card" = the shown card equals the twin's second deal (and the test asserts deal 2 ≠ deal 3 for the
  seed it uses).
- Continue paths (each calls `onContinue` once): click Continue; click anywhere else inside the section; Enter or
  Space keydown (not repeat) whose target is not a control. Never: a timer, a keyup, a key repeat, a click outside the
  section.

### Error handling and configuration
- No new errors: tiers and hands come from `TIERS` and `HAND_CLASSES`. No new config, env var or npm script.

## 6. Behaviour specification

Test conventions: both new test files start with `// @vitest-environment happy-dom` and copy the mount / settle /
click helpers of `src/ui/BasicDrill.test.tsx:12-47`. "Lines" means the `[dt, dd]` text pairs inside
`section[aria-label="Feedback"] dl`. "Codes" means the `data-card` values in `ul[aria-label="Hole cards"]`.
"Joined text" means the container's text nodes joined with `' '` (TreeWalker, as in `BasicDrill.test.tsx:117-121`).
"Twin deal n" is the n-th `dealRandomBasicCard(twin)` from `twin = createRandom(seed)` (default hands). Keys are
`new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, repeat })` dispatched inside `act`. One `it` per
SPEC item, loops inside, no `it.each`.

### SPEC-01: AA picked Premium shows Correct, the pick and the hand's tier
- Verifies: AC#1
- Behaviour: Given `<BasicDrill hands={['AA']} />`, When the learner clicks "Premium", Then the status reads exactly
  `Correct`, the lines are `[['Your pick','Premium'],["Hand's tier",'Premium']]`, there is no answer group and the only
  button is `Continue`.
- Verification: acceptance `src/ui/BasicDrill.feedback.test.tsx::AA picked Premium shows Correct with the picked tier and the hand tier`

### SPEC-02: AA picked Strong is Wrong without Major; picked Playable is Wrong with Major
- Verifies: AC#2
- Behaviour: Given `<BasicDrill hands={['AA']} />`, When the learner clicks "Strong", Then the status reads exactly
  `Wrong`, the joined text does not match `/major/i`, and the lines are `[['Your pick','Strong'],["Hand's tier",'Premium']]`.
  Given a fresh render, When the learner clicks "Playable", Then the status reads exactly `Wrong — Major` and the lines
  are `[['Your pick','Playable'],["Hand's tier",'Premium']]`.
- Verification: acceptance `src/ui/BasicDrill.feedback.test.tsx::AA picked Strong is Wrong without Major and picked Playable is Wrong with Major`

### SPEC-03: JJ (boundary) picked Strong is Acceptable and shows only the two tiers
- Verifies: AC#3
- Behaviour: Given `<BasicDrill hands={['JJ']} />`, When the learner clicks "Strong", Then the status reads exactly
  `Acceptable`, the lines are `[['Your pick','Strong'],["Hand's tier",'Premium']]`, the joined text's matches of
  `/\b(Premium|Strong|Playable|Speculative|Trash)\b/g` are exactly `['Strong','Premium']`, and the joined text does not
  match `/also\s*ok/i`.
- Verification: acceptance `src/ui/BasicDrill.feedback.test.tsx::JJ picked Strong is Acceptable and shows only the picked tier and the hand tier`

### SPEC-04: Feedback never advances on its own
- Verifies: AC#4
- Behaviour: Given `vi.useFakeTimers()` and `<BasicDrill seed={1} />` with a pick of "Premium" (click inside `act`, no
  real-time settle), When `vi.advanceTimersByTime(10_000)` runs inside `act`, Then the status text, the lines and the
  codes are the same as before, no answer button is shown and Continue is shown; after a further
  `vi.advanceTimersByTime(50_000)` the same holds. Real timers are restored after the test. No real-time wait.
- Verification: acceptance `src/ui/BasicDrill.feedback.test.tsx::feedback stays and no new card is dealt after 10 seconds with no input`

### SPEC-05: Continue deals exactly one new card with five unanswered answers
- Verifies: AC#5
- Behaviour: Given `<BasicDrill seed={S} />` (S fixed in the test, with twin deal 2 ≠ twin deal 3 asserted as a
  precondition) showing twin deal 1, When the learner picks "Premium" and clicks Continue, Then the codes equal twin
  deal 2's, there are exactly 5 buttons, in order `Premium, Strong, Playable, Speculative, Trash`, inside the group named
  "Which tier is this hand?", and there is no status and no Continue. When the learner then picks "Trash" and clicks
  Continue again, Then the codes equal twin deal 3's.
- Verification: acceptance `src/ui/BasicDrill.feedback.test.tsx::Continue deals exactly one new Basic card with five unanswered tier answers`

### SPEC-06: A tap anywhere on the feedback continues; a tap outside it does not
- Verifies: AC#6
- Behaviour: For each target in [the status line, the `dd` of "Hand's tier", the `section` element itself], Given a
  fresh `<BasicDrill seed={S} />` with "Premium" picked, When that target is clicked, Then the codes equal twin deal 2's
  and 5 answer buttons are shown. Given a fresh render with "Premium" picked, When the h1 and then a hole card are
  clicked, Then the feedback (status and Continue) is still shown and the codes equal twin deal 1's.
- Verification: acceptance `src/ui/BasicDrill.feedback.test.tsx::a tap anywhere on the feedback deals a new card and a tap outside it does not`

### SPEC-07: Enter or Space deals exactly one new card
- Verifies: AC#7
- Behaviour: For each key in [`Enter`, `' '`], Given a fresh `<BasicDrill seed={S} />` with "Premium" picked, When one
  non-repeat keydown of that key is dispatched on the feedback section, Then the event's `defaultPrevented` is true, the
  codes equal twin deal 2's (not deal 3's) and 5 answer buttons are shown with no status. A keydown of `Escape` or `a`
  on the section changes nothing.
- Verification: acceptance `src/ui/BasicDrill.feedback.test.tsx::Enter or Space on the feedback deals exactly one new card`

### SPEC-08: The key press that answered does not also continue, and Continue's own Enter continues once
- Verifies: AC#7, AC#4
- Behaviour: Given a fresh `<BasicDrill seed={S} />`, When the browser order of a keyboard answer is replayed on
  "Premium" — keydown `Enter` on it, its click, keyup `Enter` on `document.activeElement` — and then a keydown `Enter`
  with `repeat: true` on `document.activeElement`, Then the feedback is still shown, the codes equal twin deal 1's, and
  the repeat event's `defaultPrevented` is true. The same holds for Space (keydown `' '` on Premium, keyup `' '`, click,
  then a repeat keydown). After a pick, `document.activeElement` is the Continue button; a non-repeat keydown `Enter`
  dispatched on Continue does not continue through the key listener (feedback still shown; happy-dom has no native
  activation), and then one click on Continue shows twin deal 2's codes.
- Verification: acceptance `src/ui/BasicDrill.feedback.test.tsx::the key press that answered does not continue and Enter on Continue deals once`

### SPEC-09: TASK-4.1's grading test still holds with Continue as the only button
- Verifies: AC#2, AC#1
- Behaviour: Given the TASK-4.1 test, When AA is picked Strong, Then the status reads exactly `Wrong`, the text does not
  contain `Major`, and the buttons' texts are exactly `['Continue']`; Premium → `Correct`; Playable → `Wrong — Major`.
- Verification: acceptance `src/ui/BasicDrill.test.tsx::picking a tier grades it against the hand tier: AA picked Strong is Wrong and not Major`

### SPEC-10: The production-build journey answers, sees the hand's tier, continues by click and by Enter
- Verifies: AC#8, AC#5, AC#7, DoD#6
- Behaviour: Given the production preview at `http://localhost:4173/limitflash/` (375×667, Chromium and WebKit), When
  the learner opens Home, clicks "Basic drill" (URL `…/limitflash/#/basic`, 2 cards, 5 answers as today) and clicks
  "Premium", Then the status matches `/^(Correct|Acceptable|Wrong|Wrong — Major)$/`, the feedback region shows
  `Hand's tier` followed by one of the five tier names, and the page's only button is `Continue`. When the learner
  clicks Continue, Then there is no status, 2 cards are shown and the buttons read
  `Premium, Strong, Playable, Speculative, Trash`. When the learner focuses "Premium" and presses Enter, Then the status
  and Continue are visible (the answering key did not continue); When the learner presses Enter again, Then there is no
  status and the 5 answers are shown. When the learner clicks "Back to Home", Then the h1 "LimitFlash" is visible. Every
  request was under `/limitflash/` with status < 400 and none failed.
- Verification: acceptance `e2e/pages-base-path.spec.ts::picking Basic drill under /limitflash/ deals a card, grades a pick and Back to Home returns`

### SPEC-11: Feedback renders any grade with its lines and moves focus to Continue
- Verifies: AC#1, AC#2, AC#3, DoD#4
- Behaviour: Given `<Feedback grade={g} lines={[{label:'Your answer',value:'Raise'},{label:'Chart answer',value:'Call'}]} onContinue={spy} />`
  for each `g` of `{correct,false}`, `{acceptable,false}`, `{wrong,false}`, `{wrong,true}`, When it renders, Then the
  `section` is named "Feedback", the status reads `Correct`, `Acceptable`, `Wrong`, `Wrong — Major` respectively, the
  lines are the two pairs in order, the only button is `Continue`, it is `document.activeElement`, and its
  `aria-describedby` ids resolve to the status and the `dl`.
- Verification: unit `src/ui/Feedback.test.tsx::Feedback shows the grade text and its lines in order and focuses Continue`

### SPEC-12: Feedback calls onContinue once per action and never otherwise
- Verifies: AC#4, AC#5, AC#6, AC#7
- Behaviour: Given a mounted `Feedback` with a `vi.fn()` `onContinue` (fresh mount per case), Then: click Continue → 1
  call; click the status → 1; click the section → 1; keydown `Enter` on `document.body` → 1; keydown `' '` on
  `document.body` → 1; keydown `Enter` with `repeat: true` → 0; keyup `Enter` → 0; keydown `Escape` → 0; keydown
  `Enter` on a button or link outside the feedback (appended to `document.body`) → 0; click on an element outside the
  section → 0. After unmount, a keydown `Enter` on `document.body` → 0 (listener removed).
- Verification: unit `src/ui/Feedback.test.tsx::Feedback continues once per click, tap, Enter or Space and ignores repeats, other keys and outside targets`

### SPEC-13: The feedback state passes the shared layout sweep
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given the 6 sweep projects, When the `Basic drill graded` state opens (Home → Basic drill → Premium, then
  the status and the Continue button are visible), Then the request origins are the app's own, axe reports zero
  violations, every visible control (Back to Home, Continue) is at least 44 × 44 CSS px, there is no horizontal scroll
  at 320, 375, 390, 768, 1024, 1280 and 1440 px, and the page fits 375 × 667 without vertical scrolling. The
  `Basic drill card` state (also the state after Continue) still passes.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Basic drill graded passes the layout sweep`, acceptance `e2e/layout-sweep.spec.ts::Basic drill card passes the layout sweep`

### SPEC-14: Lint, typecheck, Prettier, all suites and coverage pass
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished change, When the checks run, Then lint (ESLint `--max-warnings 0` and Prettier) and
  typecheck exit 0; `npm test` reports `Test Files 18 passed (18)` and `Tests 81 passed (81)` (71 + 8 acceptance in
  `BasicDrill.feedback.test.tsx` + 2 unit in `Feedback.test.tsx`) with coverage ≥ 90% lines in `src/core/**` and ≥ 70% overall;
  `npm run e2e` lists 72 tests and passes 54 with 18 skipped; `npm run test:tooling` passes with its pre-change count
  (read every count from the runner summary). Branch CI is green.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e && npm run test:tooling`

### SPEC-15: README describes the feedback and how to continue
- Verifies: DoD#7
- Behaviour: Given `README.md`, When read, Then the Basic drill paragraph in "Screens and the layout sweep" says a pick
  shows feedback from `src/ui/Feedback.tsx` with the grade, "Your pick" and "Hand's tier", and that the next card comes
  only after Continue, a tap on the feedback, or Enter or Space (never on a timer); the Deployment sentence names the
  Home → Basic drill → Continue → Home journey.
- Verification: command `grep -q "src/ui/Feedback.tsx" README.md && grep -q "Hand's tier" README.md && grep -q "Enter or Space" README.md && grep -q "Home → Basic drill → Continue → Home" README.md`

## 7. Edge cases
- Held Enter or Space that answered (auto-repeat) — SPEC-08, SPEC-12 (repeats ignored and default prevented).
- Space's activation is on keyup: the keyup after a Space answer must not continue — SPEC-08, SPEC-12 (keyup ignored).
- Enter while focus is on Continue: the native click continues once; the key listener must not add a second deal —
  SPEC-08 (listener skips controls), SPEC-10 (real browser, one Enter → one card).
- Enter while focus is on Back to Home: the link navigates; no continue — SPEC-12 (control targets skipped).
- Click on Continue bubbling to the section: one call — SPEC-12, SPEC-05 (twin deal 2, not 3).
- The same class dealt twice in a row: "new card" is proven by the twin stream, not by a different class — SPEC-05.
- A boundary hand: only two tiers, no "also OK" — SPEC-03.
- Unmount while feedback is shown (Back to Home): the document listener is removed — SPEC-12.
- StrictMode double-invoking the lazy initialiser: each call makes its own stream, so the kept card and stream match;
  Continue deals in the event handler, which StrictMode does not double-invoke (A-2). No SPEC (dev-only, not observable in tests).
- Storage, network, permissions, concurrency: N/A — nothing is stored or fetched.

## 8. Security considerations
- Trust boundary: none new. Input is clicks and key events; values shown come from `TIER_NAMES` and `gradeBasic`.
- Randomness: unchanged seeded stream (not a CSPRNG); fairness per TASK-4.1 D-1/D-6. Continue draws from the same
  stream; ESLint still bars `Math.random`/`getRandomValues` outside `random.ts`.
- No new dependency, request, secret or logging (SPEC-10 and SPEC-13 origin checks).

## 9. Non-functional
- Next card after Continue is one synchronous deal and render (well under G-4's 100 ms; measured later by TASK-7.14).
- 375 × 667: the feedback state fits without vertical scroll (SPEC-13); estimate ~350 px.
- Test cost: +10 happy-dom tests (sub-second, no real-time waits); e2e count unchanged (72), the journey gains a
  few steps.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview`, open `http://localhost:4173/limitflash/`, choose "Basic drill", pick a tier, read the feedback, then Continue (or tap the feedback, or press Enter/Space). Also `npm run e2e -- e2e/pages-base-path.spec.ts e2e/layout-sweep.spec.ts`.
- New tests (path → SPEC ids):
  - `src/ui/BasicDrill.feedback.test.tsx` → SPEC-01 … SPEC-08 (8 tests, acceptance, happy-dom)
  - `src/ui/Feedback.test.tsx` → SPEC-11, SPEC-12 (2 tests, unit, happy-dom)
  - Re-pinned: `src/ui/BasicDrill.test.tsx` → SPEC-09; `e2e/pages-base-path.spec.ts` → SPEC-10; `e2e/layout-sweep.spec.ts` → SPEC-13.
  - Expected totals (confirm from runner summaries): `npm test` 16 + 2 = 18 files, 71 + 8 + 2 = 81 tests passed;
    `npm run e2e` 72 listed, 54 passed, 18 skipped; `npm run test:tooling` unchanged count.
- The builder runs `npm run test:tooling` once before pushing: the sandbox copies `src/ui` (TASK-4.1 D-5), so the new
  files are compiled and tested there.
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test && npm run e2e && npm run test:tooling` are green.
  2. `npm run build && npm run preview`; open `http://localhost:4173/limitflash/` at 375×667. Basic drill: pick a tier →
     the grade line, `Your pick`, `Hand's tier`, Continue; wait 15 s → nothing changes. Continue → new card with five
     answers. Pick again, tap the grade line → new card. Pick with Tab + Enter → feedback stays; Enter → one new card.
     Pick with Tab + Space → feedback stays; Space → one new card. Hold Enter on an answer for 2 s → feedback stays.
  3. Temporarily set the route's Screen to `() => createElement(BasicDrill, { hands: ['JJ'] })`; pick Strong →
     `Acceptable`, `Your pick Strong`, `Hand's tier Premium`, no other tier, no "also OK". Revert.
  4. Mutations (each must fail at least one listed test, then revert): give Continue its own `onClick={onContinue}`
     (SPEC-05/12 double deal); drop the `event.repeat` check (SPEC-08/12); drop the control-target check (SPEC-08/12);
     add `setTimeout(onContinue, 10_000)` in `Feedback` (SPEC-04); deal the next card inside a `setDrill` updater with a
     fresh `createRandom(clockSeed())` (SPEC-05 twin check); render a third line `also OK` (SPEC-03).
  5. `grep -c "getByRole('button')).toHaveCount(0)" e2e/pages-base-path.spec.ts` prints `0` (today it prints `1`).
- Orchestrator-only steps (not for the builder): before the build, unlock with the reason "TASK-6.1 adds Continue
  after a pick; re-pin, same test count": `src/ui/BasicDrill.test.tsx` (TASK-4.1); `e2e/pages-base-path.spec.ts`
  (TASK-2.2 and TASK-4.1); `e2e/layout-sweep.spec.ts` (TASK-2.1 and TASK-4.1, register the feedback state). In zsh pass
  each unlock's arguments explicitly and check each line prints "may change". Re-lock after the first green build.
  Check TASK-6.1's AC/DoD in Backlog at finalisation.

## 11. Open questions
- None. Q-1 and Q-2 were auto-accepted in autopilot with the recommended options; D-3 and D-4 were accepted by the orchestrator (see `doit/TASK-6.1/qa.md`).

## 12. Clarifications log
See `doit/TASK-6.1/qa.md`.
