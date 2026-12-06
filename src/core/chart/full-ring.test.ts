import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { CHART_SPOTS, type ChartCell } from './chart';
import { readCell } from './full-ring';
import raw from './full-ring.json';
import { HAND_CLASSES } from './hand-class';

const utgUnopenedToken = (row: number, col: number) => {
  const spot = raw.spots.find((s) => s.position === 'UTG' && s.situation === 'unopened');
  return spot?.grid[row]?.split(/\s+/).filter((t) => t !== '')[col];
};

it('all 8,788 cells match the expected-values fixture', () => {
  const lines = readFileSync(new URL('./full-ring.expected.tsv', import.meta.url), 'utf8')
    .split('\n')
    .slice(0, -1);
  const [header, ...rows] = lines;
  expect(header).toBe('seat\tsituation\thand\taction\tborderline\talternative');
  expect(rows).toHaveLength(8788);
  expect(CHART_SPOTS).toHaveLength(52);
  expect(HAND_CLASSES).toHaveLength(169);

  const built: string[] = [];
  for (const { seat, situation } of CHART_SPOTS) {
    for (const hand of HAND_CLASSES) {
      const cell = readCell(seat, situation, hand);
      expect(['fold', 'call', 'raise']).toContain(cell.action);
      expect(typeof cell.borderline).toBe('boolean');
      expect(['fold', 'call', 'raise', null]).toContain(cell.alternative);
      built.push(
        [seat, situation, hand, cell.action, cell.borderline, cell.alternative ?? 'none'].join(
          '\t',
        ),
      );
    }
  }
  expect(built).toEqual(rows);
});

it('UTG unopened AJo written R*/F reads raise, borderline, alternative fold', () => {
  expect(utgUnopenedToken(3, 0)).toBe('R*/F');
  expect(readCell('UTG', 'unopened', 'AJo')).toEqual({
    action: 'raise',
    borderline: true,
    alternative: 'fold',
  });
});

it('UTG unopened AA written R and 72o written F read raise and fold, not borderline, no alternative', () => {
  expect(utgUnopenedToken(0, 0)).toBe('R');
  expect(utgUnopenedToken(12, 7)).toBe('F');
  expect(readCell('UTG', 'unopened', 'AA')).toEqual({
    action: 'raise',
    borderline: false,
    alternative: null,
  });
  expect(readCell('UTG', 'unopened', '72o')).toEqual({
    action: 'fold',
    borderline: false,
    alternative: null,
  });
});

it('loading the chart and reading all 8,788 cells makes no network request', async () => {
  const spies = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource'].map((name) => {
    const spy = vi.fn(function () {
      throw new Error(`network request: ${name}`);
    });
    vi.stubGlobal(name, spy);
    return spy;
  });
  const cells: ChartCell[] = [];
  try {
    vi.resetModules();
    const fresh = await import('./full-ring');
    for (const { seat, situation } of CHART_SPOTS) {
      for (const hand of HAND_CLASSES) cells.push(fresh.readCell(seat, situation, hand));
    }
  } finally {
    vi.unstubAllGlobals();
  }
  expect(cells).toHaveLength(8788);
  expect(cells.every((cell) => typeof cell.action === 'string')).toBe(true);
  for (const spy of spies) expect(spy).not.toHaveBeenCalled();
  expect(globalThis.fetch).not.toBe(spies[0]);
});
