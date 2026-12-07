import { useEffect, useRef, useState, type JSX, type ReactNode } from 'react';
import { appStorage, type AppStorage, type StorageState } from '../storage/app-storage';
import { LessonTicksProvider } from './lesson-ticks';
import { StoredProgressProvider } from './stored-progress';

export interface StorageGateProps {
  readonly storage?: AppStorage;
  readonly children: ReactNode;
}

type View = StorageState | { readonly kind: 'confirm'; readonly settingsReadable: boolean };

/** Loads stored progress before showing `children` (TASK-2.7): the "couldn't be loaded" message with Retry and a
 *  confirmed Reset, or the "won't be saved" notice above `children` when IndexedDB is unavailable. */
export function StorageGate({
  storage = appStorage(),
  children,
}: StorageGateProps): JSX.Element | null {
  const [view, setView] = useState<View | null>(null);
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let current = true;
    void storage.load().then((state) => {
      if (current) setView(state);
    });
    return () => {
      current = false;
    };
  }, [storage]);

  const viewKind = view?.kind;
  useEffect(() => {
    if (viewKind === 'unreadable' || viewKind === 'confirm') heading.current?.focus();
  }, [viewKind]);

  const pending = useRef(false);
  const run = (action: () => Promise<StorageState>) => {
    // The ref also stops a second click that lands before the disabled buttons render (A-8).
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    void action().then((state) => {
      pending.current = false;
      setView(state);
      setBusy(false);
    });
  };

  if (view === null) return null;
  switch (view.kind) {
    case 'loaded':
      return (
        <StoredProgressProvider
          store={storage.current()}
          answers={view.progress.answers}
          schedules={view.progress.schedules}
        >
          <LessonTicksProvider stored={view.progress.lessonTicks}>{children}</LessonTicksProvider>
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
          >
            <LessonTicksProvider stored={view.progress.lessonTicks}>{children}</LessonTicksProvider>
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
