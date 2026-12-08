import {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type JSX,
  type ReactNode,
} from 'react';
import { resumableDeck, type ResumableDeck } from '../core/deck/resume';
import { appStorage, type AppStorage, type StorageState } from '../storage/app-storage';
import { LessonTicksProvider } from './lesson-ticks';
import { StoredProgressProvider } from './stored-progress';
import { StoredSettingsProvider } from './stored-settings';
import { UpdateNoticeContext } from './UpdateNotice';

export interface StorageGateProps {
  readonly storage?: AppStorage;
  readonly children: ReactNode;
}

/** The loaded deck to resume; the slot is validated once per load (D-5). */
const unfinishedOf = (state: StorageState): ResumableDeck | null =>
  state.kind === 'unreadable'
    ? null
    : resumableDeck(state.progress.unfinishedDeck, state.progress.decks);

type View = StorageState | { readonly kind: 'confirm'; readonly settingsReadable: boolean };

/** Loads stored progress before showing `children` (TASK-2.7): the "couldn't be loaded" message with Retry and a
 *  confirmed Reset, or the "won't be saved" notice above `children` when IndexedDB is unavailable. */
export function StorageGate({
  storage = appStorage(),
  children,
}: StorageGateProps): JSX.Element | null {
  const [view, setView] = useState<View | null>(null);
  const [unfinished, setUnfinished] = useState<ResumableDeck | null>(null);
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const { reload } = useContext(UpdateNoticeContext);

  useEffect(() => {
    let current = true;
    void storage.load().then((state) => {
      if (current) {
        setUnfinished(unfinishedOf(state));
        setView(state);
      }
    });
    return () => {
      current = false;
    };
  }, [storage]);

  const viewKind = view?.kind;
  // TASK-7.17: a newer version's upgrade closed the connection; nothing more can be saved by this build.
  const live = viewKind === 'loaded' || viewKind === 'unavailable' ? storage.current() : null;
  const subscribe = useCallback(
    (notify: () => void) => live?.onSuperseded(notify) ?? (() => undefined),
    [live],
  );
  const superseded = useSyncExternalStore(subscribe, () => live?.superseded() ?? false);

  useEffect(() => {
    if (superseded || viewKind === 'unreadable' || viewKind === 'confirm') heading.current?.focus();
  }, [superseded, viewKind]);

  const pending = useRef(false);
  const run = (action: () => Promise<StorageState>) => {
    // The ref also stops a second click that lands before the disabled buttons render (A-8).
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    void action().then((state) => {
      pending.current = false;
      setUnfinished(unfinishedOf(state));
      setView(state);
      setBusy(false);
    });
  };

  if (view === null) return null;
  if (superseded) {
    return (
      <main id="app-root">
        <h1 ref={heading} tabIndex={-1}>
          LimitFlash was updated in another window
        </h1>
        <p>Reload to keep going. Your saved progress is kept.</p>
        <div className="storage-actions">
          <button type="button" onClick={reload}>
            Reload
          </button>
        </div>
      </main>
    );
  }
  switch (view.kind) {
    case 'loaded':
      return (
        <StoredProgressProvider
          store={storage.current()}
          answers={view.progress.answers}
          schedules={view.progress.schedules}
          unfinished={unfinished}
          decks={view.progress.decks}
          highestRank={view.progress.highestRank}
        >
          <LessonTicksProvider stored={view.progress.lessonTicks}>
            <StoredSettingsProvider store={storage.current()} loaded={view.progress.settings}>
              {children}
            </StoredSettingsProvider>
          </LessonTicksProvider>
        </StoredProgressProvider>
      );
    case 'unavailable':
      return (
        <>
          <header className="storage-notice">
            <p role="status">Progress won't be saved on this device</p>
          </header>
          <StoredProgressProvider
            store={storage.current()}
            answers={view.progress.answers}
            schedules={view.progress.schedules}
            unfinished={unfinished}
            decks={view.progress.decks}
            highestRank={view.progress.highestRank}
          >
            <LessonTicksProvider stored={view.progress.lessonTicks}>
              <StoredSettingsProvider store={storage.current()} loaded={view.progress.settings}>
                {children}
              </StoredSettingsProvider>
            </LessonTicksProvider>
          </StoredProgressProvider>
        </>
      );
    case 'unreadable':
      return (
        <main id="app-root">
          <h1 ref={heading} tabIndex={-1}>
            Your progress couldn't be loaded
          </h1>
          <div className="storage-actions">
            <button type="button" disabled={busy} onClick={() => run(() => storage.load())}>
              Retry
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setView({ kind: 'confirm', settingsReadable: view.settingsReadable })}
            >
              Reset
            </button>
          </div>
        </main>
      );
    case 'confirm':
      return (
        <main id="app-root">
          <h1 ref={heading} tabIndex={-1}>
            Reset progress?
          </h1>
          <p>
            This deletes your answers, schedules, levels, ranks, lesson ticks, deck history and any
            unfinished deck on this device.
          </p>
          <p>
            {view.settingsReadable
              ? 'Your settings are kept.'
              : "Your settings can't be read and will return to their defaults."}
          </p>
          <div className="storage-actions">
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                setView({ kind: 'unreadable', settingsReadable: view.settingsReadable })
              }
            >
              Cancel
            </button>
            <button type="button" disabled={busy} onClick={() => run(() => storage.confirmReset())}>
              Reset
            </button>
          </div>
        </main>
      );
  }
}
