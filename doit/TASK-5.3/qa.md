# Q&A — TASK-5.3 (autopilot)

## Q-1 — How are re-raise stories drawn? (randomness/fairness, D-4)
Recommended (a), mirroring TASK-5.2 D-2/D-3: UTG–SB re-raiser uniform over later seats; BB re-raise: limper count uniform 1–3, limping seats uniform from UTG..SB (SB limp = complete), re-raiser uniform among limpers; re-raise-not-mine: raiser uniform UTG..two seats before learner, re-raiser uniform among seats between raiser and learner.
**Answer: auto-accepted (recommended)** — option (a).

## Q-2 — AC#5 line text for the BB re-raise card (user-visible text)
The literal AC#5 template "You raise, <seat> re-raises." doesn't fit BB re-raise, whose line includes the limps (TASK-5.9 Q-2 approved wording, actionLine at src/core/prior-action/action-line.ts:18, locked test AdvancedDrill.actions.test.tsx:242).
Recommended: keep the approved actionLine wording and reword AC#5 to name the BB form. Alternative: change actionLine to match AC#5 literally (breaks a locked test).
**Answer: auto-accepted (recommended)** — AC#5 reworded via backlog CLI; D-3 stands.

## Scope note
TASK-5.7 AC#6 layout fit should also measure a BB re-raise card (up to 3 double-marker seats, longer line) — handled in Step 6a as an AC added to TASK-5.7.
