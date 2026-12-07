import { useEffect, useRef, type JSX } from 'react';

export interface DeckCountProps {
  readonly answered: number;
  readonly total: number;
}

/** The deck's progress line under the drill heading. Not a live region (TASK-7.3 D-6). */
export function DeckProgress({ answered, total }: DeckCountProps): JSX.Element {
  return <p className="deck-progress">{`${answered} / ${total}`}</p>;
}

/** Shown after the last card's Continue until TASK-7.4's summary replaces it. Takes focus (A-4). */
export function DeckComplete({ answered, total }: DeckCountProps): JSX.Element {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  return (
    <>
      <h1 ref={heading} tabIndex={-1}>
        Deck complete
      </h1>
      <DeckProgress answered={answered} total={total} />
    </>
  );
}
