import type {
  LoadStoreResult,
  SaveStoreResult,
  StorageWarning,
  UserProgressStoreV1,
} from '../types';
import {
  hasOwn,
  isPlainObject,
  isValidExamTrackId,
  isValidIsoTimestamp,
  validateAndSanitizeStoreV1,
} from './exportImport';

/** Canonical localStorage key for MathCraft TH user progress (schema v1). */
export const PROGRESS_STORAGE_KEY = 'thai_math_sme_progress_v1';

/** Backup key storing raw unparseable or future-version payloads prior to recovery. */
export const CORRUPT_BACKUP_KEY = 'thai_math_sme_corrupt_backup';

/** Currently supported schema version. */
export const CURRENT_SCHEMA_VERSION = 1 as const;

/** Minimal injectable storage interface compatible with `window.localStorage` and unit test mocks. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const STORAGE_UNAVAILABLE_WARNING: StorageWarning = {
  code: 'STORAGE_UNAVAILABLE',
  messageTh: 'ไม่สามารถบันทึกลงเบราว์เซอร์ได้ กำลังใช้งานแบบชั่วคราว',
};

const QUOTA_EXCEEDED_WARNING: StorageWarning = {
  code: 'QUOTA_EXCEEDED',
  messageTh:
    'พื้นที่จัดเก็บของเบราว์เซอร์เต็ม ไม่สามารถบันทึกลงเบราว์เซอร์ได้ กำลังใช้งานแบบชั่วคราว (แนะนำให้ส่งออกไฟล์สำรอง JSON)',
};

const CORRUPT_RECOVERED_WARNING: StorageWarning = {
  code: 'CORRUPT_RECOVERED',
  messageTh:
    'ตรวจพบข้อมูลความก้าวหน้าที่เสียหาย ระบบได้สำรองข้อมูลเดิมและรีเซ็ตเป็นค่าเริ่มต้นเรียบร้อยแล้ว',
};

/** Creates a brand-new, unshared default `UserProgressStoreV1` instance. */
export function createDefaultProgressStore(
  nowIso: string = new Date().toISOString(),
): UserProgressStoreV1 {
  return {
    schemaVersion: 1,
    updatedAt: nowIso,
    activeTrack: 'a-level-math1',
    completedSubtopics: [],
    bookmarkedSubtopics: [],
    bookmarkedQuestions: [],
    pinnedFormulaIds: [],
    conceptCheckSolved: [],
    questionAttempts: {},
    mistakeNotebook: {},
    flashcardProgress: {},
    activeMockExam: null,
    mockExamHistory: [],
  };
}

/** Safely resolves injected storage or `globalThis.localStorage` without ever throwing `SecurityError`. */
function resolveStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage === null) {
    return null;
  }
  if (storage !== undefined) {
    if (
      typeof storage.getItem === 'function' &&
      typeof storage.setItem === 'function' &&
      typeof storage.removeItem === 'function'
    ) {
      return storage;
    }
    return null;
  }

  try {
    const ls = globalThis.localStorage;
    if (
      ls &&
      typeof ls.getItem === 'function' &&
      typeof ls.setItem === 'function' &&
      typeof ls.removeItem === 'function'
    ) {
      return ls;
    }
    return null;
  } catch {
    return null;
  }
}

function isQuotaExceededError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) return false;
  const e = err as { name?: unknown; code?: unknown };
  return (
    e.name === 'QuotaExceededError' ||
    e.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    e.code === 22 ||
    e.code === 1014
  );
}

function safeBackupCorrupt(storage: StorageLike, raw: string): void {
  try {
    storage.setItem(CORRUPT_BACKUP_KEY, raw);
  } catch {
    // Best-effort backup; never crash recovery
  }
}

function safeWriteStore(storage: StorageLike, store: UserProgressStoreV1): void {
  try {
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Best-effort persistence during recovery
  }
}

