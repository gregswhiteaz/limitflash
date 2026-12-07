import { createContext, useCallback, useMemo, useState, type JSX, type ReactNode } from 'react';
import { lessonTicksFrom, type LessonTick } from '../core/lesson/tick';
import type { StoredValue } from '../storage/progress-store';

export interface LessonTicksValue {
  readonly ticks: ReadonlyMap<string, LessonTick>;
  /** Adds `tick` unless a tick for its lessonId is already held (first completion kept). */
  readonly add: (tick: LessonTick) => void;
}

/** Default (no provider): no ticks, and add does nothing. */
export const LessonTicksContext = createContext<LessonTicksValue>({
  ticks: new Map(),
  add: () => undefined,
});

/** The session's lesson ticks (TASK-3.3 D-5): the valid ticks StorageGate loaded, plus each completion since. */
export function LessonTicksProvider({
  stored,
  children,
}: {
  /** LoadedProgress.lessonTicks; read once. */
  readonly stored: ReadonlyMap<string, StoredValue>;
  readonly children: ReactNode;
}): JSX.Element {
  const [ticks, setTicks] = useState<ReadonlyMap<string, LessonTick>>(() =>
    lessonTicksFrom(stored),
  );
  const add = useCallback((tick: LessonTick) => {
    setTicks((held) => (held.has(tick.lessonId) ? held : new Map(held).set(tick.lessonId, tick)));
  }, []);
  const value = useMemo(() => ({ ticks, add }), [ticks, add]);
  return <LessonTicksContext.Provider value={value}>{children}</LessonTicksContext.Provider>;
}
