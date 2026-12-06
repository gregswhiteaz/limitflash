import { expect, it } from 'vitest';
import { SEATS, type Seat } from '../core/chart/chart';
import { seatSlot } from './TableDiagram';

const at = (i: number): Seat => SEATS[(i + 9) % 9] as Seat;

it('seatSlot puts the learner at bottom centre and the other seats clockwise in acting order', () => {
  SEATS.forEach((learner, i) => {
    expect(seatSlot(learner, learner), learner).toEqual({ left: 50, top: 90 });
    const slots = SEATS.map((seat) => seatSlot(seat, learner));
    expect(new Set(slots.map((s) => `${s.left},${s.top}`)).size, learner).toBe(9);
    expect(seatSlot(at(i + 1), learner), learner).toEqual({ left: 25.6, top: 80.6 });
    expect(seatSlot(at(i - 1), learner), learner).toEqual({ left: 74.4, top: 80.6 });
    for (const { left, top } of slots) {
      expect(left, learner).toBeGreaterThanOrEqual(12);
      expect(left, learner).toBeLessThanOrEqual(88);
      expect(top, learner).toBeGreaterThanOrEqual(10);
      expect(top, learner).toBeLessThanOrEqual(90);
    }
  });
  expect(seatSlot('BTN', 'CO')).toEqual({ left: 25.6, top: 80.6 });
  expect(seatSlot('UTG', 'CO')).toEqual({ left: 37, top: 12.4 });
  expect(seatSlot('BB', 'CO')).toEqual({ left: 17.1, top: 30 });
  expect(seatSlot('HJ', 'CO')).toEqual({ left: 74.4, top: 80.6 });
});
