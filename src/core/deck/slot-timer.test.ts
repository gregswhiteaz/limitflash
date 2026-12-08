import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { buildBasicDeck } from './deck';
import { startDeckRecord, unfinishedDeckOf } from './deck-record';
import { resumableDeck, resumableOf } from './resume';

// TASK-7.16 SPEC-04: the unfinished-deck slot's optional `timer` field (Q-1).

const T = 1767225600000;
const S = 4242;

let error: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

const record = startDeckRecord('basic', 10, T, S);
const cards = buildBasicDeck({ size: 10, schedules: new Map(), now: T, seed: S });
const slot = (timer: unknown) =>
  ({ ...structuredClone(unfinishedDeckOf(record, cards, 1)), timer }) as Record<string, unknown>;

it('the unfinished-deck slot writes, reads and validates the deck timer', () => {
  expect(unfinishedDeckOf(record, cards, 1, [], '5s').timer).toBe('5s');
  expect(unfinishedDeckOf(record, cards, 1).timer).toBe('off');

  for (const timer of ['off', '3s', '5s', '10s'] as const) {
    expect(resumableDeck(slot(timer), [record])?.timer).toBe(timer);
  }
  const legacy = slot('10s');
  delete legacy.timer;
  const resumed = resumableDeck(legacy, [record]);
  expect(resumed).not.toBeNull();
  expect(resumed?.position).toBe(1);
  expect(resumed !== null && Object.hasOwn(resumed, 'timer')).toBe(false);
  expect(error).not.toHaveBeenCalled();

  for (const timer of ['bogus', 3, null, undefined, '3 s']) {
    error.mockClear();
    expect(resumableDeck(slot(timer), [record])).toBeNull();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith('Unfinished deck could not be resumed');
  }

  expect(resumableOf(record, S, cards, [], 1, '3s')?.timer).toBe('3s');
  const inSession = resumableOf(record, S, cards, [], 1);
  expect(inSession).not.toBeNull();
  expect(inSession !== null && Object.hasOwn(inSession, 'timer')).toBe(false);
});
