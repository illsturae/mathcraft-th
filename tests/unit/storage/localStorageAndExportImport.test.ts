import { describe, expect, it } from 'vitest';
import {
  CORRUPT_BACKUP_KEY,
  MAX_IMPORT_BYTES,
  MAX_MOCK_EXAM_HISTORY,
  PROGRESS_STORAGE_KEY,
  createDefaultProgressStore,
  createExportFilename,
  exportProgressJson,
  importProgressJson,
  loadProgressStore,
  resetProgressStore,
  saveProgressStore,
  type StorageLike,
} from '../../../src/storage';
import type { MockExamResult, UserProgressStoreV1 } from '../../../src/types';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike & {
  data: Map<string, string>;
} {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    data,
    getItem(key) {
      return data.has(key) ? data.get(key)! : null;
    },
    setItem(key, value) {
      data.set(key, value);
    },
    removeItem(key) {
      data.delete(key);
    },
  };
}

function makeMockResult(sessionId: string, completedAt: string, score = 70): MockExamResult {
  return {
    sessionId,
    presetId: 'mini-mock',
    titleTh: 'Mini Mock',
    completedAt,
    durationSec: 1800,
    timeSpentSec: 1200,
    score,
    maxScore: 100,
    mcqScore: 55,
    mcqMaxScore: 75,
    numericScore: 15,
    numericMaxScore: 25,
    topicBreakdown: {
      sets: { correct: 3, total: 4, score: 9, maxScore: 12 },
    },
    items: [
      {
        questionId: 'q-sets-1',
        topicId: 'sets',
        userAnswerRaw: '1',
        isCorrect: true,
        flagged: false,
        earnedPoints: 3,
        maxPoints: 3,
      },
    ],
  };
}

function deepFreeze<T>(obj: T): T {
  if (obj && typeof obj === 'object') {
    Object.freeze(obj);
    for (const val of Object.values(obj as Record<string, unknown>)) {
      deepFreeze(val);
    }
  }
  return obj;
}

