import type {
  ActiveMockExamState,
  ConfidenceLevel,
  ExamTrackId,
  FlashcardProgressRecord,
  FlashcardRating,
  ImportMode,
  ImportResult,
  MistakeEntry,
  MockExamResult,
  ProgressRepository,
  QuestionAttemptRecord,
  RecordQuestionAttemptInput,
  UserProgressStoreV1,
} from '../types';
import {
  MAX_MOCK_EXAM_HISTORY,
  cloneActiveMockExam,
  cloneMockExamResult,
  exportProgressJson,
  hasOwn,
  importProgressJson,
  isValidExamTrackId,
  isValidSafeId,
} from './exportImport';
import {
  loadProgressStore,
  resetProgressStore,
  saveProgressStore,
  type StorageLike,
} from './localStorageAdapter';

function toggleInStringList(list: readonly string[], id: string): string[] {
  if (list.includes(id)) {
    return list.filter((item) => item !== id);
  }
  return [...list, id];
}

function addUniqueInStringList(list: readonly string[], id: string): string[] {
  if (list.includes(id)) {
    return list.slice();
  }
  return [...list, id];
}

/** Sets the persisted Thai A-Level exam track (`a-level-math1` | `a-level-math2`). */
export function applySetActiveTrack(
  store: UserProgressStoreV1,
  trackId: ExamTrackId,
  nowIso: string = new Date().toISOString(),
): UserProgressStoreV1 {
  if (!isValidExamTrackId(trackId)) {
    return store;
  }
  return {
    ...store,
    activeTrack: trackId,
    updatedAt: nowIso,
  };
}

/** Toggles a subtopic ID in `completedSubtopics`. */
export function applyToggleSubtopicComplete(
  store: UserProgressStoreV1,
  subtopicId: string,
  nowIso: string = new Date().toISOString(),
): UserProgressStoreV1 {
  if (!isValidSafeId(subtopicId)) {
    return store;
  }
  return {
    ...store,
    completedSubtopics: toggleInStringList(store.completedSubtopics, subtopicId),
    updatedAt: nowIso,
  };
}

/** Toggles a subtopic ID in `bookmarkedSubtopics`. */
export function applyToggleSubtopicBookmark(
  store: UserProgressStoreV1,
  subtopicId: string,
  nowIso: string = new Date().toISOString(),
): UserProgressStoreV1 {
  if (!isValidSafeId(subtopicId)) {
    return store;
  }
  return {
    ...store,
    bookmarkedSubtopics: toggleInStringList(store.bookmarkedSubtopics, subtopicId),
    updatedAt: nowIso,
  };
}

/** Toggles a formula ID in `pinnedFormulaIds`. */
export function applyToggleFormulaPin(
  store: UserProgressStoreV1,
  formulaId: string,
  nowIso: string = new Date().toISOString(),
): UserProgressStoreV1 {
  if (!isValidSafeId(formulaId)) {
    return store;
  }
  return {
    ...store,
    pinnedFormulaIds: toggleInStringList(store.pinnedFormulaIds, formulaId),
    updatedAt: nowIso,
  };
}

/** Idempotently marks an inline ConceptCheck ID as solved. */
export function applyMarkConceptCheckSolved(
  store: UserProgressStoreV1,
  checkId: string,
  nowIso: string = new Date().toISOString(),
): UserProgressStoreV1 {
  if (!isValidSafeId(checkId)) {
    return store;
  }
  if (store.conceptCheckSolved.includes(checkId)) {
    return store;
  }
  return {
    ...store,
    conceptCheckSolved: [...store.conceptCheckSolved, checkId],
    updatedAt: nowIso,
  };
}

/**
 * Toggles bookmark status for a question with two-way sync between
 * `bookmarkedQuestions` and `questionAttempts[questionId].bookmarked`.
 * Never fabricates a phantom attempt record when bookmarking an unattempted question.
 */
