import type {
  ActiveMockExamState,
  ConfidenceLevel,
  ExamTrackId,
  FlashcardProgressRecord,
  FlashcardRating,
  ImportErrorCode,
  ImportMode,
  ImportResult,
  MistakeEntry,
  MockExamResult,
  MockExamResultItem,
  MockTopicBreakdownEntry,
  QuestionAttemptRecord,
  QuestionAttemptStatus,
  TopicId,
  UserProgressStoreV1,
} from '../types';

/** Maximum number of completed mock exam results retained in storage. */
export const MAX_MOCK_EXAM_HISTORY = 50;

/** Maximum allowed size (5 MB) for imported JSON payloads. */
export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

const FORBIDDEN_KEYS = new Set<string>(['__proto__', 'constructor', 'prototype']);

const VALID_TRACK_IDS = new Set<string>(['a-level-math1', 'a-level-math2']);
const VALID_TOPIC_IDS = new Set<string>([
  'sets',
  'functions-quadratic',
  'trig',
  'conics',
  'statistics',
  'calculus',
]);
const VALID_ATTEMPT_STATUSES = new Set<string>(['correct', 'wrong', 'revealed_only']);
const VALID_CONFIDENCE_LEVELS = new Set<string>(['high', 'medium', 'low']);
const VALID_FLASHCARD_RATINGS = new Set<string>(['mastered', 'unsure', 'review']);
const VALID_EXAM_SET_CHOICES = new Set<string>(['1', '2']);

export type StoreValidationResult =
  | { ok: true; store: UserProgressStoreV1 }
  | { ok: false; errorCode: ImportErrorCode; messageTh: string };

export function hasOwn(obj: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

const STRICT_ISO_TIMESTAMP_RE =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(Z|([+-])(\d{2}):(\d{2}))$/;

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number): number {
  switch (month) {
    case 2:
      return isLeapYear(year) ? 29 : 28;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    default:
      return 31;
  }
}

export function isValidIsoTimestamp(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = STRICT_ISO_TIMESTAMP_RE.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);

  if (month < 1 || month > 12) return false;
  if (day < 1 || day > daysInMonth(year, month)) return false;
  if (hour > 23 || minute > 59 || second > 59) return false;

  if (match[7] !== 'Z') {
    const offHour = Number(match[9]);
    const offMin = Number(match[10]);
    if (offHour > 23 || offMin > 59) return false;
  }

  return !Number.isNaN(Date.parse(value));
}

export function isValidExamTrackId(value: unknown): value is ExamTrackId {
  return typeof value === 'string' && VALID_TRACK_IDS.has(value);
}

