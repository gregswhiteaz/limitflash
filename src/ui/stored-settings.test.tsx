// @vitest-environment happy-dom
import { act, useContext, useEffect, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, type Settings } from '../core/settings/settings';
import { createMemoryProgressStore } from '../storage/memory-store';
import type { ProgressStore } from '../storage/progress-store';
import {
  StoredSettingsContext,
  StoredSettingsProvider,
  useSettings,
  type StoredSettingsValue,
} from './stored-settings';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLElement | undefined;

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
  vi.restoreAllMocks();
});

let read: Settings | undefined;
let context: StoredSettingsValue | undefined;
function Probe(): null {
  const settings = useSettings();
  const value = useContext(StoredSettingsContext);
  useEffect(() => {
    read = settings;
    context = value;
  });
  return null;
}

function render(node: ReactNode): void {
  container = document.createElement('div');
  document.body.append(container);
  const r = createRoot(container);
  root = r;
  act(() => r.render(node));
}

async function settle(): Promise<void> {
  await act(async () => {
    for (let i = 0; i < 5; i++) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
}

function storeWith(writeSlot: ProgressStore['writeSlot']): ProgressStore {
  return { ...createMemoryProgressStore(), writeSlot };
}

it('a rejected write keeps the session value and logs', async () => {
  const error = new Error('boom');
  const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const store = storeWith(() => Promise.reject(error));
  render(
    <StoredSettingsProvider store={store} loaded={DEFAULT_SETTINGS}>
      <Probe />
    </StoredSettingsProvider>,
  );
  act(() => context?.setDeckSize(10));
  await settle();
  expect(read?.deckSize).toBe(10);
  expect(logged).toHaveBeenCalledTimes(1);
  expect(logged).toHaveBeenCalledWith('Settings could not be saved', error);
});

it('setDeckSize writes deck size with the session timer once and the default context is the defaults', async () => {
  const writeSlot = vi.fn<ProgressStore['writeSlot']>(() => Promise.resolve());
  render(
    <StoredSettingsProvider store={storeWith(writeSlot)} loaded={{ deckSize: 20, timer: '5s' }}>
      <Probe />
    </StoredSettingsProvider>,
  );
  act(() => context?.setDeckSize(50));
  act(() => context?.setDeckSize(50));
  await settle();
  expect(writeSlot).toHaveBeenCalledTimes(1);
  expect(writeSlot).toHaveBeenCalledWith('settings', { deckSize: 50, timer: '5s' });
  expect(read).toEqual({ deckSize: 50, timer: '5s' });

  act(() => root?.unmount());
  render(<Probe />);
  expect(read).toBe(DEFAULT_SETTINGS);
  act(() => context?.setDeckSize(10));
  expect(read).toBe(DEFAULT_SETTINGS);
});

it('two quick picks write in order and the last one is the session value', async () => {
  const writeSlot = vi.fn<ProgressStore['writeSlot']>(() => Promise.resolve());
  render(
    <StoredSettingsProvider store={storeWith(writeSlot)} loaded={DEFAULT_SETTINGS}>
      <Probe />
    </StoredSettingsProvider>,
  );
  act(() => {
    context?.setDeckSize(10);
    context?.setDeckSize(30);
  });
  await settle();
  expect(writeSlot.mock.calls).toEqual([
    ['settings', { deckSize: 10, timer: 'off' }],
    ['settings', { deckSize: 30, timer: 'off' }],
  ]);
  expect(read?.deckSize).toBe(30);
});

it('setTimer writes the timer with the session deck size in order, skips no-ops and logs a failed write', async () => {
  const writeSlot = vi.fn<ProgressStore['writeSlot']>(() => Promise.resolve());
  render(
    <StoredSettingsProvider store={storeWith(writeSlot)} loaded={{ deckSize: 50, timer: 'off' }}>
      <Probe />
    </StoredSettingsProvider>,
  );
  act(() => {
    context?.setTimer('3s');
    context?.setTimer('3s');
    context?.setDeckSize(10);
  });
  await settle();
  expect(writeSlot.mock.calls).toEqual([
    ['settings', { deckSize: 50, timer: '3s' }],
    ['settings', { deckSize: 10, timer: '3s' }],
  ]);
  expect(read).toEqual({ deckSize: 10, timer: '3s' });
  act(() => root?.unmount());

  const error = new Error('boom');
  const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  render(
    <StoredSettingsProvider
      store={storeWith(() => Promise.reject(error))}
      loaded={DEFAULT_SETTINGS}
    >
      <Probe />
    </StoredSettingsProvider>,
  );
  act(() => context?.setTimer('5s'));
  await settle();
  expect(read?.timer).toBe('5s');
  expect(logged).toHaveBeenCalledTimes(1);
  expect(logged).toHaveBeenCalledWith('Settings could not be saved', error);
  act(() => root?.unmount());

  render(<Probe />);
  act(() => context?.setTimer('10s'));
  expect(read).toBe(DEFAULT_SETTINGS);
});
