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
import {
  DEFAULT_SETTINGS,
  type AnswerTimer,
  type DeckSize,
  type Settings,
} from '../core/settings/settings';
import type { ProgressStore } from '../storage/progress-store';

export interface StoredSettingsValue {
  /** The session's settings: the launch load (defaults when none or unreadable), then each change. */
  readonly settings: Settings;
  /** Sets the deck size for the session at once and writes { deckSize, timer } to the settings slot (A-3, A-4, A-6). */
  readonly setDeckSize: (size: DeckSize) => void;
  /** Sets the answer timer the same way (TASK-10.3 A-1). */
  readonly setTimer: (timer: AnswerTimer) => void;
}

/** Default (no provider): the defaults, and setDeckSize and setTimer do nothing (A-5). */
export const StoredSettingsContext = createContext<StoredSettingsValue>({
  settings: DEFAULT_SETTINGS,
  setDeckSize: () => undefined,
  setTimer: () => undefined,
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
  const save = useCallback(
    (next: Settings) => {
      latest.current = next;
      setSettings(next);
      store
        .writeSlot('settings', { deckSize: next.deckSize, timer: next.timer })
        .catch((error: unknown) => console.error('Settings could not be saved', error));
    },
    [store],
  );
  const setDeckSize = useCallback(
    (size: DeckSize) => {
      if (latest.current.deckSize !== size) save({ ...latest.current, deckSize: size });
    },
    [save],
  );
  const setTimer = useCallback(
    (timer: AnswerTimer) => {
      if (latest.current.timer !== timer) save({ ...latest.current, timer });
    },
    [save],
  );
  const value = useMemo(
    () => ({ settings, setDeckSize, setTimer }),
    [settings, setDeckSize, setTimer],
  );
  return <StoredSettingsContext.Provider value={value}>{children}</StoredSettingsContext.Provider>;
}

/** The settings reader for deck start (TASK-7.13 snapshots it for the deck). */
export function useSettings(): Settings {
  return useContext(StoredSettingsContext).settings;
}
