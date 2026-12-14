import { StrictMode } from 'react';
import { act, render, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  CORRUPT_BACKUP_KEY,
  MAX_MOCK_EXAM_HISTORY,
  PROGRESS_STORAGE_KEY,
  ProgressProvider,
  applyCompleteMockExam,
  applyMarkConceptCheckSolved,
  applyRateFlashcard,
  applyRecordQuestionAttempt,
  applyResolveMistake,
  applySaveActiveMockExam,
  applySetActiveTrack,
  applySetQuestionConfidence,
  applyToggleFormulaPin,
  applyToggleQuestionBookmark,
  applyToggleSubtopicBookmark,
  applyToggleSubtopicComplete,
  createDefaultProgressStore,
  createProgressRepository,
  loadProgressStore,
  saveProgressStore,
  useProgress,
  type StorageLike,
} from '../../../src/storage';
import type {
  ActiveMockExamState,
  MockExamResult,
  ProgressRepository,
  StorageWarning,
  UserProgressStoreV1,
} from '../../../src/types';

function makeMockExamResult(sessionId: string, completedAt: string): MockExamResult {
  return {
    sessionId,
    presetId: 'mini-mock',
    titleTh: 'Mini Mock',
    completedAt,
    durationSec: 1800,
    timeSpentSec: 1000,
    score: 8,
    maxScore: 11,
    mcqScore: 3,
    mcqMaxScore: 6,
    numericScore: 5,
    numericMaxScore: 5,
    topicBreakdown: {
      sets: { correct: 1, total: 2, score: 3, maxScore: 6 },
      calculus: { correct: 1, total: 1, score: 5, maxScore: 5 },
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
      {
        questionId: 'q-sets-2',
        topicId: 'sets',
        userAnswerRaw: '2',
        isCorrect: false,
        flagged: true,
        earnedPoints: 0,
        maxPoints: 3,
      },
      {
        questionId: 'q-calc-1',
        topicId: 'calculus',
        userAnswerRaw: '42',
        isCorrect: true,
        flagged: false,
        earnedPoints: 5,
        maxPoints: 5,
      },
    ],
  };
}

