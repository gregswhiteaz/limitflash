import { expect, it } from 'vitest';
import {
  BOX_INTERVAL_DAYS,
  BOXES,
  cardKey,
  dueCards,
  isCardSchedule,
  isDue,
  scheduleAnswer,
  type CardSchedule,
} from './schedule';

const at = (iso: string) => Date.parse(iso);
const T = at('2026-01-10T12:00:00Z');

it('a never-answered card goes to box 2 if Correct and box 1 if Acceptable or Wrong', () => {
  const cases = [
    { key: cardKey('AKs', null), grade: 'correct', box: 2 },
    { key: cardKey('72o', null), grade: 'acceptable', box: 1 },
    { key: cardKey('T9s', null), grade: 'wrong', box: 1 },
  ] as const;
  for (const { key, grade, box } of cases) {
    const result = scheduleAnswer(undefined, grade, T);
    expect(result.box, key).toBe(box);
    expect(result.answeredAt, key).toBe(T);
  }
});

it('a box 3 card moves to box 4 on Correct, stays on Acceptable and drops to box 1 on Wrong', () => {
  const previous: CardSchedule = {
    box: 3,
    answeredAt: at('2026-01-06T12:00:00Z'),
    dueAt: at('2026-01-09T12:00:00Z'),
  };
  const before = { ...previous };
  const cases = [
    { grade: 'correct', box: 4, dueAt: at('2026-01-17T12:00:00Z') },
    { grade: 'acceptable', box: 3, dueAt: at('2026-01-13T12:00:00Z') },
    { grade: 'wrong', box: 1, dueAt: T },
  ] as const;
  for (const { grade, box, dueAt } of cases) {
    expect(scheduleAnswer(previous, grade, T), grade).toEqual({ box, dueAt, answeredAt: T });
  }
  expect(previous).toEqual(before);
});

it('a box 5 card answered Correct stays in box 5', () => {
  const previous: CardSchedule = {
    box: 5,
    answeredAt: at('2025-12-20T12:00:00Z'),
    dueAt: at('2026-01-10T12:00:00Z'),
  };
  expect(scheduleAnswer(previous, 'correct', T)).toEqual({
    box: 5,
    dueAt: at('2026-01-31T12:00:00Z'),
    answeredAt: T,
  });
});

it('a card landing in box 1 to 5 at 2026-01-10 12:00 is due at once, after 1, 3, 7 or 21 days', () => {
  const earlier = at('2026-01-01T12:00:00Z');
  const from = (box: 2 | 3 | 4): CardSchedule => ({
    box,
    answeredAt: earlier,
    dueAt: earlier + BOX_INTERVAL_DAYS[box] * 86_400_000,
  });
  const cases = [
    { result: scheduleAnswer(undefined, 'wrong', T), box: 1, dueAt: at('2026-01-10T12:00:00Z') },
    { result: scheduleAnswer(undefined, 'correct', T), box: 2, dueAt: at('2026-01-11T12:00:00Z') },
    { result: scheduleAnswer(from(2), 'correct', T), box: 3, dueAt: at('2026-01-13T12:00:00Z') },
    { result: scheduleAnswer(from(3), 'correct', T), box: 4, dueAt: at('2026-01-17T12:00:00Z') },
    { result: scheduleAnswer(from(4), 'correct', T), box: 5, dueAt: at('2026-01-31T12:00:00Z') },
  ];
  for (const { result, box, dueAt } of cases) {
    expect(result.box).toBe(box);
    expect(result.dueAt, `box ${box}`).toBe(dueAt);
  }
  expect(BOXES.map((b) => BOX_INTERVAL_DAYS[b])).toEqual([0, 1, 3, 7, 21]);
});

it('a box 2 card due 2026-01-11 12:00 is not due at 11:59 and is due at 12:00', () => {
  const key = cardKey('AKs', null);
  const s = scheduleAnswer(undefined, 'correct', T);
  expect(s).toEqual({ box: 2, dueAt: at('2026-01-11T12:00:00Z'), answeredAt: T });
  const before = at('2026-01-11T11:59:00Z');
  const onTime = at('2026-01-11T12:00:00Z');
  expect(isDue(s, before)).toBe(false);
  expect(isDue(s, onTime)).toBe(true);
  expect(dueCards(new Map([[key, s]]), before)).toEqual([]);
  expect(dueCards(new Map([[key, s]]), onTime).map((card) => card.key)).toEqual([key]);
});

