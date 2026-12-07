# Q&A — TASK-3.4 (autopilot)

## Q-1 — Per-replay practice seed (randomness; spec A-1..A-4)
clockSeed() repeats within one millisecond and Learn passes one fixed seed, so two replays could deal the same cards. Recommended: `createSeedSource(now)` returning clockSeed(t) with t = max(now(), lastT + 1), one module-level `nextAppSeed` per app load, drawn in the Start practice click handler. Consecutive seeds always differ; each deal stays uniform for its seed. Alternatives: a session stream createRandom(clockSeed()).nextUint32() (can repeat, 2^-32); keep plain clockSeed().
**Answer: auto-accepted (recommended)**

AC#1, AC#4 and tick keeping already hold in existing code (spec codebase section); this story adds replay acceptance tests and the seed source.
