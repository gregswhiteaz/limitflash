import { useContext, useState, type JSX } from 'react';
import { lessonsInOrder, paragraphText, type Lesson } from '../core/lesson/lesson';
import { LESSONS } from '../core/lesson/lessons';
import { hasBasicPractice } from '../core/lesson/practice';
import { nextAppSeed } from '../core/random/random';
import type { ProgressStore } from '../storage/progress-store';
import { GRADE_ICONS } from './Feedback';
import { LessonPractice } from './LessonPractice';
import { LessonTicksContext } from './lesson-ticks';

export interface LearnProps {
  /** Test hook; the route shows LESSONS. */
  readonly lessons?: readonly Lesson[];
  /** Test hook, passed to the practice; the route saves to appStorage().current(). */
  readonly store?: ProgressStore;
  /** Test hook: one fixed seed for every practice; default a new seed per practice from `seeds`. */
  readonly seed?: number;
  /** Test hook: called once per Start practice when `seed` is absent; default nextAppSeed. */
  readonly seeds?: () => number;
}

export function Learn({
  lessons = LESSONS,
  store,
  seed,
  seeds = nextAppSeed,
}: LearnProps): JSX.Element {
  // page is 0-based; opening a lesson always starts at its first page.
  const [open, setOpen] = useState<{
    id: string;
    page: number;
    practice: boolean;
    guardFirst?: boolean;
    seed?: number;
  } | null>(null);
  // The title of the lesson just completed, shown until a lesson is opened (A-7).
  const [completed, setCompleted] = useState<string | null>(null);
  const { ticks } = useContext(LessonTicksContext);
  const lesson = open && lessons.find((l) => l.id === open.id);

  if (!open || !lesson) {
    return (
      <>
        <h1>Learn</h1>
        {completed !== null && (
          <p role="status" className="lesson-completed">{`${completed} completed`}</p>
        )}
        <ul className="lesson-list" aria-label="Lessons">
          {lessonsInOrder(lessons).map((l) => {
            const ticked = ticks.has(l.id);
            return (
              <li key={l.id}>
                <button
                  type="button"
                  aria-describedby={ticked ? `lesson-tick-${l.id}` : undefined}
                  onClick={() => {
                    setCompleted(null);
                    setOpen({ id: l.id, page: 0, practice: false });
                  }}
                >
                  {`${l.number} ${l.title}`}
                </button>
                {ticked && (
                  <span id={`lesson-tick-${l.id}`} className="lesson-tick">
                    <svg
                      aria-hidden="true"
                      focusable="false"
                      viewBox="0 0 20 20"
                      width="20"
                      height="20"
                    >
                      <path
                        d={GRADE_ICONS.correct.path}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Completed
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </>
    );
  }

  if (open.practice) {
    return (
      <LessonPractice
        lesson={lesson}
        seed={open.seed}
        store={store}
        guardFirstCard={open.guardFirst}
        onDone={() => {
          setOpen(null);
          setCompleted(lesson.title);
        }}
      />
    );
  }

  const { page } = open;
  const count = lesson.pages.length;
  const goTo = (next: number) => setOpen({ id: lesson.id, page: next, practice: false });
  return (
    <>
      <h1>{lesson.title}</h1>
      <p className="lesson-position">{`${page + 1} / ${count}`}</p>
      <div className="lesson-page">
        {lesson.pages[page]?.map((paragraph, i) => (
          <p key={i}>{paragraphText(paragraph)}</p>
        ))}
      </div>
      <div className="lesson-nav">
        {page > 0 && (
          <button type="button" onClick={() => goTo(page - 1)}>
            Previous
          </button>
        )}
        {page < count - 1 && (
          <button type="button" onClick={() => goTo(page + 1)}>
            Next
          </button>
        )}
        {page === count - 1 && hasBasicPractice(lesson) && (
          <button
            type="button"
            onClick={(e) =>
              setOpen({
                ...open,
                practice: true,
                guardFirst: e.detail > 0,
                seed: seed ?? seeds(),
              })
            }
          >
            Start practice
          </button>
        )}
        <button type="button" onClick={() => setOpen(null)}>
          All lessons
        </button>
      </div>
    </>
  );
}
