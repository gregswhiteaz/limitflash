# TASK-5.6 changes

- `src/core/level/level.ts`: new pure module with `Level`, `LEVELS`, `LEVEL_SITUATIONS`, `UNLOCK_WINDOW`, `levelOf`, `LevelAnswer`, `newestUnlockedLevel` and `unlockedLevels`. It replays the Advanced/Focus history and unlocks the next level at 90% over the last 50 cards of the newest level, using `accuracyOf`.
- `src/core/level/level.test.ts`: new acceptance tests SPEC-01 … SPEC-07 (7 tests).
- `src/core/level/level-rules.test.ts`: new unit tests SPEC-08 … SPEC-11 (4 tests).

No new dependencies. No README change (A-6).
