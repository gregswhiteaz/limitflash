# Spec: TASK-4.4 — Answer a Basic card with number keys

Status: READY (approved 2026-12-07)
Task: TASK-4.4 · Parent/epic: TASK-4 · Requirements: REQ-046 (046.1, 046.3, 046.4), REQ-047.2, REQ-048, REQ-049.1 · Dream: limit-flash

## 1. Summary
On any Basic answer card, the keys 1 to 5 pick Premium, Strong, Playable, Speculative or Trash, and each answer
button shows its key. Shortcuts are ignored while Ctrl, Cmd or Alt is held. The Feedback's Enter/Space continue gets
the same modifier guard (TASK-6.1 judge J-1-01), so browser shortcuts such as Cmd+Enter keep working. Keyboard-only
use of the whole Basic drill screen (Tab, a visible focus ring, Enter/Space) is proved by one new layout-sweep state.

## 2. Scope
- In scope: a document-level 1–5 key listener in `TierAnswers` (`src/ui/BasicDrill.tsx`), which means the Basic
  drill (stream and deck) and lesson 1 practice, because both render `BasicCardView`. Also in scope: a shortcut
  badge drawn with CSS on each tier button, a tiny shared key helper `src/ui/keys.ts`, the modifier guard in
  `src/ui/Feedback.tsx`, one new unit/acceptance test file, one appended `SWEEP_STATES` entry, and a README sentence.
- Not doing: no Advanced shortcuts (F, C/K, R belong to TASK-5.12, which is still To Do). No change to the answer
  buttons' accessible names or `textContent`, so no locked test is re-pinned. No Shift guard: Shift+digit is how
  AZERTY users type digits, and Shift+Space is not in AC#5. No new e2e file, no new dependency, no new colour token,
  no global `:focus-visible` restyle (see A-4). No edits to existing sweep states (additive only).
- Scope budget: files=7, lines=300

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The shortcuts and badges also apply in lesson 1 practice | yes | `BasicLessonPractice` renders the same `BasicCardView` (`src/ui/LessonPractice.tsx:23,141`). A badge that shows but does nothing would mislead, and its `answer` already ignores a second pick (`:126`) | Opt-out prop on `BasicCardView` for practice |
| A-2 | Keys are matched on `event.key` ('1'–'5'), so the top row and the numpad both work, and Shift is allowed | yes | AZERTY needs Shift for digits; `event.code` would tie the shortcuts to physical keys | Match `event.code` Digit1–5 only |
| A-3 | Auto-repeat (`event.repeat`) and IME composition (`event.isComposing`) keydowns are ignored and are not prevented | yes | A held key must never answer the next card. This mirrors Feedback's repeat rule (`src/ui/Feedback.tsx:108-111`) | Allow repeats |
| A-4 | The visible focus indicator is the UA default ring (`outline: auto`). No rule in `app.css` removes it (`grep outline src/ui/app.css` → only `.chart-grid` cells, `:743,785`). If the new sweep check measures `outline-style: none` in a browser, the builder adds one scoped rule `.tier-answers button:focus-visible, .end-deck:focus-visible, .feedback-continue:focus-visible { outline: 3px solid var(--cell-focus); outline-offset: 2px; }` | yes | Smallest change; the Home snapshot and the palette tokens stay untouched | Global `:focus-visible` style |
| A-5 | The Tab-order walk in the sweep runs in Chromium projects only. Focus-ring visibility is checked in every project | yes | macOS WebKit skips links on Tab unless the "Press Tab to highlight each item" setting is on. Precedent for a Chromium-only check: `e2e/layout-sweep.spec.ts:2232` | Walk in both browsers with `page.keyboard.press('Alt+Tab')` in WebKit |
| A-6 | A shortcut key that answers calls `preventDefault()` | yes | Digits have no default action on this screen, and this keeps the browser's find-as-you-type from starting | Leave default |

## 3. Current system
- `src/ui/BasicDrill.tsx:172-229` `BasicCardView` shows hole cards, then `TierAnswers` or, after a pick, `Feedback` +
  `TierGrid`. `:231-258` `TierAnswers` maps `TIERS` to `<button type="button">{TIER_NAMES[tier]}</button>`, and a
  pointer click is filtered by `isGuardedTap` (keyboard activation `detail 0` is never guarded, `src/ui/tap-guard.ts:25-35`).
  Callers: `BasicDeck` (`:139-145`), `BasicStream` (`:166`), `BasicLessonPractice` (`src/ui/LessonPractice.tsx:141`).
