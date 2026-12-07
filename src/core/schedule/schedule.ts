import type { SpotId } from '../chart/chart';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import type { GradeLevel } from '../grade/grade';

/** A Leitner box (REQ-024). */
export type Box = 1 | 2 | 3 | 4 | 5;
export const BOXES: readonly Box[] = [1, 2, 3, 4, 5];

/** One day: exactly 24 h in ms (A-1). */
export const DAY_MS = 86_400_000;

/** Days until due after landing in each box (REQ-024.3). */
export const BOX_INTERVAL_DAYS: Readonly<Record<Box, number>> = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 21 };

/** One card's schedule; also the stored value under its cardKey in the `schedules` store (D-1). */
export interface CardSchedule {
  readonly box: Box;
  /** Epoch ms when the card is next due. */
  readonly dueAt: number;
  /** Epoch ms the due time was computed from: the later of the answer's clock reading and the previous
   *  answeredAt (never decreases, D-2). */
  readonly answeredAt: number;
}

const ECHO_CHARS = 20;

/** An untrusted value for an error message, cut to ECHO_CHARS characters. */
function echo(value: unknown): string {
  const text = String(value);
  return text.length <= ECHO_CHARS ? text : `${text.slice(0, ECHO_CHARS)}...`;
}

const isEpochMs = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

/** 'basic:<hand>' when spot is null, else 'adv:<seat>:<situation>:<hand>' (REQ-024.4). */
export function cardKey(hand: HandClass, spot: SpotId | null): string {
  return spot === null ? `basic:${hand}` : `adv:${spot.seat}:${spot.situation}:${hand}`;
}

export interface ParsedCardKey {
  readonly hand: HandClass;
  /** null for a Basic card. */
  readonly spot: SpotId | null;
}

/** The inverse of cardKey: { hand, spot } for 'basic:<hand>' or 'adv:<seat>:<situation>:<hand>' with hand in
 *  HAND_CLASSES and the spot one of DRILLABLE_SPOTS; null for anything else. Never throws. The returned spot is
 *  the DRILLABLE_SPOTS object itself. */
export function parseCardKey(key: string): ParsedCardKey | null {
  const parts = key.split(':');
  const hand = parts[parts.length - 1] as string;
  if (!HAND_CLASSES.includes(hand)) return null;
  if (parts.length === 2 && parts[0] === 'basic') return { hand, spot: null };
  if (parts.length !== 4 || parts[0] !== 'adv') return null;
  const spot = DRILLABLE_SPOTS.find((s) => s.seat === parts[1] && s.situation === parts[2]);
  return spot === undefined ? null : { hand, spot };
}

function nextBox(previous: CardSchedule | undefined, grade: GradeLevel): Box {
  if (grade === 'wrong') return 1;
  if (previous === undefined) return grade === 'correct' ? 2 : 1;
  if (grade === 'acceptable') return previous.box;
  return previous.box === 5 ? 5 : ((previous.box + 1) as Box);
}

/** The schedule after one graded, non-retry answer at `now` (REQ-024.1–.3, .5). previous undefined = never
 *  answered. Throws RangeError('Invalid now <echo>') unless now is a safe integer ≥ 0. Returns a new object. */
export function scheduleAnswer(
  previous: CardSchedule | undefined,
  grade: GradeLevel,
  now: number,
): CardSchedule {
  if (!isEpochMs(now)) throw new RangeError(`Invalid now ${echo(now)}`);
  const box = nextBox(previous, grade);
  const anchor = previous === undefined ? now : Math.max(now, previous.answeredAt);
  return { box, dueAt: anchor + BOX_INTERVAL_DAYS[box] * DAY_MS, answeredAt: anchor };
}

/** True when now >= schedule.dueAt (D-3). */
export function isDue(schedule: CardSchedule, now: number): boolean {
  return now >= schedule.dueAt;
}

export interface DueCard {
  readonly key: string;
  readonly schedule: CardSchedule;
}

/** Every due card, oldest dueAt first, ties by key ascending (A-4). Does not mutate `schedules`. */
export function dueCards(schedules: ReadonlyMap<string, CardSchedule>, now: number): DueCard[] {
  return [...schedules]
    .filter(([, schedule]) => isDue(schedule, now))
    .sort(([keyA, a], [keyB, b]) =>
      a.dueAt !== b.dueAt ? a.dueAt - b.dueAt : keyA < keyB ? -1 : keyA > keyB ? 1 : 0,
    )
    .map(([key, schedule]) => ({ key, schedule }));
}

const SCHEDULE_KEYS = ['box', 'dueAt', 'answeredAt'];

/** True when `value` (e.g. read back from storage) is a plain object with exactly the keys box, dueAt and
 *  answeredAt, box in BOXES, and dueAt and answeredAt safe integers ≥ 0. No cross-field check (A-5).
 *  Never throws. */
export function isCardSchedule(value: unknown): value is CardSchedule {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const own = Object.keys(value);
  if (
    own.length !== SCHEDULE_KEYS.length ||
    !SCHEDULE_KEYS.every((key) => Object.hasOwn(value, key))
  ) {
    return false;
  }
  const { box, dueAt, answeredAt } = value as Record<string, unknown>;
  return (BOXES as readonly unknown[]).includes(box) && isEpochMs(dueAt) && isEpochMs(answeredAt);
}

/** The loaded entries whose value passes isCardSchedule, in input order, as new objects; the rest are dropped
 *  (TASK-7.15 A-3). Never throws. */
export function schedulesFrom(entries: ReadonlyMap<string, unknown>): Map<string, CardSchedule> {
  const schedules = new Map<string, CardSchedule>();
  for (const [key, value] of entries) {
    if (isCardSchedule(value)) {
      const { box, dueAt, answeredAt } = value;
      schedules.set(key, { box, dueAt, answeredAt });
    }
  }
  return schedules;
}
