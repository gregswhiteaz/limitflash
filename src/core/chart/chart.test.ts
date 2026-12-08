import { expect, it } from 'vitest';
import {
  CHART_SPOTS,
  ChartFormatError,
  chartCell,
  parseChart,
  SEATS,
  SITUATIONS,
  spotJustification,
  type SpotId,
} from './chart';
import { FULL_RING_CHART } from './full-ring';
import fullRingRaw from './full-ring.json';
import { HAND_CLASSES, handClassAt } from './hand-class';

interface RawSpot {
  position: string;
  situation: string;
  justification: string;
  grid: unknown;
}

const ALL_FOLD_ROW = Array.from({ length: 13 }, () => 'F').join(' ');

function rawSpot({ seat, situation }: SpotId): RawSpot {
  return {
    position: seat,
    situation,
    justification: 'synthetic',
    grid: Array.from({ length: 13 }, () => ALL_FOLD_ROW),
  };
}

function syntheticChart() {
  return {
    format: 'tlh-preflop-chart',
    version: 1,
    referenceSize: 'full-ring',
    justification: 'synthetic',
    spots: CHART_SPOTS.map(rawSpot),
  };
}

function findSpot(chart: ReturnType<typeof syntheticChart>, seat: string, situation: string) {
  const spot = chart.spots.find((s) => s.position === seat && s.situation === situation);
  if (spot === undefined) throw new Error(`no synthetic spot ${seat} ${situation}`);
  return spot;
}

function setRow(spot: RawSpot, row: number, text: string): void {
  (spot.grid as string[])[row] = text;
}

function problemsOf(raw: unknown): readonly string[] {
  try {
    parseChart(raw);
  } catch (error) {
    expect(error).toBeInstanceOf(ChartFormatError);
    return (error as ChartFormatError).problems;
  }
  throw new Error('parseChart did not throw');
}

const INVALID_HINT = '(use X or X*/Y with X, Y in F, C, R)';

it('HAND_CLASSES lists the 169 hand classes in grid order', () => {
  expect(HAND_CLASSES).toHaveLength(169);
  expect(new Set(HAND_CLASSES).size).toBe(169);
  expect(HAND_CLASSES.filter((h) => h.length === 2 && h[0] === h[1])).toHaveLength(13);
  expect(HAND_CLASSES.filter((h) => h.endsWith('s'))).toHaveLength(78);
  expect(HAND_CLASSES.filter((h) => h.endsWith('o'))).toHaveLength(78);
  expect(HAND_CLASSES[0]).toBe('AA');
  expect(HAND_CLASSES[1]).toBe('AKs');
  expect(HAND_CLASSES[13]).toBe('AKo');
  expect(HAND_CLASSES[168]).toBe('22');
  expect(handClassAt(3, 0)).toBe('AJo');
  expect(handClassAt(12, 7)).toBe('72o');
});

it('CHART_SPOTS lists the 52 full-ring spots in chart order', () => {
  const keys = CHART_SPOTS.map((s) => `${s.seat} ${s.situation}`);
  expect(keys).toHaveLength(52);
  expect(new Set(keys).size).toBe(52);
  expect(keys[0]).toBe('UTG unopened');
  expect(keys[8]).toBe('UTG+1 limpers');
  expect(keys[51]).toBe('BB blind-defence');
  expect(SITUATIONS.map((sit) => CHART_SPOTS.filter((s) => s.situation === sit).length)).toEqual([
    8, 8, 7, 7, 9, 9, 2, 2,
  ]);
  const order = CHART_SPOTS.map((s) => SITUATIONS.indexOf(s.situation));
  expect(order).toEqual([...order].sort((a, b) => a - b));
  expect(SEATS).toEqual(['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB']);
});

it('parseChart decodes X and X*/Y tokens', () => {
  const raw = syntheticChart();
  setRow(findSpot(raw, 'UTG', 'unopened'), 0, 'R C*/R F*/C R*/C F C F F F F F F F');
  const chart = parseChart(raw);
  const read = (hand: string) => chartCell(chart, 'UTG', 'unopened', hand);
  expect(read('AA')).toEqual({ action: 'raise', borderline: false, alternative: null });
  expect(read('AKs')).toEqual({ action: 'call', borderline: true, alternative: 'raise' });
  expect(read('AQs')).toEqual({ action: 'fold', borderline: true, alternative: 'call' });
  expect(read('AJs')).toEqual({ action: 'raise', borderline: true, alternative: 'call' });
  expect(read('ATs')).toEqual({ action: 'fold', borderline: false, alternative: null });
  expect(read('A9s')).toEqual({ action: 'call', borderline: false, alternative: null });
  expect(chart.spots.every((s) => s.cells.size === 169)).toBe(true);

  const reversed = syntheticChart();
  reversed.spots.reverse();
  expect(parseChart(reversed).spots.map(({ seat, situation }) => ({ seat, situation }))).toEqual(
    CHART_SPOTS,
  );
});

