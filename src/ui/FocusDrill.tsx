import { useContext, useState, type JSX } from 'react';
import type { ResumableDeck } from '../core/deck/resume';
import {
  DEFAULT_FOCUS_FILTER,
  FOCUS_GROUPS,
  FOCUS_LEVELS,
  focusDeckFilter,
  focusGroupLabel,
  focusLevelLabel,
  focusLevelState,
  hasFocusSpots,
  type FocusFilter,
} from '../core/focus/focus-filter';
import { unlockedLevels } from '../core/level/level';
import { nextAppSeed } from '../core/random/random';
import type { DeckSize } from '../core/settings/settings';
import { AdvancedDecks } from './AdvancedDrill';
import { StoredAnswersContext } from './stored-answers';

const LOCKED_NOTE_ID = 'focus-locked-note';

export interface FocusDrillProps {
  /** Test hook: called once per deck; default nextAppSeed (A-5). */
  readonly seeds?: () => number;
  /** Test hook (TASK-7.5 Q-2); wins over Settings. */
  readonly deckSize?: DeckSize;
  /** The stored Focus deck to continue (the Resume deck route); no chooser is shown. */
  readonly resume?: Extract<ResumableDeck, { readonly mode: 'focus' }>;
}

/** Focus drill (REQ-020): a seat group and a level, reset to Any on every open; Start starts a Focus deck of that
 *  choice behind the discard question (TASK-7.12). */
export function FocusDrill({
  seeds = nextAppSeed,
  deckSize,
  resume,
}: FocusDrillProps = {}): JSX.Element {
  const answers = useContext(StoredAnswersContext);
  const [filter, setFilter] = useState<FocusFilter>(DEFAULT_FOCUS_FILTER);
  const [chosen, setChosen] = useState<FocusFilter | null>(null);
  if (resume !== undefined) {
    // The resumed deck keeps its stored record; "Another deck" uses a dealable filter (A-4).
    const next = focusDeckFilter(
      unlockedLevels(answers),
      resume.record.filter ?? DEFAULT_FOCUS_FILTER,
    );
    return <AdvancedDecks filter={next} resume={resume} seeds={seeds} deckSize={deckSize} />;
  }
  if (chosen !== null) return <AdvancedDecks filter={chosen} seeds={seeds} deckSize={deckSize} />;
  const unlocked = unlockedLevels(answers);
  const levels = FOCUS_LEVELS.map((level) => ({
    level,
    state: focusLevelState(unlocked, filter.group, level),
  }));
  return (
    <>
      <h1>Focus drill</h1>
      <fieldset className="settings-options focus-options">
        <legend>Seat group</legend>
        {FOCUS_GROUPS.map((group) => (
          <label key={group}>
            <input
              type="radio"
              name="focus-group"
              value={group}
              checked={filter.group === group}
              onChange={() => setFilter((f) => ({ ...f, group }))}
            />
            {focusGroupLabel(group)}
          </label>
        ))}
      </fieldset>
      <fieldset className="settings-options focus-options">
        <legend>Level</legend>
        {levels.map(({ level, state }) => {
          const noSpotsId = `focus-no-spots-${level}`;
          return (
            <span key={level} className="focus-option">
              <label>
                <input
                  type="radio"
                  name="focus-level"
                  value={level}
                  checked={filter.level === level}
                  disabled={state !== 'open'}
                  aria-describedby={
                    state === 'no-spots'
                      ? noSpotsId
                      : state === 'locked'
                        ? LOCKED_NOTE_ID
                        : undefined
                  }
                  onChange={() => setFilter((f) => ({ ...f, level }))}
                />
                {focusLevelLabel(level)}
              </label>
              {state === 'no-spots' && (
                <span id={noSpotsId} className="focus-note">
                  No spots
                </span>
              )}
            </span>
          );
        })}
        {levels.some(({ state }) => state === 'locked') && (
          <p id={LOCKED_NOTE_ID} className="focus-note focus-locked-note">
            Locked levels unlock in order at 90% accuracy.
          </p>
        )}
      </fieldset>
      <button
        type="button"
        className="focus-start"
        disabled={!hasFocusSpots(unlocked, filter)}
        onClick={() => setChosen(focusDeckFilter(unlocked, filter))}
      >
        Start
      </button>
    </>
  );
}
