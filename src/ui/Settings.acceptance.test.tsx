// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, useEffect, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import type { Settings } from '../core/settings/settings';
import { createAppStorage } from '../storage/app-storage';
import { openProgressStore, type StoredValue } from '../storage/progress-store';
import { App } from './App';
import { ROUTES, routeTableErrors } from './routes';
import { StorageGate } from './StorageGate';
import { useSettings } from './stored-settings';

// TASK-10.2 AC#1–AC#5: the Settings screen, its deck size saved at once and kept across a relaunch, and the
// settings reader.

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
  vi.restoreAllMocks();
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

let probed: Settings | undefined;
function Probe(): null {
  const settings = useSettings();
  useEffect(() => {
    probed = settings;
  });
  return null;
}

/** A launch of StorageGate + App (and a settings probe) over `factory` at `hash`. */
async function launch(factory: IDBFactory, hash: string): Promise<HTMLElement> {
  history.replaceState(null, '', `/${hash}`);
  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <App />
      <Probe />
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

const headings = (el: HTMLElement) => [...el.querySelectorAll('h1')].map((h) => h.textContent);
const radios = (el: HTMLElement) => [
  ...el.querySelectorAll<HTMLInputElement>('input[type="radio"][name="deck-size"]'),
];
const checkedValues = (el: HTMLElement) =>
  radios(el)
    .filter((r) => r.checked)
    .map((r) => r.value);
const radioFor = (el: HTMLElement, value: string) => {
  const radio = radios(el).find((r) => r.value === value);
  if (!radio) throw new Error(`No radio with value ${value}`);
  return radio;
};
const linkByText = (el: HTMLElement, text: string) => {
  const link = [...el.querySelectorAll('a')].find((a) => a.textContent === text);
  if (!link) throw new Error(`No link "${text}"`);
  return link;
};

async function click(target: HTMLElement): Promise<void> {
  act(() => target.click());
  await settle();
}

it('Settings is the last Home entry, opens the Settings screen and Back to Home returns', async () => {
  expect(ROUTES).toContainEqual(
    expect.objectContaining({ id: 'settings', label: 'Settings', path: '/settings', order: 7 }),
  );
  expect(routeTableErrors(ROUTES)).toEqual([]);
  const el = await launch(new IDBFactory(), '');
  const entries = [...el.querySelectorAll('nav[aria-label="Activities"] li > a')].map((a) => [
    a.textContent,
    a.getAttribute('href'),
  ]);
  expect(entries).toEqual([
    ['Learn', '#/learn'],
    ['Basic drill', '#/basic'],
    ['Advanced drill', '#/advanced'],
    ['Focus drill', '#/focus'],
    ['Chart', '#/chart'],
    ['Progress', '#/progress'],
    ['Settings', '#/settings'],
  ]);
  await click(linkByText(el, 'Settings'));
  expect(location.hash).toBe('#/settings');
  expect(headings(el)).toEqual(['Settings']);
  await click(linkByText(el, 'Back to Home'));
  expect(location.hash).toBe('#/');
  expect(headings(el)).toEqual(['LimitFlash']);
});

it('a fresh install offers deck sizes 10, 20, 30 and 50 with 20 selected', async () => {
  const el = await launch(new IDBFactory(), '#/settings');
  expect(headings(el)).toEqual(['Settings']);
  expect(el.querySelector('legend')?.textContent).toBe('Deck size');
  expect(radios(el).map((r) => r.value)).toEqual(['10', '20', '30', '50']);
  expect(radios(el).map((r) => r.closest('label')?.textContent)).toEqual([
    '10 cards',
    '20 cards',
    '30 cards',
    '50 cards',
  ]);
  expect(radios(el).every((r) => r.name === 'deck-size')).toBe(true);
  expect(checkedValues(el)).toEqual(['20']);
  expect(el.querySelector('#app-root')?.textContent).toContain(
    'Changes apply from your next deck.',
  );
  expect([...el.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Reset progress']);
});

it('picking 50 selects it and stores deck size 50 at once without a Save step', async () => {
  const factory = new IDBFactory();
  const el = await launch(factory, '#/settings');
  expect(checkedValues(el)).toEqual(['20']);
  await click(radioFor(el, '50'));
  expect(checkedValues(el)).toEqual(['50']);
  expect(await storedSettings(factory)).toEqual({ deckSize: 50, timer: 'off' });
  expect([...el.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Reset progress']);
});

it('deck size 10 is still selected and stored after a relaunch', async () => {
  const factory = new IDBFactory();
  let el = await launch(factory, '#/settings');
  await click(radioFor(el, '10'));
  cleanup();
  el = await launch(factory, '#/settings');
  expect(checkedValues(el)).toEqual(['10']);
  expect(await storedSettings(factory)).toEqual({ deckSize: 10, timer: 'off' });
});

it('the settings reader returns the stored deck size 30 and 20 when none is stored', async () => {
  const stored = new IDBFactory();
  await seedSettings(stored, { deckSize: 30, timer: 'off' });
  await launch(stored, '');
  expect(probed?.deckSize).toBe(30);

  await launch(new IDBFactory(), '');
  expect(probed?.deckSize).toBe(20);

  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const unreadable = new IDBFactory();
  await seedSettings(unreadable, { deckSize: 25, timer: 'off' });
  const el = await launch(unreadable, '#/settings');
  expect(probed?.deckSize).toBe(20);
  expect(checkedValues(el)).toEqual(['20']);
});

it('a pick reaches the settings reader in the same session', async () => {
  const el = await launch(new IDBFactory(), '#/settings');
  await click(radioFor(el, '30'));
  await click(linkByText(el, 'Back to Home'));
  expect(headings(el)).toEqual(['LimitFlash']);
  expect(probed?.deckSize).toBe(30);
});
