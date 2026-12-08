import { createContext, useContext, useSyncExternalStore, type JSX, type ReactNode } from 'react';
import type { AppUpdate } from '../pwa/app-update';

export interface UpdateNoticeValue {
  readonly available: boolean;
  readonly reload: () => void;
}

/** Default (no provider): no update, and reload does nothing (TASK-2.10 D-3). */
export const UpdateNoticeContext = createContext<UpdateNoticeValue>({
  available: false,
  reload: () => undefined,
});

export function AppUpdateProvider({
  update,
  children,
}: {
  readonly update: AppUpdate;
  readonly children: ReactNode;
}): JSX.Element {
  const available = useSyncExternalStore(update.subscribe, update.available, () => false);
  return (
    <UpdateNoticeContext.Provider value={{ available, reload: update.reload }}>
      {children}
    </UpdateNoticeContext.Provider>
  );
}

/** "Update available" with Reload, shown on Home while a newer build waits (TASK-2.10 Q-3). */
export function UpdateNotice(): JSX.Element | null {
  const { available, reload } = useContext(UpdateNoticeContext);
  if (!available) return null;
  return (
    <div className="update-notice">
      <p role="status">Update available</p>
      <button type="button" onClick={reload}>
        Reload
      </button>
    </div>
  );
}
