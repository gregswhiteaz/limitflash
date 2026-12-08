# Spec: TASK-5.12 — Answer Advanced cards from the keyboard

Status: READY (approved 2026-12-08)
Task: TASK-5.12 · Parent/epic: TASK-5 · Requirements: REQ-046 (046.1, 046.3, 046.4), REQ-047.2, REQ-048, REQ-049.1 · Dream: limit-flash

## 1. Summary
On an Advanced card waiting for an answer, single letter keys pick the spot's legal answers (F Fold, C Call,
K Check, R Raise), and each answer button shows its key. Only the legal answers respond. Keys are ignored with
Ctrl/Cmd/Alt held, while focus is in a form control, and while the feedback shows. Keyboard-only use of the whole
Advanced drill screen is proved by one new layout-sweep state, mirroring TASK-4.4's Basic pattern.

## 2. Scope
- In scope: a document-level keydown listener in `AdvancedCardView` (`src/ui/AdvancedDrill.tsx:46-93`), so the
  Advanced drill (stream and deck), the Focus drill and Advanced lesson practice all get it (A-1). Also in scope:
  `aria-label`, `aria-keyshortcuts` and `data-shortcut` on each answer button, a CSS badge, one new acceptance test
  file, one appended `SWEEP_STATES` entry, and a README sentence.
- Not doing: no change to Basic shortcuts or to `Feedback.tsx` (its Enter/Space and modifier guard already cover
  Advanced, `src/ui/Feedback.tsx:107-123`). No change to answer `textContent` or accessible names, so no locked
  test assertion is re-pinned. No new e2e file (the sweep state is the one journey). No global `:focus-visible`
  restyle. No edits to existing sweep states. No setting to turn shortcuts off.
- Scope budget: files=5, lines=320

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Shortcuts apply wherever `AdvancedCardView` renders: Advanced drill, Focus drill and Advanced lesson practice | yes | One component (`src/ui/AdvancedDrill.tsx:286,365`, `src/ui/LessonPractice.tsx:196`); a badge that does nothing would mislead. Same call as TASK-4.4 A-1 | Opt-out prop |
| A-2 | Keys do nothing while focus is in a form control: the event target is inside `input, select, textarea` or is `isContentEditable` | yes | Typing must never answer. No such control is on the screen today, so this is defensive | Ignore target (as Basic does, `src/ui/BasicDrill.tsx:241-246`) |
| A-3 | Keys do nothing while the feedback shows: the listener is attached only while `pick === undefined && onAnswer !== undefined` | yes | Unlike Basic, the Advanced answers stay mounted after a pick (`src/ui/AdvancedDrill.tsx:72-89`, `aria-disabled`), so unmounting does not remove the listener | Check `pick` inside the handler |
| A-4 | Repeat (`event.repeat`), IME composition and Ctrl/Cmd/Alt keydowns are ignored and not prevented; Shift / Caps Lock are allowed (match is case-insensitive) | yes | Same rules as Basic (`src/ui/BasicDrill.tsx:242`, `src/ui/keys.ts:2`) and the task note | Reject Shift |
| A-5 | A key that answers calls `preventDefault()`; a key that does not answer is never prevented | yes | TASK-4.4 A-6; stops find-as-you-type | Never prevent |
| A-6 | Keys bypass the pointer-only tap guard after Continue | yes | Guard is pointer-only by design (`src/ui/tap-guard.ts`); Basic keys bypass it too | Guard keys too |

## 3. Current system
- `src/ui/AdvancedDrill.tsx:72-89` renders `legalAnswers(card.spot)` as `<button type="button">{ANSWER_NAMES[a]}</button>`
  in `role="group" aria-label="Your action"`; pointer clicks filtered by `isGuardedTap`; after a pick the buttons
  stay, with `aria-pressed`/`aria-disabled` and no `onClick`.
- `src/core/answer/answer.ts:4-15` `Answer`, `ANSWER_NAMES`; `:26-37` `legalAnswers`: BB limpers → `['check','raise']`,
  else `['fold','call','raise']`.