describe('progressRepository pure reducers & repository factory (F07)', () => {
  it('handles track, subtopic, formula, concept check, flashcard, and active mock transitions immutably', () => {
    const t0 = '2026-12-13T10:00:00.000Z';
    const t1 = '2026-12-13T10:01:00.000Z';
    let s = createDefaultProgressStore(t0);

    s = applySetActiveTrack(s, 'a-level-math2', t1);
    expect(s.activeTrack).toBe('a-level-math2');

    s = applyToggleSubtopicComplete(s, 'sets-1', t1);
    expect(s.completedSubtopics).toEqual(['sets-1']);
    s = applyToggleSubtopicComplete(s, 'sets-1', t1);
    expect(s.completedSubtopics).toEqual([]);

    s = applyToggleSubtopicBookmark(s, 'sets-1', t1);
    expect(s.bookmarkedSubtopics).toEqual(['sets-1']);

    s = applyToggleFormulaPin(s, 'f-1', t1);
    expect(s.pinnedFormulaIds).toEqual(['f-1']);

    // Idempotent concept check
    s = applyMarkConceptCheckSolved(s, 'cc-1', t1);
    const sameRef = applyMarkConceptCheckSolved(s, 'cc-1', t1);
    expect(sameRef).toBe(s);
    expect(s.conceptCheckSolved).toEqual(['cc-1']);

    // Flashcard reviewCount increments
    s = applyRateFlashcard(s, 'fc-1', 'review', t1);
    s = applyRateFlashcard(s, 'fc-1', 'mastered', t1);
    expect(s.flashcardProgress['fc-1']).toEqual({
      cardId: 'fc-1',
      rating: 'mastered',
      reviewCount: 2,
      lastReviewedAt: t1,
    });

    const activeMock: ActiveMockExamState = {
      sessionId: 'sess-1',
      presetId: 'mini',
      titleTh: 'Mini',
      examSetChoice: '1',
      questionIds: ['q1', 'q2'],
      answers: { q1: '3' },
      flaggedIds: ['q2'],
      currentIndex: 1,
      durationSec: 1800,
      startedAt: t1,
      targetEndMs: 999999,
      paused: false,
    };
    s = applySaveActiveMockExam(s, activeMock, t1);
    expect(s.activeMockExam).toEqual(activeMock);
    expect(s.activeMockExam).not.toBe(activeMock);
  });

  it('maintains two-way bookmark sync without phantom attempts, revealed_only honesty, and mistake graduation preserving wrongCount', () => {
    const t = (m: number) => `2026-12-13T10:${String(m).padStart(2, '0')}:00.000Z`;
    let s = createDefaultProgressStore(t(0));

    // Bookmark unattempted question -> NO phantom attempt record
    s = applyToggleQuestionBookmark(s, 'q-1', t(1));
    expect(s.bookmarkedQuestions).toEqual(['q-1']);
    expect(s.questionAttempts['q-1']).toBeUndefined();

    // Setting confidence on unattempted question -> safe no-op
    expect(applySetQuestionConfidence(s, 'q-1', 'high', t(2))).toBe(s);

    // revealed_only -> attempts stays 0, does not enqueue mistake, inherits bookmarked: true
    s = applyRecordQuestionAttempt(
      s,
      { questionId: 'q-1', topicId: 'sets', status: 'revealed_only', answerRaw: '', hintsUsed: 1 },
      t(3),
    );
    expect(s.questionAttempts['q-1']).toEqual({
      questionId: 'q-1',
      attempts: 0,
      correctCount: 0,
      lastStatus: 'revealed_only',
      lastAnswerRaw: '',
      hintsUsedLast: 1,
      bookmarked: true,
      updatedAt: t(3),
    });
    expect(s.mistakeNotebook['q-1']).toBeUndefined();

    // Wrong #1 -> attempts 1, auto-enqueues mistakeNotebook with wrongCount 1
    s = applyRecordQuestionAttempt(
      s,
      { questionId: 'q-1', topicId: 'sets', status: 'wrong', answerRaw: '99', hintsUsed: 0 },
      t(4),
    );
    expect(s.questionAttempts['q-1']!.attempts).toBe(1);
    expect(s.mistakeNotebook['q-1']).toEqual({
      questionId: 'q-1',
      topicId: 'sets',
      wrongCount: 1,
      lastWrongAnswer: '99',
      lastWrongAt: t(4),
      resolved: false,
    });

    // Wrong #2 -> wrongCount 2 (no duplicate)
    s = applyRecordQuestionAttempt(
      s,
      { questionId: 'q-1', topicId: 'sets', status: 'wrong', answerRaw: '88', hintsUsed: 1 },
      t(5),
    );
    expect(s.mistakeNotebook['q-1']!.wrongCount).toBe(2);

    // Viewing solution after scored attempt preserves scored lastStatus ('wrong') & attempts (2)
    s = applyRecordQuestionAttempt(
      s,
      { questionId: 'q-1', topicId: 'sets', status: 'revealed_only', answerRaw: '', hintsUsed: 2 },
      t(6),
    );
    expect(s.questionAttempts['q-1']!.lastStatus).toBe('wrong');
    expect(s.questionAttempts['q-1']!.attempts).toBe(2);

    // Correct retry -> graduates mistake WITHOUT resetting wrongCount (stays 2!)
    s = applyRecordQuestionAttempt(
      s,
      {
        questionId: 'q-1',
        topicId: 'sets',
        status: 'correct',
        answerRaw: '25',
        hintsUsed: 0,
        confidence: 'high',
      },
      t(7),
    );
    expect(s.questionAttempts['q-1']!.attempts).toBe(3);
    expect(s.questionAttempts['q-1']!.correctCount).toBe(1);
    expect(s.questionAttempts['q-1']!.confidence).toBe('high');
    expect(s.mistakeNotebook['q-1']!.resolved).toBe(true);
    expect(s.mistakeNotebook['q-1']!.resolvedAt).toBe(t(7));
    expect(s.mistakeNotebook['q-1']!.wrongCount).toBe(2);

    // Manual reopen keeps wrongCount 2 and omits resolvedAt
    s = applyResolveMistake(s, 'q-1', false, t(8));
    expect(s.mistakeNotebook['q-1']!.resolved).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(s.mistakeNotebook['q-1']!, 'resolvedAt')).toBe(false);
    expect(s.mistakeNotebook['q-1']!.wrongCount).toBe(2);

    // Relapse wrong -> wrongCount 3, resolved false
    s = applyRecordQuestionAttempt(
      s,
      { questionId: 'q-1', topicId: 'sets', status: 'wrong', answerRaw: '77', hintsUsed: 0 },
      t(9),
    );
    expect(s.mistakeNotebook['q-1']!.wrongCount).toBe(3);
    expect(s.mistakeNotebook['q-1']!.resolved).toBe(false);

    // Unbookmark updates both bookmarkedQuestions and questionAttempts
    s = applyToggleQuestionBookmark(s, 'q-1', t(10));
    expect(s.bookmarkedQuestions).toEqual([]);
    expect(s.questionAttempts['q-1']!.bookmarked).toBe(false);
  });

  it('completes mock exams atomically, idempotently, and enforces 50-item history cap', () => {
    const t0 = '2026-12-13T10:00:00.000Z';
    let s = createDefaultProgressStore(t0);

    // Pre-populate q-sets-1 as an unresolved mistake so mock correct answer graduates it
    s = applyRecordQuestionAttempt(
      s,
      { questionId: 'q-sets-1', topicId: 'sets', status: 'wrong', answerRaw: '5', hintsUsed: 0 },
      t0,
    );
    s = applySaveActiveMockExam(
      s,
      {
        sessionId: 'sess-main',
        presetId: 'mini-mock',
        titleTh: 'Mini Mock',
        questionIds: ['q-sets-1', 'q-sets-2', 'q-calc-1'],
        answers: {},
        flaggedIds: [],
        currentIndex: 0,
        durationSec: 1800,
        startedAt: t0,
        targetEndMs: 1000,
        paused: false,
      },
      t0,
    );

    const result = makeMockExamResult('sess-main', '2026-12-13T11:00:00.000Z');
    s = applyCompleteMockExam(s, result, '2026-12-13T11:00:00.000Z');

    expect(s.activeMockExam).toBeNull();
    expect(s.mockExamHistory).toHaveLength(1);
    expect(s.mistakeNotebook['q-sets-1']!.resolved).toBe(true); // graduated!
    expect(s.mistakeNotebook['q-sets-1']!.wrongCount).toBe(1); // preserved!
    expect(s.mistakeNotebook['q-sets-2']!.resolved).toBe(false); // auto-enqueued!
    expect(s.questionAttempts['q-calc-1']!.lastStatus).toBe('correct');

    // Duplicate sessionId submit MUST be idempotent (no duplicate history, no double-count!)
    const afterDup = applyCompleteMockExam(s, result, '2026-12-13T11:01:00.000Z');
    expect(afterDup).toBe(s);
    expect(afterDup.mockExamHistory).toHaveLength(1);
    expect(afterDup.mistakeNotebook['q-sets-2']!.wrongCount).toBe(1);

    // 55 distinct mock exams -> strictly capped at 50 newest
    for (let i = 0; i < 55; i += 1) {
      s = applyCompleteMockExam(
        s,
        makeMockExamResult(`bulk-${i}`, `2026-12-14T00:${String(i).padStart(2, '0')}:00.000Z`),
      );
    }
    expect(s.mockExamHistory).toHaveLength(MAX_MOCK_EXAM_HISTORY);
    expect(s.mockExamHistory[0]!.sessionId).toBe('bulk-54');

    // C2-6: Stale duplicate sessionId MUST NOT wipe a different in-progress activeMockExam
    const activeOther: ActiveMockExamState = {
      sessionId: 'sess-in-progress',
      presetId: 'mini-mock',
      titleTh: 'In Progress',
      questionIds: ['q-1'],
      answers: {},
      flaggedIds: [],
      currentIndex: 0,
      durationSec: 1800,
      startedAt: '2026-12-15T10:00:00.000Z',
      targetEndMs: 2000000000,
      paused: false,
    };
    const withActiveOther = applySaveActiveMockExam(s, activeOther, '2026-12-15T10:00:00.000Z');
    const afterStaleDup = applyCompleteMockExam(
      withActiveOther,
      makeMockExamResult('bulk-54', '2026-12-14T00:54:00.000Z'),
      '2026-12-15T10:01:00.000Z',
    );
    expect(afterStaleDup).toBe(withActiveOther);
    expect(afterStaleDup.activeMockExam?.sessionId).toBe('sess-in-progress');

    // Duplicate sessionId matching activeMockExam.sessionId DOES clear activeMockExam
    const matchingActive = applySaveActiveMockExam(
      s,
      { ...activeOther, sessionId: 'bulk-54' },
      '2026-12-15T10:02:00.000Z',
    );
    const afterMatchingDup = applyCompleteMockExam(
      matchingActive,
      makeMockExamResult('bulk-54', '2026-12-14T00:54:00.000Z'),
      '2026-12-15T10:03:00.000Z',
    );
    expect(afterMatchingDup.activeMockExam).toBeNull();
  });

  it('safely no-ops all ID-accepting reducers on empty/whitespace/forbidden IDs so reload never corrupts (C2-7)', () => {
    const t0 = '2026-12-13T10:00:00.000Z';
    const base = applyToggleSubtopicComplete(createDefaultProgressStore(t0), 'sets-1', t0);
    const badIds = ['', '   ', '\t\n', '__proto__', 'constructor', 'prototype'];

    for (const badId of badIds) {
      expect(applyToggleSubtopicComplete(base, badId, t0)).toBe(base);
      expect(applyToggleSubtopicBookmark(base, badId, t0)).toBe(base);
      expect(applyToggleFormulaPin(base, badId, t0)).toBe(base);
      expect(applyMarkConceptCheckSolved(base, badId, t0)).toBe(base);
      expect(applyToggleQuestionBookmark(base, badId, t0)).toBe(base);
      expect(
        applyRecordQuestionAttempt(
          base,
          { questionId: badId, topicId: 'sets', status: 'wrong', answerRaw: '1', hintsUsed: 0 },
          t0,
        ),
      ).toBe(base);
      expect(applySetQuestionConfidence(base, badId, 'high', t0)).toBe(base);
      expect(applyResolveMistake(base, badId, true, t0)).toBe(base);
      expect(applyRateFlashcard(base, badId, 'mastered', t0)).toBe(base);
    }

    // applyCompleteMockExam filters forbidden/empty item questionIds and stays reload-valid
    const mixedMock: MockExamResult = {
      ...makeMockExamResult('sess-clean', '2026-12-13T11:00:00.000Z'),
      items: [
        {
          questionId: 'q-valid-1',
          topicId: 'sets',
          userAnswerRaw: '1',
          isCorrect: true,
          flagged: false,
          earnedPoints: 3,
          maxPoints: 3,
        },
        {
          questionId: '__proto__',
          topicId: 'sets',
          userAnswerRaw: '2',
          isCorrect: false,
          flagged: false,
          earnedPoints: 0,
          maxPoints: 3,
        },
        {
          questionId: '   ',
          topicId: 'sets',
          userAnswerRaw: '2',
          isCorrect: false,
          flagged: false,
          earnedPoints: 0,
          maxPoints: 3,
        },
      ],
    };
    const afterMock = applyCompleteMockExam(base, mixedMock, '2026-12-13T11:00:00.000Z');
    expect(afterMock.mockExamHistory[0]!.items.map((it) => it.questionId)).toEqual(['q-valid-1']);

    const map = new Map<string, string>();
    const storage: StorageLike = {
      getItem: (k) => (map.has(k) ? map.get(k)! : null),
      setItem: (k, v) => {
        map.set(k, v);
      },
      removeItem: (k) => {
        map.delete(k);
      },
    };
    saveProgressStore(afterMock, storage);
    const reloaded = loadProgressStore(storage, '2026-12-13T11:05:00.000Z');
    expect(reloaded.warning).toBeNull();
    expect(reloaded.store.completedSubtopics).toEqual(['sets-1']);
  });

  it('createProgressRepository honors frozen ProgressRepository.importJson(rawJson, mode, currentStore) arg order', () => {
    const map = new Map<string, string>();
    const storage: StorageLike = {
      getItem: (k) => (map.has(k) ? map.get(k)! : null),
      setItem: (k, v) => {
        map.set(k, v);
      },
      removeItem: (k) => {
        map.delete(k);
      },
    };
    const repo = createProgressRepository({
      storage,
      now: () => '2026-12-13T12:00:00.000Z',
    });

    const loaded = repo.load();
    expect(loaded.warning).toBeNull();

    const incoming = applyToggleSubtopicComplete(loaded.store, 'sets-1', '2026-12-13T12:05:00.000Z');
    const json = repo.exportJson(incoming);
    const imported = repo.importJson(json, 'merge', loaded.store);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.mode).toBe('merge');
      expect(imported.store.completedSubtopics).toEqual(['sets-1']);
    }
  });
});

