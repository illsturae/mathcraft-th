import type { ExamTrackId, TopicId } from './curriculum';

/** Post-solution 3-level confidence self-check ('มั่นใจมาก' / 'พอเข้าใจ' / 'ยังไม่มั่นใจ'). */
export type ConfidenceLevel = 'high' | 'medium' | 'low';

/** 3-tier active-recall flashcard rating ('จำได้แม่น' / 'ยังลังเล' / 'ต้องทบทวน'). */
export type FlashcardRating = 'mastered' | 'unsure' | 'review';

/** Traffic-light mastery classification (`< 3` scored attempts -> 'unrated'). */
export type MasteryStatus = 'green' | 'amber' | 'red' | 'unrated';

/** Most recent outcome recorded on a question attempt (`revealed_only` prevents mastery inflation). */
export type QuestionAttemptStatus = 'correct' | 'wrong' | 'revealed_only';

/** Persisted per-question practice/exam history record. */
export interface QuestionAttemptRecord {
  questionId: string;
  attempts: number;
  correctCount: number;
  lastStatus: QuestionAttemptStatus;
  lastAnswerRaw: string;
  hintsUsedLast: number;
  confidence?: ConfidenceLevel;
  bookmarked: boolean;
  /** ISO-8601 UTC timestamp. */
  updatedAt: string;
}

/** Entry in the auto-populated Mistake Notebook (`คลังข้อผิดพลาด`). */
export interface MistakeEntry {
  questionId: string;
  topicId: TopicId;
  wrongCount: number;
  lastWrongAnswer: string;
  /** ISO-8601 UTC timestamp. */
  lastWrongAt: string;
  /** True once answered correctly on retry or explicitly graduated. */
  resolved: boolean;
  /** ISO-8601 UTC timestamp when resolved. */
  resolvedAt?: string;
}

/** Active timed mock exam session persisted for reload recovery & drift-free timing. */
export interface ActiveMockExamState {
  sessionId: string;
  presetId: string;
  titleTh: string;
  /** Authentic TCAS Question 0 exam-set choice ('ชุดที่ 1' | 'ชุดที่ 2'). */
  examSetChoice?: '1' | '2';
  questionIds: string[];
  /** Map of questionId -> selected optionId ('1'..'5') or raw numeric string. */
  answers: Record<string, string>;
  flaggedIds: string[];
  currentIndex: number;
  durationSec: number;
  /** ISO-8601 UTC timestamp when exam started. */
  startedAt: string;
  /** Wall-clock epoch milliseconds (`Date.now() + durationSec * 1000`) immune to interval drift. */
  targetEndMs: number;
  paused: boolean;
  remainingSecAtPause?: number;
}

/** Per-topic accuracy & score aggregate inside a completed `MockExamResult`. */
export interface MockTopicBreakdownEntry {
  correct: number;
  total: number;
  score: number;
  maxScore: number;
}

/** Per-question review record stored inside a completed `MockExamResult`. */
export interface MockExamResultItem {
  questionId: string;
  topicId: TopicId;
  userAnswerRaw: string;
  isCorrect: boolean;
  flagged: boolean;
  earnedPoints: number;
  maxPoints: number;
}

/** Completed timed mock exam diagnostic snapshot (capped at latest 50 in store). */
export interface MockExamResult {
  sessionId: string;
  presetId: string;
  titleTh: string;
  examSetChoice?: '1' | '2';
  /** ISO-8601 UTC timestamp. */
  completedAt: string;
  durationSec: number;
  timeSpentSec: number;
  score: number;
  maxScore: number;
  mcqScore: number;
  mcqMaxScore: number;
  numericScore: number;
  numericMaxScore: number;
  /** Only includes topics that had >= 1 question in this mock session. */
  topicBreakdown: Partial<Record<TopicId, MockTopicBreakdownEntry>>;
  items: MockExamResultItem[];
}

/** Persisted per-flashcard active-recall review state. */
export interface FlashcardProgressRecord {
  cardId: string;
  rating: FlashcardRating;
  reviewCount: number;
  /** ISO-8601 UTC timestamp. */
  lastReviewedAt: string;
}

/** Computed Traffic-Light mastery summary returned by `computeTopicMastery` (M2/M6). */
export interface TopicMasterySummary {
  topicId: TopicId;
  status: MasteryStatus;
  /** Total curated questions in this topic. */
  totalQuestions: number;
  /** Number of unique questions with scored attempts (`correct` or `wrong`). */
  attemptedCount: number;
  /** Number of unique questions currently with `lastStatus === 'correct'`. */
  correctCount: number;
  /** Number of unique questions currently with `lastStatus === 'wrong'`. */
  wrongCount: number;
  /** Number of questions where solution was revealed without answering. */
  revealedOnlyCount: number;
  /** Percentage accuracy (`0..100`); `0` when `attemptedCount === 0`. */
  accuracyPct: number;
  /** Average confidence percentage (`0..100`, high=100/medium=60/low=20), or `null` if none rated. */
  confidenceScorePct: number | null;
  /** Weighted mastery score (`0..100`: 70% accuracy + 30% confidence), or `null` if `< 3` attempts. */
  weightedScorePct: number | null;
  /** True when user shows high confidence alongside wrong answers ("ระวังความเข้าใจคลาดเคลื่อน"). */
  hasOverconfidenceFlag: boolean;
  /** Authentic Thai status label ('แข็งแกร่ง' | 'กำลังพัฒนา' | 'ควรทบทวนเร่งด่วน' | 'กำลังเก็บข้อมูล'). */
  statusLabelTh: string;
  /** Additional scored questions needed to exit neutral guard (`Math.max(0, 3 - attemptedCount)`). */
  remainingForRating: number;
}

