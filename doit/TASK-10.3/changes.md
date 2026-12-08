# Changes — TASK-10.3

- `src/core/settings/settings.ts`: export `ANSWER_TIMERS` (replaces the private `TIMERS`); `parseSettings` unchanged.
- `src/ui/stored-settings.tsx`: add `setTimer` to the context, the provider and the default (no-op); deck size and timer share one `save` (latest ref, write, log on failure).
- `src/ui/Settings.tsx`: second "Answer timer" fieldset (Off, 3 s, 5 s, 10 s; `name="answer-timer"`).
- `src/ui/Settings.timer.acceptance.test.tsx`: new acceptance tests SPEC-01 to SPEC-04.
- `src/ui/stored-settings.test.tsx`: unit test SPEC-05.
- `src/ui/Settings.acceptance.test.tsx`: Q-2 re-pin, radio query narrowed to `[name="deck-size"]` (line 90).
- `e2e/layout-sweep.spec.ts`: Q-2 re-pin (deck-size relaunch state checked-count query) and one new state "Settings, deck size 30 and timer 3 s after relaunch" (SPEC-06).
- `README.md`: Answer timer sentence in the Settings paragraph (SPEC-08).

No new dependencies.
