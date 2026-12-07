# Q&A — TASK-9.8 (autopilot)

## Q-1 — Persisted format of the best rank  ⚠ listed for user review (persisted data)
Recommended: reuse the existing progress/highestRank slot (no DB version bump, no migration); store the rank id ('novice'…'casino-ready'), never the display name; missing = nothing, invalid = logged once and ignored; existing users seeded in memory as max(stored best, current rank at launch), saved with the next answer (no write at launch); every write keeps the higher of stored and new, in the same transaction as the answer record.
**Answer: auto-accepted (recommended)**

## Q-2 — Wording (user-visible, Home and Progress)
Recommended: "Current rank: Apprentice · Best: Regular" on both screens, "·" hidden from screen readers; best always shown (fresh install "Novice · Best: Novice").
**Answer: auto-accepted (recommended)**

## Locked-test edits
e2e/layout-sweep.spec.ts — one new state plus appended lines in existing Home/Progress states (additive); unlocked under its owners. src/ui/App.test.tsx (unlocked) expected markup re-pinned per spec §10.