/**
 * Versioned root persistence schema stored in `localStorage['thai_math_sme_progress_v1']`.
 * Corrupt payloads are backed up to `localStorage['thai_math_sme_corrupt_backup']`.
 */
export interface UserProgressStoreV1 {
  schemaVersion: 1;
  /** ISO-8601 UTC timestamp of last mutation. */
  updatedAt: string;
  /** Persisted active Thai exam track ('a-level-math1' | 'a-level-math2'). */
  activeTrack: ExamTrackId;
  completedSubtopics: string[];
  bookmarkedSubtopics: string[];
  /** Standalone question bookmark list (works even before a question is attempted). */
  bookmarkedQuestions: string[];
  pinnedFormulaIds: string[];
  conceptCheckSolved: string[];
  questionAttempts: Record<string, QuestionAttemptRecord>;
  mistakeNotebook: Record<string, MistakeEntry>;
  flashcardProgress: Record<string, FlashcardProgressRecord>;
  activeMockExam: ActiveMockExamState | null;
  /** Capped to latest 50 sessions to protect browser storage quota. */
  mockExamHistory: MockExamResult[];
}

/** Merge strategy when importing a JSON progress backup. */
export type ImportMode = 'replace' | 'merge';

/** Typed validation failure codes for `importJson`. */
export type ImportErrorCode =
  | 'INVALID_JSON'
  | 'INVALID_SCHEMA'
  | 'UNSUPPORTED_VERSION'
  | 'VALIDATION_ERROR';

/** Result returned by `ProgressRepository.importJson` and `useProgress().importJson`. */
export type ImportResult =
  | {
      ok: true;
      mode: ImportMode;
      store: UserProgressStoreV1;
      messageTh: string;
    }
  | {
      ok: false;
      errorCode: ImportErrorCode;
      messageTh: string;
    };

/** Non-blocking storage degradation warning codes surfaced via `storage-warning-banner`. */
export type StorageWarningCode =
  | 'CORRUPT_RECOVERED'
  | 'UNSUPPORTED_VERSION'
  | 'STORAGE_UNAVAILABLE'
  | 'QUOTA_EXCEEDED';

/** Dismissible Thai storage status warning rendered in `AppShell`. */
export interface StorageWarning {
  code: StorageWarningCode;
  messageTh: string;
}

/** Result returned when loading or resetting the persisted store. */
export interface LoadStoreResult {
  store: UserProgressStoreV1;
  warning: StorageWarning | null;
}

/** Result returned when saving the persisted store. */
export interface SaveStoreResult {
  ok: boolean;
  warning: StorageWarning | null;
}

/** Input payload for `useProgress().recordQuestionAttempt`. */
export interface RecordQuestionAttemptInput {
  questionId: string;
  topicId: TopicId;
  status: QuestionAttemptStatus;
  answerRaw: string;
  hintsUsed: number;
  confidence?: ConfidenceLevel;
}

/** Persistence boundary implemented by `src/storage/progressRepository.ts` (M2). */
export interface ProgressRepository {
  load(): LoadStoreResult;
  save(store: UserProgressStoreV1): SaveStoreResult;
  reset(): LoadStoreResult;
  exportJson(store: UserProgressStoreV1): string;
  importJson(
    rawJson: string,
    mode: ImportMode,
    currentStore: UserProgressStoreV1,
  ): ImportResult;
}

/** Complete React context contract exposed by `ProgressProvider` / `useProgress()` (M2). */
export interface ProgressContextValue {
  store: UserProgressStoreV1;
  storageWarning: StorageWarning | null;
  dismissStorageWarning: () => void;
  setActiveTrack: (trackId: ExamTrackId) => void;
  toggleSubtopicComplete: (subtopicId: string) => void;
  toggleSubtopicBookmark: (subtopicId: string) => void;
  toggleFormulaPin: (formulaId: string) => void;
  markConceptCheckSolved: (checkId: string) => void;
  recordQuestionAttempt: (input: RecordQuestionAttemptInput) => void;
  setQuestionConfidence: (questionId: string, confidence: ConfidenceLevel) => void;
  toggleQuestionBookmark: (questionId: string) => void;
  resolveMistake: (questionId: string, resolved?: boolean) => void;
  rateFlashcard: (cardId: string, rating: FlashcardRating) => void;
  saveActiveMockExam: (state: ActiveMockExamState | null) => void;
  completeMockExam: (result: MockExamResult) => void;
  exportJson: () => string;
  importJson: (text: string, mode: ImportMode) => ImportResult;
  resetAllProgress: () => void;
}