it('AKs in Basic, HJ raise and CO unopened are three cards with their own box and due time', () => {
  const schedules = new Map<string, CardSchedule>();
  const answer = (spot: Parameters<typeof cardKey>[1], grade: 'correct' | 'wrong', now: number) => {
    const key = cardKey('AKs', spot);
    schedules.set(key, scheduleAnswer(schedules.get(key), grade, now));
  };
  answer(null, 'correct', T);
  answer({ seat: 'HJ', situation: 'raise' }, 'wrong', T);
  answer({ seat: 'CO', situation: 'unopened' }, 'correct', at('2026-01-09T12:00:00Z'));
  answer({ seat: 'CO', situation: 'unopened' }, 'correct', T);

  expect(schedules.size).toBe(3);
  expect(
    [...schedules]
      .map(([key, s]) => ({ key, box: s.box, dueAt: s.dueAt }))
      .sort((a, b) => (a.key < b.key ? -1 : 1)),
  ).toEqual([
    { key: 'adv:CO:unopened:AKs', box: 3, dueAt: at('2026-01-13T12:00:00Z') },
    { key: 'adv:HJ:raise:AKs', box: 1, dueAt: T },
    { key: 'basic:AKs', box: 2, dueAt: at('2026-01-11T12:00:00Z') },
  ]);
});

it('a box 3 card answered Correct after the clock moved back two days is due no earlier than 2026-01-17 12:00', () => {
  const box2: CardSchedule = {
    box: 2,
    answeredAt: at('2026-01-09T12:00:00Z'),
    dueAt: at('2026-01-10T12:00:00Z'),
  };
  const box3 = scheduleAnswer(box2, 'correct', T);
  expect(box3).toEqual({ box: 3, dueAt: at('2026-01-13T12:00:00Z'), answeredAt: T });

  const result = scheduleAnswer(box3, 'correct', at('2026-01-08T12:00:00Z'));
  expect(result.box).toBe(4);
  expect(result.dueAt).toBeGreaterThanOrEqual(at('2026-01-17T12:00:00Z'));
  expect(result.dueAt).toBe(at('2026-01-17T12:00:00Z'));
  expect(result.answeredAt).toBe(T);
});

it('with the clock moved back 5 days no listed card is due earlier than before', () => {
  const coBox2 = scheduleAnswer(undefined, 'correct', at('2026-01-09T12:00:00Z'));
  const built: Record<string, CardSchedule> = {
    'basic:AKs': scheduleAnswer(undefined, 'wrong', at('2026-01-08T12:00:00Z')),
    'basic:72o': scheduleAnswer(undefined, 'correct', at('2026-01-09T12:00:00Z')),
    'basic:QJs': scheduleAnswer(undefined, 'correct', T),
    'adv:CO:unopened:AKs': scheduleAnswer(coBox2, 'correct', T),
  };
  const stored: unknown = JSON.parse(JSON.stringify(built));
  const entries = Object.entries(stored as Record<string, unknown>);
  for (const [key, value] of entries) expect(isCardSchedule(value), key).toBe(true);
  const schedules = new Map(entries as [string, CardSchedule][]);
  expect([...schedules].map(([key, s]) => [key, s.box, s.dueAt])).toEqual([
    ['basic:AKs', 1, at('2026-01-08T12:00:00Z')],
    ['basic:72o', 2, at('2026-01-10T12:00:00Z')],
    ['basic:QJs', 2, at('2026-01-11T12:00:00Z')],
    ['adv:CO:unopened:AKs', 3, at('2026-01-13T12:00:00Z')],
  ]);
  const copy = structuredClone(schedules);

  const listedAtT = dueCards(schedules, T);
  expect(listedAtT.map((card) => card.key)).toEqual(['basic:AKs', 'basic:72o']);
  const listedBack = dueCards(schedules, at('2026-01-05T12:00:00Z'));
  expect(listedBack).toEqual([]);

  for (const { key, schedule } of listedAtT) expect(schedule.dueAt).toBe(copy.get(key)?.dueAt);
  expect(schedules).toEqual(copy);
  for (const [key, s] of schedules) {
    expect(s.dueAt, key).toBeGreaterThanOrEqual(copy.get(key)?.dueAt ?? Infinity);
  }
});
