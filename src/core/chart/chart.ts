import { handClassAt, type HandClass } from './hand-class';

export type Seat = 'UTG' | 'UTG+1' | 'MP' | 'LJ' | 'HJ' | 'CO' | 'BTN' | 'SB' | 'BB';
export type Situation =
  | 'unopened'
  | 'limpers'
  | 'raise'
  | 'raise-and-calls'
  | 're-raise'
  | 're-raise-not-mine'
  | 'blind-defence-early'
  | 'blind-defence';
export type ChartAction = 'fold' | 'call' | 'raise';

export interface ChartCell {
  readonly action: ChartAction;
  readonly borderline: boolean;
  /** null = none. Non-null exactly when the cell is borderline. */
  readonly alternative: ChartAction | null;
}

export interface SpotId {
  readonly seat: Seat;
  readonly situation: Situation;
}

/** One spot's 169 cells, keyed by hand class. */
export interface ChartSpot extends SpotId {
  readonly cells: ReadonlyMap<HandClass, ChartCell>;
  /** Why the chart plays the spot this way (the spot's `justification` in the file). */
  readonly justification: string;
}

/** The 52 spots in CHART_SPOTS order. */
export interface Chart {
  readonly spots: readonly ChartSpot[];
}

/** Preflop acting order (REQ-002.1). */
export const SEATS: readonly Seat[] = ['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB'];

export const SITUATIONS: readonly Situation[] = [
  'unopened',
  'limpers',
  'raise',
  'raise-and-calls',
  're-raise',
  're-raise-not-mine',
  'blind-defence-early',
  'blind-defence',
];

const OPENERS: readonly Seat[] = ['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN'];

const spotsOf = (situation: Situation, seats: readonly Seat[]): SpotId[] =>
  seats.map((seat) => ({ seat, situation }));

/** The 52 full-ring spots in chart order (the same as TLH Trainer and the bundled file). */
export const CHART_SPOTS: readonly SpotId[] = [
  ...spotsOf('unopened', [...OPENERS, 'SB']),
  ...spotsOf('limpers', ['UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB']),
  ...spotsOf('raise', OPENERS),
  ...spotsOf('raise-and-calls', OPENERS),
  ...spotsOf('re-raise', [...OPENERS, 'SB', 'BB']),
  ...spotsOf('re-raise-not-mine', [...OPENERS, 'SB', 'BB']),
  ...spotsOf('blind-defence-early', ['SB', 'BB']),
  ...spotsOf('blind-defence', ['SB', 'BB']),
];

export class ChartFormatError extends Error {
  readonly problems: readonly string[];

  constructor(problems: readonly string[]) {
    super('Invalid chart:\n- ' + problems.join('\n- '));
    this.name = 'ChartFormatError';
    this.problems = problems;
  }
}

const FORMAT = 'tlh-preflop-chart';
const ECHO_CHARS = 20;
const TOKEN = /^([FCR])(?:\*\/([FCR]))?$/;
const ACTIONS: Readonly<Record<string, ChartAction>> = { F: 'fold', C: 'call', R: 'raise' };

const spotKey = (seat: unknown, situation: unknown) => `${String(seat)} ${String(situation)}`;

const SPOT_IDS = new Map(CHART_SPOTS.map((s) => [spotKey(s.seat, s.situation), s]));

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Untrusted text for an error message: the first ECHO_CHARS characters, then '...' if cut. */
function echo(text: string): string {
  return text.length <= ECHO_CHARS ? text : `${text.slice(0, ECHO_CHARS)}...`;
}

/** One grid token, or null after recording its problem. `where` = '<seat> <situation> <hand>'. */
function parseToken(token: string, where: string, problems: string[]): ChartCell | null {
  const match = TOKEN.exec(token);
  if (match === null) {
    problems.push(
      `${where} has invalid cell "${echo(token)}" (use X or X*/Y with X, Y in F, C, R)`,
    );
    return null;
  }
  const [, head = '', alt] = match;
  const action = ACTIONS[head] as ChartAction;
  if (alt === undefined) return { action, borderline: false, alternative: null };
  if (alt === head) {
    problems.push(`${where} repeats its action as the alternative`);
    return null;
  }
  return { action, borderline: true, alternative: ACTIONS[alt] as ChartAction };
}