export function isValidTopicId(value: unknown): value is TopicId {
  return typeof value === 'string' && VALID_TOPIC_IDS.has(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isValidSafeId(value: unknown): value is string {
  return isNonEmptyString(value) && !FORBIDDEN_KEYS.has(value);
}

function isNonNegInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isNonNegFinite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isPositiveFinite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function setSafeProp<T>(target: Record<string, T>, key: string, value: T): void {
  if (FORBIDDEN_KEYS.has(key)) return;
  Object.defineProperty(target, key, {
    value,
    enumerable: true,
    writable: true,
    configurable: true,
  });
}

function validateStringIdArray(
  raw: unknown,
  fieldName: string,
): { ok: true; value: string[] } | { ok: false; messageTh: string } {
  if (!Array.isArray(raw)) {
    return { ok: false, messageTh: `ข้อมูลในฟิลด์ ${fieldName} ต้องเป็นรายการ (Array)` };
  }
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (!isNonEmptyString(item)) {
      return {
        ok: false,
        messageTh: `ข้อมูลในฟิลด์ ${fieldName} ต้องเป็นข้อความที่ไม่ว่างเปล่า`,
      };
    }
    if (FORBIDDEN_KEYS.has(item)) {
      continue;
    }
    if (!seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return { ok: true, value: out };
}

function validateQuestionAttemptRecord(
  key: string,
  raw: unknown,
): { ok: true; value: QuestionAttemptRecord } | { ok: false; messageTh: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, messageTh: `ข้อมูลในฟิลด์ questionAttempts["${key}"] ไม่ถูกต้อง` };
  }

  const questionId = hasOwn(raw, 'questionId') ? raw.questionId : undefined;
  const attempts = hasOwn(raw, 'attempts') ? raw.attempts : undefined;
  const correctCount = hasOwn(raw, 'correctCount') ? raw.correctCount : undefined;
  const lastStatus = hasOwn(raw, 'lastStatus') ? raw.lastStatus : undefined;
  const lastAnswerRaw = hasOwn(raw, 'lastAnswerRaw') ? raw.lastAnswerRaw : undefined;
  const hintsUsedLast = hasOwn(raw, 'hintsUsedLast') ? raw.hintsUsedLast : undefined;
  const confidence = hasOwn(raw, 'confidence') ? raw.confidence : undefined;
  const bookmarked = hasOwn(raw, 'bookmarked') ? raw.bookmarked : undefined;
  const updatedAt = hasOwn(raw, 'updatedAt') ? raw.updatedAt : undefined;

  if (
    !isNonEmptyString(questionId) ||
    questionId !== key ||
    !isNonNegInt(attempts) ||
    !isNonNegInt(correctCount) ||
    correctCount > attempts ||
    typeof lastStatus !== 'string' ||
    !VALID_ATTEMPT_STATUSES.has(lastStatus) ||
    typeof lastAnswerRaw !== 'string' ||
    !isNonNegInt(hintsUsedLast) ||
    typeof bookmarked !== 'boolean' ||
    !isValidIsoTimestamp(updatedAt)
  ) {
    return { ok: false, messageTh: `ข้อมูลในฟิลด์ questionAttempts["${key}"] ไม่ถูกต้อง` };
  }

  const statusConsistent =
    (lastStatus === 'revealed_only' && attempts === 0 && correctCount === 0) ||
    (lastStatus === 'correct' && attempts >= 1 && correctCount >= 1 && correctCount <= attempts) ||
    (lastStatus === 'wrong' && attempts >= 1 && correctCount < attempts);
  if (!statusConsistent) {
    return {
      ok: false,
      messageTh: `ข้อมูลสถานะและจำนวนครั้งใน questionAttempts["${key}"] ไม่สอดคล้องกัน`,
    };
  }

  if (
    confidence !== undefined &&
    (typeof confidence !== 'string' || !VALID_CONFIDENCE_LEVELS.has(confidence))
  ) {
    return {
      ok: false,
      messageTh: `ค่าระดับความมั่นใจใน questionAttempts["${key}"] ไม่ถูกต้อง`,
    };
  }

  const clean: QuestionAttemptRecord = {
    questionId,
    attempts,
    correctCount,
    lastStatus: lastStatus as QuestionAttemptStatus,
    lastAnswerRaw,
    hintsUsedLast,
    bookmarked,
    updatedAt,
  };
  if (confidence !== undefined) {
    clean.confidence = confidence as ConfidenceLevel;
  }

  return { ok: true, value: clean };
}

function validateMistakeEntry(
  key: string,
  raw: unknown,
): { ok: true; value: MistakeEntry } | { ok: false; messageTh: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, messageTh: `ข้อมูลในฟิลด์ mistakeNotebook["${key}"] ไม่ถูกต้อง` };
  }

  const questionId = hasOwn(raw, 'questionId') ? raw.questionId : undefined;
  const topicId = hasOwn(raw, 'topicId') ? raw.topicId : undefined;
  const wrongCount = hasOwn(raw, 'wrongCount') ? raw.wrongCount : undefined;
  const lastWrongAnswer = hasOwn(raw, 'lastWrongAnswer') ? raw.lastWrongAnswer : undefined;
  const lastWrongAt = hasOwn(raw, 'lastWrongAt') ? raw.lastWrongAt : undefined;
  const resolved = hasOwn(raw, 'resolved') ? raw.resolved : undefined;
  const resolvedAt = hasOwn(raw, 'resolvedAt') ? raw.resolvedAt : undefined;

  if (
    !isNonEmptyString(questionId) ||
    questionId !== key ||
    !isValidTopicId(topicId) ||
    !isNonNegInt(wrongCount) ||
    wrongCount < 1 ||
    typeof lastWrongAnswer !== 'string' ||
    !isValidIsoTimestamp(lastWrongAt) ||
    typeof resolved !== 'boolean'
  ) {
    return { ok: false, messageTh: `ข้อมูลในฟิลด์ mistakeNotebook["${key}"] ไม่ถูกต้อง` };
  }

  if (!resolved && resolvedAt !== undefined) {
    return {
      ok: false,
      messageTh: `ข้อมูลในฟิลด์ mistakeNotebook["${key}"] ไม่สอดคล้องกัน (resolved เป็น false แต่มีเวลา resolvedAt)`,
    };
  }

  if (resolvedAt !== undefined && !isValidIsoTimestamp(resolvedAt)) {
    return {
      ok: false,
      messageTh: `เวลาที่แก้ไขข้อผิดพลาดใน mistakeNotebook["${key}"] ไม่ถูกต้อง`,
    };
  }

  const clean: MistakeEntry = {
    questionId,
    topicId,
    wrongCount,
    lastWrongAnswer,
    lastWrongAt,
    resolved,
  };
  if (resolved && resolvedAt !== undefined) {
    clean.resolvedAt = resolvedAt;
  }

  return { ok: true, value: clean };
}

function validateFlashcardRecord(
  key: string,
  raw: unknown,
): { ok: true; value: FlashcardProgressRecord } | { ok: false; messageTh: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, messageTh: `ข้อมูลในฟิลด์ flashcardProgress["${key}"] ไม่ถูกต้อง` };
  }

  const cardId = hasOwn(raw, 'cardId') ? raw.cardId : undefined;
  const rating = hasOwn(raw, 'rating') ? raw.rating : undefined;
  const reviewCount = hasOwn(raw, 'reviewCount') ? raw.reviewCount : undefined;
  const lastReviewedAt = hasOwn(raw, 'lastReviewedAt') ? raw.lastReviewedAt : undefined;

  if (
    !isNonEmptyString(cardId) ||
    cardId !== key ||
    typeof rating !== 'string' ||
    !VALID_FLASHCARD_RATINGS.has(rating) ||
    !isNonNegInt(reviewCount) ||
    !isValidIsoTimestamp(lastReviewedAt)
  ) {
    return { ok: false, messageTh: `ข้อมูลในฟิลด์ flashcardProgress["${key}"] ไม่ถูกต้อง` };
  }

  return {
    ok: true,
    value: {
      cardId,
      rating: rating as FlashcardRating,
      reviewCount,
      lastReviewedAt,
    },
  };
}

