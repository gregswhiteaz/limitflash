import { useContext, type JSX } from 'react';
import { DECK_SIZES } from '../core/settings/settings';
import { StoredSettingsContext } from './stored-settings';

/** Settings screen (REQ-033): the deck size, saved at once with no Save step. */
export function Settings(): JSX.Element {
  const { settings, setDeckSize } = useContext(StoredSettingsContext);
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
      <p>Changes apply from your next deck.</p>
    </>
  );
}
