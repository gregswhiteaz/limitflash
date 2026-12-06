import { expect, it } from 'vitest';
import { CHART_SPOTS, parseChart, type Seat, type Situation, type SpotId } from '../chart/chart';
import { readCell } from '../chart/full-ring';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { TIER_SETTING_SPOTS, tierOf, type Tier } from '../tier/tier';
import { boundaryHands, gradeBasic, isBoundaryHand } from './grade';

type Override = [Seat, Situation, HandClass, string];

const isTierSetting = (spot: SpotId) =>
  TIER_SETTING_SPOTS.some((s) => s.seat === spot.seat && s.situation === spot.situation);
const OTHER_SPOTS = CHART_SPOTS.filter((s) => !isTierSetting(s));

/** All-fold synthetic chart with each override's token at the hand's grid position (copied from tier-rules.test.ts). */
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

it('hands borderline only outside the tier-setting spots are not boundary hands and get no partial credit', () => {
  expect(readCell('UTG+1', 'unopened', 'QTs').borderline).toBe(true);
  expect(readCell('SB', 'limpers', '99').borderline).toBe(true);
  expect(readCell('BB', 'limpers', 'QJs').borderline).toBe(true);
  expect(readCell('SB', 'unopened', '86s').borderline).toBe(true);
  for (const hand of ['QTs', '99', 'QJs', '86s']) expect(isBoundaryHand(hand), hand).toBe(false);
  expect(tierOf('QTs')).toBe('playable');
  expect(gradeBasic('QTs', 'strong')).toEqual({ grade: 'wrong', major: false });
  expect(tierOf('99')).toBe('strong');
  expect(gradeBasic('99', 'premium')).toEqual({ grade: 'wrong', major: false });
  expect(tierOf('86s')).toBe('trash');
  expect(gradeBasic('86s', 'speculative')).toEqual({ grade: 'wrong', major: false });
});

it('a borderline cell in any one of the 11 tier-setting spots makes a boundary hand and none of the other 41 spots do', () => {
  expect(TIER_SETTING_SPOTS).toHaveLength(11);
  expect(OTHER_SPOTS).toHaveLength(41);
  expect(isBoundaryHand('72o', chartWith([]))).toBe(false);
  for (const { seat, situation } of TIER_SETTING_SPOTS) {
    const chart = chartWith([[seat, situation, '72o', 'F*/R']]);
    expect(isBoundaryHand('72o', chart), `${seat} ${situation}`).toBe(true);
  }
  const others = chartWith(
    OTHER_SPOTS.map(({ seat, situation }): Override => [seat, situation, '72o', 'F*/R']),
  );
  expect(isBoundaryHand('72o', others)).toBe(false);
  expect(isBoundaryHand('72o', chartWith([['UTG+1', 'raise', '72o', 'F*/C']]))).toBe(true);
});

it('boundaryHands and gradeBasic use the chart they are given', () => {
  const chart = chartWith([['BTN', 'unopened', '72o', 'F*/R']]);
  expect(tierOf('72o', chart)).toBe('trash');
  expect(boundaryHands(chart)).toEqual(['72o']);
  expect(gradeBasic('72o', 'speculative', chart)).toEqual({ grade: 'acceptable', major: false });
  expect(gradeBasic('72o', 'playable', chart)).toEqual({ grade: 'wrong', major: true });
  const plain = chartWith([]);
  expect(boundaryHands(plain)).toEqual([]);
  expect(gradeBasic('72o', 'speculative', plain)).toEqual({ grade: 'wrong', major: false });
});

it('unknown hand classes and tiers throw RangeError', () => {
  expect(() => isBoundaryHand('XYz')).toThrow(RangeError);
  expect(() => isBoundaryHand('XYz')).toThrow(/^Unknown hand class/);
  expect(() => gradeBasic('XYz', 'premium')).toThrow(RangeError);
  expect(() => gradeBasic('XYz', 'premium')).toThrow(/^Unknown hand class/);
  expect(() => gradeBasic('', 'trash')).toThrow(RangeError);
  expect(() => gradeBasic('', 'trash')).toThrow(/^Unknown hand class/);
  expect(() => gradeBasic('AA', 'gold' as Tier)).toThrow(new RangeError('Unknown tier gold'));
  expect(() => gradeBasic('AA', 'Premium' as Tier)).toThrow(new RangeError('Unknown tier Premium'));
  expect(() => gradeBasic('AA', 'x'.repeat(25) as Tier)).toThrow(
    new RangeError(`Unknown tier ${'x'.repeat(20)}...`),
  );
});

it('an unknown tier is rejected before the hand is looked up', () => {
  expect(() => gradeBasic('XYz', 'gold' as Tier)).toThrow(new RangeError('Unknown tier gold'));
});