function validateActiveMockExam(
  raw: unknown,
): { ok: true; value: ActiveMockExamState | null } | { ok: false; messageTh: string } {
  if (raw === null) {
    return { ok: true, value: null };
  }
  if (!isPlainObject(raw)) {
    return { ok: false, messageTh: 'ข้อมูลในฟิลด์ activeMockExam ไม่ถูกต้อง' };
  }

  const sessionId = hasOwn(raw, 'sessionId') ? raw.sessionId : undefined;
  const presetId = hasOwn(raw, 'presetId') ? raw.presetId : undefined;
  const titleTh = hasOwn(raw, 'titleTh') ? raw.titleTh : undefined;
  const examSetChoice = hasOwn(raw, 'examSetChoice') ? raw.examSetChoice : undefined;
  const rawQuestionIds = hasOwn(raw, 'questionIds') ? raw.questionIds : undefined;
  const rawAnswers = hasOwn(raw, 'answers') ? raw.answers : undefined;
  const rawFlaggedIds = hasOwn(raw, 'flaggedIds') ? raw.flaggedIds : undefined;
  const currentIndex = hasOwn(raw, 'currentIndex') ? raw.currentIndex : undefined;
  const durationSec = hasOwn(raw, 'durationSec') ? raw.durationSec : undefined;
  const startedAt = hasOwn(raw, 'startedAt') ? raw.startedAt : undefined;
  const targetEndMs = hasOwn(raw, 'targetEndMs') ? raw.targetEndMs : undefined;
  const paused = hasOwn(raw, 'paused') ? raw.paused : undefined;
  const remainingSecAtPause = hasOwn(raw, 'remainingSecAtPause')
    ? raw.remainingSecAtPause
    : undefined;

  if (
    !isValidSafeId(sessionId) ||
    !isValidSafeId(presetId) ||
    !isNonEmptyString(titleTh) ||
    !isNonNegInt(currentIndex) ||
    !isPositiveFinite(durationSec) ||
    !isValidIsoTimestamp(startedAt) ||
    !isNonNegFinite(targetEndMs) ||
    typeof paused !== 'boolean'
  ) {
    return { ok: false, messageTh: 'ข้อมูลในฟิลด์ activeMockExam ไม่ถูกต้อง' };
  }

  if (
    examSetChoice !== undefined &&
    (typeof examSetChoice !== 'string' || !VALID_EXAM_SET_CHOICES.has(examSetChoice))
  ) {
    return { ok: false, messageTh: 'ข้อมูล examSetChoice ใน activeMockExam ไม่ถูกต้อง' };
  }

  if (remainingSecAtPause !== undefined && !isNonNegFinite(remainingSecAtPause)) {
    return { ok: false, messageTh: 'ข้อมูล remainingSecAtPause ใน activeMockExam ไม่ถูกต้อง' };
  }

  const qIdsRes = validateStringIdArray(rawQuestionIds, 'activeMockExam.questionIds');
  if (!qIdsRes.ok) return qIdsRes;

  const flaggedRes = validateStringIdArray(rawFlaggedIds, 'activeMockExam.flaggedIds');
  if (!flaggedRes.ok) return flaggedRes;

  if (qIdsRes.value.length === 0) {
    return { ok: false, messageTh: 'activeMockExam.questionIds ต้องมีอย่างน้อย 1 ข้อ' };
  }

  if (currentIndex >= qIdsRes.value.length) {
    return { ok: false, messageTh: 'ค่า currentIndex ใน activeMockExam อยู่นอกขอบเขตข้อสอบ' };
  }

  if (!isPlainObject(rawAnswers)) {
    return { ok: false, messageTh: 'ข้อมูลคำตอบ activeMockExam.answers ไม่ถูกต้อง' };
  }
  const answers: Record<string, string> = {};
  for (const key of Object.keys(rawAnswers)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    const val = rawAnswers[key];
    if (typeof val !== 'string') {
      return { ok: false, messageTh: `คำตอบใน activeMockExam.answers["${key}"] ไม่ถูกต้อง` };
    }
    setSafeProp(answers, key, val);
  }

  const clean: ActiveMockExamState = {
    sessionId,
    presetId,
    titleTh,
    questionIds: qIdsRes.value,
    answers,
    flaggedIds: flaggedRes.value,
    currentIndex,
    durationSec,
    startedAt,
    targetEndMs,
    paused,
  };
  if (examSetChoice !== undefined) {
    clean.examSetChoice = examSetChoice as '1' | '2';
  }
  if (remainingSecAtPause !== undefined) {
    clean.remainingSecAtPause = remainingSecAtPause;
  }

  return { ok: true, value: clean };
}