- Basic pattern to copy: `src/ui/BasicDrill.tsx:239-268` (listener in `useEffect`, `hasCommandModifier`, `aria-label`
  + `aria-keyshortcuts` + `data-shortcut`); badge CSS `src/ui/app.css:226-239`.
- `src/ui/Feedback.tsx:107-123`: Enter/Space continue, modifier guard first, ignores keys whose target is in
  `CONTROLS` (`:39`). Already shared by `AdvancedFeedback` (`src/ui/AdvancedDrill.tsx:117`). No change needed.
- `src/ui/app.css:599-610` `.advanced-answers` is a flex row, buttons `flex: 1 1 0; min-height: 44px; padding: 8px 16px`.
  At 320 px three buttons are about 90 px wide, so Basic's absolutely positioned left badge would overlap the
  centred name — hence Q-2.
- No `outline: none` applies to answer buttons (`grep outline src/ui/app.css` → only `.chart-grid` rules, `:791,827,869`),
  so the UA focus ring shows.
- Locked tests find Advanced answers by `textContent`/`toHaveText` (`src/ui/AdvancedDrill.answers.test.tsx:42-48`,
  `e2e/advanced-answers.spec.ts:17`, `e2e/layout-sweep.spec.ts:922`) or role name (`e2e/layout-sweep.spec.ts:885`).
  The design keeps both exactly the answer name.
- Tests: Vitest + happy-dom, `npm test` (`package.json:17`); harness `src/ui/BasicDrill.keys.acceptance.test.tsx:34-62`;
  fixtures `ADVANCED_FIXTURES.SB` (SB unopened) and `ACTION_FIXTURES['BB limpers']` (`src/ui/advanced-fixtures.ts:23,84`).
  Sweep precedent: `e2e/layout-sweep.spec.ts:2394-2475` "Basic drill, keyboard only".
- Existing code to reuse:
  - `src/ui/keys.ts:2` `hasCommandModifier`.
  - `src/ui/BasicDrill.tsx:239-250` → listener shape.
  - `src/ui/BasicDrill.keys.acceptance.test.tsx:34-62` → `mount`, `key()` helpers.
  - `e2e/layout-sweep.spec.ts:2394-2475` → ring, Tab-walk and keyboard-journey checks (copied into the new state, not refactored).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Key mapping: Approved by Q-1 (auto-accepted, recommended) | `event.code` (physical KeyF etc.); digits 1–3 by position | user-visible UX | yes | Q-1 auto-accepted (recommended) |
