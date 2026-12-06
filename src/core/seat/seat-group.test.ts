import { expect, it } from 'vitest';
import { SEATS, type Seat } from '../chart/chart';
import { SEAT_GROUP_NAMES, SEAT_GROUPS, seatGroupOf, seatLabel } from './seat-group';

it('each of the nine seats is in exactly one seat group', () => {
  const names = Object.fromEntries(
    SEATS.map((seat) => [seat, SEAT_GROUP_NAMES[seatGroupOf(seat)]]),
  );
  expect(names).toEqual({
    UTG: 'Early',
    'UTG+1': 'Early',
    MP: 'Middle',
    LJ: 'Middle',
    HJ: 'Middle',
    CO: 'Late',
    BTN: 'Late',
    SB: 'Blinds',
    BB: 'Blinds',
  });

  const seatsPerGroup: Seat[][] = SEAT_GROUPS.map((group) =>
    SEATS.filter((seat) => seatGroupOf(seat) === group),
  );
  expect(seatsPerGroup).toEqual([
    ['UTG', 'UTG+1'],
    ['MP', 'LJ', 'HJ'],
    ['CO', 'BTN'],
    ['SB', 'BB'],
  ]);
  expect(seatsPerGroup.reduce((sum, seats) => sum + seats.length, 0)).toBe(SEATS.length);
  expect(SEATS.length).toBe(9);
  for (const seat of SEATS) expect(SEAT_GROUPS).toContain(seatGroupOf(seat));
});

it('every seat label reads seat then group in brackets', () => {
  const labels = SEATS.map(seatLabel);
  expect(labels).toEqual([
    'UTG (Early)',
    'UTG+1 (Early)',
    'MP (Middle)',
    'LJ (Middle)',
    'HJ (Middle)',
    'CO (Late)',
    'BTN (Late)',
    'SB (Blinds)',
    'BB (Blinds)',
  ]);
  for (const example of ['UTG+1 (Early)', 'HJ (Middle)', 'BTN (Late)', 'BB (Blinds)']) {
    expect(labels).toContain(example);
  }
});
