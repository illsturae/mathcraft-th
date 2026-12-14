import type {
  Flashcard,
  FormulaCard,
  Question,
  SearchCorpus,
  SubtopicNote,
  TopicId,
} from '../../types';
import { LAB_CATALOG } from '../../features/interactives';
import { EXAM_TRACKS, STRANDS, getExamTrackById, getStrandById } from './tracks';
import { TOPICS, getTopicById, getTopicsForTrack, matchesExamTrack } from './topics';
import { SETS_NOTES } from './notes/sets';
import { FUNCTIONS_QUADRATIC_NOTES } from './notes/functionsQuadratic';
import { TRIG_NOTES } from './notes/trig';
import { CONICS_NOTES } from './notes/conics';
import { STATISTICS_NOTES } from './notes/statistics';
import { CALCULUS_NOTES } from './notes/calculus';
import { SETS_QUESTIONS } from './questions/sets';
import { FUNCTIONS_QUADRATIC_QUESTIONS } from './questions/functionsQuadratic';
import { TRIG_QUESTIONS } from './questions/trig';
import { CONICS_QUESTIONS } from './questions/conics';
import { STATISTICS_QUESTIONS } from './questions/statistics';
import { CALCULUS_QUESTIONS } from './questions/calculus';
import { ALL_FLASHCARDS } from './flashcards';
import { ALL_FORMULAS } from './formulas';

export { EXAM_TRACKS, STRANDS, getExamTrackById, getStrandById };
export { TOPICS, getTopicById, getTopicsForTrack, matchesExamTrack };
export { ALL_FORMULAS, ALL_FLASHCARDS };

/** All 18 flagship Thai IPST 2560 Revision Notes (3 per chapter × 6 chapters). */
export const ALL_NOTES: readonly SubtopicNote[] = [
  ...SETS_NOTES,
  ...FUNCTIONS_QUADRATIC_NOTES,
  ...TRIG_NOTES,
  ...CONICS_NOTES,
  ...STATISTICS_NOTES,
  ...CALCULUS_NOTES,
];

/** All 60 curated Thai A-Level Practice Questions (48 MCQ5 + 12 OMR Numeric Fill-In). */
export const ALL_QUESTIONS: readonly Question[] = [
  ...SETS_QUESTIONS,
  ...FUNCTIONS_QUADRATIC_QUESTIONS,
  ...TRIG_QUESTIONS,
  ...CONICS_QUESTIONS,
  ...STATISTICS_QUESTIONS,
  ...CALCULUS_QUESTIONS,
];

/** Complete search corpus fed into M2's `searchCurriculum(query, SEARCH_CORPUS)`. */
export const SEARCH_CORPUS: SearchCorpus = {
  topics: [...TOPICS],
  notes: [...ALL_NOTES],
  formulas: [...ALL_FORMULAS],
  labs: [...LAB_CATALOG],
  questions: [...ALL_QUESTIONS],
};

export function getNotesByTopic(topicId: TopicId): SubtopicNote[] {
  return ALL_NOTES.filter((note) => note.topicId === topicId).sort((a, b) => a.order - b.order);
}

export function getNoteByTopicAndId(topicId: string, subtopicId: string): SubtopicNote | undefined {
  return ALL_NOTES.find((note) => note.topicId === topicId && note.id === subtopicId);
}

export function getNoteById(subtopicId: string): SubtopicNote | undefined {
  return ALL_NOTES.find((note) => note.id === subtopicId);
}

export function getQuestionsByTopic(topicId: TopicId): Question[] {
  return ALL_QUESTIONS.filter((q) => q.topicId === topicId);
}

export function getQuestionById(questionId: string): Question | undefined {
  return ALL_QUESTIONS.find((q) => q.id === questionId);
}

export function getFormulasByTopic(topicId: TopicId): FormulaCard[] {
  return ALL_FORMULAS.filter((f) => f.topicId === topicId);
}

export function getFlashcardsByTopic(topicId: TopicId): Flashcard[] {
  return ALL_FLASHCARDS.filter((card) => card.topicId === topicId);
}