export function applyToggleQuestionBookmark(
  store: UserProgressStoreV1,
  questionId: string,
  nowIso: string = new Date().toISOString(),
): UserProgressStoreV1 {
  if (!isValidSafeId(questionId)) {
    return store;
  }
  const existingAttempt = hasOwn(store.questionAttempts, questionId)
    ? store.questionAttempts[questionId]
    : undefined;
  const currentlyBookmarked =
    store.bookmarkedQuestions.includes(questionId) || existingAttempt?.bookmarked === true;
  const nextBookmarked = !currentlyBookmarked;

  const nextBookmarkedQuestions = nextBookmarked
    ? addUniqueInStringList(store.bookmarkedQuestions, questionId)
    : store.bookmarkedQuestions.filter((id) => id !== questionId);

  const nextAttempts = existingAttempt
    ? {
        ...store.questionAttempts,
        [questionId]: {
          ...existingAttempt,
          bookmarked: nextBookmarked,
          updatedAt: nowIso,
        },
      }
    : store.questionAttempts;

  return {
    ...store,
    bookmarkedQuestions: nextBookmarkedQuestions,
    questionAttempts: nextAttempts,
    updatedAt: nowIso,
  };
}

/**
 * Records a question attempt (`correct`, `wrong`, or `revealed_only`),
 * maintaining honesty tracking (`revealed_only` never inflates attempts/accuracy)
 * and automatically managing Mistake Notebook enqueue, relapse, and graduation
 * without ever resetting `wrongCount`.
 */
export function applyRecordQuestionAttempt(
  store: UserProgressStoreV1,
  input: RecordQuestionAttemptInput,
  nowIso: string = new Date().toISOString(),
): UserProgressStoreV1 {
  const { questionId, topicId, status, answerRaw } = input;
  if (!isValidSafeId(questionId)) {
    return store;
  }
  const prev = hasOwn(store.questionAttempts, questionId)
    ? store.questionAttempts[questionId]
    : undefined;
  const bookmarked = prev?.bookmarked ?? store.bookmarkedQuestions.includes(questionId);
  const hintsUsedLast = Math.max(0, Math.floor(Number.isFinite(input.hintsUsed) ? input.hintsUsed : 0));
  const resolvedConfidence = input.confidence !== undefined ? input.confidence : prev?.confidence;

  if (status === 'revealed_only') {
    const nextRecord: QuestionAttemptRecord =
      prev && prev.attempts > 0
        ? {
            questionId,
            attempts: prev.attempts,
            correctCount: prev.correctCount,
            lastStatus: prev.lastStatus,
            lastAnswerRaw: prev.lastAnswerRaw,
            hintsUsedLast,
            bookmarked,
            updatedAt: nowIso,
          }
        : {
            questionId,
            attempts: 0,
            correctCount: 0,
            lastStatus: 'revealed_only',
            lastAnswerRaw: answerRaw,
            hintsUsedLast,
            bookmarked,
            updatedAt: nowIso,
          };

    if (resolvedConfidence !== undefined) {
      nextRecord.confidence = resolvedConfidence;
    }

    return {
      ...store,
      questionAttempts: {
        ...store.questionAttempts,
        [questionId]: nextRecord,
      },
      updatedAt: nowIso,
    };
  }

  const prevMistake = hasOwn(store.mistakeNotebook, questionId)
    ? store.mistakeNotebook[questionId]
    : undefined;

  if (status === 'wrong') {
    const nextRecord: QuestionAttemptRecord = {
      questionId,
      attempts: (prev?.attempts ?? 0) + 1,
      correctCount: prev?.correctCount ?? 0,
      lastStatus: 'wrong',
      lastAnswerRaw: answerRaw,
      hintsUsedLast,
      bookmarked,
      updatedAt: nowIso,
    };
    if (resolvedConfidence !== undefined) {
      nextRecord.confidence = resolvedConfidence;
    }

    // Auto-enqueue or relapse in Mistake Notebook (omits resolvedAt on relapse)
    const nextMistake: MistakeEntry = {
      questionId,
      topicId,
      wrongCount: (prevMistake?.wrongCount ?? 0) + 1,
      lastWrongAnswer: answerRaw,
      lastWrongAt: nowIso,
      resolved: false,
    };

    return {
      ...store,
      questionAttempts: {
        ...store.questionAttempts,
        [questionId]: nextRecord,
      },
      mistakeNotebook: {
        ...store.mistakeNotebook,
        [questionId]: nextMistake,
      },
      updatedAt: nowIso,
    };
  }

  // status === 'correct'
  const nextRecord: QuestionAttemptRecord = {
    questionId,
    attempts: (prev?.attempts ?? 0) + 1,
    correctCount: (prev?.correctCount ?? 0) + 1,
    lastStatus: 'correct',
    lastAnswerRaw: answerRaw,
    hintsUsedLast,
    bookmarked,
    updatedAt: nowIso,
  };
  if (resolvedConfidence !== undefined) {
    nextRecord.confidence = resolvedConfidence;
  }

  // Graduate existing unresolved Mistake Notebook entry WITHOUT resetting wrongCount
  let nextMistakeNotebook = store.mistakeNotebook;
  if (prevMistake && !prevMistake.resolved) {
    const graduated: MistakeEntry = {
      questionId: prevMistake.questionId,
      topicId: prevMistake.topicId,
      wrongCount: prevMistake.wrongCount,
      lastWrongAnswer: prevMistake.lastWrongAnswer,
      lastWrongAt: prevMistake.lastWrongAt,
      resolved: true,
      resolvedAt: nowIso,
    };
    nextMistakeNotebook = {
      ...store.mistakeNotebook,
      [questionId]: graduated,
    };
  }

  return {
    ...store,
    questionAttempts: {
      ...store.questionAttempts,
      [questionId]: nextRecord,
    },
    mistakeNotebook: nextMistakeNotebook,
    updatedAt: nowIso,
  };
}