function validateMockExamResult(
  raw: unknown,
  idx: number,
): { ok: true; value: MockExamResult } | { ok: false; messageTh: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, messageTh: `ข้อมูลในฟิลด์ mockExamHistory[${idx}] ไม่ถูกต้อง` };
  }

  const sessionId = hasOwn(raw, 'sessionId') ? raw.sessionId : undefined;
  const presetId = hasOwn(raw, 'presetId') ? raw.presetId : undefined;
  const titleTh = hasOwn(raw, 'titleTh') ? raw.titleTh : undefined;
  const examSetChoice = hasOwn(raw, 'examSetChoice') ? raw.examSetChoice : undefined;
  const completedAt = hasOwn(raw, 'completedAt') ? raw.completedAt : undefined;
  const durationSec = hasOwn(raw, 'durationSec') ? raw.durationSec : undefined;
  const timeSpentSec = hasOwn(raw, 'timeSpentSec') ? raw.timeSpentSec : undefined;
  const score = hasOwn(raw, 'score') ? raw.score : undefined;
  const maxScore = hasOwn(raw, 'maxScore') ? raw.maxScore : undefined;
  const mcqScore = hasOwn(raw, 'mcqScore') ? raw.mcqScore : undefined;
  const mcqMaxScore = hasOwn(raw, 'mcqMaxScore') ? raw.mcqMaxScore : undefined;
  const numericScore = hasOwn(raw, 'numericScore') ? raw.numericScore : undefined;
  const numericMaxScore = hasOwn(raw, 'numericMaxScore') ? raw.numericMaxScore : undefined;
  const rawBreakdown = hasOwn(raw, 'topicBreakdown') ? raw.topicBreakdown : undefined;
  const rawItems = hasOwn(raw, 'items') ? raw.items : undefined;

  if (
    !isValidSafeId(sessionId) ||
    !isValidSafeId(presetId) ||
    !isNonEmptyString(titleTh) ||
    !isValidIsoTimestamp(completedAt) ||
    !isPositiveFinite(durationSec) ||
    !isNonNegFinite(timeSpentSec) ||
    !isNonNegFinite(score) ||
    !isNonNegFinite(maxScore) ||
    score > maxScore ||
    !isNonNegFinite(mcqScore) ||
    !isNonNegFinite(mcqMaxScore) ||
    mcqScore > mcqMaxScore ||
    !isNonNegFinite(numericScore) ||
    !isNonNegFinite(numericMaxScore) ||
    numericScore > numericMaxScore ||
    !isPlainObject(rawBreakdown) ||
    !Array.isArray(rawItems)
  ) {
    return { ok: false, messageTh: `ข้อมูลในฟิลด์ mockExamHistory[${idx}] ไม่ถูกต้อง` };
  }

  if (
    examSetChoice !== undefined &&
    (typeof examSetChoice !== 'string' || !VALID_EXAM_SET_CHOICES.has(examSetChoice))
  ) {
    return {
      ok: false,
      messageTh: `ข้อมูล examSetChoice ใน mockExamHistory[${idx}] ไม่ถูกต้อง`,
    };
  }

  const topicBreakdown: Partial<Record<TopicId, MockTopicBreakdownEntry>> = {};
  for (const key of Object.keys(rawBreakdown)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    if (!isValidTopicId(key)) {
      return {
        ok: false,
        messageTh: `รหัสบทเรียน "${key}" ใน mockExamHistory[${idx}].topicBreakdown ไม่ถูกต้อง`,
      };
    }
    const entry = rawBreakdown[key];
    if (!isPlainObject(entry)) {
      return {
        ok: false,
        messageTh: `ข้อมูลรายบท "${key}" ใน mockExamHistory[${idx}].topicBreakdown ไม่ถูกต้อง`,
      };
    }
    const correct = hasOwn(entry, 'correct') ? entry.correct : undefined;
    const total = hasOwn(entry, 'total') ? entry.total : undefined;
    const entryScore = hasOwn(entry, 'score') ? entry.score : undefined;
    const entryMax = hasOwn(entry, 'maxScore') ? entry.maxScore : undefined;

    if (
      !isNonNegInt(correct) ||
      !isNonNegInt(total) ||
      correct > total ||
      !isNonNegFinite(entryScore) ||
      !isNonNegFinite(entryMax) ||
      entryScore > entryMax
    ) {
      return {
        ok: false,
        messageTh: `ข้อมูลรายบท "${key}" ใน mockExamHistory[${idx}].topicBreakdown ไม่ถูกต้อง`,
      };
    }

    setSafeProp(topicBreakdown as Record<string, MockTopicBreakdownEntry>, key, {
      correct,
      total,
      score: entryScore,
      maxScore: entryMax,
    });
  }

  const items: MockExamResultItem[] = [];
  for (let i = 0; i < rawItems.length; i += 1) {
    const rawItem = rawItems[i];
    if (!isPlainObject(rawItem)) {
      return {
        ok: false,
        messageTh: `ข้อมูลข้อสอบ mockExamHistory[${idx}].items[${i}] ไม่ถูกต้อง`,
      };
    }
    const questionId = hasOwn(rawItem, 'questionId') ? rawItem.questionId : undefined;
    const topicId = hasOwn(rawItem, 'topicId') ? rawItem.topicId : undefined;
    const userAnswerRaw = hasOwn(rawItem, 'userAnswerRaw') ? rawItem.userAnswerRaw : undefined;
    const isCorrect = hasOwn(rawItem, 'isCorrect') ? rawItem.isCorrect : undefined;
    const flagged = hasOwn(rawItem, 'flagged') ? rawItem.flagged : undefined;
    const earnedPoints = hasOwn(rawItem, 'earnedPoints') ? rawItem.earnedPoints : undefined;
    const maxPoints = hasOwn(rawItem, 'maxPoints') ? rawItem.maxPoints : undefined;

    if (
      !isValidSafeId(questionId) ||
      !isValidTopicId(topicId) ||
      typeof userAnswerRaw !== 'string' ||
      typeof isCorrect !== 'boolean' ||
      typeof flagged !== 'boolean' ||
      !isNonNegFinite(earnedPoints) ||
      !isNonNegFinite(maxPoints) ||
      earnedPoints > maxPoints
    ) {
      return {
        ok: false,
        messageTh: `ข้อมูลข้อสอบ mockExamHistory[${idx}].items[${i}] ไม่ถูกต้อง`,
      };
    }

    items.push({
      questionId,
      topicId,
      userAnswerRaw,
      isCorrect,
      flagged,
      earnedPoints,
      maxPoints,
    });
  }

  const clean: MockExamResult = {
    sessionId,
    presetId,
    titleTh,
    completedAt,
    durationSec,
    timeSpentSec,
    score,
    maxScore,
    mcqScore,
    mcqMaxScore,
    numericScore,
    numericMaxScore,
    topicBreakdown,
    items,
  };
  if (examSetChoice !== undefined) {
    clean.examSetChoice = examSetChoice as '1' | '2';
  }

  return { ok: true, value: clean };
}

function dedupeSortCapHistory(entries: readonly MockExamResult[]): MockExamResult[] {
  const bySession = new Map<string, MockExamResult>();
  for (const entry of entries) {
    const existing = bySession.get(entry.sessionId);
    if (!existing || Date.parse(entry.completedAt) >= Date.parse(existing.completedAt)) {
      bySession.set(entry.sessionId, entry);
    }
  }
  return Array.from(bySession.values())
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))
    .slice(0, MAX_MOCK_EXAM_HISTORY);
}

