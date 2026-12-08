import { useContext, useEffect, useRef, useState, type JSX } from 'react';
import { ANSWER_TIMERS, DECK_SIZES, type AnswerTimer } from '../core/settings/settings';
import { HOME_HREF } from './routes';
import { ResetConfirmation, ResetProgressContext } from './StorageGate';
import { StoredSettingsContext } from './stored-settings';

const TIMER_LABELS: Record<AnswerTimer, string> = {
  off: 'Off',
  '3s': '3 s',
  '5s': '5 s',
  '10s': '10 s',
};

/** Settings screen (REQ-033): the deck size and the answer timer, each saved at once with no Save step, and Reset
 *  progress behind a confirmation (REQ-032, TASK-9.12). */
export function Settings(): JSX.Element {
  const { settings, setDeckSize, setTimer } = useContext(StoredSettingsContext);
  const resetProgress = useContext(ResetProgressContext);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const pending = useRef(false);
  const cancelled = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const openButton = useRef<HTMLButtonElement>(null);
  const resetButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirming) {
      heading.current?.focus();
    } else if (cancelled.current) {
      cancelled.current = false;
      openButton.current?.focus();
    }
  }, [confirming]);

  useEffect(() => {
    if (failed) resetButton.current?.focus();
  }, [failed]);

  if (confirming && resetProgress !== null) {
    const reset = () => {
      // The ref also stops a second click that lands before the disabled buttons render (A-5).
      if (pending.current) return;
      pending.current = true;
      setBusy(true);
      setFailed(false);
      resetProgress().then(
        // The gate has already remounted the session on the fresh state.
        () => {
          location.hash = HOME_HREF;
        },
        () => {
          pending.current = false;
          setBusy(false);
          setFailed(true);
        },
      );
    };
    return (
      <ResetConfirmation
        settingsReadable
        busy={busy}
        onCancel={() => {
          cancelled.current = true;
          setFailed(false);
          setConfirming(false);
        }}
        onReset={reset}
        headingRef={heading}
        resetRef={resetButton}
      >
        {failed && <p role="alert">Progress couldn't be reset. Nothing was deleted.</p>}
      </ResetConfirmation>
    );
  }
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
      {resetProgress !== null && (
        <div className="storage-actions">
          <button ref={openButton} type="button" onClick={() => setConfirming(true)}>
            Reset progress
          </button>
        </div>
      )}
    </>
  );
}
