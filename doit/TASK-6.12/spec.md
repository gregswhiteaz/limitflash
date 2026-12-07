# Spec: TASK-6.12 — Do not answer lesson card 1 when I double-click Start practice

Status: READY (approved 2026-12-06)
Task: TASK-6.12 · Parent/epic: TASK-6 · Requirements: n/a (bug follow-up of TASK-6.11, doc-51) · Dream: limit-flash

## 1. Summary
A double-click on Learn → "Start practice" answers lesson card 1, because the tier answers appear under the pointer and the first card is unguarded (TASK-6.11 A-2). Arm the existing 500 ms tap guard (`useTapGuard`) on card 1 when practice was opened by a pointer click. Nothing else changes.

## 2. Scope
- In scope: `Learn` records whether Start practice was a pointer click; `LessonPractice` passes `guardFirstCard` to `BasicCardView`, which arms `TierAnswers` for card 1. One unit test file, one e2e spec.
- Not doing: guarding Home → Basic drill / Advanced drill (not affected, AC#4 check below); changing lesson page Next/Previous; any visual, grading, record or tick change; touching locked tests.
- Scope budget: files=5, lines=150   (Learn.tsx ~+6, LessonPractice.tsx ~+5, BasicDrill.tsx ~+5, unit test ~90, e2e ~40)

### Assumptions
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Guard is armed only when Start practice's click has `detail >= 1`; a keyboard activation (detail 0) leaves card 1 unguarded. | yes | Same rule as TASK-6.10/6.11 (keyboard never guarded, AC#3). | Always guard card 1 (would delay keyboard users). |
| A-2 | Prop on `BasicCardView` and `LessonPractice` is `guardFirstCard?: boolean` (default false), so `BasicDrill` and `AdvancedDrill` are unchanged. | yes | Smallest change; Home drills proven unaffected. | Always guard in BasicCardView (would delay Home drill card 1). |
| A-3 | Practice reopened after finishing is a fresh pointer click and is guarded the same way. | yes | Each open re-reads the flag. | none |

## 3. Current system
- `src/ui/tap-guard.ts:9` `useTapGuard(ref, armed, key)` sets `data-tap-guard` for `TAP_GUARD_MS` (500, `src/ui/Feedback.tsx:34`) on mount/when armed changes; `isGuardedTap` (`:26`) ignores clicks with detail > 0 inside it.
- `src/ui/BasicDrill.tsx:58-74`: `TierAnswers guarded={continued}`; false on card 1. `BasicCardView` is shared by `BasicDrill` (`:38`) and `LessonPractice` (`src/ui/LessonPractice.tsx:97`).
- `src/ui/Learn.tsx:116`: Start practice does `setOpen({ ...open, practice: true })`; `:79-90` renders `LessonPractice`.
- Existing code to reuse: `useTapGuard`, `isGuardedTap`, `continue-tap-guard.test.tsx` helpers pattern (fake timers, `tap` with detail) → copy the pattern, do not import from a locked test.

### AC#4 check (scratch Playwright, Chromium + WebKit, 375×667, run by the spec writer, scratch file deleted)
- Learn → double-click Start practice: card 1 answered (feedback `status` shown) in both browsers. AFFECTED, fixed here.
- Lesson page Next → Next/Start practice (same slot): a double-click on Next at the penultimate page ended on page 4/4 in both browsers, no practice opened, no answer. Not affected.
- Home → Basic drill / Advanced drill: not affected per TASK-6.11 (task text); no change. No other in-place button→answers swaps exist (`grep BasicCardView|LessonPractice src`: only Learn and the drills).

### Locked tests (`locked_tests` in `doit/*/state.json`)
- E2E answering card 1 after Start practice: `e2e/lesson-tick.spec.ts:55` (owner TASK-3.3) and `e2e/layout-sweep.spec.ts:508` (owners TASK-1.16 and others) already use `.press('Enter')` (keyboard, detail 0, unguarded). `layout-sweep.spec.ts:477-483` only checks visibility. No other e2e mentions Start practice. Re-pins needed: none; added e2e time on existing tests: 0 s.
- Unit: `Learn.practice.test.tsx` (owners TASK-3.2, 3.3, 6.10, 6.11) and `Learn.ticks.test.tsx` (3.3, 6.10, 6.11) use `el.click()` (detail 0), so card 1 is unguarded and they stay green unchanged.
- New e2e time: one test at 375×667 × 2 browsers ≈ +2 s total (≈ 1 s each, incl. a 600 ms wait).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | New optional `guardFirstCard` prop threaded Learn → LessonPractice → BasicCardView; `guarded={continued || guardFirstCard}`. | Guard card 1 in all BasicCardView uses | Home drill unaffected, avoid delay there. | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/Learn.tsx` — Start practice `onClick={(e) => setOpen({...open, practice: true, guardFirst: e.detail > 0})}`; pass `guardFirstCard={open.guardFirst}` to `LessonPractice` (extend the `open` state type; `goTo` resets it to false).
- `src/ui/LessonPractice.tsx` — optional `guardFirstCard` prop passed to `BasicCardView`.
- `src/ui/BasicDrill.tsx` — optional `guardFirstCard` prop on `BasicCardView`; `<TierAnswers guarded={continued || guardFirstCard === true} …/>`.
- `src/ui/practice-start-guard.test.tsx` (new) — unit tests.
- `e2e/practice-double-click.spec.ts` (new) — e2e.

### Rules
`useTapGuard` is keyed on `armed`, so card 1 arms on mount, disarms after 500 ms; later cards are armed via `continued` as today. No CSS change (`data-tap-guard` styling exists).

## 6. Behaviour specification

### SPEC-01: double-click on Start practice leaves card 1 unanswered
- Verifies: AC#1
- Behaviour: Given the last page of lesson 1, When Start practice receives a pointer click and, within 500 ms, a second pointer click lands on a tier answer, Then no Feedback appears, no answer record is stored, and the five tier answers remain.
- Verification: acceptance `src/ui/practice-start-guard.test.tsx::a pointer click on Start practice guards card 1`

### SPEC-02: tap after the guard answers once
- Verifies: AC#2, AC#5
- Behaviour: Given card 1 just appeared after a pointer click on Start practice, When 500 ms have passed and a tier answer is tapped, Then Feedback shows and exactly one record is stored with unchanged grading; the tick logic of card 5 is unchanged (existing tests).
- Verification: acceptance `src/ui/practice-start-guard.test.tsx::a tap after 500 ms answers card 1 exactly once`

### SPEC-03: keyboard is never delayed
- Verifies: AC#3
- Behaviour: Given card 1 just appeared after a pointer click on Start practice, When a tier answer is activated with detail 0 at once, Then it answers immediately; and when Start practice itself was activated by keyboard (detail 0), a pointer tap on card 1 answers at once.
- Verification: acceptance `src/ui/practice-start-guard.test.tsx::keyboard answers card 1 at once`

### SPEC-04: other first cards unchanged
- Verifies: AC#4, AC#5
- Behaviour: Given Home → Basic drill card 1 (no prop), When a pointer tap lands at once, Then it answers (unchanged); the existing locked unit and e2e suites pass untouched.
- Verification: unit `src/ui/practice-start-guard.test.tsx::the Basic drill first card stays unguarded` and command `npm test`

### SPEC-05: e2e double-click in real browsers
- Verifies: AC#6
- Behaviour: Given Learn → lesson 1 last page in Chromium and WebKit at 375×667, When Start practice is double-clicked, Then card 1 shows `1 / 5` with the five tier buttons and no `status`; after 600 ms a click on a tier answers it (one `status`). Fails without the fix (scratch run answered the card in both browsers).
- Verification: acceptance `e2e/practice-double-click.spec.ts::a double-click on Start practice does not answer lesson card 1`

## 7. Edge cases
Keyboard activation: SPEC-03. Practice reopened after completion: same path as A-3 (covered by SPEC-01 setup). Unmount within 500 ms: `useTapGuard` cleanup clears the timer (existing). Slow device: guard is a timer from mount, as TASK-6.10/6.11.

## 8. Security considerations
N/A — no input, storage format, dependency or randomness change.

## 9. Non-functional
No visual change; locked layout-sweep must pass unchanged. Added e2e time ≈ +2 s.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview -- --port 4173`, open `http://localhost:4173/limitflash/` → Learn → 1 Hand tiers → last page → double-click Start practice: card 1 stays unanswered.
- New tests: `src/ui/practice-start-guard.test.tsx` (SPEC-01..04), `e2e/practice-double-click.spec.ts` (SPEC-05, the single e2e journey). Judge scenario: the Run command above, then wait 1 s and tap an answer.

## 11. Open questions
None.

## 12. Clarifications log
See `doit/TASK-6.12/qa.md` (none).
