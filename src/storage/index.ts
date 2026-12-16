// F07: Export / Import Validation & Sanitization
export {
  MAX_IMPORT_BYTES,
  MAX_MOCK_EXAM_HISTORY,
  createExportFilename,
  exportProgressJson,
  importProgressJson,
  validateAndSanitizeStoreV1,
  type StoreValidationResult,
} from './exportImport';

// F07: Defensive localStorage Persistence Adapter
export {
  CORRUPT_BACKUP_KEY,
  CURRENT_SCHEMA_VERSION,
  PROGRESS_STORAGE_KEY,
  createDefaultProgressStore,
  loadProgressStore,
  resetProgressStore,
  saveProgressStore,
  type StorageLike,
} from './localStorageAdapter';

// F07: Pure State Reducers & Repository Factory
export {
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
  type CreateProgressRepositoryOptions,
} from './progressRepository';

// F07: React 19 Progress Context & Hook
export {
  EnsureProgressProvider,
  ProgressProvider,
  useOptionalProgress,
  useProgress,
  type ProgressProviderProps,
} from './ProgressContext';

// Cycle 1 & 2: Growth, Pro Pass, Diagnostic & Retention Store & Context
export {
  DAILY_CHALLENGE_XP_REWARD,
  GROWTH_STORAGE_KEY,
  applyActivateProPlan,
  applyAddXp,
  applyClearDiagnosticResult,
  applyDeactivatePro,
  applyRecordDailyChallengeComplete,
  applySaveDiagnosticResult,
  applyToggleProDemo,
  computeGrowthLevel,
  createDefaultGrowthStore,
  getDailySeedFromDateKey,
  getLocalDateKey,
  isProActive,
  loadGrowthStore,
  sanitizeGrowthStore,
  saveGrowthStore,
  type DiagnosticChapterScore,
  type DiagnosticResultSnapshot,
  type GrowthStoreV1,
  type PaidProPlanId,
  type PaymentMethodId,
  type ProPlanId,
  type ProStatus,
} from './growthStore';

export {
  EnsureGrowthProvider,
  GrowthProvider,
  useGrowth,
  useOptionalGrowth,
  type GrowthContextValue,
  type GrowthProviderProps,
} from './GrowthContext';

