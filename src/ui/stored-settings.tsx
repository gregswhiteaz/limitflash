import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type JSX,
  type ReactNode,
} from 'react';
import { DEFAULT_SETTINGS, type DeckSize, type Settings } from '../core/settings/settings';
import type { ProgressStore } from '../storage/progress-store';

export interface StoredSettingsValue {
  /** The session's settings: the launch load (defaults when none or unreadable), then each change. */
  readonly settings: Settings;
  /** Sets the deck size for the session at once and writes { deckSize, timer } to the settings slot (A-3, A-4, A-6). */
  readonly setDeckSize: (size: DeckSize) => void;
}

/** Default (no provider): the defaults, and setDeckSize does nothing (A-5). */
export const StoredSettingsContext = createContext<StoredSettingsValue>({
  settings: DEFAULT_SETTINGS,
  setDeckSize: () => undefined,
});

/** The session's settings (TASK-10.2): the launch load, then each change, each change saved at once. */
export function StoredSettingsProvider({
  store,
  loaded,
  children,
}: {
  readonly store: ProgressStore;
  /** LoadedProgress.settings; read once. */
  readonly loaded: Settings;
  readonly children: ReactNode;
}): JSX.Element {
  const [settings, setSettings] = useState(loaded);
  // Updated synchronously, so quick successive picks write in order and compare against the latest pick.
  const latest = useRef(settings);
  const setDeckSize = useCallback(
    (size: DeckSize) => {
      if (latest.current.deckSize === size) return;
      const next: Settings = { ...latest.current, deckSize: size };
      latest.current = next;
      setSettings(next);
      store
        .writeSlot('settings', { deckSize: next.deckSize, timer: next.timer })
        .catch((error: unknown) => console.error('Settings could not be saved', error));
    },
    [store],
  );
  const value = useMemo(() => ({ settings, setDeckSize }), [settings, setDeckSize]);
  return <StoredSettingsContext.Provider value={value}>{children}</StoredSettingsContext.Provider>;
}

/** The settings reader for deck start (TASK-7.13 snapshots it for the deck). */
export function useSettings(): Settings {
  return useContext(StoredSettingsContext).settings;
}
