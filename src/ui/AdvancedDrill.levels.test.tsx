// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { makeCard } from '../core/cards/cards';
import type { DealtAdvancedCard } from '../core/deal/advanced-card';
import { dealLevelCard } from '../core/deal/level-deal';
import type { Level } from '../core/level/level';
import { createRandom } from '../core/random/random';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { createAppStorage } from '../storage/app-storage';
import { DB_NAME, openProgressStore } from '../storage/progress-store';
import { AdvancedDrill, type AdvancedAnswered } from './AdvancedDrill';
import { StorageGate } from './StorageGate';
import { StoredAnswersContext } from './stored-answers';

// TASK-5.7 (REQ-019.1–.3): the drill screen deals from the levels the stored answers unlock.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const AT = 1765000000000;
const STORES = ['answers', 'decks', 'schedules', 'lessonTicks', 'progress', 'settings', 'meta'];

/** 5 Wrong (Fold) then 45 Correct (Raise) AA UTG unopened answers: 45/50 on level 1, so level 2 unlocks. */
const UNLOCKING_RECORDS: AnswerRecord[] = Array.from({ length: 50 }, (_, i) =>
  buildAnswerRecord({
    mode: 'advanced',
    hand: 'AA',
    cards: [makeCard(12, 0), makeCard(12, 1)],
    spot: { seat: 'UTG', situation: 'unopened' },
    answer: i < 5 ? 'fold' : 'raise',
    answerMs: 1000,
    answeredAt: AT + i,
    deckId: 'd',
    lessonId: null,
  }),
);

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

afterEach(cleanup);

function mount(node: ReactNode): HTMLElement {
  cleanup();
  const el = document.createElement('div');
  document.body.append(el);
  container = el;
  const r = createRoot(el);
  root = r;
  act(() => r.render(node));
  return el;
}

/** Lets fake-indexeddb and React finish their queued work. */
async function settle(): Promise<void> {
  await act(async () => {
    for (let i = 0; i < 20; i++) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
}

/** Creates the v1 database, then adds `answers` raw. */
async function seed(factory: IDBFactory, answers: readonly unknown[]): Promise<void> {
  const store = openProgressStore(factory);
  await store.ready();
  store.close();
  await new Promise<void>((resolve, reject) => {
    const open = factory.open(DB_NAME);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const t = db.transaction(STORES, 'readwrite');
      for (const answer of answers) t.objectStore('answers').add(answer);
      t.oncomplete = () => {
        db.close();
        resolve();
      };
      t.onabort = () => {
        db.close();
        reject(t.error);
      };
    };
  });
}

/** Clicks the first answer button and returns the card handed to `onAnswered`. */
function answerFirst(el: HTMLElement, spy: ReturnType<typeof vi.fn>): DealtAdvancedCard {
  const first = el.querySelector<HTMLButtonElement>(
    '[role="group"][aria-label="Your action"] button',
  );
  expect(first).toBeTruthy();
  act(() => first?.click());
  expect(spy).toHaveBeenCalledTimes(1);
  return (spy.mock.calls[0]?.[0] as AdvancedAnswered).card;
}

function dealOnScreen(answers: readonly AnswerRecord[], s: number) {
  const spy = vi.fn<(answered: AdvancedAnswered) => void>();
  const el = mount(
    <StoredAnswersContext.Provider value={answers}>
      <AdvancedDrill seed={s} onAnswered={spy} />
    </StoredAnswersContext.Provider>,
  );
  const line = el.querySelector('[data-part="action-line"]')?.textContent;
  return { card: answerFirst(el, spy), line };
}

async function dealThroughGate(factory: IDBFactory, s: number): Promise<DealtAdvancedCard> {
  const spy = vi.fn<(answered: AdvancedAnswered) => void>();
  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <AdvancedDrill seed={s} onAnswered={spy} />
    </StorageGate>,
  );
  await settle();
  return answerFirst(el, spy);
}

const expected = (s: number, levels: readonly Level[]) => dealLevelCard(createRandom(s), levels);

// 30_000 ms: took 5,902 ms under coverage on CI (run 47833144747), over the 5,000 ms default.
it('the drill screen deals 50 unopened cards on a fresh install and limpers cards once 45 of the last 50 level-1 answers are Correct', () => {
  for (let s = 0; s < 50; s++) {
    const { card, line } = dealOnScreen([], s);
    expect(card, `seed ${s}`).toEqual(expected(s, [1]));
    expect(card.spot.situation, `seed ${s}`).toBe('unopened');
    expect(
      [
        "You're first to act. You're on the UTG.",
        `Folded to you. You're on the ${card.spot.seat}.`,
      ],
      `seed ${s}`,
    ).toContain(line);
  }

  const situations = new Set<string>();
  for (let s = 0; s < 50; s++) {
    const { card } = dealOnScreen(UNLOCKING_RECORDS, s);
    expect(card, `seed ${s}`).toEqual(expected(s, [1, 2]));
    expect(['unopened', 'limpers'], `seed ${s}`).toContain(card.spot.situation);
    situations.add(card.spot.situation);
  }
  expect(situations.has('limpers')).toBe(true);
}, 30_000);

it('the drill deals from the levels unlocked by the answers stored on the device', async () => {
  const stored = new IDBFactory();
  await seed(stored, UNLOCKING_RECORDS);
  const situations = new Set<string>();
  for (let s = 0; s < 10; s++) {
    const card = await dealThroughGate(stored, s);
    expect(card, `stored, seed ${s}`).toEqual(expected(s, [1, 2]));
    situations.add(card.spot.situation);
  }
  expect(situations.has('limpers')).toBe(true);

  const fresh = new IDBFactory();
  for (let s = 0; s < 10; s++) {
    expect(await dealThroughGate(fresh, s), `fresh, seed ${s}`).toEqual(expected(s, [1]));
  }
});