/** Updates post-solution confidence rating on an existing attempt record (safe no-op if unattempted). */
export function applySetQuestionConfidence(
  store: UserProgressStoreV1,
  questionId: string,
  confidence: ConfidenceLevel,
  nowIso: string = new Date().toISOString(),
): UserProgressStoreV1 {
  if (!isValidSafeId(questionId)) {
    return store;
  }
  const existing = hasOwn(store.questionAttempts, questionId)
    ? store.questionAttempts[questionId]
    : undefined;
  if (!existing) {
    return store;
  }

  return {
    ...store,
    questionAttempts: {
      ...store.questionAttempts,
      [questionId]: {
        ...existing,
        confidence,
        updatedAt: nowIso,
      },
    },
    updatedAt: nowIso,
  };
}

/** Manually marks a Mistake Notebook entry as resolved or unresolved while preserving `wrongCount`. */
export function applyResolveMistake(
  store: UserProgressStoreV1,
  questionId: string,
  resolved: boolean = true,
  nowIso: string = new Date().toISOString(),
): UserProgressStoreV1 {
  if (!isValidSafeId(questionId)) {
    return store;
  }
  const existing = hasOwn(store.mistakeNotebook, questionId)
    ? store.mistakeNotebook[questionId]
    : undefined;
  if (!existing) {
    return store;
  }

  const nextEntry: MistakeEntry = {
    questionId: existing.questionId,
    topicId: existing.topicId,
    wrongCount: existing.wrongCount,
    lastWrongAnswer: existing.lastWrongAnswer,
    lastWrongAt: existing.lastWrongAt,
    resolved,
  };
  if (resolved) {
    nextEntry.resolvedAt = nowIso;
  }

  return {
    ...store,
    mistakeNotebook: {
      ...store.mistakeNotebook,
      [questionId]: nextEntry,
    },
    updatedAt: nowIso,
  };
}

/** Records an active-recall rating on a flashcard and increments `reviewCount`. */
export function applyRateFlashcard(
  store: UserProgressStoreV1,
  cardId: string,
  rating: FlashcardRating,
  nowIso: string = new Date().toISOString(),
): UserProgressStoreV1 {
  if (!isValidSafeId(cardId)) {
    return store;
  }
  const prev = hasOwn(store.flashcardProgress, cardId)
    ? store.flashcardProgress[cardId]
    : undefined;
  const nextRecord: FlashcardProgressRecord = {
    cardId,
    rating,
    reviewCount: (prev?.reviewCount ?? 0) + 1,
    lastReviewedAt: nowIso,
  };

  return {
    ...store,
    flashcardProgress: {
      ...store.flashcardProgress,
      [cardId]: nextRecord,
    },
    updatedAt: nowIso,
  };
}

