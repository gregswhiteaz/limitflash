# Q&A — TASK-6.2 (autopilot)

## Q-1 — Where does Advanced feedback go? (UX, D-1)
Recommended (a): keep the answered card with the picked button marked; below the answers, one row with the grade badge then Continue (ends at 647 px on the longest line; fits 375×667; no locked-test re-pin; sweep additions only). Alternatives: (b) Basic-style stacked feedback replacing answers (re-pins locked tests); (c) stacked below answers (does not fit).
**Answer: auto-accepted (recommended)** — option (a). e2e/layout-sweep.spec.ts unlocked under its owners (TASK-2.1, 2.7, 2.9, 3.1, 4.1, 5.8, 6.1) for additive changes only; noted on each.

## Q-2 — Grade colours, icons, text alternatives (D-2)
Recommended: TLH's .grade-badge pill, white text/icon on Correct #2f6fe0, Acceptable #9a5b00, Wrong (and Major) #a3151c (contrast 4.70/5.43/7.83); 20×20 inline SVG tick / tilde / cross with aria-label "Tick"/"Tilde"/"Cross"; grade text unchanged ("Wrong — Major").
**Answer: auto-accepted (recommended).**
