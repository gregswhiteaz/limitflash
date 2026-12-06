## BUILD (2026-12-06)
- Created `src/core/seat/seat-group.ts` per spec §5 (typed `Record<Seat, SeatGroup>` map, label `"<seat> (<group>)"`), plus `seat-group.test.ts` (SPEC-01, SPEC-02) and `seat-group-rules.test.ts` (SPEC-03).
- `npm run format`: clean. `npm run lint`: exit 0, no warnings. `npm run typecheck`: exit 0.
- `npm test`: Test Files 23 passed (23), Tests 97 passed (97); coverage thresholds pass, seat-group.ts 100% lines.
- `npm run test:tooling`: Test Files 6 passed (6), Tests 20 passed (20).
- SPEC-05 network grep over `src/core/seat`: no matches.