describe('localStorageAdapter (F07)', () => {
  it('returns fresh unshared defaults on first visit and round-trips full populated store', () => {
    const s1 = createDefaultProgressStore('2026-12-13T10:00:00.000Z');
    const s2 = createDefaultProgressStore('2026-12-13T10:00:00.000Z');
    expect(s1).toEqual(s2);
    expect(s1.completedSubtopics).not.toBe(s2.completedSubtopics);
    expect(s1.questionAttempts).not.toBe(s2.questionAttempts);

    const mem = createMemoryStorage();
    const firstLoad = loadProgressStore(mem, '2026-12-13T10:00:00.000Z');
    expect(firstLoad.warning).toBeNull();
    expect(firstLoad.store.schemaVersion).toBe(1);
    expect(firstLoad.store.activeTrack).toBe('a-level-math1');

    const populated: UserProgressStoreV1 = {
      ...s1,
      activeTrack: 'a-level-math2',
      completedSubtopics: ['sets-operations'],
      bookmarkedQuestions: ['q-1'],
      pinnedFormulaIds: ['f-1'],
      questionAttempts: {
        'q-1': {
          questionId: 'q-1',
          attempts: 2,
          correctCount: 1,
          lastStatus: 'correct',
          lastAnswerRaw: '25',
          hintsUsedLast: 1,
          confidence: 'high',
          bookmarked: true,
          updatedAt: '2026-12-13T10:05:00.000Z',
        },
      },
      mockExamHistory: [makeMockResult('sess-1', '2026-12-13T10:10:00.000Z')],
    };

    const saveRes = saveProgressStore(populated, mem);
    expect(saveRes).toEqual({ ok: true, warning: null });
    expect(mem.data.has(PROGRESS_STORAGE_KEY)).toBe(true);

    const reload = loadProgressStore(mem, '2026-12-13T10:15:00.000Z');
    expect(reload.warning).toBeNull();
    expect(reload.store).toEqual(populated);
  });

  it('recovers corrupt JSON and invalid v1 shapes with backup to CORRUPT_BACKUP_KEY', () => {
    const corruptPayloads = [
      '{broken json',
      '',
      'null',
      '[]',
      '"hello"',
      '42',
      JSON.stringify({ schemaVersion: 1 }), // missing required v1 fields
      JSON.stringify({ ...createDefaultProgressStore(), completedSubtopics: 'not-an-array' }),
    ];

    for (const raw of corruptPayloads) {
      const mem = createMemoryStorage({ [PROGRESS_STORAGE_KEY]: raw });
      const res = loadProgressStore(mem, '2026-12-13T12:00:00.000Z');
      expect(res.warning?.code).toBe('CORRUPT_RECOVERED');
      expect(res.store.schemaVersion).toBe(1);
      expect(mem.getItem(CORRUPT_BACKUP_KEY)).toBe(raw);
      // Main key reset so next reload is clean
      const secondLoad = loadProgressStore(mem, '2026-12-13T12:01:00.000Z');
      expect(secondLoad.warning).toBeNull();
    }
  });

  it('backs up future schema versions (UNSUPPORTED_VERSION) without overwriting main key', () => {
    const futureRaw = JSON.stringify({ schemaVersion: 2, futureField: true });
    const mem = createMemoryStorage({ [PROGRESS_STORAGE_KEY]: futureRaw });
    const res = loadProgressStore(mem, '2026-12-13T12:00:00.000Z');

    expect(res.warning?.code).toBe('UNSUPPORTED_VERSION');
    expect(res.store.schemaVersion).toBe(1);
    expect(mem.getItem(CORRUPT_BACKUP_KEY)).toBe(futureRaw);
    expect(mem.getItem(PROGRESS_STORAGE_KEY)).toBe(futureRaw);
  });

  it('migrates legacy schemaVersion 0 to v1 cleanly and rejects malformed v0 or negative versions', () => {
    const legacyV0 = JSON.stringify({
      schemaVersion: 0,
      completedSubtopics: ['sets-operations'],
      pinnedFormulaIds: ['f-sets-1'],
    });
    const mem = createMemoryStorage({ [PROGRESS_STORAGE_KEY]: legacyV0 });
    const migrated = loadProgressStore(mem, '2026-12-13T12:00:00.000Z');
    expect(migrated.warning).toBeNull();
    expect(migrated.store.schemaVersion).toBe(1);
    expect(migrated.store.activeTrack).toBe('a-level-math1');
    expect(migrated.store.completedSubtopics).toEqual(['sets-operations']);
    expect(migrated.store.pinnedFormulaIds).toEqual(['f-sets-1']);

    const badNegative = createMemoryStorage({
      [PROGRESS_STORAGE_KEY]: JSON.stringify({ schemaVersion: -1 }),
    });
    expect(loadProgressStore(badNegative).warning?.code).toBe('CORRUPT_RECOVERED');
  });

  it('migrates legacy unversioned payloads with recognized progress keys while recovering empty/unknown objects (C2-4)', () => {
    const legacyUnversioned = JSON.stringify({
      completedSubtopics: ['sets-1'],
      bookmarkedSubtopics: ['sets-2'],
      pinnedFormulaIds: ['f-1'],
    });
    const mem = createMemoryStorage({ [PROGRESS_STORAGE_KEY]: legacyUnversioned });
    const migrated = loadProgressStore(mem, '2026-12-13T12:00:00.000Z');
    expect(migrated.warning).toBeNull();
    expect(migrated.store.schemaVersion).toBe(1);
    expect(migrated.store.completedSubtopics).toEqual(['sets-1']);
    expect(migrated.store.bookmarkedSubtopics).toEqual(['sets-2']);
    expect(migrated.store.pinnedFormulaIds).toEqual(['f-1']);
    // Persisted v1 store is now stored under PROGRESS_STORAGE_KEY
    expect(JSON.parse(mem.getItem(PROGRESS_STORAGE_KEY)!).schemaVersion).toBe(1);

    // Empty {} and unrelated objects still recover via CORRUPT_RECOVERED
    for (const raw of ['{}', '{"foo":"bar"}', '{"completedSubtopics":"not-an-array"}']) {
      const m = createMemoryStorage({ [PROGRESS_STORAGE_KEY]: raw });
      const res = loadProgressStore(m, '2026-12-13T12:00:00.000Z');
      expect(res.warning?.code).toBe('CORRUPT_RECOVERED');
      expect(m.getItem(CORRUPT_BACKUP_KEY)).toBe(raw);
    }

    // importProgressJson still strictly rejects missing schemaVersion as INVALID_SCHEMA
    const imp = importProgressJson(legacyUnversioned, createDefaultProgressStore(), 'replace');
    expect(imp.ok).toBe(false);
    if (!imp.ok) expect(imp.errorCode).toBe('INVALID_SCHEMA');
  });

  it('degrades gracefully on QuotaExceededError, SecurityError, null storage, and throwing localStorage getter', () => {
    // null storage
    expect(loadProgressStore(null).warning?.code).toBe('STORAGE_UNAVAILABLE');
    expect(saveProgressStore(createDefaultProgressStore(), null)).toEqual({
      ok: false,
      warning: expect.objectContaining({ code: 'STORAGE_UNAVAILABLE' }),
    });

    // QuotaExceededError (name, code 22, Firefox name)
    for (const err of [
      Object.assign(new Error('quota'), { name: 'QuotaExceededError' }),
      Object.assign(new Error('quota'), { name: 'NS_ERROR_DOM_QUOTA_REACHED' }),
      { code: 22 },
    ]) {
      const quotaStorage: StorageLike = {
        getItem: () => null,
        setItem: () => {
          throw err;
        },
        removeItem: () => {},
      };
      const res = saveProgressStore(createDefaultProgressStore(), quotaStorage);
      expect(res.ok).toBe(false);
      expect(res.warning?.code).toBe('QUOTA_EXCEEDED');
    }

    // SecurityError on getItem/setItem
    const secStorage: StorageLike = {
      getItem: () => {
        throw Object.assign(new Error('denied'), { name: 'SecurityError' });
      },
      setItem: () => {
        throw Object.assign(new Error('denied'), { name: 'SecurityError' });
      },
      removeItem: () => {},
    };
    expect(loadProgressStore(secStorage).warning?.code).toBe('STORAGE_UNAVAILABLE');
    expect(saveProgressStore(createDefaultProgressStore(), secStorage).warning?.code).toBe(
      'STORAGE_UNAVAILABLE',
    );

    // Throwing globalThis.localStorage getter (ALWAYS restore in finally!)
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Access denied', 'SecurityError');
      },
    });
    try {
      expect(loadProgressStore().warning?.code).toBe('STORAGE_UNAVAILABLE');
      expect(saveProgressStore(createDefaultProgressStore()).warning?.code).toBe(
        'STORAGE_UNAVAILABLE',
      );
    } finally {
      if (descriptor) {
        Object.defineProperty(globalThis, 'localStorage', descriptor);
      }
    }
  });

  it('resetProgressStore clears main key, persists fresh defaults, and preserves corrupt backup', () => {
    const mem = createMemoryStorage({
      [PROGRESS_STORAGE_KEY]: JSON.stringify({
        ...createDefaultProgressStore(),
        completedSubtopics: ['sets-1'],
      }),
      [CORRUPT_BACKUP_KEY]: '{old corrupt backup',
    });

    const reset = resetProgressStore(mem, '2026-12-13T15:00:00.000Z');
    expect(reset.warning).toBeNull();
    expect(reset.store.completedSubtopics).toEqual([]);
    expect(mem.getItem(CORRUPT_BACKUP_KEY)).toBe('{old corrupt backup');
    expect(loadProgressStore(mem).store.completedSubtopics).toEqual([]);
  });
});

