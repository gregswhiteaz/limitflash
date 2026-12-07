import { createContext } from 'react';
import type { AnswerRecord } from '../core/record/answer-record';

/** The answer records StorageGate loaded at launch, oldest first. [] outside a StorageGate (fresh install). */
export const StoredAnswersContext = createContext<readonly AnswerRecord[]>([]);