/** Saves or clears the active timed mock exam session state (deep-cloned, reload-safe). */
export function applySaveActiveMockExam(
  store: UserProgressStoreV1,
  state: ActiveMockExamState | null,
  nowIso: string = new Date().toISOString(),
): UserProgressStoreV1 {
  if (state === null) {
    return {
      ...store,
      activeMockExam: null,
      updatedAt: nowIso,
    };
  }

  if (
    !isValidSafeId(state.sessionId) ||
    !isValidSafeId(state.presetId) ||
    state.titleTh.trim().length === 0 ||
    !(Number.isFinite(state.durationSec) && state.durationSec > 0)
  ) {
    return store;
  }

  const cloned = cloneActiveMockExam(state);
  if (!cloned) return store;
  cloned.questionIds = cloned.questionIds.filter((qid) => isValidSafeId(qid));
  cloned.flaggedIds = cloned.flaggedIds.filter((qid) => isValidSafeId(qid));
  if (cloned.questionIds.length === 0) {
    return store;
  }
  if (
    !Number.isInteger(cloned.currentIndex) ||
    cloned.currentIndex < 0 ||
    cloned.currentIndex >= cloned.questionIds.length
  ) {
    cloned.currentIndex = 0;
  }

  return {
    ...store,
    activeMockExam: cloned,
    updatedAt: nowIso,
  };
}

/**
 * Completes a mock exam atomically & idempotently:
 * - Guards against double-submit via `result.sessionId` (clearing `activeMockExam` ONLY when sessionId matches).
 * - Clears `activeMockExam`, prepends result to `mockExamHistory` sorted newest-first & capped at 50.
 * - Syncs every valid item into `questionAttempts` and `mistakeNotebook` (enqueuing wrongs & graduating fixes).
 */
export function applyCompleteMockExam(
  store: UserProgressStoreV1,
  result: MockExamResult,
  nowIso: string = new Date().toISOString(),
): UserProgressStoreV1 {
  if (
    !isValidSafeId(result.sessionId) ||
    !isValidSafeId(result.presetId) ||
    result.titleTh.trim().length === 0 ||
    !(Number.isFinite(result.durationSec) && result.durationSec > 0)
  ) {
    return store;
  }

  // Idempotency guard against duplicate session completion (never wipes an unrelated active mock exam)
  if (store.mockExamHistory.some((entry) => entry.sessionId === result.sessionId)) {
    if (store.activeMockExam?.sessionId === result.sessionId) {
      return {
        ...store,
        activeMockExam: null,
        updatedAt: nowIso,
      };
    }
    return store;
  }

  const clonedResult = cloneMockExamResult(result);
  clonedResult.items = clonedResult.items.filter((item) => isValidSafeId(item.questionId));

  const nextHistory = [clonedResult, ...store.mockExamHistory]
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))
    .slice(0, MAX_MOCK_EXAM_HISTORY);

  let nextStore: UserProgressStoreV1 = {
    ...store,
    activeMockExam: null,
    mockExamHistory: nextHistory,
    updatedAt: nowIso,
  };

  for (const item of clonedResult.items) {
    nextStore = applyRecordQuestionAttempt(
      nextStore,
      {
        questionId: item.questionId,
        topicId: item.topicId,
        status: item.isCorrect ? 'correct' : 'wrong',
        answerRaw: item.userAnswerRaw,
        hintsUsed: 0,
      },
      nowIso,
    );
  }

  return nextStore;
}

export interface CreateProgressRepositoryOptions {
  /** Optional `StorageLike` override (`null` simulates unavailable storage). */
  storage?: StorageLike | null;
  /** Optional clock provider returning an ISO-8601 UTC timestamp for deterministic testing. */
  now?: () => string;
}

/**
 * Creates a `ProgressRepository` conforming strictly to the frozen `src/types/progress.ts` interface.
 * Note: `importJson(rawJson, mode, currentStore)` explicitly forwards to `importProgressJson(rawJson, currentStore, mode)`.
 */
export function createProgressRepository(
  options: CreateProgressRepositoryOptions = {},
): ProgressRepository {
  const getNow = (): string => (options.now ? options.now() : new Date().toISOString());

  return {
    load() {
      return loadProgressStore(options.storage, getNow());
    },
    save(store: UserProgressStoreV1) {
      return saveProgressStore(store, options.storage);
    },
    reset() {
      return resetProgressStore(options.storage, getNow());
    },
    exportJson(store: UserProgressStoreV1): string {
      return exportProgressJson(store);
    },
    importJson(
      rawJson: string,
      mode: ImportMode,
      currentStore: UserProgressStoreV1,
    ): ImportResult {
      return importProgressJson(rawJson, currentStore, mode, getNow());
    },
  };
}