| D-2 | Shortcut hint on the buttons: Approved by Q-2 (auto-accepted, recommended) | Basic's absolute left badge; underlined letter; `<kbd>` in the text; a hint line under the buttons | user-visible text/UX | yes | Q-2 auto-accepted (recommended) |
| D-3 | Each answer button gets `aria-label={ANSWER_NAMES[a]}`, `aria-keyshortcuts={letter}`, `data-shortcut={letter}`; `textContent` unchanged | Letter in DOM text (breaks locked text assertions) | Same as TASK-4.4 D-1; no re-pins | no | n/a |
| D-4 | `ANSWER_KEYS: Record<Answer, string> = { fold: 'F', call: 'C', check: 'K', raise: 'R' }` lives in `AdvancedDrill.tsx` (UI concern) | In `src/core/answer/answer.ts` | Not domain logic; keeps core untouched | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/AdvancedDrill.tsx` — `ANSWER_KEYS`, the listener and the three button attributes (~30 lines).
- `src/ui/app.css` — `.advanced-answers button::before` badge, per Q-2 (~15 lines).
- `src/ui/AdvancedDrill.keys.acceptance.test.tsx` — create: SPEC-01..05 (~180 lines).
- `e2e/layout-sweep.spec.ts` — append one `SWEEP_STATES` entry "Advanced drill, keyboard only" (~90 lines): SPEC-06.
- `README.md` — one sentence after the Basic shortcuts sentence (`README.md:133-135`): SPEC-07.

### Components, interfaces and data
- In `AdvancedCardView`: `useEffect` with deps `[card, answered, onAnswer]`. If `answered || onAnswer === undefined`,
  attach nothing. Otherwise `onKeyDown(e)`: return if `e.repeat || e.isComposing || hasCommandModifier(e)`; return if
  `e.target` is an Element inside `input, select, textarea` or is content-editable; `a = legalAnswers(card.spot).find(x
  => ANSWER_KEYS[x] === e.key.toUpperCase())`; if none, return (not prevented); else `e.preventDefault(); onAnswer(a)`.
- Button: `<button type="button" aria-label={name} aria-keyshortcuts={k} data-shortcut={k} …>{name}</button>`.

### Rules and algorithms
- SB unopened (legal F/C/R): 'f'/'F' → fold, 'c'/'C' → call, 'r'/'R' → raise; 'k' → nothing.
- BB limpers (legal K/R): 'k' → check, 'r' → raise; 'f', 'c' → nothing, card unchanged, not prevented.
- After a pick, no letter changes the pick, record or feedback (A-3); Enter/Space continue as today.

### Error handling and configuration
- None: no failure paths, no setting.

## 6. Behaviour specification

### SPEC-01: Buttons show their keys and keep their names
- Verifies: AC#1
- Behaviour: Given `ADVANCED_FIXTURES.SB` rendered, Then the answers in order have `data-shortcut` and
  `aria-keyshortcuts` ["F","C","R"], and `aria-label` and `textContent` ["Fold","Call","Raise"]. Given
  `ACTION_FIXTURES['BB limpers']`, Then ["K","R"] and ["Check","Raise"].
- Verification: acceptance `src/ui/AdvancedDrill.keys.acceptance.test.tsx::each answer carries its key F, C, K or R and keeps its name`

### SPEC-02: F, C, R pick and grade on an SB unopened card
- Verifies: AC#2, DoD#1
- Behaviour: Given `<AdvancedDrill card={ADVANCED_FIXTURES.SB} seed={1} onAnswered={spy} />`, When keydown 'f', 'c'
  or 'r' (fresh mount each) and also 'R' with `shiftKey` is dispatched on `document.body`, Then the event is
  `defaultPrevented`, the feedback "Your answer" is "Fold"/"Call"/"Raise", the status equals
  `gradeText(gradeAdvanced(SB spot, hand, answer))`, that button has `aria-pressed="true"`, and `spy` was called once
  with `record.answer` equal to the answer.
- Verification: acceptance `src/ui/AdvancedDrill.keys.acceptance.test.tsx::F, C and R pick and grade Fold, Call and Raise on an SB unopened card`

### SPEC-03: Only legal answers respond on a BB limpers card
- Verifies: AC#3
- Behaviour: Given the BB limpers card waiting, When 'f' then 'c' are dispatched, Then neither is prevented, no
  feedback exists, the answers are still ["Check","Raise"] with no `aria-pressed`, the hole-card codes are unchanged
  and `spy` was not called. When 'k' follows, Then it is prevented and "Your answer" is "Check" and graded. Also on
  the SB card, 'k' picks nothing and is not prevented.
- Verification: acceptance `src/ui/AdvancedDrill.keys.acceptance.test.tsx::on a BB limpers card K picks Check and F or C pick nothing`

### SPEC-04: Ignored keys: modifiers, repeats, form controls, feedback showing
- Verifies: AC#2, AC#3
- Behaviour: Given the SB card waiting, When 'r' is dispatched with `repeat`, with `isComposing`, with each of
  ctrlKey/metaKey/altKey, or on an `<input>` appended to the body, Then none is prevented and nothing is picked.
  Given the SB card answered with 'f', When 'c', 'r' and 'k' are dispatched, Then none is prevented, "Your answer"
  stays "Fold", only Fold is `aria-pressed="true"` and `spy` was called exactly once.
- Verification: acceptance `src/ui/AdvancedDrill.keys.acceptance.test.tsx::modifiers, held keys, a focused form field or the feedback leave the card alone`

### SPEC-05: Answers are native buttons that keyboard activation picks, even while guarded
- Verifies: AC#4
- Behaviour: Given `AdvancedCardView` with the SB card and `guardAnswers`, Then each answer is a `<button>` without
  `tabindex="-1"` or `disabled`; When each is clicked with `detail 0` (keyboard activation), Then `onAnswer` gets that
  answer.
- Verification: acceptance `src/ui/AdvancedDrill.keys.acceptance.test.tsx::every answer is a focusable native button that keyboard activation picks even while guarded`

### SPEC-06: Keyboard-only Advanced drill, visible badges and focus rings (sweep state)
- Verifies: AC#1, AC#4, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: New `SWEEP_STATES` entry "Advanced drill, keyboard only" (`drillCard: true`). `open`: go to '/', press
  Enter on the "Advanced drill" link, wait for the "Your action" group. `check`: (a) for each answer button,
  `getComputedStyle(el,'::before').content` is `"<letter>"` and equals `aria-keyshortcuts`, with letter per D-1;
  (b) after a Shift press, `focus()` on "Back to Home", "End deck" and every answer gives `outline-style` ≠ 'none' and
  width > 0; (c) Chromium only (TASK-4.4 A-5): Tab from page start reaches every visible `a[href], button`;
  (d) focus the first answer, press Space → "Your answer" shows its name; Tab to Continue (ring visible), Enter →
  a new card; press the first answer's letter → "Your answer" shows that answer's name. The shared loop then runs
  axe, 44 × 44 targets, no horizontal scroll at 320–1440 and the 375 × 667 fit.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Advanced drill, keyboard only`

