# Q&A — TASK-8.1 (autopilot)

## Q-1 — Picker UX
Recommended: two native <select>s — "Seat" (9 seats, seatLabel e.g. "UTG (Early)") and "Situation" (that seat's drillable situations in level order); opens at UTG unopened (DRILLABLE_SPOTS[0]); not remembered between visits.
**Answer: auto-accepted (recommended)**

## Q-2 — Action colour tokens
Recommended: :root in app.css — --action-raise #b42318 / white text (6.57), --action-call #1d6b3a / white (6.53), --action-fold #dfe2e6 / #14171c (13.82); K uses the call token.
**Answer: auto-accepted (recommended)**

## Q-3 — User-visible text
Recommended: heading "Chart"; caption from spotText ("CO (Late) limpers"); situation options show situation ids; borderline mark "*" after the letter ("F*"); cell accessible name "<hand> <chartAnswerText>" ("K9s Fold (Call also OK)"); legend "R Raise · C Call · F Fold · K Check · * another action also OK".
**Answer: auto-accepted (recommended)**

## Q-4 — AC#2 impossible as worded (UTG+1 raise-and-calls is not drillable)
Recommended: reword to "Given seat MP with situation raise-and-calls shown, When the learner switches seat to UTG, Then … falls back to UTG unopened".
**Answer: auto-accepted (recommended)**

## Locked-test re-pins (each only adds the Chart entry; no assertion dropped)
- e2e/smoke.spec.ts:44,46,47 [TASK-5.8] — counts 3→4, add 'Chart'
- src/ui/AdvancedDrill.test.tsx:76-80, 88-90 [TASK-5.8] — add Chart; drop 'chart' from the stub filter (input)
- src/ui/deck-resume.acceptance.test.tsx:192 [TASK-7.6]
- src/ui/Learn.test.tsx:67-71, 86-90 [TASK-3.1]
- src/ui/BasicDrill.test.tsx:155-164 [TASK-4.1, TASK-6.1]
- e2e/layout-sweep.spec.ts [sweep owners] — append one state (additive)
