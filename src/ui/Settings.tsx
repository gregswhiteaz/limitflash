import { useContext, type JSX } from 'react';
import { ANSWER_TIMERS, DECK_SIZES, type AnswerTimer } from '../core/settings/settings';
import { StoredSettingsContext } from './stored-settings';

const TIMER_LABELS: Record<AnswerTimer, string> = {
  off: 'Off',
  '3s': '3 s',
  '5s': '5 s',
  '10s': '10 s',
};

/** Settings screen (REQ-033): the deck size and the answer timer, each saved at once with no Save step. */
export function Settings(): JSX.Element {
  const { settings, setDeckSize, setTimer } = useContext(StoredSettingsContext);
  return (
    <>
      <h1>Settings</h1>
      <fieldset className="settings-options">
        <legend>Deck size</legend>
        {DECK_SIZES.map((n) => (
          <label key={n}>
            <input
              type="radio"
              name="deck-size"
              value={n}
              checked={settings.deckSize === n}
              onChange={() => setDeckSize(n)}
            />
            {n} cards
          </label>
        ))}
      </fieldset>
      <fieldset className="settings-options">
        <legend>Answer timer</legend>
        {ANSWER_TIMERS.map((t) => (
          <label key={t}>
            <input
              type="radio"
              name="answer-timer"
              value={t}
              checked={settings.timer === t}
              onChange={() => setTimer(t)}
            />
            {TIMER_LABELS[t]}
          </label>
        ))}
      </fieldset>
      <p>Changes apply from your next deck.</p>
    </>
  );
}
