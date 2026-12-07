import { expect, it } from 'vitest';
import { HAND_CLASSES } from '../chart/hand-class';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import {
  BOXES,
  cardKey,
  DAY_MS,
  dueCards,
  isCardSchedule,
  isDue,
  scheduleAnswer,
  type Box,
  type CardSchedule,
} from './schedule';

const at = (iso: string) => Date.parse(iso);
const T = at('2026-01-10T12:00:00Z');

/** A schedule landing in `box` at `now`: Wrong for box 1, else Correct from the box below answered a day earlier. */
function landIn(box: Box, now: number): CardSchedule {
  if (box === 1) return scheduleAnswer(undefined, 'wrong', now);
  const previous: CardSchedule | undefined =
    box === 2
      ? undefined
      : { box: (box - 1) as Box, dueAt: now - DAY_MS, answeredAt: now - DAY_MS };
  return scheduleAnswer(previous, 'correct', now);
}

it('a day is exactly 24 hours, whatever the date', () => {
  expect(DAY_MS).toBe(86_400_000);
  const days = [
    { box: 2, days: 1 },
    { box: 3, days: 3 },
    { box: 4, days: 7 },
    { box: 5, days: 21 },
  ] as const;
  for (const anchor of [T, at('2026-03-08T06:00:00Z'), at('2026-10-31T23:30:00Z')]) {
    for (const { box, days: n } of days) {
      const s = landIn(box, anchor);
      expect(s.box).toBe(box);
      expect(s.answeredAt).toBe(anchor);
      expect(s.dueAt - s.answeredAt, `box ${box} at ${anchor}`).toBe(86_400_000 * n);
    }
  }
});

it('a card answered after the clock moved back keeps the later answer time as its anchor', () => {
  const previous: CardSchedule = { box: 3, dueAt: at('2026-01-13T12:00:00Z'), answeredAt: T };
  const back = at('2026-01-08T12:00:00Z');

  const wrong = scheduleAnswer(previous, 'wrong', back);
  expect(wrong).toEqual({ box: 1, dueAt: T, answeredAt: T });
  expect(isDue(wrong, back)).toBe(false);
  expect(isDue(wrong, T)).toBe(true);

  expect(scheduleAnswer(previous, 'acceptable', back)).toEqual({
    box: 3,
    dueAt: at('2026-01-13T12:00:00Z'),
    answeredAt: T,
  });
});

it('scheduleAnswer rejects a clock reading that is not a safe integer at or after 0', () => {
  const previous: CardSchedule = { box: 2, dueAt: T, answeredAt: T - DAY_MS };
  for (const now of [NaN, Infinity, -1, 1.5, 2 ** 53]) {
    for (const prev of [undefined, previous]) {
      expect(() => scheduleAnswer(prev, 'correct', now), String(now)).toThrow(RangeError);
      expect(() => scheduleAnswer(prev, 'correct', now)).toThrow(/^Invalid now /);
    }
  }
  expect(scheduleAnswer(undefined, 'correct', 0)).toEqual({
    box: 2,
    dueAt: 86_400_000,
    answeredAt: 0,
  });
});

it('isCardSchedule accepts schedules and rejects every rule break', () => {
  for (const box of BOXES) {
    const s = landIn(box, T);
    expect(isCardSchedule(s), `box ${box}`).toBe(true);
    expect(isCardSchedule(JSON.parse(JSON.stringify(s))), `box ${box} JSON`).toBe(true);
  }
  const good = { box: 2, dueAt: T + DAY_MS, answeredAt: T };
  const bad: unknown[] = [
    null,
    undefined,
    [],
    'x',
    {},
    { box: 2, answeredAt: T },
    { ...good, extra: 1 },
    { ...good, box: 0 },
    { ...good, box: 6 },
    { ...good, box: 2.5 },
    { ...good, box: '2' },
    { ...good, dueAt: -1 },
    { ...good, dueAt: 1.5 },
    { ...good, dueAt: NaN },
    { ...good, dueAt: '0' },
    { ...good, answeredAt: null },
    { ...good, answeredAt: -1 },
  ];
  for (const value of bad) {
    expect(() => isCardSchedule(value)).not.toThrow();
    expect(isCardSchedule(value), JSON.stringify(value) ?? String(value)).toBe(false);
  }
});

it('due cards are listed oldest due first with ties in key order', () => {
  const make = (dueAt: number): CardSchedule => ({ box: 1, dueAt, answeredAt: dueAt });
  const map = new Map<string, CardSchedule>([
    ['basic:KK', make(T)],
    ['basic:AA', make(T)],
    ['adv:BB:limpers:72o', make(T - 2 * DAY_MS)],
    ['basic:QQ', make(T + 1)],
  ]);
  const before = structuredClone(map);
  const listed = dueCards(map, T);
  expect(listed.map((card) => card.key)).toEqual(['adv:BB:limpers:72o', 'basic:AA', 'basic:KK']);
  for (const { key, schedule } of listed) expect(schedule).toBe(map.get(key));
  expect(map).toEqual(before);
  expect([...map.keys()]).toEqual([...before.keys()]);
});

it('card keys are basic:<hand> or adv:<seat>:<situation>:<hand> and never collide', () => {
  expect(cardKey('AKs', null)).toBe('basic:AKs');
  expect(cardKey('72o', { seat: 'UTG+1', situation: 'unopened' })).toBe('adv:UTG+1:unopened:72o');
  expect(cardKey('AKs', { seat: 'BB', situation: 'blind-defence-early' })).toBe(
    'adv:BB:blind-defence-early:AKs',
  );
  const keys = new Set<string>();
  for (const hand of HAND_CLASSES) {
    for (const spot of [null, ...DRILLABLE_SPOTS]) keys.add(cardKey(hand, spot));
  }
  expect(keys.size).toBe(169 * 48);
  expect(keys.size).toBe(8_112);
});
