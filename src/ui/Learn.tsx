import { useState, type JSX } from 'react';
import { lessonsInOrder, paragraphText, type Lesson } from '../core/lesson/lesson';
import { LESSONS } from '../core/lesson/lessons';
import { hasBasicPractice } from '../core/lesson/practice';
import type { ProgressStore } from '../storage/progress-store';
import { LessonPractice } from './LessonPractice';

export interface LearnProps {
  /** Test hook; the route shows LESSONS. */
  readonly lessons?: readonly Lesson[];
  /** Test hook, passed to the practice; the route saves to appStorage().current(). */
  readonly store?: ProgressStore;
}

export function Learn({ lessons = LESSONS, store }: LearnProps): JSX.Element {
  // page is 0-based; opening a lesson always starts at its first page.
  const [open, setOpen] = useState<{ id: string; page: number; practice: boolean } | null>(null);
  const lesson = open && lessons.find((l) => l.id === open.id);

  if (!open || !lesson) {
    return (
      <>
        <h1>Learn</h1>
        <ul className="lesson-list" aria-label="Lessons">
          {lessonsInOrder(lessons).map((l) => (
            <li key={l.id}>
              <button type="button" onClick={() => setOpen({ id: l.id, page: 0, practice: false })}>
                {`${l.number} ${l.title}`}
              </button>
            </li>
          ))}
        </ul>
      </>
    );
  }

  if (open.practice) {
    return <LessonPractice lesson={lesson} store={store} onDone={() => setOpen(null)} />;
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
          <button type="button" onClick={() => setOpen({ ...open, practice: true })}>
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