function parseGrid(grid: unknown, spot: SpotId, problems: string[]): Map<HandClass, ChartCell> {
  const cells = new Map<HandClass, ChartCell>();
  const key = spotKey(spot.seat, spot.situation);
  const rows: unknown[] = Array.isArray(grid) ? grid : [];
  if (rows.length !== 13) {
    problems.push(`spot ${key} needs 13 grid rows, got ${rows.length}`);
    return cells;
  }
  rows.forEach((row, r) => {
    const tokens = typeof row === 'string' ? row.split(/\s+/).filter((t) => t !== '') : [];
    if (tokens.length !== 13) {
      problems.push(
        `spot ${key} row ${handClassAt(r, r).charAt(0)} has ${tokens.length} cells, expected 13`,
      );
      return;
    }
    tokens.forEach((token, c) => {
      const hand = handClassAt(r, c);
      const cell = parseToken(token, `${key} ${hand}`, problems);
      if (cell !== null) cells.set(hand, cell);
    });
  });
  return cells;
}

/** Validates and compiles the chart JSON. Throws ChartFormatError listing every problem. */
export function parseChart(raw: unknown): Chart {
  if (!isRecord(raw) || raw.format !== FORMAT || raw.version !== 1) {
    throw new ChartFormatError([`Chart file: expected format "${FORMAT}" version 1`]);
  }
  if (raw.referenceSize !== 'full-ring') {
    throw new ChartFormatError(['Chart file: expected reference size "full-ring"']);
  }
  const problems: string[] = [];
  const found = new Map<string, ChartSpot>();
  for (const entry of Array.isArray(raw.spots) ? (raw.spots as unknown[]) : []) {
    const data = isRecord(entry) ? entry : {};
    const key = spotKey(data.position, data.situation);
    const spot = SPOT_IDS.get(key);
    if (spot === undefined) {
      problems.push(`unknown spot ${echo(key)}`);
      continue;
    }
    if (found.has(key)) {
      problems.push(`duplicate spot ${key}`);
      continue;
    }
    const justification = data.justification;
    if (typeof justification !== 'string' || justification.trim() === '') {
      problems.push(`spot ${key} needs a justification text`);
    }
    found.set(key, {
      ...spot,
      cells: parseGrid(data.grid, spot, problems),
      justification: typeof justification === 'string' ? justification : '',
    });
  }
  for (const key of SPOT_IDS.keys()) {
    if (!found.has(key)) problems.push(`missing spot ${key}`);
  }
  if (problems.length > 0) throw new ChartFormatError(problems);
  return { spots: [...SPOT_IDS.keys()].map((key) => found.get(key) as ChartSpot) };
}

const SPOT_INDEX = new WeakMap<Chart, ReadonlyMap<string, ChartSpot>>();

function spotIndex(chart: Chart): ReadonlyMap<string, ChartSpot> {
  let index = SPOT_INDEX.get(chart);
  if (index === undefined) {
    index = new Map(chart.spots.map((s) => [spotKey(s.seat, s.situation), s]));
    SPOT_INDEX.set(chart, index);
  }
  return index;
}

/**
 * The cell for `hand` in the (seat, situation) spot.
 * Throws RangeError('Chart has no spot <seat> <situation>') if the spot is absent.
 * Throws RangeError('Unknown hand class <hand>') if `hand` is not one of the 169 hand classes.
 */
export function chartCell(
  chart: Chart,
  seat: Seat,
  situation: Situation,
  hand: HandClass,
): ChartCell {
  const spot = spotIndex(chart).get(spotKey(seat, situation));
  if (spot === undefined) throw new RangeError(`Chart has no spot ${seat} ${situation}`);
  const cell = spot.cells.get(hand);
  if (cell === undefined) throw new RangeError(`Unknown hand class ${echo(hand)}`);
  return cell;
}

/**
 * The justification text of `spot`.
 * Throws RangeError('Chart has no spot <seat> <situation>') if the spot is absent.
 */
export function spotJustification(chart: Chart, spot: SpotId): string {
  const found = spotIndex(chart).get(spotKey(spot.seat, spot.situation));
  if (found === undefined) {
    throw new RangeError(`Chart has no spot ${spot.seat} ${spot.situation}`);
  }
  return found.justification;
}
