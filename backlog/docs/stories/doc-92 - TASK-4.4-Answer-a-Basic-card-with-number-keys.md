---
id: doc-92
title: 'TASK-4.4: Answer a Basic card with number keys'
type: other
created_date: '2026-12-07T23:33:00Z'
updated_date: '2026-12-07T23:33:00Z'
---
# TASK-4.4: Answer a Basic card with number keys

Status: Done (judge PASS) · Completed: 2026-12-07 · Epic: TASK-4 — Drill Basic: name the tier · Milestone: m-1 · Requirements: REQ-046 (046.1, 046.3, 046.4), REQ-047.2, REQ-048, REQ-049.1 · Branch: doit/TASK-4.4

## What was asked
On a Basic card, keys 1 to 5 pick Premium, Strong, Playable, Speculative and Trash. Each answer button shows its key. Keys held with Ctrl, Cmd or Alt are left to the browser. The whole drill screen works by keyboard alone, with a visible focus ring. Spec: doit/TASK-4.4/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Shortcuts and badges also apply in lesson 1 practice | yes | It renders the same `BasicCardView`; a badge that did nothing would mislead | Opt-out prop on `BasicCardView` |
| A-2 | Match on `event.key` '1'–'5', so top row and numpad both work and Shift is allowed | yes | AZERTY needs Shift for digits | Match `event.code` |
| A-3 | Auto-repeat and IME-composition keydowns are ignored, not prevented | yes | A held key must not answer the next card | Allow repeats |
| A-4 | Focus ring is the browser default; add a scoped outline rule only if the sweep measures none | yes | Smallest change | Global `:focus-visible` style |
| A-5 | Tab-order walk runs in Chromium projects only; ring visibility is checked everywhere | yes | macOS WebKit skips links on Tab by default | Walk in WebKit with Alt+Tab |
| A-6 | An answering key calls `preventDefault()` | yes | Stops find-as-you-type | Leave default |
| Q-1 | Badges are drawn in CSS (auto-accepted) | yes | Keeps `textContent` unchanged | `<kbd>` child |
| Q-2 | Accessible name stays the tier name, plus `aria-keyshortcuts` (auto-accepted) | yes | Avoids re-pinning 13 e2e files | Name "1 Premium" |

To review: the accessibility trade-off in Q-2 has not been tested with real VoiceOver. The risk is judged low, because screen readers consume their own modifier keys.

## Clarifications and decisions
- D-1: each tier button gets `data-shortcut`, `aria-keyshortcuts` and `aria-label`. The digit is drawn by `::before` (Q-1, Q-2).
- D-3: one shared `hasCommandModifier` helper.
- D-4: Feedback's modifier check runs before its repeat check.
- Questions asked: 0 (Q-1 and Q-2 were auto-accepted as recommended).

## What was built
- `src/ui/keys.ts` (new): `hasCommandModifier(e)` is true if Ctrl, Meta or Alt is held.
- `src/ui/BasicDrill.tsx`: `TierAnswers` adds a document keydown listener. It ignores repeats, IME and modifiers. Keys '1'–'5' call `preventDefault()` and then `onAnswer(tier)`. Buttons get the three new attributes. This also covers deck, stream and lesson practice.
- `src/ui/Feedback.tsx`: Enter/Space continue is skipped when a modifier is held. The click handler also returns early for the keyboard click that Ctrl/Alt/Cmd+Space produces on a focused Continue (judge fix J-1-01). This also covers Advanced feedback.
- `src/ui/app.css`: `.tier-answers button::before` badge.
- `src/ui/BasicDrill.keys.acceptance.test.tsx` (new), `e2e/layout-sweep.spec.ts` (new state "Basic drill, keyboard only"), README sentence.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | Keys 1–5 grade the tier (stream, deck) | acceptance test | Pass | gates, judge r2 |
| SPEC-02 | Buttons carry key and tier name | acceptance test | Pass | gates |
| SPEC-03 | 0/6/F, repeats, modifiers do nothing | acceptance test | Pass | gates |
| SPEC-04 | Modifier+Enter/Space does not continue | acceptance test, with the Continue-focused Space case added after judge r1 | Pass (fails without the fix) | judge/verdict-2.json |
| SPEC-05 | Lesson practice, once per card | acceptance test | Pass | gates |
| SPEC-06 | Native focusable buttons | acceptance test | Pass | gates |
| SPEC-07 | Badges, focus ring, Tab order, axe | layout-sweep e2e | Pass (axe 0 issues) | judge r2 |
| SPEC-08 | README text | grep | Pass; count is 2 because the phrase already existed | judge r2 |
| SPEC-09 | Lint, typecheck, coverage | `npm run lint && npm run typecheck && npm test` | Pass | gates/fix-4.json |

- Judge end-to-end in Chromium and WebKit: top row and numpad keys, in decks, streams and lesson practice. Modifier guards hold.
- Judge round 1 FAILED SPEC-04 (J-1-01). With Continue focused, Ctrl/Alt/Cmd+Space produced a native keyboard click (detail 0) that continued. The fix was an early return in Feedback's click handler plus a new test. Round 2 PASS, 9/9.

## Review
No blocking findings in either round.

### Non-blocking review notes (deliberately not fixed)
- Round 1, 3 NITs. One is WCAG 2.5.3 label-in-name (the badge digit is not in the accessible name). It was accepted via Q-2.
- Round 2, 1 NIT. It concerns the accessibility risk above, which is low.
- Scope: about 375 changed lines against a budget of 300.
- Pre-existing, outside the spec: in Chromium on macOS, Ctrl+mouse-click is a right-click and never reaches the app.

## How to try it
`npm run dev`, open Basic drill, press 1–5, then Enter to continue. Cmd+Enter does nothing. Tests: `npm test`, and `npm run e2e -- layout-sweep`.

## Run metrics
Questions 0 · assumptions logged 6 (plus Q-1 and Q-2 auto-accepted) · review rounds 2 · judge rounds 2 (1 FAIL, 1 PASS) · gate runs 4 · escalations 0 · about 375 changed lines.

## Known limitations and follow-ups
None. All notes are below the value bar. No Advanced shortcuts (TASK-5.12 owns them).

## Lessons for the factory (proposals — not applied)
- The spec's modifier rule covered keydown only. The Space-on-focused-button path (a native click) was missed until the judge ran it in a real browser. Proposal: when a spec adds a key guard, require a test case for each key-activated control that the same key can trigger natively.