describe('exportImport (F07)', () => {
  it('round-trips exported JSON losslessly and formats export filenames', () => {
    const base = createDefaultProgressStore('2026-12-13T08:00:00.000Z');
    base.completedSubtopics.push('sets-1');
    base.bookmarkedQuestions.push('q-1');
    base.questionAttempts['q-1'] = {
      questionId: 'q-1',
      attempts: 1,
      correctCount: 1,
      lastStatus: 'correct',
      lastAnswerRaw: '3',
      hintsUsedLast: 0,
      confidence: 'medium',
      bookmarked: true,
      updatedAt: '2026-12-13T08:05:00.000Z',
    };

    const json = exportProgressJson(base);
    const imported = importProgressJson(json, createDefaultProgressStore(), 'replace');
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.store).toEqual(base);
    }

    expect(createExportFilename(new Date('2026-12-13T10:00:00.000Z'))).toBe(
      'thai-math-progress-2026-12-13.json',
    );
  });

  it('returns all 4 exact ImportErrorCodes for malformed JSON, schema, version, and field errors', () => {
    const current = deepFreeze(createDefaultProgressStore('2026-12-13T09:00:00.000Z'));

    // 1. INVALID_JSON
    for (const badJson of ['', '   ', '{broken']) {
      const r = importProgressJson(badJson, current, 'replace');
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errorCode).toBe('INVALID_JSON');
    }

    // 2. INVALID_SCHEMA
    for (const badSchema of ['[]', 'null', '42', '{}', '{"schemaVersion":"1"}', '{"schemaVersion":1.5}']) {
      const r = importProgressJson(badSchema, current, 'replace');
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errorCode).toBe('INVALID_SCHEMA');
    }

    // 3. UNSUPPORTED_VERSION
    for (const ver of [0, 2, 999, -1]) {
      const r = importProgressJson(JSON.stringify({ schemaVersion: ver }), current, 'replace');
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errorCode).toBe('UNSUPPORTED_VERSION');
    }

    // 4. VALIDATION_ERROR across every nested field
    const valid = createDefaultProgressStore('2026-12-13T09:00:00.000Z');
    const badPayloads: unknown[] = [
      { ...valid, activeTrack: 'a-level-math99' },
      { ...valid, updatedAt: 'not-a-date' },
      { ...valid, completedSubtopics: ['ok', ''] },
      {
        ...valid,
        questionAttempts: {
          'q-1': {
            questionId: 'q-mismatch',
            attempts: 1,
            correctCount: 1,
            lastStatus: 'correct',
            lastAnswerRaw: '1',
            hintsUsedLast: 0,
            bookmarked: false,
            updatedAt: '2026-12-13T09:00:00.000Z',
          },
        },
      },
      {
        ...valid,
        questionAttempts: {
          'q-1': {
            questionId: 'q-1',
            attempts: 1,
            correctCount: 2, // correctCount > attempts
            lastStatus: 'correct',
            lastAnswerRaw: '1',
            hintsUsedLast: 0,
            bookmarked: false,
            updatedAt: '2026-12-13T09:00:00.000Z',
          },
        },
      },
      {
        ...valid,
        mistakeNotebook: {
          'q-1': {
            questionId: 'q-1',
            topicId: 'sets',
            wrongCount: 0, // must be >= 1
            lastWrongAnswer: '2',
            lastWrongAt: '2026-12-13T09:00:00.000Z',
            resolved: false,
          },
        },
      },
      {
        ...valid,
        mistakeNotebook: {
          'q-1': {
            questionId: 'q-1',
            topicId: 'invalid-topic',
            wrongCount: 1,
            lastWrongAnswer: '2',
            lastWrongAt: '2026-12-13T09:00:00.000Z',
            resolved: false,
          },
        },
      },
      {
        ...valid,
        flashcardProgress: {
          'fc-1': {
            cardId: 'fc-1',
            rating: 'unknown-rating',
            reviewCount: 1,
            lastReviewedAt: '2026-12-13T09:00:00.000Z',
          },
        },
      },
      {
        ...valid,
        activeMockExam: {
          sessionId: 'm1',
          presetId: 'p1',
          titleTh: 'Mock',
          questionIds: ['q1'],
          answers: {},
          flaggedIds: [],
          currentIndex: 5, // out of bounds
          durationSec: 600,
          startedAt: '2026-12-13T09:00:00.000Z',
          targetEndMs: 1000,
          paused: false,
        },
      },
    ];

    for (const payload of badPayloads) {
      const r = importProgressJson(JSON.stringify(payload), current, 'merge');
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errorCode).toBe('VALIDATION_ERROR');
    }
  });

  it('defends against prototype pollution and strips unknown extra keys safely', () => {
    const valid = createDefaultProgressStore('2026-12-13T09:00:00.000Z');
    const maliciousJson = `{
      "schemaVersion": 1,
      "updatedAt": "2026-12-13T09:00:00.000Z",
      "activeTrack": "a-level-math1",
      "completedSubtopics": ["sets-1"],
      "bookmarkedSubtopics": [],
      "bookmarkedQuestions": [],
      "pinnedFormulaIds": [],
      "conceptCheckSolved": [],
      "extraRootProp": "strip-me",
      "__proto__": { "polluted": true },
      "constructor": { "prototype": { "polluted2": true } },
      "questionAttempts": {
        "__proto__": { "polluted3": true },
        "q-1": {
          "questionId": "q-1",
          "attempts": 1,
          "correctCount": 1,
          "lastStatus": "correct",
          "lastAnswerRaw": "25",
          "hintsUsedLast": 0,
          "bookmarked": true,
          "updatedAt": "2026-12-13T09:00:00.000Z",
          "extraNested": 123
        }
      },
      "mistakeNotebook": { "__proto__": { "bad": true } },
      "flashcardProgress": { "prototype": { "bad": true } },
      "activeMockExam": null,
      "mockExamHistory": []
    }`;

    const res = importProgressJson(maliciousJson, valid, 'replace');
    expect(res.ok).toBe(true);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(({} as Record<string, unknown>).polluted2).toBeUndefined();
    expect(({} as Record<string, unknown>).polluted3).toBeUndefined();

    if (res.ok) {
      expect(Object.prototype.hasOwnProperty.call(res.store, '__proto__')).toBe(false);
      expect(Object.prototype.hasOwnProperty.call(res.store, 'extraRootProp')).toBe(false);
      expect(Object.prototype.hasOwnProperty.call(res.store.questionAttempts, '__proto__')).toBe(
        false,
      );
      expect(
        Object.prototype.hasOwnProperty.call(res.store.questionAttempts['q-1']!, 'extraNested'),
      ).toBe(false);
      // Bookmark consistency sync pulled q-1 into bookmarkedQuestions
      expect(res.store.bookmarkedQuestions).toEqual(['q-1']);
    }
  });

  it('merges immutably with union arrays, latest-timestamp conflict resolution (incl. resolvedAt), and 50-item history cap', () => {
    const current: UserProgressStoreV1 = deepFreeze({
      ...createDefaultProgressStore('2026-12-13T10:00:00.000Z'),
      activeTrack: 'a-level-math1',
      completedSubtopics: ['sub-a', 'sub-b'],
      bookmarkedQuestions: ['q-1'],
      questionAttempts: {
        'q-1': {
          questionId: 'q-1',
          attempts: 1,
          correctCount: 0,
          lastStatus: 'wrong',
          lastAnswerRaw: '10',
          hintsUsedLast: 0,
          bookmarked: true,
          updatedAt: '2026-12-13T09:00:00.000Z',
        },
      },
      mistakeNotebook: {
        'q-1': {
          questionId: 'q-1',
          topicId: 'sets',
          wrongCount: 1,
          lastWrongAnswer: '10',
          lastWrongAt: '2026-12-13T09:00:00.000Z',
          resolved: false,
        },
      },
      mockExamHistory: Array.from({ length: 30 }, (_, i) =>
        makeMockResult(`cur-${i}`, `2026-12-01T00:${String(i).padStart(2, '0')}:00.000Z`),
      ),
    });

    const incoming: UserProgressStoreV1 = {
      ...createDefaultProgressStore('2026-12-13T11:00:00.000Z'),
      activeTrack: 'a-level-math2',
      completedSubtopics: ['sub-b', 'sub-c'],
      bookmarkedQuestions: ['q-2'],
      questionAttempts: {
        'q-1': {
          questionId: 'q-1',
          attempts: 2,
          correctCount: 1,
          lastStatus: 'correct',
          lastAnswerRaw: '25',
          hintsUsedLast: 0,
          bookmarked: false,
          updatedAt: '2026-12-13T10:30:00.000Z',
        },
      },
      mistakeNotebook: {
        'q-1': {
          questionId: 'q-1',
          topicId: 'sets',
          wrongCount: 1,
          lastWrongAnswer: '10',
          lastWrongAt: '2026-12-13T09:00:00.000Z',
          resolved: true,
          resolvedAt: '2026-12-13T10:30:00.000Z', // newer via resolvedAt!
        },
      },
      mockExamHistory: Array.from({ length: 30 }, (_, i) =>
        makeMockResult(`inc-${i}`, `2026-12-02T00:${String(i).padStart(2, '0')}:00.000Z`),
      ),
    };

    const mergedRes = importProgressJson(
      JSON.stringify(incoming),
      current,
      'merge',
      '2026-12-13T12:00:00.000Z',
    );
    expect(mergedRes.ok).toBe(true);
    if (mergedRes.ok) {
      const m = mergedRes.store;
      expect(m.activeTrack).toBe('a-level-math2');
      expect(m.completedSubtopics).toEqual(['sub-a', 'sub-b', 'sub-c']);
      expect(m.bookmarkedQuestions).toEqual(['q-1', 'q-2']);
      // Synced bookmark preserved on q-1 despite incoming.bookmarked = false
      expect(m.questionAttempts['q-1']!.lastStatus).toBe('correct');
      expect(m.questionAttempts['q-1']!.bookmarked).toBe(true);
      // Mistake resolution won via resolvedAt > lastWrongAt
      expect(m.mistakeNotebook['q-1']!.resolved).toBe(true);
      expect(m.mistakeNotebook['q-1']!.resolvedAt).toBe('2026-12-13T10:30:00.000Z');
      // 30 + 30 = 60 capped strictly to 50 newest (all 30 inc-* + newest 20 cur-*)
      expect(m.mockExamHistory).toHaveLength(MAX_MOCK_EXAM_HISTORY);
      expect(m.mockExamHistory[0]!.sessionId).toBe('inc-29');
      expect(m.mockExamHistory[49]!.sessionId).toBe('cur-10');
    }
  });

  it('enforces C2-1, C2-2, C2-3, and C2-5 strict schema, ISO-8601, logical, and bounds validation', () => {
    const valid = createDefaultProgressStore('2026-12-13T09:00:00.000Z');
    const baseMock = makeMockResult('sess-v', '2026-12-13T10:00:00.000Z');
    const baseActive = {
      sessionId: 'act-1',
      presetId: 'mini-mock',
      titleTh: 'Mini Mock',
      questionIds: ['q-1'],
      answers: {},
      flaggedIds: [],
      currentIndex: 0,
      durationSec: 1800,
      startedAt: '2026-12-13T09:00:00.000Z',
      targetEndMs: 2000000000,
      paused: false,
    };

    const rejectedPayloads: ReadonlyArray<readonly [string, unknown]> = [
      // C2-1: empty questionIds, __proto__-only questionIds, durationSec <= 0
      ['active empty questionIds', { ...valid, activeMockExam: { ...baseActive, questionIds: [] } }],
      [
        'active __proto__ questionIds',
        { ...valid, activeMockExam: { ...baseActive, questionIds: ['__proto__'] } },
      ],
      ['active durationSec 0', { ...valid, activeMockExam: { ...baseActive, durationSec: 0 } }],
      [
        'history durationSec 0',
        { ...valid, mockExamHistory: [{ ...baseMock, durationSec: 0 }] },
      ],
      // C2-2: non-ISO timestamps and invalid calendar rollover dates
      ['timestamp foo 1', { ...valid, updatedAt: 'foo 1' }],
      ['timestamp 1', { ...valid, updatedAt: '1' }],
      ['timestamp 0', { ...valid, updatedAt: '0' }],
      ['timestamp abc 2026', { ...valid, updatedAt: 'abc 2026' }],
      ['timestamp 2026-02-31', { ...valid, updatedAt: '2026-02-31T00:00:00Z' }],
      ['timestamp non-leap 2026-02-29', { ...valid, updatedAt: '2026-02-29T00:00:00Z' }],
      ['timestamp month 13', { ...valid, updatedAt: '2026-13-01T00:00:00Z' }],
      ['timestamp hour 24', { ...valid, updatedAt: '2026-12-13T24:00:00Z' }],
      ['timestamp bad offset', { ...valid, updatedAt: '2026-12-13T10:00:00+25:00' }],
      // C2-3: resolved: false with resolvedAt
      [
        'mistake resolved false with resolvedAt',
        {
          ...valid,
          mistakeNotebook: {
            'q-1': {
              questionId: 'q-1',
              topicId: 'sets',
              wrongCount: 1,
              lastWrongAnswer: '2',
              lastWrongAt: '2026-12-13T08:00:00.000Z',
              resolved: false,
              resolvedAt: '2026-12-13T12:00:00.000Z',
            },
          },
        },
      ],
      // C2-5: whitespace-only IDs
      ['whitespace-only subtopic ID', { ...valid, completedSubtopics: ['   '] }],
      // C2-5: impossible questionAttempts consistency combinations
      [
        'attempts 0 with lastStatus correct',
        {
          ...valid,
          questionAttempts: {
            'q-1': {
              questionId: 'q-1',
              attempts: 0,
              correctCount: 0,
              lastStatus: 'correct',
              lastAnswerRaw: '1',
              hintsUsedLast: 0,
              bookmarked: false,
              updatedAt: '2026-12-13T09:00:00.000Z',
            },
          },
        },
      ],
      [
        'attempts 0 with lastStatus wrong',
        {
          ...valid,
          questionAttempts: {
            'q-1': {
              questionId: 'q-1',
              attempts: 0,
              correctCount: 0,
              lastStatus: 'wrong',
              lastAnswerRaw: '1',
              hintsUsedLast: 0,
              bookmarked: false,
              updatedAt: '2026-12-13T09:00:00.000Z',
            },
          },
        },
      ],
      [
        'attempts 2 correctCount 0 with lastStatus correct',
        {
          ...valid,
          questionAttempts: {
            'q-1': {
              questionId: 'q-1',
              attempts: 2,
              correctCount: 0,
              lastStatus: 'correct',
              lastAnswerRaw: '1',
              hintsUsedLast: 0,
              bookmarked: false,
              updatedAt: '2026-12-13T09:00:00.000Z',
            },
          },
        },
      ],
      [
        'attempts 2 correctCount 2 with lastStatus wrong',
        {
          ...valid,
          questionAttempts: {
            'q-1': {
              questionId: 'q-1',
              attempts: 2,
              correctCount: 2,
              lastStatus: 'wrong',
              lastAnswerRaw: '1',
              hintsUsedLast: 0,
              bookmarked: false,
              updatedAt: '2026-12-13T09:00:00.000Z',
            },
          },
        },
      ],
      [
        'attempts 1 with lastStatus revealed_only',
        {
          ...valid,
          questionAttempts: {
            'q-1': {
              questionId: 'q-1',
              attempts: 1,
              correctCount: 0,
              lastStatus: 'revealed_only',
              lastAnswerRaw: '',
              hintsUsedLast: 0,
              bookmarked: false,
              updatedAt: '2026-12-13T09:00:00.000Z',
            },
          },
        },
      ],
      // C2-5 & Reviewer 2: out-of-bounds mock scores & invalid mockExamHistory subfields
      [
        'history score > maxScore',
        { ...valid, mockExamHistory: [{ ...baseMock, score: 150, maxScore: 100 }] },
      ],
      [
        'history mcqScore > mcqMaxScore',
        { ...valid, mockExamHistory: [{ ...baseMock, mcqScore: 80, mcqMaxScore: 75 }] },
      ],
      [
        'history numericScore > numericMaxScore',
        { ...valid, mockExamHistory: [{ ...baseMock, numericScore: 30, numericMaxScore: 25 }] },
      ],
      [
        'history topicBreakdown score > maxScore',
        {
          ...valid,
          mockExamHistory: [
            {
              ...baseMock,
              topicBreakdown: { sets: { correct: 3, total: 4, score: 15, maxScore: 12 } },
            },
          ],
        },
      ],
      [
        'history topicBreakdown invalid topicId',
        {
          ...valid,
          mockExamHistory: [
            {
              ...baseMock,
              topicBreakdown: { invalidTopic: { correct: 1, total: 1, score: 3, maxScore: 3 } },
            },
          ],
        },
      ],
      [
        'history topicBreakdown correct > total',
        {
          ...valid,
          mockExamHistory: [
            {
              ...baseMock,
              topicBreakdown: { sets: { correct: 5, total: 4, score: 9, maxScore: 12 } },
            },
          ],
        },
      ],
      [
        'history item earnedPoints > maxPoints',
        {
          ...valid,
          mockExamHistory: [
            {
              ...baseMock,
              items: [{ ...baseMock.items[0]!, earnedPoints: 10, maxPoints: 3 }],
            },
          ],
        },
      ],
      [
        'history item invalid topicId',
        {
          ...valid,
          mockExamHistory: [
            {
              ...baseMock,
              items: [{ ...baseMock.items[0]!, topicId: 'not-a-topic' }],
            },
          ],
        },
      ],
      [
        'history item forbidden questionId __proto__',
        {
          ...valid,
          mockExamHistory: [
            {
              ...baseMock,
              items: [{ ...baseMock.items[0]!, questionId: '__proto__' }],
            },
          ],
        },
      ],
    ];

    for (const [label, payload] of rejectedPayloads) {
      const res = importProgressJson(JSON.stringify(payload), valid, 'replace');
      expect(res.ok, `Expected rejection for: ${label}`).toBe(false);
      if (!res.ok) {
        expect(res.errorCode, `ErrorCode for: ${label}`).toBe('VALIDATION_ERROR');
      }
    }

    // Valid ISO-8601 UTC, leap-day, and +07:00 offset timestamps MUST pass
    for (const goodTs of [
      '2026-12-13T10:00:00Z',
      '2024-02-29T12:30:45.123Z',
      '2026-12-13T17:00:00+07:00',
    ]) {
      const res = importProgressJson(JSON.stringify({ ...valid, updatedAt: goodTs }), valid, 'replace');
      expect(res.ok, `Valid ISO timestamp "${goodTs}" should pass`).toBe(true);
    }

    // C2-3 defense-in-depth: even if currentStore has stale resolvedAt with resolved: false,
    // effectiveMistakeMs MUST ignore resolvedAt so a genuinely resolved incoming entry wins.
    const staleCurrent: UserProgressStoreV1 = deepFreeze({
      ...valid,
      mistakeNotebook: {
        'q-1': {
          questionId: 'q-1',
          topicId: 'sets',
          wrongCount: 1,
          lastWrongAnswer: '9',
          lastWrongAt: '2026-12-13T08:00:00.000Z',
          resolved: false,
          resolvedAt: '2026-12-13T23:59:59.000Z',
        },
      },
    });
    const resolvedIncoming: UserProgressStoreV1 = {
      ...valid,
      mistakeNotebook: {
        'q-1': {
          questionId: 'q-1',
          topicId: 'sets',
          wrongCount: 1,
          lastWrongAnswer: '9',
          lastWrongAt: '2026-12-13T08:00:00.000Z',
          resolved: true,
          resolvedAt: '2026-12-13T10:00:00.000Z',
        },
      },
    };
    const mergedC23 = importProgressJson(JSON.stringify(resolvedIncoming), staleCurrent, 'merge');
    expect(mergedC23.ok).toBe(true);
    if (mergedC23.ok) {
      expect(mergedC23.store.mistakeNotebook['q-1']!.resolved).toBe(true);
      expect(mergedC23.store.mistakeNotebook['q-1']!.resolvedAt).toBe('2026-12-13T10:00:00.000Z');
    }
  });

  it('enforces MAX_IMPORT_BYTES 5 MB UTF-8 boundary on multi-byte Thai payloads', () => {
    const base = createDefaultProgressStore('2026-12-13T09:00:00.000Z');
    // Each Thai character 'ก' is 1 UTF-16 code unit but 3 UTF-8 bytes
    const overFiveMbThai = JSON.stringify({
      ...base,
      completedSubtopics: ['ก'.repeat(Math.ceil(MAX_IMPORT_BYTES / 3) + 100)],
    });
    expect(overFiveMbThai.length).toBeLessThan(MAX_IMPORT_BYTES);
    expect(new TextEncoder().encode(overFiveMbThai).byteLength).toBeGreaterThan(MAX_IMPORT_BYTES);

    const rejected = importProgressJson(overFiveMbThai, base, 'replace');
    expect(rejected.ok).toBe(false);
    if (!rejected.ok) {
      expect(rejected.errorCode).toBe('VALIDATION_ERROR');
    }
  });

  it('merges flashcardProgress and activeMockExam deterministically by timestamp with ties favoring incoming', () => {
    const current: UserProgressStoreV1 = deepFreeze({
      ...createDefaultProgressStore('2026-12-13T10:00:00.000Z'),
      flashcardProgress: {
        'fc-cur-newer': {
          cardId: 'fc-cur-newer',
          rating: 'mastered',
          reviewCount: 4,
          lastReviewedAt: '2026-12-13T11:00:00.000Z',
        },
        'fc-tie': {
          cardId: 'fc-tie',
          rating: 'review',
          reviewCount: 1,
          lastReviewedAt: '2026-12-13T10:00:00.000Z',
        },
      },
      activeMockExam: {
        sessionId: 'sess-cur',
        presetId: 'mini-mock',
        titleTh: 'Current Mock',
        questionIds: ['q-1'],
        answers: { 'q-1': '1' },
        flaggedIds: [],
        currentIndex: 0,
        durationSec: 1800,
        startedAt: '2026-12-13T10:00:00.000Z',
        targetEndMs: 2000000000,
        paused: false,
      },
    });

    const incoming: UserProgressStoreV1 = {
      ...createDefaultProgressStore('2026-12-13T10:00:00.000Z'),
      flashcardProgress: {
        'fc-cur-newer': {
          cardId: 'fc-cur-newer',
          rating: 'unsure',
          reviewCount: 2,
          lastReviewedAt: '2026-12-13T09:00:00.000Z',
        },
        'fc-tie': {
          cardId: 'fc-tie',
          rating: 'mastered',
          reviewCount: 3,
          lastReviewedAt: '2026-12-13T10:00:00.000Z',
        },
      },
      activeMockExam: {
        sessionId: 'sess-inc-tie',
        presetId: 'mini-mock',
        titleTh: 'Incoming Tie Mock',
        questionIds: ['q-2'],
        answers: { 'q-2': '2' },
        flaggedIds: [],
        currentIndex: 0,
        durationSec: 1800,
        startedAt: '2026-12-13T10:00:00.000Z',
        targetEndMs: 2000000000,
        paused: false,
      },
    };

    const res = importProgressJson(JSON.stringify(incoming), current, 'merge');
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.store.flashcardProgress['fc-cur-newer']!.rating).toBe('mastered');
      expect(res.store.flashcardProgress['fc-tie']!.rating).toBe('mastered');
      expect(res.store.activeMockExam?.sessionId).toBe('sess-inc-tie');
    }

    // Current newer activeMockExam wins over older incoming activeMockExam
    const olderIncoming: UserProgressStoreV1 = {
      ...incoming,
      activeMockExam: {
        ...incoming.activeMockExam!,
        sessionId: 'sess-inc-older',
        startedAt: '2026-12-13T08:00:00.000Z',
      },
    };
    const resOlder = importProgressJson(JSON.stringify(olderIncoming), current, 'merge');
    expect(resOlder.ok).toBe(true);
    if (resOlder.ok) {
      expect(resOlder.store.activeMockExam?.sessionId).toBe('sess-cur');
    }
  });
});
