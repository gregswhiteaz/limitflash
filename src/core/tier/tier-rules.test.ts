import { expect, it } from 'vitest';
import { CHART_SPOTS, parseChart, type Seat, type Situation, type SpotId } from '../chart/chart';
import { readCell } from '../chart/full-ring';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { computeTiers, TIER_NAMES, TIER_SETTING_SPOTS, TIERS, tierOf } from './tier';

type Override = [Seat, Situation, HandClass, string];

const PREMIUM_SPOT: SpotId = { seat: 'UTG+1', situation: 'raise' };
const STRONG_SPOT: SpotId = { seat: 'UTG', situation: 'unopened' };
const PLAYABLE_SPOT: SpotId = { seat: 'HJ', situation: 'unopened' };
const SPECULATIVE_SPOTS: readonly SpotId[] = [
  { seat: 'CO', situation: 'unopened' },
  { seat: 'BTN', situation: 'unopened' },
  ...(['UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN'] as const).map((seat) => ({
    seat,
    situation: 'limpers' as const,
  })),
];

const isTierSetting = (spot: SpotId) =>
  TIER_SETTING_SPOTS.some((s) => s.seat === spot.seat && s.situation === spot.situation);
const OTHER_SPOTS = CHART_SPOTS.filter((s) => !isTierSetting(s));

/** All-fold synthetic chart with each override's token at the hand's grid position. */
function chartWith(overrides: readonly Override[]) {
  const spots = CHART_SPOTS.map(({ seat, situation }) => {
    const grid = Array.from({ length: 13 }, () => Array.from({ length: 13 }, () => 'F'));
    for (const [oSeat, oSituation, hand, token] of overrides) {
      if (oSeat !== seat || oSituation !== situation) continue;
      const i = HAND_CLASSES.indexOf(hand);
      (grid[Math.floor(i / 13)] as string[])[i % 13] = token;
    }
    return {
      position: seat,
      situation,
      justification: 'synthetic',
      grid: grid.map((r) => r.join(' ')),
    };
  });
  return parseChart({
    format: 'tlh-preflop-chart',
    version: 1,
    referenceSize: 'full-ring',
    justification: 'synthetic',
    spots,
  });
}

const aa = (spots: readonly SpotId[], token: string): Override[] =>
  spots.map(({ seat, situation }) => [seat, situation, 'AA', token]);

it('TIERS, TIER_NAMES and TIER_SETTING_SPOTS list the tiers and the 11 tier-setting spots in order', () => {
  expect(TIERS).toEqual(['premium', 'strong', 'playable', 'speculative', 'trash']);
  expect(TIER_NAMES).toEqual({
    premium: 'Premium',
    strong: 'Strong',
    playable: 'Playable',
    speculative: 'Speculative',
    trash: 'Trash',
  });
  expect(TIER_SETTING_SPOTS).toEqual([
    PREMIUM_SPOT,
    STRONG_SPOT,
    PLAYABLE_SPOT,
    ...SPECULATIVE_SPOTS,
  ]);
  for (const spot of TIER_SETTING_SPOTS) expect(CHART_SPOTS).toContainEqual(spot);
  expect(OTHER_SPOTS).toHaveLength(41);
});

it('each tier-setting spot alone sets the tier its rule names', () => {
  expect(tierOf('AA', chartWith([]))).toBe('trash');
  expect(tierOf('AA', chartWith(aa([PREMIUM_SPOT], 'R')))).toBe('premium');
  expect(tierOf('AA', chartWith(aa([STRONG_SPOT], 'R')))).toBe('strong');
  expect(tierOf('AA', chartWith(aa([PLAYABLE_SPOT], 'R')))).toBe('playable');
  for (const spot of SPECULATIVE_SPOTS) {
    for (const token of ['C', 'R']) {
      expect(tierOf('AA', chartWith(aa([spot], token)))).toBe('speculative');
    }
  }
});