it('parseChart rejects a wrong format, version or reference size', () => {
  const formatProblem = ['Chart file: expected format "tlh-preflop-chart" version 1'];
  expect(problemsOf({ ...syntheticChart(), format: 'other' })).toEqual(formatProblem);
  expect(problemsOf({ ...syntheticChart(), version: 2 })).toEqual(formatProblem);
  expect(problemsOf(null)).toEqual(formatProblem);
  expect(problemsOf({ ...syntheticChart(), referenceSize: '6-max' })).toEqual([
    'Chart file: expected reference size "full-ring"',
  ]);
});

it('parseChart lists every malformed grid and cell problem', () => {
  const raw = syntheticChart();
  setRow(findSpot(raw, 'UTG', 'unopened'), 0, `R* F*/F X ${'F '.repeat(10)}`);
  // Rows the row-count checks skip hold an invalid X, so a broken skip would add a cell problem.
  setRow(findSpot(raw, 'MP', 'raise'), 5, `X ${'F '.repeat(11)}`);
  findSpot(raw, 'HJ', 'limpers').grid = [
    `X ${ALL_FOLD_ROW}`,
    ...Array.from({ length: 11 }, () => ALL_FOLD_ROW),
  ];
  let thrown: unknown;
  try {
    parseChart(raw);
  } catch (error) {
    thrown = error;
  }
  expect(thrown).toBeInstanceOf(ChartFormatError);
  const error = thrown as ChartFormatError;
  expect(error.name).toBe('ChartFormatError');
  expect(error.message.startsWith('Invalid chart:\n- ')).toBe(true);
  expect([...error.problems].sort()).toEqual(
    [
      `UTG unopened AA has invalid cell "R*" ${INVALID_HINT}`,
      'UTG unopened AKs repeats its action as the alternative',
      `UTG unopened AQs has invalid cell "X" ${INVALID_HINT}`,
      'spot MP raise row 9 has 12 cells, expected 13',
      'spot HJ limpers needs 13 grid rows, got 12',
    ].sort(),
  );

  const long = syntheticChart();
  setRow(findSpot(long, 'UTG', 'unopened'), 0, `${'R'.repeat(25)} ${'F '.repeat(12)}`);
  expect(problemsOf(long)).toEqual([
    `UTG unopened AA has invalid cell "RRRRRRRRRRRRRRRRRRRR..." ${INVALID_HINT}`,
  ]);
});

it('parseChart rejects missing, duplicate and unknown spots', () => {
  const raw = syntheticChart();
  raw.spots = raw.spots.filter((s) => !(s.position === 'SB' && s.situation === 'blind-defence'));
  raw.spots.push(rawSpot({ seat: 'CO', situation: 'raise' }));
  raw.spots.push(rawSpot({ seat: 'UTG', situation: 'limpers' }));
  expect([...problemsOf(raw)].sort()).toEqual(
    ['unknown spot UTG limpers', 'duplicate spot CO raise', 'missing spot SB blind-defence'].sort(),
  );
});

it('chartCell throws RangeError for an absent spot or an unknown hand class', () => {
  expect(() => chartCell(FULL_RING_CHART, 'UTG', 'limpers', 'AA')).toThrow(
    new RangeError('Chart has no spot UTG limpers'),
  );
  expect(() => chartCell(FULL_RING_CHART, 'BB', 'unopened', 'AA')).toThrow(
    new RangeError('Chart has no spot BB unopened'),
  );
  for (const hand of ['AKx', 'toString']) {
    expect(() => chartCell(FULL_RING_CHART, 'UTG', 'unopened', hand)).toThrow(RangeError);
    expect(() => chartCell(FULL_RING_CHART, 'UTG', 'unopened', hand)).toThrow(
      `Unknown hand class ${hand}`,
    );
  }
});

it("parseChart keeps each spot's justification and rejects a missing or blank one", () => {
  for (const bad of [undefined, '', '  ', 5]) {
    const raw = syntheticChart();
    const spot: { justification?: unknown } = findSpot(raw, 'MP', 'raise');
    if (bad === undefined) delete spot.justification;
    else spot.justification = bad;
    expect(problemsOf(raw), String(bad)).toContain('spot MP raise needs a justification text');
  }

  const raw = syntheticChart();
  findSpot(raw, 'CO', 'limpers').justification = 'CO limpers text';
  expect(spotJustification(parseChart(raw), { seat: 'CO', situation: 'limpers' })).toBe(
    'CO limpers text',
  );

  expect(fullRingRaw.spots).toHaveLength(52);
  for (const s of fullRingRaw.spots) {
    const spot = { seat: s.position, situation: s.situation } as SpotId;
    expect(spotJustification(FULL_RING_CHART, spot)).toBe(s.justification);
  }

  expect(() => spotJustification({ spots: [] }, { seat: 'UTG', situation: 'unopened' })).toThrow(
    new RangeError('Chart has no spot UTG unopened'),
  );
});
