import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { readCell } from '../chart/full-ring';
import raw from '../chart/full-ring.json';
import { HAND_CLASSES, handClassAt } from '../chart/hand-class';
import {
  computeTiers,
  TIER_DEFINITIONS,
  TIER_SETTING_SPOTS,
  TIERS,
  tierGrid,
  tierNumber,
  tierOf,
  type Tier,
} from './tier';

it('AA raises in the UTG+1 raise spot and is Premium', () => {
  expect(readCell('UTG+1', 'raise', 'AA').action).toBe('raise');
  expect(tierOf('AA')).toBe('premium');
});

it('AQs calls in UTG+1 raise and raises in UTG unopened, so it is Strong', () => {
  expect(readCell('UTG+1', 'raise', 'AQs').action).toBe('call');
  expect(readCell('UTG', 'unopened', 'AQs').action).toBe('raise');
  expect(tierOf('AQs')).toBe('strong');
});

it('KQo is not Premium or Strong and raises in HJ unopened, so it is Playable', () => {
  expect(readCell('UTG+1', 'raise', 'KQo').action).not.toBe('raise');
  expect(readCell('UTG', 'unopened', 'KQo').action).not.toBe('raise');
  expect(readCell('HJ', 'unopened', 'KQo').action).toBe('raise');
  expect(tierOf('KQo')).toBe('playable');
});

it('76s plays only from CO, BTN or behind limpers, so it is Speculative', () => {
  expect(readCell('UTG+1', 'raise', '76s').action).toBe('fold');
  expect(readCell('UTG', 'unopened', '76s').action).toBe('fold');
  expect(readCell('HJ', 'unopened', '76s').action).toBe('fold');
  const late = TIER_SETTING_SPOTS.slice(3).map((s) => readCell(s.seat, s.situation, '76s').action);
  expect(late.some((a) => a === 'call' || a === 'raise')).toBe(true);
  expect(tierOf('76s')).toBe('speculative');
});

it('72o meets none of the rules, so it is Trash', () => {
  expect(TIER_SETTING_SPOTS).toHaveLength(11);
  for (const { seat, situation } of TIER_SETTING_SPOTS) {
    expect(readCell(seat, situation, '72o').action).toBe('fold');
  }
  expect(tierOf('72o')).toBe('trash');
});

it('chart v1 gives every hand class one tier matching the golden table, counts 6/14/21/32/96', () => {
  expect(raw.version).toBe(1);
  const [header, ...golden] = readFileSync(
    new URL('./full-ring.tiers.tsv', import.meta.url),
    'utf8',
  )
    .split('\n')
    .slice(0, -1);
  expect(header).toBe('hand\ttier');
  expect(golden).toHaveLength(169);

  const tiers = computeTiers();
  expect(tiers.size).toBe(169);
  expect([...tiers.keys()]).toEqual(HAND_CLASSES);
  for (const tier of tiers.values()) expect(TIERS).toContain(tier);
  expect([...tiers].map(([hand, tier]) => `${hand}\t${tier}`)).toEqual(golden);

  const counts = Object.fromEntries(TIERS.map((t) => [t, 0])) as Record<Tier, number>;
  for (const tier of tiers.values()) counts[tier] += 1;
  expect(counts).toEqual({ premium: 6, strong: 14, playable: 21, speculative: 32, trash: 96 });
});

it('each tier has its one-line definition', () => {
  expect(TIER_DEFINITIONS).toEqual({
    premium: 're-raises even an early raise',
    strong: 'opens from under the gun',
    playable: 'opens from the middle seats',
    speculative: 'plays only from late seats or behind limpers',
    trash: 'folds outside the big blind',
  });
  expect(Object.keys(TIER_DEFINITIONS)).toHaveLength(5);
});

it('tierGrid gives each hand its tier and number in grid order', () => {
  expect(TIERS.map(tierNumber)).toEqual([1, 2, 3, 4, 5]);
  const rows = tierGrid();
  expect(rows).toHaveLength(13);
  rows.forEach((row, r) => {
    expect(row).toHaveLength(13);
    row.forEach((cell, c) => {
      expect(cell.hand).toBe(handClassAt(r, c));
      expect(cell.tier, cell.hand).toBe(tierOf(cell.hand));
      expect(cell.number, cell.hand).toBe(tierNumber(cell.tier));
    });
  });
  expect(rows[0]?.[0]).toEqual({ hand: 'AA', tier: 'premium', number: 1 });
  expect(rows[12]?.[12]).toEqual({ hand: '22', tier: 'speculative', number: 4 });
});
