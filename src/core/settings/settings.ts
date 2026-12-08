// Stored settings (D-7): { deckSize, timer }. No stored value means the defaults (REQ-033.1, REQ-033.2).

export type DeckSize = 10 | 20 | 30 | 50;
export type AnswerTimer = 'off' | '3s' | '5s' | '10s';

export interface Settings {
  readonly deckSize: DeckSize;
  readonly timer: AnswerTimer;
}

export const DEFAULT_SETTINGS: Settings = { deckSize: 20, timer: 'off' };

/** The deck sizes on offer, in Settings order (REQ-033.1). */
export const DECK_SIZES: readonly DeckSize[] = [10, 20, 30, 50];
/** The answer timers on offer, in Settings order (REQ-033.2). */
export const ANSWER_TIMERS: readonly AnswerTimer[] = ['off', '3s', '5s', '10s'];

/** The stored settings value → Settings: defaults for undefined (none stored), a new object for a valid value,
 *  null for anything else (unreadable). */
export function parseSettings(value: unknown): Settings | null {
  if (value === undefined) return DEFAULT_SETTINGS;
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const keys = Object.keys(value);
  if (keys.length !== 2 || !Object.hasOwn(value, 'deckSize') || !Object.hasOwn(value, 'timer')) {
    return null;
  }
  const { deckSize, timer } = value as { deckSize: unknown; timer: unknown };
  if (
    !(DECK_SIZES as readonly unknown[]).includes(deckSize) ||
    !(ANSWER_TIMERS as readonly unknown[]).includes(timer)
  )
    return null;
  return { deckSize: deckSize as DeckSize, timer: timer as AnswerTimer };
}
