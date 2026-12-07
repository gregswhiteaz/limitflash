import { expect, it } from 'vitest';
import { schedulesFrom } from './schedule';

it('schedulesFrom keeps only valid schedules, in input order, as new objects', () => {
  const aa = { box: 1, dueAt: 5, answeredAt: 5 };
  const ak = { box: 3, dueAt: 9, answeredAt: 2 };
  const entries = new Map<string, unknown>([
    ['basic:AA', aa],
    ['basic:KK', { due: 5, step: 2 }],
    ['basic:QQ', 1],
    ['basic:JJ', null],
    ['basic:TT', { box: 6, dueAt: 5, answeredAt: 5 }],
    ['basic:AKs', ak],
  ]);
  const schedules = schedulesFrom(entries);

  expect(schedules).toEqual(
    new Map([
      ['basic:AA', aa],
      ['basic:AKs', ak],
    ]),
  );
  expect([...schedules.keys()]).toEqual(['basic:AA', 'basic:AKs']);
  expect(schedules.get('basic:AA')).not.toBe(aa);
  expect(entries.size).toBe(6);
});

it('schedulesFrom matches the spec example and an empty map', () => {
  expect(
    schedulesFrom(
      new Map<string, unknown>([
        ['basic:AA', { box: 1, dueAt: 5, answeredAt: 5 }],
        ['basic:KK', { due: 5, step: 2 }],
        ['basic:QQ', 1],
      ]),
    ),
  ).toEqual(new Map([['basic:AA', { box: 1, dueAt: 5, answeredAt: 5 }]]));
  expect(schedulesFrom(new Map())).toEqual(new Map());
});
