import { expect, it } from 'vitest';
import { LEVELS, type Level } from '../level/level';
import { createRandom } from '../random/random';
import { dealAdvancedCard, UNOPENED_SPOTS } from './advanced-card';
import { DRILLABLE_SPOTS } from './advanced-deal';
import { dealableSpots, dealLevelCard } from './level-deal';

it('with level 1 only the level dealer makes the same cards as the unopened dealer', () => {
  for (let seed = 0; seed < 200; seed++) {
    expect(dealLevelCard(createRandom(seed), [1]), `seed ${seed}`).toEqual(
      dealAdvancedCard(createRandom(seed)),
    );
  }
  expect(dealableSpots([1])).toEqual(UNOPENED_SPOTS);
  expect(dealableSpots(LEVELS)).toEqual(DRILLABLE_SPOTS);
  expect(dealableSpots(LEVELS)).toHaveLength(47);
  const twoLevels = dealableSpots([1, 2]);
  expect(twoLevels).toHaveLength(16);
  expect(twoLevels.every((s) => s.situation === 'unopened' || s.situation === 'limpers')).toBe(
    true,
  );
  expect(dealableSpots([1, 2, 3])).toHaveLength(22);
});

it('the group and level filter narrows the drillable spots and an empty choice throws', () => {
  const all: Level[] = [...LEVELS];
  const upToTwo: Level[] = [1, 2];
  const none: Level[] = [];

  expect(dealableSpots(all, { group: 'early', level: 4 })).toEqual([]);
  expect(dealableSpots(all, { group: 'blinds', level: 1 })).toEqual([
    { seat: 'SB', situation: 'unopened' },
  ]);
  expect(dealableSpots(upToTwo, { level: 3 })).toEqual([]);
  expect(dealableSpots(none)).toEqual([]);

  const late = dealableSpots(all, { group: 'late' });
  expect(late.every((s) => s.seat === 'CO' || s.seat === 'BTN')).toBe(true);
  expect(late).toContainEqual({ seat: 'BTN', situation: 're-raise-not-mine' });

  expect(() => dealLevelCard(createRandom(1), upToTwo, { level: 3 })).toThrow(
    new RangeError('No drillable spot to deal'),
  );
  expect(() => dealLevelCard(createRandom(1), none)).toThrow(
    new RangeError('No drillable spot to deal'),
  );

  const random = createRandom(76);
  for (let i = 0; i < 1_000; i++) {
    const card = dealLevelCard(random, all, { group: 'blinds' });
    expect(['SB', 'BB'], `card ${i}`).toContain(card.spot.seat);
  }

  expect(all).toEqual(LEVELS);
  expect(upToTwo).toEqual([1, 2]);
  expect(none).toEqual([]);
  expect(DRILLABLE_SPOTS).toHaveLength(47);
});
