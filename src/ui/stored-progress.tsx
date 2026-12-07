import { createContext, useCallback, useMemo, useState, type JSX, type ReactNode } from 'react';
import type { ResumableDeck } from '../core/deck/resume';
import type { AnswerRecord } from '../core/record/answer-record';
import { cardKey, schedulesFrom, type CardSchedule } from '../core/schedule/schedule';
import type { ProgressStore, StoredValue } from '../storage/progress-store';
import { StoredAnswersContext } from './stored-answers';

export interface StoredProgressValue {
  /** The store drills write to; null outside a StorageGate, where nothing is saved (TASK-7.15 A-7). */
  readonly store: ProgressStore | null;
  /** The valid schedules StorageGate loaded, plus each schedule recorded since. */
  readonly schedules: ReadonlyMap<string, CardSchedule>;
  /** Adds a stored answer record and its card's new schedule to the session; null keeps the card's schedule (a
   *  retry, TASK-7.5 A-5). */
  readonly recordAnswer: (record: AnswerRecord, schedule: CardSchedule | null) => void;
  /** The deck Home offers to resume (TASK-7.6): the launch load's, then as each deck run last wrote its slot. */
  readonly unfinished: ResumableDeck | null;
  /** Sets `unfinished` (D-4). */
  readonly noteDeck: (deck: ResumableDeck | null) => void;
}

/** Default (no provider): no store, no schedules, nothing to resume, and recordAnswer and noteDeck do nothing. */
export const StoredProgressContext = createContext<StoredProgressValue>({
  store: null,
  schedules: new Map(),
  recordAnswer: () => undefined,
  unfinished: null,
  noteDeck: () => undefined,
});

/** The session's stored answers and schedules (TASK-7.15 D-8): the launch load, refreshed after each stored answer.
 *  The answers are also provided through StoredAnswersContext. */
export function StoredProgressProvider({
  store,
  answers,
  schedules,
  unfinished: loaded = null,
  children,
}: {
  readonly store: ProgressStore;
  /** Read once. */
  readonly answers: readonly AnswerRecord[];
  /** LoadedProgress.schedules; read once and validated. */
  readonly schedules: ReadonlyMap<string, StoredValue>;
  /** The launch load's resumable deck; read once. */
  readonly unfinished?: ResumableDeck | null;
  readonly children: ReactNode;
}): JSX.Element {
  const [session, setSession] = useState(() => ({
    answers,
    schedules: schedulesFrom(schedules) as ReadonlyMap<string, CardSchedule>,
  }));
  const recordAnswer = useCallback((record: AnswerRecord, schedule: CardSchedule | null) => {
    setSession((held) => ({
      answers: [...held.answers, record],
      schedules:
        schedule === null
          ? held.schedules
          : new Map(held.schedules).set(cardKey(record.hand, record.spot), schedule),
    }));
  }, []);
  const [unfinished, noteDeck] = useState(loaded);
  const value = useMemo(
    () => ({ store, schedules: session.schedules, recordAnswer, unfinished, noteDeck }),
    [store, session.schedules, recordAnswer, unfinished],
  );
  return (
    <StoredAnswersContext.Provider value={session.answers}>
      <StoredProgressContext.Provider value={value}>{children}</StoredProgressContext.Provider>
    </StoredAnswersContext.Provider>
  );
}
