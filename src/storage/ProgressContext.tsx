import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type JSX,
  type ReactNode,
} from 'react';
import type {
  ActiveMockExamState,
  ConfidenceLevel,
  ExamTrackId,
  FlashcardRating,
  ImportMode,
  ImportResult,
  LoadStoreResult,
  MockExamResult,
  ProgressContextValue,
  ProgressRepository,
  RecordQuestionAttemptInput,
  StorageWarning,
  UserProgressStoreV1,
} from '../types';
import {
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
  createProgressRepository,
} from './progressRepository';

const ProgressContext = createContext<ProgressContextValue | null>(null);

export interface ProgressProviderProps {
  children: ReactNode;
  /** Optional repository override for isolated unit/component tests. */
  repository?: ProgressRepository;
}

function isTransientWriteWarning(warning: StorageWarning | null): boolean {
  return (
    warning !== null &&
    (warning.code === 'QUOTA_EXCEEDED' || warning.code === 'STORAGE_UNAVAILABLE')
  );
}

/**
 * React 19 context provider managing client-side learning progress, synchronous rapid mutations,
 * non-blocking storage degradation warnings, and JSON backup/restore.
 */
export function ProgressProvider({ children, repository }: ProgressProviderProps): JSX.Element {
  const defaultRepoRef = useRef<ProgressRepository | null>(null);
  if (defaultRepoRef.current === null) {
    defaultRepoRef.current = createProgressRepository();
  }
  const activeRepo = repository ?? defaultRepoRef.current;

  const initialLoadRef = useRef<LoadStoreResult | null>(null);
  if (initialLoadRef.current === null) {
    initialLoadRef.current = activeRepo.load();
  }
  const initialLoad = initialLoadRef.current;

  const [store, setStore] = useState<UserProgressStoreV1>(initialLoad.store);
  const [storageWarning, setStorageWarning] = useState<StorageWarning | null>(
    initialLoad.warning,
  );

  const storeRef = useRef<UserProgressStoreV1>(initialLoad.store);
  const repoRef = useRef<ProgressRepository>(activeRepo);

  // Reload only if a caller explicitly swaps the injected `repository` prop after initial mount
  const prevRepoPropRef = useRef<ProgressRepository>(activeRepo);
  useEffect(() => {
    if (prevRepoPropRef.current !== activeRepo) {
      prevRepoPropRef.current = activeRepo;
      repoRef.current = activeRepo;
      const loaded = activeRepo.load();
      storeRef.current = loaded.store;
      setStore(loaded.store);
      setStorageWarning(loaded.warning);
    }
  }, [activeRepo]);

  const handleSaveResult = useCallback((saveOk: boolean, warning: StorageWarning | null): void => {
    if (!saveOk && warning) {
      setStorageWarning(warning);
    } else if (saveOk) {
      // Clear transient write errors on recovery while preserving CORRUPT_RECOVERED / UNSUPPORTED_VERSION until dismissed
      setStorageWarning((prev) => (isTransientWriteWarning(prev) ? null : prev));
    }
  }, []);

  /**
   * Synchronous ref-backed commit helper:
   * - Accumulates multiple rapid mutations in the same event tick without stale-closure loss.
   * - Executes `repo.save(next)` outside React state updaters (100% React 19 StrictMode clean).
   */
  const commitMutation = useCallback(
    (updater: (current: UserProgressStoreV1) => UserProgressStoreV1): void => {
      const current = storeRef.current;
      const next = updater(current);
      if (next === current) {
        return;
      }
      storeRef.current = next;
      setStore(next);
      const saveRes = repoRef.current.save(next);
      handleSaveResult(saveRes.ok, saveRes.warning);
    },
    [handleSaveResult],
  );

  const dismissStorageWarning = useCallback((): void => {
    setStorageWarning(null);
  }, []);

  const setActiveTrack = useCallback(
    (trackId: ExamTrackId): void => {
      commitMutation((cur) => applySetActiveTrack(cur, trackId));
    },
    [commitMutation],
  );

  const toggleSubtopicComplete = useCallback(
    (subtopicId: string): void => {
      commitMutation((cur) => applyToggleSubtopicComplete(cur, subtopicId));
    },
    [commitMutation],
  );

  const toggleSubtopicBookmark = useCallback(
    (subtopicId: string): void => {
      commitMutation((cur) => applyToggleSubtopicBookmark(cur, subtopicId));
    },
    [commitMutation],
  );

  const toggleFormulaPin = useCallback(
    (formulaId: string): void => {
      commitMutation((cur) => applyToggleFormulaPin(cur, formulaId));
    },
    [commitMutation],
  );

  const markConceptCheckSolved = useCallback(
    (checkId: string): void => {
      commitMutation((cur) => applyMarkConceptCheckSolved(cur, checkId));
    },
    [commitMutation],
  );

  const recordQuestionAttempt = useCallback(
    (input: RecordQuestionAttemptInput): void => {
      commitMutation((cur) => applyRecordQuestionAttempt(cur, input));
    },
    [commitMutation],
  );

  const setQuestionConfidence = useCallback(
    (questionId: string, confidence: ConfidenceLevel): void => {
      commitMutation((cur) => applySetQuestionConfidence(cur, questionId, confidence));
    },
    [commitMutation],
  );

  const toggleQuestionBookmark = useCallback(
    (questionId: string): void => {
      commitMutation((cur) => applyToggleQuestionBookmark(cur, questionId));
    },
    [commitMutation],
  );

  const resolveMistake = useCallback(
    (questionId: string, resolved: boolean = true): void => {
      commitMutation((cur) => applyResolveMistake(cur, questionId, resolved));
    },
    [commitMutation],
  );

  const rateFlashcard = useCallback(
    (cardId: string, rating: FlashcardRating): void => {
      commitMutation((cur) => applyRateFlashcard(cur, cardId, rating));
    },
    [commitMutation],
  );

  const saveActiveMockExam = useCallback(
    (state: ActiveMockExamState | null): void => {
      commitMutation((cur) => applySaveActiveMockExam(cur, state));
    },
    [commitMutation],
  );

  const completeMockExam = useCallback(
    (result: MockExamResult): void => {
      commitMutation((cur) => applyCompleteMockExam(cur, result));
    },
    [commitMutation],
  );

  const exportJson = useCallback((): string => {
    return repoRef.current.exportJson(storeRef.current);
  }, []);

  const importJson = useCallback(
    (text: string, mode: ImportMode): ImportResult => {
      const result = repoRef.current.importJson(text, mode, storeRef.current);
      if (result.ok) {
        storeRef.current = result.store;
        setStore(result.store);
        const saveRes = repoRef.current.save(result.store);
        handleSaveResult(saveRes.ok, saveRes.warning);
      }
      return result;
    },
    [handleSaveResult],
  );

  const resetAllProgress = useCallback((): void => {
    const resetRes = repoRef.current.reset();
    storeRef.current = resetRes.store;
    setStore(resetRes.store);
    setStorageWarning(resetRes.warning);
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      store,
      storageWarning,
      dismissStorageWarning,
      setActiveTrack,
      toggleSubtopicComplete,
      toggleSubtopicBookmark,
      toggleFormulaPin,
      markConceptCheckSolved,
      recordQuestionAttempt,
      setQuestionConfidence,
      toggleQuestionBookmark,
      resolveMistake,
      rateFlashcard,
      saveActiveMockExam,
      completeMockExam,
      exportJson,
      importJson,
      resetAllProgress,
    }),
    [
      store,
      storageWarning,
      dismissStorageWarning,
      setActiveTrack,
      toggleSubtopicComplete,
      toggleSubtopicBookmark,
      toggleFormulaPin,
      markConceptCheckSolved,
      recordQuestionAttempt,
      setQuestionConfidence,
      toggleQuestionBookmark,
      resolveMistake,
      rateFlashcard,
      saveActiveMockExam,
      completeMockExam,
      exportJson,
      importJson,
      resetAllProgress,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

/** Accesses the MathCraft TH progress state and actions. Must be called inside `<ProgressProvider>`. */
export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (ctx === null) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return ctx;
}

/** Optional progress hook returning null if rendered outside `<ProgressProvider>`. */
export function useOptionalProgress(): ProgressContextValue | null {
  return useContext(ProgressContext);
}

/** Ensures a `<ProgressProvider>` exists without nesting when tests supply their own provider. */
export function EnsureProgressProvider({ children }: { children: ReactNode }): JSX.Element {
  const existing = useContext(ProgressContext);
  if (existing !== null) {
    return <>{children}</>;
  }
  return <ProgressProvider>{children}</ProgressProvider>;
}
