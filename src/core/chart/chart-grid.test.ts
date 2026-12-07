import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { SEATS, type SpotId } from './chart';
import { chartGrid, FIRST_CHART_SPOT, situationsFor, switchSeat } from './chart-grid';
import { FULL_RING_CHART } from './full-ring';
import { handClassAt } from './hand-class';

const key = (spot: SpotId) => `${spot.seat} ${spot.situation}`;
const DRILLABLE = new Set(DRILLABLE_SPOTS.map(key));

// Independent oracle: the expected-values fixture, keyed "<seat> <situation> <hand>".
const EXPECTED = new Map(
  readFileSync(new URL('./full-ring.expected.tsv', import.meta.url), 'utf8')
    .split('\n')
    .slice(1, -1)
    .map((line) => {
      const [seat, situation, hand, action = '', borderline, alternative = ''] = line.split('\t');
      return [
        `${seat} ${situation} ${hand}`,
        { action, borderline: borderline === 'true', alternative },
      ];
    }),
);
const NAMES: Record<string, string> = {
  fold: 'Fold',
  check: 'Check',
  call: 'Call',
  raise: 'Raise',
};
const LETTERS: Record<string, string> = { fold: 'F', check: 'K', call: 'C', raise: 'R' };

it('switchSeat keeps the situation when drillable and otherwise falls back to the first in level order', () => {
  expect(situationsFor('UTG')).toEqual(['unopened', 're-raise']);
  expect(situationsFor('BB')).toEqual([
    'limpers',
    're-raise',
    're-raise-not-mine',
    'blind-defence-early',
    'blind-defence',
  ]);
  expect(switchSeat({ seat: 'CO', situation: 'limpers' }, 'BTN')).toEqual({
    seat: 'BTN',
    situation: 'limpers',
  });
  expect(switchSeat({ seat: 'SB', situation: 'unopened' }, 'BB')).toEqual({
    seat: 'BB',
    situation: 'limpers',
  });
  expect(switchSeat({ seat: 'MP', situation: 'raise-and-calls' }, 'UTG')).toEqual({
    seat: 'UTG',
    situation: 'unopened',
  });
  expect(FIRST_CHART_SPOT).toEqual({ seat: 'UTG', situation: 'unopened' });

  const pickable = SEATS.flatMap((seat) =>
    situationsFor(seat).map((situation) => `${seat} ${situation}`),
  );
  expect(pickable).toHaveLength(47);
  expect(new Set(pickable)).toEqual(DRILLABLE);

  for (const spot of DRILLABLE_SPOTS) {
    for (const seat of SEATS) {
      const first = situationsFor(seat)[0];
      const expected = DRILLABLE.has(`${seat} ${spot.situation}`) ? spot.situation : first;
      expect(switchSeat(spot, seat), `${key(spot)} → ${seat}`).toEqual({
        seat,
        situation: expected,
      });
    }
  }
});

it('chartGrid maps every cell of every drillable spot to its letter, borderline mark and text', () => {
  for (const spot of DRILLABLE_SPOTS) {
    const grid = chartGrid(FULL_RING_CHART, spot);
    const bbLimpers = spot.seat === 'BB' && spot.situation === 'limpers';
    const legal = (action: string) => (bbLimpers && action !== 'raise' ? 'check' : action);
    expect(grid).toHaveLength(13);
    grid.forEach((row, r) => {
      expect(row).toHaveLength(13);
      row.forEach((cell, c) => {
        const hand = handClassAt(r, c);
        const want = EXPECTED.get(`${key(spot)} ${hand}`);
        expect(want, hand).toBeDefined();
        const answer = legal(want?.action ?? '');
        const alt = want?.borderline ? legal(want.alternative) : answer;
        const borderline = alt !== answer;
        expect(cell, `${key(spot)} ${hand}`).toEqual({
          hand,
          answer,
          letter: LETTERS[answer],
          borderline,
          text: borderline ? `${NAMES[answer]} (${NAMES[alt]} also OK)` : NAMES[answer],
        });
      });
    });
  }

  const bb88 = chartGrid(FULL_RING_CHART, { seat: 'BB', situation: 'limpers' })[6]?.[6];
  expect(bb88).toMatchObject({
    hand: '88',
    letter: 'R',
    borderline: true,
    text: 'Raise (Check also OK)',
  });

  expect(() => chartGrid(FULL_RING_CHART, { seat: 'UTG', situation: 'limpers' })).toThrow(
    new RangeError('Chart has no spot UTG limpers'),
  );
});