/** Synchronizes `bookmarkedQuestions` array with `questionAttempts[qid].bookmarked` in-place on a freshly constructed store. */
function syncQuestionBookmarks(store: UserProgressStoreV1): void {
  const bookmarkedSet = new Set<string>(store.bookmarkedQuestions);

  for (const qid of Object.keys(store.questionAttempts)) {
    const rec = store.questionAttempts[qid]!;
    if (rec.bookmarked) {
      bookmarkedSet.add(qid);
    } else if (bookmarkedSet.has(qid)) {
      rec.bookmarked = true;
    }
  }

  store.bookmarkedQuestions = Array.from(bookmarkedSet);
}

/**
 * Strictly validates every field of an unknown value against `UserProgressStoreV1`,
 * stripping unknown/prototype-pollution keys and returning a brand-new sanitized deep copy.
 */
export function validateAndSanitizeStoreV1(input: unknown): StoreValidationResult {
  if (!isPlainObject(input)) {
    return {
      ok: false,
      errorCode: 'INVALID_SCHEMA',
      messageTh: 'โครงสร้างไฟล์ข้อมูลความก้าวหน้าไม่ถูกต้อง',
    };
  }

  if (
    !hasOwn(input, 'schemaVersion') ||
    typeof input.schemaVersion !== 'number' ||
    !Number.isInteger(input.schemaVersion)
  ) {
    return {
      ok: false,
      errorCode: 'INVALID_SCHEMA',
      messageTh: 'โครงสร้างไฟล์ข้อมูลความก้าวหน้าไม่ถูกต้อง (ไม่พบ schemaVersion)',
    };
  }

  if (input.schemaVersion !== 1) {
    return {
      ok: false,
      errorCode: 'UNSUPPORTED_VERSION',
      messageTh: `ไม่รองรับเวอร์ชันข้อมูล ${input.schemaVersion} (รองรับเฉพาะเวอร์ชัน 1)`,
    };
  }

  const updatedAt = hasOwn(input, 'updatedAt') ? input.updatedAt : undefined;
  if (!isValidIsoTimestamp(updatedAt)) {
    return {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
      messageTh: 'ข้อมูลในฟิลด์ updatedAt ไม่ถูกต้อง',
    };
  }

  const activeTrack = hasOwn(input, 'activeTrack') ? input.activeTrack : undefined;
  if (!isValidExamTrackId(activeTrack)) {
    return {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
      messageTh: 'ข้อมูลในฟิลด์ activeTrack ไม่ถูกต้อง',
    };
  }

  const completedSubtopics = validateStringIdArray(
    hasOwn(input, 'completedSubtopics') ? input.completedSubtopics : undefined,
    'completedSubtopics',
  );
  if (!completedSubtopics.ok) {
    return { ok: false, errorCode: 'VALIDATION_ERROR', messageTh: completedSubtopics.messageTh };
  }

  const bookmarkedSubtopics = validateStringIdArray(
    hasOwn(input, 'bookmarkedSubtopics') ? input.bookmarkedSubtopics : undefined,
    'bookmarkedSubtopics',
  );
  if (!bookmarkedSubtopics.ok) {
    return { ok: false, errorCode: 'VALIDATION_ERROR', messageTh: bookmarkedSubtopics.messageTh };
  }

  const bookmarkedQuestions = validateStringIdArray(
    hasOwn(input, 'bookmarkedQuestions') ? input.bookmarkedQuestions : undefined,
    'bookmarkedQuestions',
  );
  if (!bookmarkedQuestions.ok) {
    return { ok: false, errorCode: 'VALIDATION_ERROR', messageTh: bookmarkedQuestions.messageTh };
  }

  const pinnedFormulaIds = validateStringIdArray(
    hasOwn(input, 'pinnedFormulaIds') ? input.pinnedFormulaIds : undefined,
    'pinnedFormulaIds',
  );
  if (!pinnedFormulaIds.ok) {
    return { ok: false, errorCode: 'VALIDATION_ERROR', messageTh: pinnedFormulaIds.messageTh };
  }

  const conceptCheckSolved = validateStringIdArray(
    hasOwn(input, 'conceptCheckSolved') ? input.conceptCheckSolved : undefined,
    'conceptCheckSolved',
  );
  if (!conceptCheckSolved.ok) {
    return { ok: false, errorCode: 'VALIDATION_ERROR', messageTh: conceptCheckSolved.messageTh };
  }

  const rawAttempts = hasOwn(input, 'questionAttempts') ? input.questionAttempts : undefined;
  if (!isPlainObject(rawAttempts)) {
    return {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
      messageTh: 'ข้อมูลในฟิลด์ questionAttempts ไม่ถูกต้อง',
    };
  }
  const questionAttempts: Record<string, QuestionAttemptRecord> = {};
  for (const key of Object.keys(rawAttempts)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    const res = validateQuestionAttemptRecord(key, rawAttempts[key]);
    if (!res.ok) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', messageTh: res.messageTh };
    }
    setSafeProp(questionAttempts, key, res.value);
  }

  const rawMistakes = hasOwn(input, 'mistakeNotebook') ? input.mistakeNotebook : undefined;
  if (!isPlainObject(rawMistakes)) {
    return {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
      messageTh: 'ข้อมูลในฟิลด์ mistakeNotebook ไม่ถูกต้อง',
    };
  }
  const mistakeNotebook: Record<string, MistakeEntry> = {};
  for (const key of Object.keys(rawMistakes)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    const res = validateMistakeEntry(key, rawMistakes[key]);
    if (!res.ok) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', messageTh: res.messageTh };
    }
    setSafeProp(mistakeNotebook, key, res.value);
  }

  const rawFlashcards = hasOwn(input, 'flashcardProgress') ? input.flashcardProgress : undefined;
  if (!isPlainObject(rawFlashcards)) {
    return {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
      messageTh: 'ข้อมูลในฟิลด์ flashcardProgress ไม่ถูกต้อง',
    };
  }
  const flashcardProgress: Record<string, FlashcardProgressRecord> = {};
  for (const key of Object.keys(rawFlashcards)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    const res = validateFlashcardRecord(key, rawFlashcards[key]);
    if (!res.ok) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', messageTh: res.messageTh };
    }
    setSafeProp(flashcardProgress, key, res.value);
  }

  const activeMockRes = validateActiveMockExam(
    hasOwn(input, 'activeMockExam') ? input.activeMockExam : undefined,
  );
  if (!activeMockRes.ok) {
    return { ok: false, errorCode: 'VALIDATION_ERROR', messageTh: activeMockRes.messageTh };
  }

  const rawHistory = hasOwn(input, 'mockExamHistory') ? input.mockExamHistory : undefined;
  if (!Array.isArray(rawHistory)) {
    return {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
      messageTh: 'ข้อมูลในฟิลด์ mockExamHistory ไม่ถูกต้อง',
    };
  }
  const parsedHistory: MockExamResult[] = [];
  for (let i = 0; i < rawHistory.length; i += 1) {
    const res = validateMockExamResult(rawHistory[i], i);
    if (!res.ok) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', messageTh: res.messageTh };
    }
    parsedHistory.push(res.value);
  }

  const store: UserProgressStoreV1 = {
    schemaVersion: 1,
    updatedAt,
    activeTrack,
    completedSubtopics: completedSubtopics.value,
    bookmarkedSubtopics: bookmarkedSubtopics.value,
    bookmarkedQuestions: bookmarkedQuestions.value,
    pinnedFormulaIds: pinnedFormulaIds.value,
    conceptCheckSolved: conceptCheckSolved.value,
    questionAttempts,
    mistakeNotebook,
    flashcardProgress,
    activeMockExam: activeMockRes.value,
    mockExamHistory: dedupeSortCapHistory(parsedHistory),
  };

  syncQuestionBookmarks(store);
  return { ok: true, store };
}

