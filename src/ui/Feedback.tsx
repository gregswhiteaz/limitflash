import { useEffect, useId, useRef, type JSX } from 'react';
import type { Grade } from '../core/grade/grade';

export interface FeedbackLine {
  readonly label: string;
  readonly value: string;
}

export interface FeedbackProps {
  readonly grade: Grade;
  readonly lines: readonly FeedbackLine[];
  /** Called exactly once per continue action: a click on the feedback, or Enter or Space. */
  readonly onContinue: () => void;
}

const CONTROLS = 'a[href], button, input, select, textarea, summary';

function gradeText({ grade, major }: Grade): string {
  if (grade === 'correct') return 'Correct';
  if (grade === 'acceptable') return 'Acceptable';
  return major ? 'Wrong — Major' : 'Wrong';
}

export function Feedback({ grade, lines, onContinue }: FeedbackProps): JSX.Element {
  const gradeId = useId();
  const linesId = useId();
  const continueRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    continueRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      // A held key (for example the one that answered) never continues.
      if (event.repeat) {
        event.preventDefault();
        return;
      }
      // A focused control keeps its own Enter/Space behaviour; Continue's native click reaches the section.
      if (event.target instanceof Element && event.target.closest(CONTROLS)) return;
      event.preventDefault();
      onContinue();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onContinue]);

  return (
    // The whole block is the tap area; Continue has no handler of its own, so its click continues once.
    <section className="feedback" aria-label="Feedback" onClick={onContinue}>
      <p className="feedback-grade" id={gradeId} role="status">
        {gradeText(grade)}
      </p>
      <dl className="feedback-lines" id={linesId}>
        {lines.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <button
        ref={continueRef}
        type="button"
        className="feedback-continue"
        aria-describedby={`${gradeId} ${linesId}`}
      >
        Continue
      </button>
    </section>
  );
}
