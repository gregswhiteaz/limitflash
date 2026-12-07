import {
  useContext,
  useEffect,
  useRef,
  useState,
  type JSX,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { unfinishedDeckText, type ResumableDeck } from '../core/deck/resume';
import { discardDeck } from './deck-run';
import { HOME_HREF } from './routes';
import { StoredProgressContext } from './stored-progress';
import { isGuardedTap, useTapGuard } from './tap-guard';

/**
 * A drill screen's first deck (TASK-7.9): while the session held an unfinished deck when the screen opened, asks
 * whether to discard it before any card is dealt. Yes stores that deck as discarded and shows `children(true)`;
 * No returns to Home and writes nothing. `resumed` (the Resume deck route) never asks.
 */
export function DiscardGate({
  resumed,
  chain,
  children,
}: {
  readonly resumed: boolean;
  /** The screen's shared write chain, so the discard is stored before the new deck's writes (D-4). */
  readonly chain: RefObject<Promise<void>>;
  readonly children: (discarded: boolean) => ReactNode;
}): JSX.Element {
  const { store, unfinished } = useContext(StoredProgressContext);
  // Read once at screen open (A-7): the screen's own running deck changes `unfinished` as it plays.
  const [pending, setPending] = useState(() => (resumed ? null : unfinished));
  const [discarded, setDiscarded] = useState(false);
  if (pending === null) return <>{children(discarded)}</>;

  const onYes = (): void => {
    if (store !== null) discardDeck(store, pending.record, chain);
    setPending(null);
    setDiscarded(true);
  };
  const onNo = (): void => {
    window.location.hash = HOME_HREF;
  };
  return <DiscardQuestion deck={pending} onYes={onYes} onNo={onNo} />;
}

function DiscardQuestion({
  deck,
  onYes,
  onNo,
}: {
  readonly deck: ResumableDeck;
  readonly onYes: () => void;
  readonly onNo: () => void;
}): JSX.Element {
  const heading = useRef<HTMLHeadingElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  // The second tap of a double-tap on Home's drill link passes through (A-3).
  useTapGuard(actions, true);
  const unlessGuarded = (handler: () => void) => (event: MouseEvent<HTMLButtonElement>) => {
    if (!isGuardedTap(event)) handler();
  };
  return (
    <>
      <h1 ref={heading} tabIndex={-1}>
        Discard the unfinished deck?
      </h1>
      <p className="discard-detail">{unfinishedDeckText(deck)}</p>
      <div ref={actions} className="deck-actions discard-actions">
        <button type="button" onClick={unlessGuarded(onNo)}>
          No, keep it
        </button>
        <button type="button" onClick={unlessGuarded(onYes)}>
          Yes, discard it
        </button>
      </div>
    </>
  );
}
