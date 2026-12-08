// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { createAppStorage } from '../storage/app-storage';
import { openProgressStore, type StoredValue } from '../storage/progress-store';
import { App } from './App';
import { StorageGate } from './StorageGate';

// TASK-10.3 AC#1–AC#4: the answer timer on the Settings screen, saved at once and kept across a relaunch.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

afterEach(() => {
  cleanup();
  history.replaceState(null, '', '/');
});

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

/** Lets the store and React finish their queued work. */
async function settle(): Promise<void> {
  await act(async () => {
    for (let i = 0; i < 20; i++) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
}

/** A launch of StorageGate + App over `factory` at `hash`. */
async function launch(factory: IDBFactory, hash: string): Promise<HTMLElement> {
  history.replaceState(null, '', `/${hash}`);
  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <App />
    </StorageGate>,
  );
  await settle();
  return el;
}

async function seedSettings(factory: IDBFactory, value: StoredValue): Promise<void> {
  const store = openProgressStore(factory);
  await store.writeSlot('settings', value);
  store.close();
}

async function storedSettings(factory: IDBFactory): Promise<StoredValue | undefined> {
  const store = openProgressStore(factory);
  const value = await store.readSlot('settings');
  store.close();
  return value;
}

const radios = (el: HTMLElement, name: string) => [
  ...el.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${name}"]`),
];
const checkedValues = (el: HTMLElement, name: string) =>
  radios(el, name)
    .filter((r) => r.checked)
    .map((r) => r.value);
const radioFor = (el: HTMLElement, name: string, value: string) => {
  const radio = radios(el, name).find((r) => r.value === value);
  if (!radio) throw new Error(`No ${name} radio with value ${value}`);
  return radio;
};

async function click(target: HTMLElement): Promise<void> {
  act(() => target.click());
  await settle();
}

it('a fresh install offers answer timer Off, 3 s, 5 s and 10 s with Off selected', async () => {
  const el = await launch(new IDBFactory(), '#/settings');
  expect([...el.querySelectorAll('legend')].map((l) => l.textContent)).toEqual([
    'Deck size',
    'Answer timer',
  ]);
  const timers = radios(el, 'answer-timer');
  expect(timers.map((r) => r.value)).toEqual(['off', '3s', '5s', '10s']);
  expect(timers.map((r) => r.closest('label')?.textContent)).toEqual(['Off', '3 s', '5 s', '10 s']);
  expect(checkedValues(el, 'answer-timer')).toEqual(['off']);
  expect([...el.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Reset progress']);
});

it('picking 5 s selects it and stores timer 5 s at once without a Save step', async () => {
  const factory = new IDBFactory();
  const el = await launch(factory, '#/settings');
  expect(checkedValues(el, 'answer-timer')).toEqual(['off']);
  await click(radioFor(el, 'answer-timer', '5s'));
  expect(checkedValues(el, 'answer-timer')).toEqual(['5s']);
  expect(await storedSettings(factory)).toEqual({ deckSize: 20, timer: '5s' });
  expect([...el.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Reset progress']);
});

it('deck size 30 and timer 3 s are still selected after a relaunch', async () => {
  const factory = new IDBFactory();
  let el = await launch(factory, '#/settings');
  await click(radioFor(el, 'deck-size', '30'));
  await click(radioFor(el, 'answer-timer', '3s'));
  cleanup();
  el = await launch(factory, '#/settings');
  expect(checkedValues(el, 'deck-size')).toEqual(['30']);
  expect(checkedValues(el, 'answer-timer')).toEqual(['3s']);
  expect(await storedSettings(factory)).toEqual({ deckSize: 30, timer: '3s' });
});

it('timer set back from 10 s to Off is still Off after a relaunch', async () => {
  const factory = new IDBFactory();
  await seedSettings(factory, { deckSize: 20, timer: '10s' });
  let el = await launch(factory, '#/settings');
  expect(checkedValues(el, 'answer-timer')).toEqual(['10s']);
  await click(radioFor(el, 'answer-timer', 'off'));
  cleanup();
  el = await launch(factory, '#/settings');
  expect(checkedValues(el, 'answer-timer')).toEqual(['off']);
  expect(await storedSettings(factory)).toEqual({ deckSize: 20, timer: 'off' });
});
