import { useState, type JSX } from 'react';
import { lessonsInOrder, paragraphText, type Lesson } from '../core/lesson/lesson';
import { LESSONS } from '../core/lesson/lessons';

export interface LearnProps {
  /** Test hook; the route shows LESSONS. */
  readonly lessons?: readonly Lesson[];
}

export function Learn({ lessons = LESSONS }: LearnProps): JSX.Element {
  // page is 0-based; opening a lesson always starts at its first page.
  const [open, setOpen] = useState<{ id: string; page: number } | null>(null);
  const lesson = open && lessons.find((l) => l.id === open.id);

  if (!open || !lesson) {
    return (
      <>
        <h1>Learn</h1>
        <ul className="lesson-list" aria-label="Lessons">
          {lessonsInOrder(lessons).map((l) => (
            <li key={l.id}>
              <button type="button" onClick={() => setOpen({ id: l.id, page: 0 })}>
                {`${l.number} ${l.title}`}
              </button>
            </li>
          ))}
        </ul>
      </>
    );
  }

  const { page } = open;
  const count = lesson.pages.length;
  const goTo = (next: number) => setOpen({ id: lesson.id, page: next });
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
        <button type="button" onClick={() => setOpen(null)}>
          All lessons
        </button>
      </div>
    </>
  );
}