it('a call in the UTG+1 raise, UTG unopened or HJ unopened spot leaves an otherwise folding hand Trash', () => {
  for (const spot of [PREMIUM_SPOT, STRONG_SPOT, PLAYABLE_SPOT]) {
    expect(tierOf('AA', chartWith(aa([spot], 'C')))).toBe('trash');
  }
});

it('the strongest matching rule wins', () => {
  const all = aa(TIER_SETTING_SPOTS, 'R');
  expect(tierOf('AA', chartWith(all))).toBe('premium');
  const noPremium = [...all, ...aa([PREMIUM_SPOT], 'F')];
  expect(tierOf('AA', chartWith(noPremium))).toBe('strong');
  const noStrong = [...noPremium, ...aa([STRONG_SPOT], 'F')];
  expect(tierOf('AA', chartWith(noStrong))).toBe('playable');
  const noPlayable = [...noStrong, ...aa([PLAYABLE_SPOT], 'F')];
  expect(tierOf('AA', chartWith(noPlayable))).toBe('speculative');
});

it('raising or calling in all 41 other spots leaves a hand Trash', () => {
  expect(OTHER_SPOTS).toHaveLength(41);
  expect(tierOf('AA', chartWith(aa(OTHER_SPOTS, 'R')))).toBe('trash');
  expect(tierOf('AA', chartWith(aa(OTHER_SPOTS, 'C')))).toBe('trash');
});

it('a borderline alternative never changes a tier', () => {
  expect(tierOf('AA', chartWith(aa(TIER_SETTING_SPOTS, 'F*/R')))).toBe('trash');
  expect(tierOf('AA', chartWith(aa([PREMIUM_SPOT], 'R*/F')))).toBe('premium');
  expect(tierOf('AA', chartWith(aa(SPECULATIVE_SPOTS, 'F*/C')))).toBe('trash');
});

it('chart v1 borderline alternatives and big-blind calls do not change K8o, KTs, AQo, 72o or Q7s', () => {
  expect(readCell('BTN', 'unopened', 'K8o')).toEqual({
    action: 'fold',
    borderline: true,
    alternative: 'raise',
  });
  expect(tierOf('K8o')).toBe('trash');

  expect(readCell('UTG', 'unopened', 'KTs')).toEqual({
    action: 'fold',
    borderline: true,
    alternative: 'raise',
  });
  expect(tierOf('KTs')).toBe('playable');

  expect(readCell('UTG+1', 'raise', 'AQo')).toEqual({
    action: 'call',
    borderline: true,
    alternative: 'fold',
  });
  expect(tierOf('AQo')).toBe('strong');

  expect(readCell('BB', 'limpers', '72o').action).toBe('call');
  expect(tierOf('72o')).toBe('trash');

  expect(readCell('BB', 'limpers', 'Q7s').action).toBe('call');
  expect(readCell('BB', 'blind-defence', 'Q7s').action).toBe('call');
  expect(tierOf('Q7s')).toBe('trash');
});

it('computeTiers gives all 169 hand classes in grid order for any chart', () => {
  const chart = chartWith([
    ['UTG+1', 'raise', 'AA', 'R'],
    ['BTN', 'limpers', '72o', 'C'],
  ]);
  const tiers = computeTiers(chart);
  expect([...tiers.keys()]).toEqual(HAND_CLASSES);
  expect(tiers.get('AA')).toBe('premium');
  expect(tiers.get('72o')).toBe('speculative');
  const others = [...tiers].filter(([hand]) => hand !== 'AA' && hand !== '72o');
  expect(others).toHaveLength(167);
  for (const [, tier] of others) expect(tier).toBe('trash');
});

it('tierOf throws RangeError for an unknown hand class', () => {
  for (const hand of ['XYz', '', 'toString']) {
    expect(() => tierOf(hand)).toThrow(RangeError);
    expect(() => tierOf(hand)).toThrow(/^Unknown hand class/);
  }
});
