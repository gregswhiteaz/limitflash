import { expect, it } from 'vitest';
import { dealableSpots, dealLevelCard, inSpotFilter } from '../deal/level-deal';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { buildAdvancedDeck, buildFocusDeck, type AdvancedDeckOptions } from '../deck/deck';
import { LEVELS } from '../level/level';
import { createRandom } from '../random/random';
import {
  DEFAULT_FOCUS_FILTER,
  dealFocusCard,
  FOCUS_GROUPS,
  FOCUS_LEVELS,
  focusDeckFilter,
  focusFilterFrom,
  focusGroupLabel,
  focusLevelLabel,
  focusLevelState,
  hasFocusSpots,
  spotFilterOf,
} from './focus-filter';

it('focus filter lists the groups and levels in order with Any first and Any defaults', () => {
  expect(FOCUS_GROUPS).toEqual(['any', 'early', 'middle', 'late', 'blinds']);
  expect(FOCUS_LEVELS).toEqual(['any', 1, 2, 3, 4, 5, 6]);
  expect(DEFAULT_FOCUS_FILTER).toEqual({ group: 'any', level: 'any' });
  expect(FOCUS_GROUPS.map(focusGroupLabel)).toEqual(['Any', 'Early', 'Middle', 'Late', 'Blinds']);
  expect(FOCUS_LEVELS.map(focusLevelLabel)).toEqual([
    'Any unlocked level',
    'Level 1',
    'Level 2',
    'Level 3',
    'Level 4',
    'Level 5',
    'Level 6',
  ]);
});

it('focus filter labels a single group and level', () => {
  expect(focusGroupLabel('late')).toBe('Late');
  expect(focusLevelLabel(2)).toBe('Level 2');
  expect(focusLevelLabel('any')).toBe('Any unlocked level');
});

it('spotFilterOf drops Any, hasFocusSpots matches dealableSpots and dealFocusCard is the level dealer', () => {
  expect(spotFilterOf({ group: 'any', level: 'any' })).toEqual({});
  expect(spotFilterOf({ group: 'late', level: 2 })).toEqual({ group: 'late', level: 2 });
  expect(spotFilterOf({ group: 'early', level: 'any' })).toEqual({ group: 'early' });
  expect(spotFilterOf({ group: 'any', level: 3 })).toEqual({ level: 3 });

  expect(hasFocusSpots([1], { group: 'any', level: 2 })).toBe(false);
  expect(hasFocusSpots(LEVELS, { group: 'early', level: 6 })).toBe(false);
  expect(hasFocusSpots([1], DEFAULT_FOCUS_FILTER)).toBe(true);
  for (const group of FOCUS_GROUPS) {
    for (const level of FOCUS_LEVELS) {
      const filter = { group, level };
      expect(hasFocusSpots([1, 2], filter), `${group} ${String(level)}`).toBe(
        dealableSpots([1, 2], spotFilterOf(filter)).length > 0,
      );
    }
  }

  expect(() => dealFocusCard(createRandom(1), [1], { group: 'any', level: 2 })).toThrow(
    new RangeError('No drillable spot to deal'),
  );
  for (let seed = 0; seed < 200; seed++) {
    expect(
      dealFocusCard(createRandom(seed), [1, 2], { group: 'late', level: 2 }),
      `seed ${seed}`,
    ).toEqual(dealLevelCard(createRandom(seed), [1, 2], { group: 'late', level: 2 }));
  }
});

it('focusFilterFrom keeps only known groups and levels and focusDeckFilter falls back to Any', () => {
  const read = (json: string) => focusFilterFrom(JSON.parse(json));
  expect(read('{"group":"__proto__","level":2}')).toEqual({ group: 'any', level: 2 });
  expect(read('{"group":"Early","level":3}')).toEqual({ group: 'any', level: 3 });
  expect(read('{"group":"late","level":"2"}')).toEqual({ group: 'late', level: 'any' });
  expect(read('{"group":"constructor","level":"toString"}')).toEqual(DEFAULT_FOCUS_FILTER);
  expect(read('{"group":"blinds","level":6}')).toEqual({ group: 'blinds', level: 6 });
  expect(read('{"group":"any","level":"any"}')).toEqual(DEFAULT_FOCUS_FILTER);
  expect(read('{}')).toEqual(DEFAULT_FOCUS_FILTER);
  for (const value of [null, undefined, 'late', 2, ['late', 2], new Date(0)]) {
    expect(focusFilterFrom(value), String(value)).toEqual(DEFAULT_FOCUS_FILTER);
  }
  // Only own properties are read.
  expect(focusFilterFrom(Object.create({ group: 'late', level: 2 }) as unknown)).toEqual(
    DEFAULT_FOCUS_FILTER,
  );
  for (const group of FOCUS_GROUPS) {
    for (const level of FOCUS_LEVELS) {
      expect(focusFilterFrom({ group, level })).toEqual({ group, level });
    }
  }

  expect(focusDeckFilter([1], { group: 'any', level: 2 })).toEqual(DEFAULT_FOCUS_FILTER);
  expect(focusDeckFilter([1], { group: 'late', level: 1 })).toEqual({ group: 'late', level: 1 });
  expect(focusDeckFilter(LEVELS, { group: 'early', level: 6 })).toEqual(DEFAULT_FOCUS_FILTER);
});

it('inSpotFilter is the dealableSpots narrowing and buildFocusDeck with Any + Any is buildAdvancedDeck', () => {
  for (const group of FOCUS_GROUPS) {
    for (const level of FOCUS_LEVELS) {
      const filter = spotFilterOf({ group, level });
      expect(DRILLABLE_SPOTS.filter((spot) => inSpotFilter(spot, filter))).toEqual(
        dealableSpots(LEVELS, filter),
      );
    }
  }
  for (let seed = 0; seed < 50; seed++) {
    const options: AdvancedDeckOptions = {
      size: 20,
      schedules: new Map(),
      unlocked: [1, 2, 3],
      now: 0,
      seed,
    };
    expect(buildFocusDeck(options, DEFAULT_FOCUS_FILTER), `seed ${seed}`).toEqual(
      buildAdvancedDeck(options),
    );
  }
});

it('focusLevelState marks locked and no-spots levels and is open exactly when dealable', () => {
  expect(focusLevelState([1, 2, 3, 4, 5], 'early', 6)).toBe('no-spots');
  expect(focusLevelState([1, 2], 'any', 3)).toBe('locked');
  expect(focusLevelState([1], 'blinds', 'any')).toBe('open');
  expect(focusLevelState([1], 'early', 4)).toBe('no-spots');
  expect(focusLevelState(LEVELS, 'late', 6)).toBe('no-spots');
  expect(focusLevelState(LEVELS, 'blinds', 5)).toBe('open');
  for (const n of LEVELS) {
    const unlocked = LEVELS.filter((l) => l <= n);
    for (const group of FOCUS_GROUPS) {
      for (const level of FOCUS_LEVELS) {
        const at = `[1..${String(n)}] ${group} ${String(level)}`;
        const state = focusLevelState(unlocked, group, level);
        expect(state === 'open', at).toBe(hasFocusSpots(unlocked, { group, level }));
        if (level !== 'any' && state !== 'open') {
          expect(state, at).toBe(hasFocusSpots(LEVELS, { group, level }) ? 'locked' : 'no-spots');
        }
      }
    }
  }
});
