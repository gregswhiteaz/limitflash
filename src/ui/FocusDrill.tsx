import { useState, type JSX } from 'react';
import {
  DEFAULT_FOCUS_FILTER,
  FOCUS_GROUPS,
  FOCUS_LEVELS,
  focusGroupLabel,
  focusLevelLabel,
  type FocusFilter,
} from '../core/focus/focus-filter';

/** Focus drill chooser (REQ-020.1): a seat group and a level, reset to Any on every open. */
export function FocusDrill(): JSX.Element {
  const [filter, setFilter] = useState<FocusFilter>(DEFAULT_FOCUS_FILTER);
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
        {FOCUS_LEVELS.map((level) => (
          <label key={level}>
            <input
              type="radio"
              name="focus-level"
              value={level}
              checked={filter.level === level}
              onChange={() => setFilter((f) => ({ ...f, level }))}
            />
            {focusLevelLabel(level)}
          </label>
        ))}
      </fieldset>
    </>
  );
}
