import { createContext } from 'react';
import type { DeckRecord } from '../core/deck/deck-record';
import type { AnswerRecord } from '../core/record/answer-record';

/** The answer records StorageGate loaded at launch, oldest first. [] outside a StorageGate (fresh install). */
export const StoredAnswersContext = createContext<readonly AnswerRecord[]>([]);

/** The valid deck records StorageGate loaded, plus each deck finished since (TASK-9.5 A-3). [] outside a
 *  StorageGate. */
export const StoredDecksContext = createContext<readonly DeckRecord[]>([]);
