import { useEffect, useId, useLayoutEffect, useRef, type JSX, type MouseEvent } from 'react';
import { gradeText, type Grade } from '../core/grade/grade';
import { hasCommandModifier } from './keys';

export interface FeedbackLine {
  readonly label: string;
  readonly value: string;
}

export interface FeedbackProps {
  readonly grade: Grade;
  /** May be empty: then no `<dl>` is rendered. */
  readonly lines: readonly FeedbackLine[];
  /**
   * Called exactly once per continue action: a click on the feedback, or Enter or Space. Pointer taps in the
   * first `TAP_GUARD_MS` after the feedback appears are ignored.
   */
  readonly onContinue: () => void;
  /** 'stacked' (default): grade, lines, full-width Continue. 'row': grade badge and Continue in one row. */
  readonly layout?: 'stacked' | 'row';
  /** One reason sentence (REQ-021.3). Absent: no reason paragraph. */
  readonly reason?: string;
  /** Notices shown after the reason, in order, such as a level unlock (TASK-7.8). */
  readonly notices?: readonly string[];
}

/** Icon and its text alternative per grade word (TASK-6.2 D-2). */
export const GRADE_ICONS: Readonly<
  Record<Grade['grade'], { readonly label: string; readonly path: string }>
> = {
  correct: { label: 'Tick', path: 'M4 10.5 8 14.5 16 5.5' },
  acceptable: { label: 'Tilde', path: 'M3 11c2.3-3 4.7-3 7 0s4.7 3 7 0' },
  wrong: { label: 'Cross', path: 'M5 5 15 15M15 5 5 15' },
};

/** The learner-answer line's value when the card's timer ran out (TASK-6.8 Q-1). */
export const TIME_UP_TEXT = "Time's up";

/** Pointer taps on a new feedback are ignored for this long, so a double-tap on an answer never continues. */
export const TAP_GUARD_MS = 500;

const CONTROLS = 'a[href], button, input, select, textarea, summary';

function GradeIcon({ grade }: { readonly grade: Grade['grade'] }): JSX.Element {
  const { label, path } = GRADE_ICONS[grade];
  // aria-label rather than <title>, so the status text stays exactly the grade text.
  return (
    <svg
      className="grade-icon"
      role="img"
      aria-label={label}
      viewBox="0 0 20 20"
      width="20"
      height="20"
      focusable="false"
    >
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Feedback({
  grade,
  lines,
  onContinue,
  layout = 'stacked',
  reason,
  notices = [],
}: FeedbackProps): JSX.Element {
  const gradeId = useId();
  const reasonId = useId();
  const linesId = useId();
  const noticeId = useId();
  const noticeIds = notices.map((_, i) => `${noticeId}-${i}`);
  const continueRef = useRef<HTMLButtonElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const hasLines = lines.length > 0;
  const describedBy = [gradeId, reason !== undefined && reasonId, hasLines && linesId, ...noticeIds]
    .filter(Boolean)
    .join(' ');

  useEffect(() => {
    continueRef.current?.focus();
  }, []);

  // Set outside the JSX so React never owns the attribute; app.css makes real taps pass through while it is set.
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (section === null) return;
    section.setAttribute('data-tap-guard', '');
    const timer = setTimeout(() => section.removeAttribute('data-tap-guard'), TAP_GUARD_MS);
    return () => clearTimeout(timer);
  }, []);

  const onSectionClick = (event: MouseEvent<HTMLElement>): void => {
    // A tap that lands in the first TAP_GUARD_MS (the second tap of a double-tap on an answer) is ignored.
    if (event.detail > 0 && event.currentTarget.hasAttribute('data-tap-guard')) return;
    // Ctrl, Cmd or Alt with Space on Continue fires a native keyboard click (detail 0): a browser shortcut, not a continue.
    if (event.detail === 0 && hasCommandModifier(event)) return;
    onContinue();
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      // Ctrl, Cmd or Alt with Enter/Space is a browser shortcut: never continue, never prevent (even when held).
      if (hasCommandModifier(event)) return;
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
    // Pointer taps in the first TAP_GUARD_MS are ignored; keyboard activation (detail 0) never is.
    <section
      ref={sectionRef}
      className={layout === 'row' ? 'feedback feedback-row' : 'feedback'}
      aria-label="Feedback"
      onClick={onSectionClick}
    >
      <p className="feedback-grade" id={gradeId} role="status" data-grade={grade.grade}>
        <GradeIcon grade={grade.grade} />
        {gradeText(grade)}
      </p>
      {hasLines && (
        <dl className="feedback-lines" id={linesId}>
          {lines.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {reason !== undefined && (
        <p className="feedback-reason" id={reasonId} data-part="reason">
          {reason}
        </p>
      )}
      {notices.map((text, i) => (
        <p key={i} className="feedback-notice" id={noticeIds[i]} data-part="level-unlocked">
          {text}
        </p>
      ))}
      <button
        ref={continueRef}
        type="button"
        className="feedback-continue"
        aria-describedby={describedBy}
      >
        Continue
      </button>
    </section>
  );
}