const LEGACY_PROGRESS_KEYS: readonly string[] = [
  'completedSubtopics',
  'bookmarkedSubtopics',
  'bookmarkedQuestions',
  'pinnedFormulaIds',
  'conceptCheckSolved',
  'questionAttempts',
  'mistakeNotebook',
  'flashcardProgress',
  'activeMockExam',
  'mockExamHistory',
  'activeTrack',
];

function hasLegacyProgressKey(obj: Record<string, unknown>): boolean {
  return LEGACY_PROGRESS_KEYS.some((key) => hasOwn(obj, key));
}

/** Deterministic migration hook from legacy `schemaVersion: 0` or unversioned payloads to canonical v1. */
function migrateV0ToV1(
  rawObj: Record<string, unknown>,
  nowIso: string,
): UserProgressStoreV1 | null {
  const candidate: Record<string, unknown> = {
    schemaVersion: 1,
    updatedAt:
      hasOwn(rawObj, 'updatedAt') && isValidIsoTimestamp(rawObj.updatedAt)
        ? rawObj.updatedAt
        : nowIso,
    activeTrack:
      hasOwn(rawObj, 'activeTrack') && isValidExamTrackId(rawObj.activeTrack)
        ? rawObj.activeTrack
        : 'a-level-math1',
    completedSubtopics: hasOwn(rawObj, 'completedSubtopics') ? rawObj.completedSubtopics : [],
    bookmarkedSubtopics: hasOwn(rawObj, 'bookmarkedSubtopics') ? rawObj.bookmarkedSubtopics : [],
    bookmarkedQuestions: hasOwn(rawObj, 'bookmarkedQuestions') ? rawObj.bookmarkedQuestions : [],
    pinnedFormulaIds: hasOwn(rawObj, 'pinnedFormulaIds') ? rawObj.pinnedFormulaIds : [],
    conceptCheckSolved: hasOwn(rawObj, 'conceptCheckSolved') ? rawObj.conceptCheckSolved : [],
    questionAttempts: hasOwn(rawObj, 'questionAttempts') ? rawObj.questionAttempts : {},
    mistakeNotebook: hasOwn(rawObj, 'mistakeNotebook') ? rawObj.mistakeNotebook : {},
    flashcardProgress: hasOwn(rawObj, 'flashcardProgress') ? rawObj.flashcardProgress : {},
    activeMockExam: hasOwn(rawObj, 'activeMockExam') ? rawObj.activeMockExam : null,
    mockExamHistory: hasOwn(rawObj, 'mockExamHistory') ? rawObj.mockExamHistory : [],
  };

  const validated = validateAndSanitizeStoreV1(candidate);
  return validated.ok ? validated.store : null;
}

/**
 * Defensively loads persisted progress from `localStorage` (or injected `StorageLike`).
 * Never throws: corrupt JSON, invalid v1 structures, future schema versions, and blocked storage
 * all degrade gracefully with backup + non-blocking `StorageWarning`.
 */