describe('ProgressProvider & useProgress React 19 lifecycle (F07)', () => {
  it('throws clear error when useProgress is called outside ProgressProvider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect(() => renderHook(() => useProgress())).toThrow(
        'useProgress must be used within a ProgressProvider',
      );
    } finally {
      spy.mockRestore();
    }
  });

  it('hydrates once, accumulates rapid same-tick mutations via storeRef, and manages warning lifecycle cleanly', () => {
    let persisted: UserProgressStoreV1 = createDefaultProgressStore('2026-12-13T09:00:00.000Z');
    let nextSaveWarning: StorageWarning | null = null;
    const initialWarning: StorageWarning = {
      code: 'CORRUPT_RECOVERED',
      messageTh: 'สำรองข้อมูลที่เสียหายแล้ว',
    };

    const loadSpy = vi.fn(() => ({ store: persisted, warning: initialWarning }));
    const saveSpy = vi.fn((store: UserProgressStoreV1) => {
      if (nextSaveWarning) {
        return { ok: false, warning: nextSaveWarning };
      }
      persisted = store;
      return { ok: true, warning: null };
    });
    const resetSpy = vi.fn(() => {
      persisted = createDefaultProgressStore('2026-12-13T12:00:00.000Z');
      return { store: persisted, warning: null };
    });

    const realRepo = createProgressRepository({ storage: null });
    const mockRepo: ProgressRepository = {
      load: loadSpy,
      save: saveSpy,
      reset: resetSpy,
      exportJson: (s) => realRepo.exportJson(s),
      importJson: (raw, mode, cur) => realRepo.importJson(raw, mode, cur),
    };

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <StrictMode>
        <ProgressProvider repository={mockRepo}>{children}</ProgressProvider>
      </StrictMode>
    );

    const { result } = renderHook(() => useProgress(), { wrapper });
    // C2-8: Even under React 19 <StrictMode>, activeRepo.load() MUST execute strictly ONCE on initial mount
    expect(loadSpy).toHaveBeenCalledTimes(1);
    expect(result.current.storageWarning?.code).toBe('CORRUPT_RECOVERED');

    // Rapid same-tick mutations MUST NOT lose updates
    act(() => {
      result.current.toggleSubtopicComplete('sub-1');
      result.current.toggleSubtopicComplete('sub-2');
      result.current.toggleFormulaPin('f-1');
      result.current.setActiveTrack('a-level-math2');
    });

    expect(result.current.store.completedSubtopics).toEqual(['sub-1', 'sub-2']);
    expect(result.current.store.pinnedFormulaIds).toEqual(['f-1']);
    expect(result.current.store.activeTrack).toBe('a-level-math2');
    // CORRUPT_RECOVERED persists across successful saves until dismissed
    expect(result.current.storageWarning?.code).toBe('CORRUPT_RECOVERED');

    act(() => {
      result.current.dismissStorageWarning();
    });
    expect(result.current.storageWarning).toBeNull();

    // Simulate QuotaExceededError on next save -> warning surfaces
    nextSaveWarning = { code: 'QUOTA_EXCEEDED', messageTh: 'เต็ม' };
    act(() => {
      result.current.markConceptCheckSolved('cc-1');
    });
    expect(result.current.store.conceptCheckSolved).toEqual(['cc-1']);
    expect(result.current.storageWarning?.code).toBe('QUOTA_EXCEEDED');

    // Subsequent successful save auto-clears transient QUOTA_EXCEEDED warning
    nextSaveWarning = null;
    act(() => {
      result.current.toggleSubtopicBookmark('sub-1');
    });
    expect(result.current.storageWarning).toBeNull();

    // Invalid import leaves state untouched and does not save
    const savesBefore = saveSpy.mock.calls.length;
    let invalidRes = result.current.importJson('{bad', 'merge');
    expect(invalidRes.ok).toBe(false);
    expect(saveSpy.mock.calls.length).toBe(savesBefore);

    // Valid export + replace import works synchronously
    const exported = result.current.exportJson();
    act(() => {
      result.current.resetAllProgress();
    });
    expect(result.current.store.completedSubtopics).toEqual([]);
    expect(resetSpy).toHaveBeenCalledTimes(1);

    act(() => {
      invalidRes = result.current.importJson(exported, 'replace');
    });
    expect(invalidRes.ok).toBe(true);
    expect(result.current.store.completedSubtopics).toEqual(['sub-1', 'sub-2']);
  });

  it('renders cleanly and persists across remounts using default localStorage repository', () => {
    function Consumer() {
      const { store, setActiveTrack } = useProgress();
      return (
        <div>
          <span data-testid="track">{store.activeTrack}</span>
          <button type="button" onClick={() => setActiveTrack('a-level-math2')}>
            switch
          </button>
        </div>
      );
    }

    const firstMount = render(
      <ProgressProvider>
        <Consumer />
      </ProgressProvider>,
    );
    expect(firstMount.getByTestId('track').textContent).toBe('a-level-math1');
    act(() => {
      firstMount.getByRole('button', { name: 'switch' }).click();
    });
    expect(firstMount.getByTestId('track').textContent).toBe('a-level-math2');
    firstMount.unmount();

    // Fresh provider mount hydrates persisted track from window.localStorage
    const secondMount = render(
      <ProgressProvider>
        <Consumer />
      </ProgressProvider>,
    );
    expect(secondMount.getByTestId('track').textContent).toBe('a-level-math2');
  });

  it('invokes real corrupt localStorage recovery strictly once under React 19 <StrictMode> preserving backup and CORRUPT_RECOVERED warning (C2-8)', () => {
    const rawCorrupt = '{broken thai corrupt json ข้อมูลเสียหาย';
    const backing = new Map<string, string>([[PROGRESS_STORAGE_KEY, rawCorrupt]]);
    const corruptStorage: StorageLike = {
      getItem: (k) => (backing.has(k) ? backing.get(k)! : null),
      setItem: (k, v) => {
        backing.set(k, v);
      },
      removeItem: (k) => {
        backing.delete(k);
      },
    };

    const realRepo = createProgressRepository({
      storage: corruptStorage,
      now: () => '2026-12-13T12:00:00.000Z',
    });
    const loadSpy = vi.spyOn(realRepo, 'load');

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <StrictMode>
        <ProgressProvider repository={realRepo}>{children}</ProgressProvider>
      </StrictMode>
    );

    const { result } = renderHook(() => useProgress(), { wrapper });
    expect(loadSpy).toHaveBeenCalledTimes(1);
    expect(result.current.storageWarning?.code).toBe('CORRUPT_RECOVERED');
    expect(backing.get(CORRUPT_BACKUP_KEY)).toBe(rawCorrupt);
    expect(result.current.store.schemaVersion).toBe(1);
  });
});
