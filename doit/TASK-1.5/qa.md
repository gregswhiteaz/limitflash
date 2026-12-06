# Q&A — TASK-1.5 (autopilot)

## Q-1: Generator and pick method
Options: (a) port TLH xoshiro128** + SplitMix32 seeding + exact Lemire int(n) with rejection (Recommended) / (b) mulberry32 floor(u32*n/2^32) / (c) mulberry32 with rejection.
**Answer: auto-accepted (recommended)** — (a).

## Q-2: Seed source
Options: (a) clockSeed(nowMs = Date.now()) = nowMs >>> 0 (Recommended) / (b) crypto.getRandomValues word.
**Answer: auto-accepted (recommended)** — (a).

## Q-3: Is same-seed-same-values promised across releases?
Options: (a) yes; pin first five values for seeds 0, 1, 4294967295; seed never shown to or entered by the learner (Recommended) / (b) within one build only / (c) also show seed to learner.
**Answer: auto-accepted (recommended)** — (a).