function cloneAttemptRecord(rec: QuestionAttemptRecord): QuestionAttemptRecord {
  const out: QuestionAttemptRecord = {
    questionId: rec.questionId,
    attempts: rec.attempts,
    correctCount: rec.correctCount,
    lastStatus: rec.lastStatus,
    lastAnswerRaw: rec.lastAnswerRaw,
    hintsUsedLast: rec.hintsUsedLast,
    bookmarked: rec.bookmarked,
    updatedAt: rec.updatedAt,
  };
  if (rec.confidence !== undefined) out.confidence = rec.confidence;
  return out;
}

function cloneMistakeEntry(entry: MistakeEntry): MistakeEntry {
  const out: MistakeEntry = {
    questionId: entry.questionId,
    topicId: entry.topicId,
    wrongCount: entry.wrongCount,
    lastWrongAnswer: entry.lastWrongAnswer,
    lastWrongAt: entry.lastWrongAt,
    resolved: entry.resolved,
  };
  if (entry.resolved && entry.resolvedAt !== undefined) out.resolvedAt = entry.resolvedAt;
  return out;
}

function cloneFlashcardRecord(rec: FlashcardProgressRecord): FlashcardProgressRecord {
  return {
    cardId: rec.cardId,
    rating: rec.rating,
    reviewCount: rec.reviewCount,
    lastReviewedAt: rec.lastReviewedAt,
  };
}

export function cloneActiveMockExam(state: ActiveMockExamState | null): ActiveMockExamState | null {
  if (state === null) return null;
  const answers: Record<string, string> = {};
  for (const key of Object.keys(state.answers)) {
    if (!FORBIDDEN_KEYS.has(key)) {
      setSafeProp(answers, key, state.answers[key]!);
    }
  }
  const out: ActiveMockExamState = {
    sessionId: state.sessionId,
    presetId: state.presetId,
    titleTh: state.titleTh,
    questionIds: state.questionIds.slice(),
    answers,
    flaggedIds: state.flaggedIds.slice(),
    currentIndex: state.currentIndex,
    durationSec: state.durationSec,
    startedAt: state.startedAt,
    targetEndMs: state.targetEndMs,
    paused: state.paused,
  };
  if (state.examSetChoice !== undefined) out.examSetChoice = state.examSetChoice;
  if (state.remainingSecAtPause !== undefined) {
    out.remainingSecAtPause = state.remainingSecAtPause;
  }
  return out;
}

export function cloneMockExamResult(result: MockExamResult): MockExamResult {
  const breakdown: Partial<Record<TopicId, MockTopicBreakdownEntry>> = {};
  for (const key of Object.keys(result.topicBreakdown)) {
    if (!FORBIDDEN_KEYS.has(key) && isValidTopicId(key)) {
      const entry = result.topicBreakdown[key];
      if (entry) {
        setSafeProp(breakdown as Record<string, MockTopicBreakdownEntry>, key, {
          correct: entry.correct,
          total: entry.total,
          score: entry.score,
          maxScore: entry.maxScore,
        });
      }
    }
  }
  const out: MockExamResult = {
    sessionId: result.sessionId,
    presetId: result.presetId,
    titleTh: result.titleTh,
    completedAt: result.completedAt,
    durationSec: result.durationSec,
    timeSpentSec: result.timeSpentSec,
    score: result.score,
    maxScore: result.maxScore,
    mcqScore: result.mcqScore,
    mcqMaxScore: result.mcqMaxScore,
    numericScore: result.numericScore,
    numericMaxScore: result.numericMaxScore,
    topicBreakdown: breakdown,
    items: result.items.map((item) => ({
      questionId: item.questionId,
      topicId: item.topicId,
      userAnswerRaw: item.userAnswerRaw,
      isCorrect: item.isCorrect,
      flagged: item.flagged,
      earnedPoints: item.earnedPoints,
      maxPoints: item.maxPoints,
    })),
  };
  if (result.examSetChoice !== undefined) out.examSetChoice = result.examSetChoice;
  return out;
}