### SPEC-07: README describes the Advanced shortcuts
- Verifies: DoD#7
- Behaviour: README.md contains "F Fold, C Call, K Check, R Raise" and says only the card's answers respond.
- Verification: command `grep -c "F Fold, C Call, K Check, R Raise" README.md` → 1

### SPEC-08: Gates
- Verifies: DoD#2, DoD#3
- Behaviour: Lint, typecheck and Prettier pass with zero warnings; coverage stays ≥ 90% `src/core/**`, ≥ 70% overall.
- Verification: command `npm run lint && npm run typecheck && npm test`

## 7. Edge cases
- Illegal key for the spot → SPEC-03. Modifiers, repeat, IME, form field → SPEC-04. Feedback showing → SPEC-04.
- Double key press: the first press sets `pick`, which detaches the listener → SPEC-04.
- Tap guard after Continue: pointer-only → SPEC-05 (A-6).
- Discard question / deck summary: `AdvancedCardView` not mounted, no listener.
- Focus on an answer button then a letter: the listener is on `document`, buttons are not form controls, so the
  letter answers (intended for table speed).

## 8. Security considerations
N/A: local keyboard events only; no network, storage format, dependency or randomness change. DoD#6 checked by the
sweep's origin check.

## 9. Non-functional
- 44 × 44 targets, no horizontal scroll at 320/375/768/1024/1440, drill card fits 375 × 667, axe zero violations —
  all in the shared sweep (SPEC-06).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open Advanced drill, answer with F/C/K/R, Enter to continue, try an illegal key.
- New tests: `src/ui/AdvancedDrill.keys.acceptance.test.tsx` → SPEC-01..05; `e2e/layout-sweep.spec.ts` (appended
  state, `npm run e2e -- layout-sweep`) → SPEC-06. No slow tests.
- Judge scenario: open Advanced drill at 320 px; check each button shows its letter without overlap; answer five
  cards with letters and Enter only; on a BB limpers card press F and C (nothing) then K; press Cmd+R on a card
  (browser reload, no answer).

## 11. Open questions
None — Q-1..Q-3 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-5.12/qa.md`.