export function loadProgressStore(
  storage?: StorageLike | null,
  nowIso: string = new Date().toISOString(),
): LoadStoreResult {
  const resolved = resolveStorage(storage);
  if (!resolved) {
    return {
      store: createDefaultProgressStore(nowIso),
      warning: { ...STORAGE_UNAVAILABLE_WARNING },
    };
  }

  let raw: string | null;
  try {
    raw = resolved.getItem(PROGRESS_STORAGE_KEY);
  } catch {
    return {
      store: createDefaultProgressStore(nowIso),
      warning: { ...STORAGE_UNAVAILABLE_WARNING },
    };
  }

  // Clean first visit
  if (raw === null) {
    return {
      store: createDefaultProgressStore(nowIso),
      warning: null,
    };
  }

  const recoverCorrupt = (): LoadStoreResult => {
    safeBackupCorrupt(resolved, raw);
    const fresh = createDefaultProgressStore(nowIso);
    safeWriteStore(resolved, fresh);
    return {
      store: fresh,
      warning: { ...CORRUPT_RECOVERED_WARNING },
    };
  };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return recoverCorrupt();
  }

  if (!isPlainObject(parsed)) {
    return recoverCorrupt();
  }

  // Legacy unversioned payload (missing schemaVersion) carrying recognized progress fields -> migrate to v1
  if (!hasOwn(parsed, 'schemaVersion')) {
    if (hasLegacyProgressKey(parsed)) {
      const migrated = migrateV0ToV1(parsed, nowIso);
      if (migrated) {
        safeWriteStore(resolved, migrated);
        return { store: migrated, warning: null };
      }
    }
    return recoverCorrupt();
  }

  if (typeof parsed.schemaVersion !== 'number' || !Number.isInteger(parsed.schemaVersion)) {
    return recoverCorrupt();
  }

  // Future schema version: back up raw payload without overwriting main key during read
  if (parsed.schemaVersion > CURRENT_SCHEMA_VERSION) {
    safeBackupCorrupt(resolved, raw);
    return {
      store: createDefaultProgressStore(nowIso),
      warning: {
        code: 'UNSUPPORTED_VERSION',
        messageTh: `ไม่รองรับข้อมูลความก้าวหน้าเวอร์ชัน ${parsed.schemaVersion} (รองรับถึงเวอร์ชัน ${CURRENT_SCHEMA_VERSION}) ระบบได้สำรองข้อมูลเดิมและใช้ค่าเริ่มต้นชั่วคราว`,
      },
    };
  }

  // Older schema version migration hook
  if (parsed.schemaVersion < CURRENT_SCHEMA_VERSION) {
    if (parsed.schemaVersion === 0) {
      const migrated = migrateV0ToV1(parsed, nowIso);
      if (migrated) {
        safeWriteStore(resolved, migrated);
        return { store: migrated, warning: null };
      }
    }
    return recoverCorrupt();
  }

  // Current v1 structural validation
  const validated = validateAndSanitizeStoreV1(parsed);
  if (!validated.ok) {
    return recoverCorrupt();
  }

  return {
    store: validated.store,
    warning: null,
  };
}

/**
 * Safely persists `UserProgressStoreV1` to `localStorage` (or injected `StorageLike`).
 * Never throws — surfaces `QUOTA_EXCEEDED` or `STORAGE_UNAVAILABLE` warnings gracefully.
 */
export function saveProgressStore(
  store: UserProgressStoreV1,
  storage?: StorageLike | null,
): SaveStoreResult {
  const resolved = resolveStorage(storage);
  if (!resolved) {
    return {
      ok: false,
      warning: { ...STORAGE_UNAVAILABLE_WARNING },
    };
  }

  try {
    resolved.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(store));
    return { ok: true, warning: null };
  } catch (err) {
    if (isQuotaExceededError(err)) {
      return {
        ok: false,
        warning: { ...QUOTA_EXCEEDED_WARNING },
      };
    }
    return {
      ok: false,
      warning: { ...STORAGE_UNAVAILABLE_WARNING },
    };
  }
}

/**
 * Resets user progress to fresh defaults while preserving `CORRUPT_BACKUP_KEY` if present.
 */
export function resetProgressStore(
  storage?: StorageLike | null,
  nowIso: string = new Date().toISOString(),
): LoadStoreResult {
  const fresh = createDefaultProgressStore(nowIso);
  const resolved = resolveStorage(storage);
  if (!resolved) {
    return {
      store: fresh,
      warning: { ...STORAGE_UNAVAILABLE_WARNING },
    };
  }

  try {
    resolved.removeItem(PROGRESS_STORAGE_KEY);
  } catch {
    // Ignore removal error and proceed to attempt save
  }

  const saveRes = saveProgressStore(fresh, resolved);
  return {
    store: fresh,
    warning: saveRes.warning,
  };
}