function projectCanonicalStore(store: UserProgressStoreV1): UserProgressStoreV1 {
  const questionAttempts: Record<string, QuestionAttemptRecord> = {};
  for (const key of Object.keys(store.questionAttempts)) {
    if (!FORBIDDEN_KEYS.has(key)) {
      setSafeProp(questionAttempts, key, cloneAttemptRecord(store.questionAttempts[key]!));
    }
  }

  const mistakeNotebook: Record<string, MistakeEntry> = {};
  for (const key of Object.keys(store.mistakeNotebook)) {
    if (!FORBIDDEN_KEYS.has(key)) {
      setSafeProp(mistakeNotebook, key, cloneMistakeEntry(store.mistakeNotebook[key]!));
    }
  }

  const flashcardProgress: Record<string, FlashcardProgressRecord> = {};
  for (const key of Object.keys(store.flashcardProgress)) {
    if (!FORBIDDEN_KEYS.has(key)) {
      setSafeProp(flashcardProgress, key, cloneFlashcardRecord(store.flashcardProgress[key]!));
    }
  }

  const out: UserProgressStoreV1 = {
    schemaVersion: 1,
    updatedAt: store.updatedAt,
    activeTrack: store.activeTrack,
    completedSubtopics: Array.from(new Set(store.completedSubtopics)),
    bookmarkedSubtopics: Array.from(new Set(store.bookmarkedSubtopics)),
    bookmarkedQuestions: Array.from(new Set(store.bookmarkedQuestions)),
    pinnedFormulaIds: Array.from(new Set(store.pinnedFormulaIds)),
    conceptCheckSolved: Array.from(new Set(store.conceptCheckSolved)),
    questionAttempts,
    mistakeNotebook,
    flashcardProgress,
    activeMockExam: cloneActiveMockExam(store.activeMockExam),
    mockExamHistory: dedupeSortCapHistory(store.mockExamHistory.map(cloneMockExamResult)),
  };

  syncQuestionBookmarks(out);
  return out;
}

/** Exports a canonical, prototype-safe, 50-history-capped JSON backup string. */
export function exportProgressJson(store: UserProgressStoreV1): string {
  return JSON.stringify(projectCanonicalStore(store), null, 2);
}

/** Formats a deterministic export filename (`thai-math-progress-YYYY-MM-DD.json`). */
export function createExportFilename(date: Date = new Date()): string {
  const isoDate = date.toISOString().slice(0, 10);
  return `thai-math-progress-${isoDate}.json`;
}

