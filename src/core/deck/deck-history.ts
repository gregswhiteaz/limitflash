// REQ-030.4, REQ-030.5, REQ-023.7, REQ-014.3, REQ-028.3: deck history on Progress (TASK-9.5).

import { accuracyOf, type Accuracy, type GradedAnswer } from '../accuracy/accuracy';
import { focusFilterFrom } from '../focus/focus-filter';
import { countedAnswers } from '../record/counted-answers';
import { DECK_RECORD_VERSION, type DeckRecord } from './deck-record';

export const RECENT_DECKS = 30;

/** An answer as deck history reads it. An AnswerRecord fits. */
export interface DeckAnswer extends GradedAnswer {
  readonly deckId: string | null;
  readonly mode: string;
  readonly retry?: boolean;
}

const DECK_RECORD_KEYS: readonly (keyof DeckRecord)[] = [
  'schemaVersion',
  'id',
  'mode',
  'size',
  'startedAt',
  'endedAt',
  'status',
];
const FOCUS_RECORD_KEYS: readonly (keyof DeckRecord)[] = [...DECK_RECORD_KEYS, 'filter'];

const isTime = (value: unknown): boolean => Number.isSafeInteger(value) && (value as number) >= 0;

/** Exact keys of DeckRecord (plus `filter` exactly when mode is 'focus'), schemaVersion 1, non-empty string id,
 *  mode 'basic'|'advanced'|'focus', size a positive safe integer, startedAt a safe integer >= 0, endedAt null or a
 *  safe integer >= 0, status one of the three. The filter's value is checked by focusFilterFrom, not here. */
export function isDeckRecord(value: unknown): value is DeckRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const r = value as Record<keyof DeckRecord, unknown>;
  const expected = r.mode === 'focus' ? FOCUS_RECORD_KEYS : DECK_RECORD_KEYS;
  if (
    Object.keys(value).length !== expected.length ||
    !expected.every((k) => Object.hasOwn(value, k))
  ) {
    return false;
  }
  return (
    r.schemaVersion === DECK_RECORD_VERSION &&
    typeof r.id === 'string' &&
    r.id !== '' &&
    (r.mode === 'basic' || r.mode === 'advanced' || r.mode === 'focus') &&
    Number.isSafeInteger(r.size) &&
    (r.size as number) > 0 &&
    isTime(r.startedAt) &&
    (r.endedAt === null || isTime(r.endedAt)) &&
    (r.status === 'in-progress' || r.status === 'finished' || r.status === 'discarded')
  );
}

/** The valid records, in input order (A-2); a Focus record's filter read through focusFilterFrom (TASK-7.12). */
export function deckRecordsFrom(values: Iterable<unknown>): DeckRecord[] {
  return [...values]
    .filter(isDeckRecord)
    .map((r) => (r.mode === 'focus' ? { ...r, filter: focusFilterFrom(r.filter) } : r));
}

/** One plotted deck: its slot in the window and the accuracy of its counted answers (answered > 0). */
export interface DeckPoint {
  readonly slot: number;
  readonly deckId: string;
  readonly accuracy: Accuracy;
}

export interface DeckChart {
  readonly slots: number;
  readonly points: readonly DeckPoint[];
}

/** The finished decks by (startedAt, id) ascending. */
function finishedDecks(decks: Iterable<DeckRecord>): DeckRecord[] {
  return [...decks]
    .filter((d) => d.status === 'finished')
    .sort((a, b) => a.startedAt - b.startedAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** Last `limit` finished decks by (startedAt, id) ascending; one point per deck with counted answers (A-1). */
export function recentDeckChart(
  decks: Iterable<DeckRecord>,
  answers: Iterable<DeckAnswer>,
  limit: number = RECENT_DECKS,
): DeckChart {
  const window = finishedDecks(decks).slice(-limit);
  const byDeck = new Map<string, DeckAnswer[]>();
  for (const answer of countedAnswers(answers)) {
    if (answer.deckId === null) continue;
    const list = byDeck.get(answer.deckId);
    if (list === undefined) byDeck.set(answer.deckId, [answer]);
    else list.push(answer);
  }
  const points = window.flatMap((d, slot) => {
    const accuracy = accuracyOf(byDeck.get(d.id) ?? []);
    return accuracy.answered > 0 ? [{ slot, deckId: d.id, accuracy }] : [];
  });
  return { slots: window.length, points };
}

/** Lifetime totals: counted answers of every deck (and none), and finished decks. */
export function deckTotals(
  decks: Iterable<DeckRecord>,
  answers: Iterable<DeckAnswer>,
): { readonly cardsAnswered: number; readonly decksFinished: number } {
  return {
    cardsAnswered: countedAnswers(answers).length,
    decksFinished: [...decks].filter((d) => d.status === 'finished').length,
  };
}