- `src/ui/Feedback.tsx:104-119` has a document `keydown` listener. Enter/Space continue unless the event is a repeat
  (prevented) or targets a control. It has **no modifier check**: today Cmd+Enter continues and is prevented (AC#5 bug).
  `AdvancedFeedback` uses the same `Feedback` (`src/ui/AdvancedDrill.tsx:116`), so the fix covers Advanced too.
- No other global key handling exists (`grep keydown src` → only Feedback and `ChartGrid` cell handlers).
- `src/core/tier/tier.ts:8,10,77` `TIERS`, `TIER_NAMES`, `tierNumber(tier)` → 1..5 in shortcut order.
- `src/ui/app.css:194-199` `.tier-answers button { width: 100%; min-height: 44px; padding: 8px 16px }`, one per row
  (`:184-188` column flex). At 320 px the button is 288 px wide or more, and "Speculative" plus a ~24 px badge fits on
  one line, so the height stays 44.
- Locked tests find answers by exact `textContent` (e.g. `src/ui/BasicDrill.test.tsx:103-109`,
  `src/ui/BasicDrill.tiers.acceptance.test.tsx:67`) or by exact accessible name (`e2e/continue-double-tap.spec.ts:29`,
  `e2e/feedback-double-tap.spec.ts:30`, `e2e/practice-double-click.spec.ts:21-30`, `e2e/deck-end.spec.ts:60`,
  `e2e/basic-drill-seed.spec.ts:88`, `e2e/start-here.spec.ts:31`, `e2e/privacy.spec.ts:161`, and others). The design
  below keeps both exactly the tier name.
- `e2e/layout-sweep.spec.ts:140-145` `SweepState`; every state gets origin, axe, 44 × 44 targets and no-horizontal-scroll
  checks at all widths (DoD#4, #5, #6, #8). `:2232` precedent for `test.info().project.name.startsWith('chromium')`.
- Tests: Vitest + happy-dom (`// @vitest-environment happy-dom`), mount/act harness as in `src/ui/BasicDrill.feedback.test.tsx:50`
  (`key()` helper dispatching `KeyboardEvent`), and `LessonPractice` harness `src/ui/LessonPractice.test.tsx:42,80`.
- Existing code to reuse:
  - `src/core/tier/tier.ts:77` `tierNumber` → the digit for each tier (no new table).
  - `src/ui/Feedback.tsx:104-119` → the listener pattern (document keydown in `useEffect`, cleanup on unmount).
  - `src/ui/BasicDrill.feedback.test.tsx:50` `key()` and `twinDeals` → keyboard events and "card unchanged" checks.
  - `src/ui/LessonPractice.test.tsx:80` `practice()` + `createMemoryProgressStore` → the lesson practice harness.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Each tier button gets `data-shortcut="<n>"`, `aria-keyshortcuts="<n>"` and `aria-label={TIER_NAMES[tier]}`. The digit is drawn by CSS `::before { content: attr(data-shortcut) }` and is not in the DOM text | `<kbd>` child (changes `textContent` and breaks ~20 locked tests); name "1 Premium" (re-pins 13 e2e files, see Q-2) | Keeps `textContent` and the accessible name exactly the tier name, and exposes the shortcut to assistive tech | yes | Approved by Q-2 (auto-accepted, recommended) |
| D-2 | Badge style: Approved by Q-1 (auto-accepted, recommended) | — | user-visible text/UX | yes | pending |
| D-3 | New `src/ui/keys.ts`: `hasCommandModifier(e: Pick<KeyboardEvent,'ctrlKey'\|'metaKey'\|'altKey'>): boolean`, used by Feedback and TierAnswers (TASK-5.12 can reuse it) | Inline the check twice | One definition of "browser shortcut" for both listeners | no | n/a |
| D-4 | Feedback's modifier check runs **before** the repeat check | After it | A held Cmd+Enter repeat must not be prevented either (AC#5) | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/keys.ts` — create: `hasCommandModifier` (~6 lines).
- `src/ui/BasicDrill.tsx` — modify `TierAnswers`: the shortcut listener and the three button attributes (~25 lines).
- `src/ui/Feedback.tsx` — modify: one guard line plus an import (~3 lines).
- `src/ui/app.css` — add `.tier-answers button::before` badge rule (~12 lines), plus A-4's rule only if needed.
- `src/ui/BasicDrill.keys.acceptance.test.tsx` — create: SPEC-01..06 (~170 lines).
- `e2e/layout-sweep.spec.ts` — append one `SWEEP_STATES` entry "Basic drill, keyboard only" (~70 lines): SPEC-07.
- `README.md` — one sentence after "never delayed." (`README.md:118`): SPEC-08.

### Components, interfaces and data
- `hasCommandModifier(e) = e.ctrlKey || e.metaKey || e.altKey`.
- `TierAnswers` adds `useEffect(() => { document.addEventListener('keydown', h); return remove }, [onAnswer])`, where
  `h(e)` returns early if `e.repeat || e.isComposing || hasCommandModifier(e)`. It then sets
  `tier = TIERS.find(t => String(tierNumber(t)) === e.key)`. If a tier matches, it calls `e.preventDefault()` and then
  `onAnswer(tier)`. The tap guard is not consulted (it is pointer-only).
- Button: `<button type="button" aria-label={name} aria-keyshortcuts={n} data-shortcut={n}>{name}</button>`.
- `Feedback` keydown: `if (key not Enter/Space) return; if (hasCommandModifier(event)) return;` followed by the existing logic.

### Rules and algorithms
- '1'→premium, '2'→strong, '3'→playable, '4'→speculative, '5'→trash. Any other key (e.g. '0', '6', 'f', 'F') does
  nothing and is not prevented.
- The listener exists only while `TierAnswers` is mounted (a card waiting for an answer). On feedback, the deck
  summary or the discard question, digits do nothing.

### Error handling and configuration
- None: there are no failure paths. There is no setting to turn the shortcuts off.

## 6. Behaviour specification

### SPEC-01: Keys 1–5 pick and grade the matching tier
- Verifies: AC#1, DoD#1
- Behaviour: Given a seeded Basic card (stream mode) waiting for an answer, When keydown `n` (n = 1..5) is dispatched
  on `document.body`, Then the feedback shows "Your pick" = `TIER_NAMES[TIERS[n-1]]` and the grade equals
  `gradeText(gradeBasic(hand, TIERS[n-1]))`. The event is `defaultPrevented`. The same holds in deck mode (the progress becomes "1 / 20").
- Verification: acceptance `src/ui/BasicDrill.keys.acceptance.test.tsx::keys 1 to 5 pick and grade Premium, Strong, Playable, Speculative and Trash`

### SPEC-02: Every answer button shows its shortcut and keeps the tier name
- Verifies: AC#2
- Behaviour: Given a Basic card, Then the five buttons in order have `data-shortcut` and `aria-keyshortcuts` "1".."5",
  `aria-label` and `textContent` exactly "Premium", "Strong", "Playable", "Speculative", "Trash". (The visible
  rendering is checked in SPEC-07.)
- Verification: acceptance `src/ui/BasicDrill.keys.acceptance.test.tsx::each answer button carries its shortcut 1 to 5 and keeps the tier name`

### SPEC-03: Other keys, repeats and modifiers do not answer
- Verifies: AC#3
- Behaviour: Given a card waiting for an answer, When keydown '0', '6', 'f' or 'F' is dispatched, or '1' with
  `repeat: true`, or '1' with ctrlKey, metaKey or altKey, Then the five answers are still shown, the hole-card codes
  are unchanged, no feedback exists, and no event is `defaultPrevented`.
- Verification: acceptance `src/ui/BasicDrill.keys.acceptance.test.tsx::0, 6, F, a held key or a modifier with a digit picks nothing`

### SPEC-04: Modifier + Enter/Space on the feedback neither continues nor is prevented
- Verifies: AC#5
- Behaviour: Given an answered Basic card showing feedback, When keydown Enter or ' ' is dispatched on `document.body`
  with each of ctrlKey, metaKey or altKey (also with `repeat: true`), Then the feedback stays, the hole-card codes equal
  deal 1, and `defaultPrevented` is false. A plain Enter afterwards still deals deal 2.
- Verification: acceptance `src/ui/BasicDrill.keys.acceptance.test.tsx::Ctrl, Cmd or Alt with Enter or Space on the feedback deals nothing and is not prevented`

### SPEC-05: Shortcuts work in lesson 1 practice, once per card
- Verifies: AC#1
- Behaviour: Given lesson 1 practice with cards [AA, K8s, 72o, QQ, T9s] and a memory store, When '2' is pressed and
  then '1', Then the feedback shows Your pick "Strong", and exactly one record with `answer: 'strong'` is stored.
- Verification: acceptance `src/ui/BasicDrill.keys.acceptance.test.tsx::lesson 1 practice answers with the number keys once per card`

### SPEC-06: Answers stay native buttons that keyboard activation can pick
- Verifies: AC#4
- Behaviour: Given a card whose answers are tap-guarded (just after Continue), Then each answer is a `<button>` with
  no `tabindex="-1"` and not `disabled`. When it is activated by keyboard (`click()` with `detail 0`), Then that tier
  is picked, for each of the five tiers.
- Verification: acceptance `src/ui/BasicDrill.keys.acceptance.test.tsx::every answer is a focusable native button that keyboard activation picks even while guarded`

### SPEC-07: Keyboard-only Basic drill, visible badges and focus ring (sweep state)
- Verifies: AC#2, AC#4, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: In a new `SWEEP_STATES` entry "Basic drill, keyboard only" (`drillCard: true`), `open` goes to '/', presses
  Enter on the "Basic drill" link, and waits for the "Trash" button. `check`:
  (a) for each tier, the button found by `getByRole('button', { name, exact: true })` has
  `getComputedStyle(el, '::before').content === '"<n>"'` and `aria-keyshortcuts` "<n>";
  (b) for each of the "Back to Home" link, "End deck" and the five answers, `focus()` after a keyboard press gives
  computed `outline-style` ≠ 'none' and `outline-width` > 0;
  (c) Chromium only (A-5): pressing Tab from the page start reaches every visible `a[href], button` on the screen;
  (d) pressing Space on the focused "Playable" button shows the feedback "Your pick Playable". Pressing Tab until
  Continue is focused (with outline ≠ none) and then Enter shows a new card. Pressing '5' shows "Your pick Trash".
  The shared loop then runs axe, the 44 × 44 targets, no horizontal scroll at 320–1440 and the 375 × 667 fit.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Basic drill, keyboard only`

### SPEC-08: README describes the shortcuts
- Verifies: DoD#7
- Behaviour: README.md contains "1 Premium, 2 Strong, 3 Playable, 4 Speculative, 5 Trash" and states that keys held
  with Ctrl, Cmd or Alt are left to the browser.
- Verification: command `grep -c "1 Premium, 2 Strong, 3 Playable, 4 Speculative, 5 Trash" README.md` → 1

### SPEC-09: Gates
- Verifies: DoD#2, DoD#3
- Behaviour: Lint, typecheck and Prettier pass with zero warnings. Coverage stays ≥ 90% for `src/core/**` and ≥ 70% overall.
- Verification: command `npm run lint && npm run typecheck && npm test`

## 7. Edge cases
- Held key (auto-repeat) → SPEC-03. Modifier with a digit → SPEC-03. Modifier with Enter/Space → SPEC-04.
- A double key press on one card: the first press unmounts `TierAnswers`, so the listener is gone. Practice also
  ignores a second pick → SPEC-05.
- Tap guard after Continue: it is pointer-only, so keys and keyboard activation are never blocked → SPEC-06.
- Discard question / deck summary: `TierAnswers` is not mounted, so there is no listener (§5 rule). There is no text
  input on these screens, so there are no typing conflicts.
- IME composition → A-3 (ignored). A Mac has no NumLock-off numpad case that sends a different `key`.

## 8. Security considerations
N/A. The only input is keyboard events with local effects. There is no network, storage format change, new
dependency or randomness. DoD#6 is checked by the sweep's origin check.

## 9. Non-functional
- 44 × 44 targets and no horizontal scroll at 320/375/768/1024/1440, and the drill card fits 375 × 667, all in the
  shared sweep (SPEC-07). axe reports zero violations.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open Basic drill, then press 1–5, Enter to continue, and Cmd+Enter (nothing happens)
- New tests: `src/ui/BasicDrill.keys.acceptance.test.tsx` → SPEC-01..06; `e2e/layout-sweep.spec.ts` (appended
  state, run via `npm run e2e -- layout-sweep`) → SPEC-07. No loop here is heavy, so no 30 s timeout is needed.
- Judge scenario: open Basic drill and answer five cards using only the keys 1–5 and Enter. Check that each button
  shows its digit at 320 px wide. Press Cmd+Enter on the feedback and confirm no new card appears. Open Learn →
  lesson 1 → Start practice, then answer with '3'.

## 11. Open questions
None — Q-1..Q-2 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-4.4/qa.md`.