function unionStringArrays(base: readonly string[], incoming: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of base) {
    if (!FORBIDDEN_KEYS.has(s) && !seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
  }
  for (const s of incoming) {
    if (!FORBIDDEN_KEYS.has(s) && !seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
  }
  return out;
}

function latestIso(timestamps: readonly (string | undefined)[]): string {
  let bestIso = new Date().toISOString();
  let bestMs = Number.NEGATIVE_INFINITY;

  for (const ts of timestamps) {
    if (!ts) continue;
    const ms = Date.parse(ts);
    if (!Number.isNaN(ms) && ms >= bestMs) {
      bestMs = ms;
      bestIso = ts;
    }
  }
  return bestIso;
}

function effectiveMistakeMs(entry: MistakeEntry): number {
  const wrongMs = Date.parse(entry.lastWrongAt);
  const resolvedMs =
    entry.resolved === true && entry.resolvedAt !== undefined
      ? Date.parse(entry.resolvedAt)
      : Number.NEGATIVE_INFINITY;
  return Math.max(wrongMs, resolvedMs);
}

function mergeStores(
  currentStore: UserProgressStoreV1,
  incoming: UserProgressStoreV1,
  nowIso?: string,
): UserProgressStoreV1 {
  const currentMs = Date.parse(currentStore.updatedAt);
  const incomingMs = Date.parse(incoming.updatedAt);

  const activeTrack: ExamTrackId =
    incomingMs >= currentMs ? incoming.activeTrack : currentStore.activeTrack;

  const completedSubtopics = unionStringArrays(
    currentStore.completedSubtopics,
    incoming.completedSubtopics,
  );
  const bookmarkedSubtopics = unionStringArrays(
    currentStore.bookmarkedSubtopics,
    incoming.bookmarkedSubtopics,
  );
  const bookmarkedQuestions = unionStringArrays(
    currentStore.bookmarkedQuestions,
    incoming.bookmarkedQuestions,
  );
  const pinnedFormulaIds = unionStringArrays(
    currentStore.pinnedFormulaIds,
    incoming.pinnedFormulaIds,
  );
  const conceptCheckSolved = unionStringArrays(
    currentStore.conceptCheckSolved,
    incoming.conceptCheckSolved,
  );

  // Merge questionAttempts (latest updatedAt wins; ties favor incoming)
  const questionAttempts: Record<string, QuestionAttemptRecord> = {};
  const allAttemptKeys = new Set<string>([
    ...Object.keys(currentStore.questionAttempts),
    ...Object.keys(incoming.questionAttempts),
  ]);
  for (const key of allAttemptKeys) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    const cur = hasOwn(currentStore.questionAttempts, key)
      ? currentStore.questionAttempts[key]
      : undefined;
    const inc = hasOwn(incoming.questionAttempts, key)
      ? incoming.questionAttempts[key]
      : undefined;

    if (cur && inc) {
      const winner =
        Date.parse(inc.updatedAt) >= Date.parse(cur.updatedAt) ? inc : cur;
      setSafeProp(questionAttempts, key, cloneAttemptRecord(winner));
    } else if (inc) {
      setSafeProp(questionAttempts, key, cloneAttemptRecord(inc));
    } else if (cur) {
      setSafeProp(questionAttempts, key, cloneAttemptRecord(cur));
    }
  }

  // Merge mistakeNotebook (latest of lastWrongAt / resolvedAt wins; ties favor incoming)
  const mistakeNotebook: Record<string, MistakeEntry> = {};
  const allMistakeKeys = new Set<string>([
    ...Object.keys(currentStore.mistakeNotebook),
    ...Object.keys(incoming.mistakeNotebook),
  ]);
  for (const key of allMistakeKeys) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    const cur = hasOwn(currentStore.mistakeNotebook, key)
      ? currentStore.mistakeNotebook[key]
      : undefined;
    const inc = hasOwn(incoming.mistakeNotebook, key)
      ? incoming.mistakeNotebook[key]
      : undefined;

    if (cur && inc) {
      const winner = effectiveMistakeMs(inc) >= effectiveMistakeMs(cur) ? inc : cur;
      setSafeProp(mistakeNotebook, key, cloneMistakeEntry(winner));
    } else if (inc) {
      setSafeProp(mistakeNotebook, key, cloneMistakeEntry(inc));
    } else if (cur) {
      setSafeProp(mistakeNotebook, key, cloneMistakeEntry(cur));
    }
  }

  // Merge flashcardProgress (latest lastReviewedAt wins; ties favor incoming)
  const flashcardProgress: Record<string, FlashcardProgressRecord> = {};
  const allCardKeys = new Set<string>([
    ...Object.keys(currentStore.flashcardProgress),
    ...Object.keys(incoming.flashcardProgress),
  ]);
  for (const key of allCardKeys) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    const cur = hasOwn(currentStore.flashcardProgress, key)
      ? currentStore.flashcardProgress[key]
      : undefined;
    const inc = hasOwn(incoming.flashcardProgress, key)
      ? incoming.flashcardProgress[key]
      : undefined;

    if (cur && inc) {
      const winner =
        Date.parse(inc.lastReviewedAt) >= Date.parse(cur.lastReviewedAt) ? inc : cur;
      setSafeProp(flashcardProgress, key, cloneFlashcardRecord(winner));
    } else if (inc) {
      setSafeProp(flashcardProgress, key, cloneFlashcardRecord(inc));
    } else if (cur) {
      setSafeProp(flashcardProgress, key, cloneFlashcardRecord(cur));
    }
  }

  // Merge activeMockExam (if both exist, newer startedAt wins)
  let activeMockExam: ActiveMockExamState | null = null;
  if (currentStore.activeMockExam && incoming.activeMockExam) {
    const curStart = Date.parse(currentStore.activeMockExam.startedAt);
    const incStart = Date.parse(incoming.activeMockExam.startedAt);
    activeMockExam = cloneActiveMockExam(
      incStart >= curStart ? incoming.activeMockExam : currentStore.activeMockExam,
    );
  } else if (incoming.activeMockExam) {
    activeMockExam = cloneActiveMockExam(incoming.activeMockExam);
  } else if (currentStore.activeMockExam) {
    activeMockExam = cloneActiveMockExam(currentStore.activeMockExam);
  }

  // Merge mockExamHistory (dedupe by sessionId keeping newest completedAt, sort newest-first, cap at 50)
  const combinedHistory = [
    ...currentStore.mockExamHistory.map(cloneMockExamResult),
    ...incoming.mockExamHistory.map(cloneMockExamResult),
  ];
  const mockExamHistory = dedupeSortCapHistory(combinedHistory);

  const merged: UserProgressStoreV1 = {
    schemaVersion: 1,
    updatedAt: latestIso([currentStore.updatedAt, incoming.updatedAt, nowIso]),
    activeTrack,
    completedSubtopics,
    bookmarkedSubtopics,
    bookmarkedQuestions,
    pinnedFormulaIds,
    conceptCheckSolved,
    questionAttempts,
    mistakeNotebook,
    flashcardProgress,
    activeMockExam,
    mockExamHistory,
  };

  syncQuestionBookmarks(merged);
  return merged;
}

/**
 * Strictly parses, validates, sanitizes, and imports a JSON progress backup in `'replace'` or `'merge'` mode.
 * Never mutates `currentStore`; returns typed Thai error messages across all 4 `ImportErrorCode`s on failure.
 */
export function importProgressJson(
  rawText: string,
  currentStore: UserProgressStoreV1,
  mode: ImportMode,
  nowIso?: string,
): ImportResult {
  if (typeof rawText !== 'string' || rawText.trim().length === 0) {
    return {
      ok: false,
      errorCode: 'INVALID_JSON',
      messageTh: 'ไฟล์หรือข้อความไม่ใช่รูปแบบ JSON ที่ถูกต้อง',
    };
  }

  if (
    rawText.length > MAX_IMPORT_BYTES ||
    (rawText.length * 3 > MAX_IMPORT_BYTES &&
      new TextEncoder().encode(rawText).byteLength > MAX_IMPORT_BYTES)
  ) {
    return {
      ok: false,
      errorCode: 'VALIDATION_ERROR',
      messageTh: 'ไฟล์ข้อมูลมีขนาดใหญ่เกินกว่าที่ระบบรองรับ',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      errorCode: 'INVALID_JSON',
      messageTh: 'ไฟล์หรือข้อความไม่ใช่รูปแบบ JSON ที่ถูกต้อง',
    };
  }

  const validated = validateAndSanitizeStoreV1(parsed);
  if (!validated.ok) {
    return {
      ok: false,
      errorCode: validated.errorCode,
      messageTh: validated.messageTh,
    };
  }

  if (mode === 'replace') {
    return {
      ok: true,
      mode: 'replace',
      store: validated.store,
      messageTh: 'นำเข้าข้อมูลความก้าวหน้าสำเร็จ (แทนที่ข้อมูลเดิม)',
    };
  }

  const merged = mergeStores(currentStore, validated.store, nowIso);
  return {
    ok: true,
    mode: 'merge',
    store: merged,
    messageTh: 'นำเข้าและผสานข้อมูลความก้าวหน้าสำเร็จ',
  };
}
