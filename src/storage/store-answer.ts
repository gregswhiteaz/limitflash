import type { RankId } from '../core/rank/rank';
import type { AnswerRecord } from '../core/record/answer-record';
import {
  cardKey,
  isCardSchedule,
  scheduleAnswer,
  type CardSchedule,
} from '../core/schedule/schedule';
import { SCHEDULES_STORE, type ProgressStore } from './progress-store';

/** Appends `record` (with `highestRank`, raising the stored best in the same write), then stores its card's schedule
 *  (storeSchedule). Resolves with the new schedule; rejects with the store's error (the record may already be
 *  stored). */
export async function storeAnswer(
  store: ProgressStore,
  record: AnswerRecord,
  highestRank?: RankId,
): Promise<CardSchedule> {
  await store.addAnswer(record, highestRank);
  return storeSchedule(store, record);
}

/** Moves `record`'s card schedule with scheduleAnswer (grade = record.grade, now = record.answeredAt) and puts it;
 *  appends no record. A stored value that is not a valid schedule counts as never answered. Resolves with the new
 *  schedule; rejects with the store's error. */
export async function storeSchedule(
  store: ProgressStore,
  record: AnswerRecord,
): Promise<CardSchedule> {
  const key = cardKey(record.hand, record.spot);
  const stored = (await store.readEntries(SCHEDULES_STORE)).get(key);
  let previous: CardSchedule | undefined;
  if (isCardSchedule(stored)) {
    previous = stored;
  } else if (stored !== undefined) {
    console.error('Stored schedule is invalid; rescheduling', key);
  }
  const { box, dueAt, answeredAt } = scheduleAnswer(previous, record.grade, record.answeredAt);
  await store.putEntry(SCHEDULES_STORE, key, { box, dueAt, answeredAt });
  return { box, dueAt, answeredAt };
}
