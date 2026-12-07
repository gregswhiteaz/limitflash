# Changes — TASK-4.4

- `src/ui/keys.ts` — created: `hasCommandModifier` (Ctrl, Cmd or Alt held), shared by Feedback and TierAnswers (D-3).
- `src/ui/BasicDrill.tsx` — modified: `TierAnswers` document keydown listener for 1–5 (ignores repeat, IME composition and modifiers; prevents default only when it answers); each tier button gets `aria-label`, `aria-keyshortcuts` and `data-shortcut` (D-1).
- `src/ui/Feedback.tsx` — modified: Enter/Space continue ignores Ctrl/Cmd/Alt before the repeat check, so it neither continues nor prevents (D-4, AC#5); a keyboard click (detail 0) with Ctrl/Cmd/Alt held does not continue (fix J-1-01).
- `src/ui/app.css` — modified: `.tier-answers button` is `position: relative`; new `::before` key badge from `data-shortcut` (Q-1). A-4's focus rule was not needed (UA ring measured non-none in Chromium and WebKit).
- `src/ui/BasicDrill.keys.acceptance.test.tsx` — created: SPEC-01..06 acceptance tests; plus a test pressing modifier+Space with Continue focused (fix J-1-01).
- `e2e/layout-sweep.spec.ts` — modified (additive): appended `SWEEP_STATES` entry "Basic drill, keyboard only" (SPEC-07).
- `README.md` — modified: sentence on the 1–5 shortcuts and the Ctrl/Cmd/Alt rule (SPEC-08).

No new dependencies.
