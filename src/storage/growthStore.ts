import type { ExamTrackId, TopicId } from '../types';
import type { StorageLike } from './localStorageAdapter';

/** Separate localStorage key for MathCraft TH conversion, Pro Pass & diagnostic state (v1). */
export const GROWTH_STORAGE_KEY = 'mathcraft_th_growth_v1';

export type ProPlanId = 'free' | 'monthly' | 'term' | 'annual';

export type PaidProPlanId = Exclude<ProPlanId, 'free'>;

export type ProStatus = 'inactive' | 'demo_trial' | 'active';

export type PaymentMethodId = 'promptpay' | 'seven_eleven' | 'card';

export interface DiagnosticChapterScore {
  topicId: TopicId;
  correct: number;
  total: number;
  accuracyPct: number;
}

export interface DiagnosticResultSnapshot {
  completedAt: string;
  trackId: ExamTrackId;
  facultyGoalId: string;
  correctCount: number;
  totalQuestions: number;
  calibratedScore: number;
  projectedJumpMin: number;
  projectedJumpMax: number;
  chapterScores: DiagnosticChapterScore[];
  weakestTopicIds: TopicId[];
  wrongQuestionIds: string[];
  timeSpentSec: number;
  syncedToMistakes?: boolean;
}

export interface GrowthStoreV1 {
  version: 1;
  proPlan: ProPlanId;
  proStatus: ProStatus;
  proActivatedAt: string | null;
  paymentMethod: PaymentMethodId | null;
  diagnosticResult: DiagnosticResultSnapshot | null;
  streakDays: number;
  lastActiveDate: string | null;
  xpTotal: number;
  dailyCompletedDates: string[];
}

const VALID_PLANS = new Set<string>(['free', 'monthly', 'term', 'annual']);
const VALID_STATUSES = new Set<string>(['inactive', 'demo_trial', 'active']);
const VALID_PAYMENTS = new Set<string>(['promptpay', 'seven_eleven', 'card']);
const VALID_TRACKS = new Set<string>(['a-level-math1', 'a-level-math2']);
const VALID_TOPICS = new Set<string>([
  'sets',
  'functions-quadratic',
  'trig',
  'conics',
  'statistics',
  'calculus',
]);

export function createDefaultGrowthStore(): GrowthStoreV1 {
  return {
    version: 1,
    proPlan: 'free',
    proStatus: 'inactive',
    proActivatedAt: null,
    paymentMethod: null,
    diagnosticResult: null,
    streakDays: 0,
    lastActiveDate: null,
    xpTotal: 0,
    dailyCompletedDates: [],
  };
}

export function isProActive(store: GrowthStoreV1): boolean {
  return store.proStatus === 'active' || store.proStatus === 'demo_trial';
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeDiagnosticResult(raw: unknown): DiagnosticResultSnapshot | null {
  if (!isPlainRecord(raw)) return null;
  const trackId = typeof raw.trackId === 'string' && VALID_TRACKS.has(raw.trackId)
    ? (raw.trackId as ExamTrackId)
    : null;
  if (!trackId) return null;

  const totalQuestions =
    typeof raw.totalQuestions === 'number' && Number.isFinite(raw.totalQuestions) && raw.totalQuestions > 0
      ? Math.round(raw.totalQuestions)
      : 6;
  const correctCount =
    typeof raw.correctCount === 'number' && Number.isFinite(raw.correctCount)
      ? Math.min(totalQuestions, Math.max(0, Math.round(raw.correctCount)))
      : 0;
  const calibratedScore =
    typeof raw.calibratedScore === 'number' && Number.isFinite(raw.calibratedScore)
      ? Math.min(100, Math.max(0, Math.round(raw.calibratedScore)))
      : 20;
  const projectedJumpMin =
    typeof raw.projectedJumpMin === 'number' && Number.isFinite(raw.projectedJumpMin)
      ? Math.max(0, Math.round(raw.projectedJumpMin))
      : 8;
  const projectedJumpMax =
    typeof raw.projectedJumpMax === 'number' && Number.isFinite(raw.projectedJumpMax)
      ? Math.max(projectedJumpMin, Math.round(raw.projectedJumpMax))
      : projectedJumpMin + 6;
  const timeSpentSec =
    typeof raw.timeSpentSec === 'number' && Number.isFinite(raw.timeSpentSec) && raw.timeSpentSec >= 0
      ? Math.round(raw.timeSpentSec)
      : 0;

  const chapterScores: DiagnosticChapterScore[] = Array.isArray(raw.chapterScores)
    ? raw.chapterScores
        .filter((entry): entry is Record<string, unknown> => isPlainRecord(entry))
        .filter((entry) => typeof entry.topicId === 'string' && VALID_TOPICS.has(entry.topicId))
        .map((entry) => {
          const total =
            typeof entry.total === 'number' && Number.isFinite(entry.total) && entry.total > 0
              ? Math.round(entry.total)
              : 1;
          const correct =
            typeof entry.correct === 'number' && Number.isFinite(entry.correct)
              ? Math.min(total, Math.max(0, Math.round(entry.correct)))
              : 0;
          const accuracyPct = Math.round((correct / total) * 100);
          return {
            topicId: entry.topicId as TopicId,
            correct,
            total,
            accuracyPct,
          };
        })
    : [];

  const weakestTopicIds: TopicId[] = Array.isArray(raw.weakestTopicIds)
    ? raw.weakestTopicIds.filter(
        (id): id is TopicId => typeof id === 'string' && VALID_TOPICS.has(id),
      )
    : [];

  const wrongQuestionIds: string[] = Array.isArray(raw.wrongQuestionIds)
    ? raw.wrongQuestionIds.filter((id): id is string => typeof id === 'string' && id.length > 0)
    : [];

  return {
    completedAt: typeof raw.completedAt === 'string' ? raw.completedAt : new Date().toISOString(),
    trackId,
    facultyGoalId: typeof raw.facultyGoalId === 'string' ? raw.facultyGoalId : 'med-kotsp',
    correctCount,
    totalQuestions,
    calibratedScore,
    projectedJumpMin,
    projectedJumpMax,
    chapterScores,
    weakestTopicIds,
    wrongQuestionIds,
    timeSpentSec,
    syncedToMistakes: Boolean(raw.syncedToMistakes),
  };
}

export function sanitizeGrowthStore(raw: unknown): GrowthStoreV1 {
  const defaults = createDefaultGrowthStore();
  if (!isPlainRecord(raw)) return defaults;

  const proPlan: ProPlanId =
    typeof raw.proPlan === 'string' && VALID_PLANS.has(raw.proPlan)
      ? (raw.proPlan as ProPlanId)
      : 'free';

  const proStatus: ProStatus =
    typeof raw.proStatus === 'string' && VALID_STATUSES.has(raw.proStatus)
      ? (raw.proStatus as ProStatus)
      : 'inactive';

  const paymentMethod: PaymentMethodId | null =
    typeof raw.paymentMethod === 'string' && VALID_PAYMENTS.has(raw.paymentMethod)
      ? (raw.paymentMethod as PaymentMethodId)
      : null;

  const proActivatedAt =
    typeof raw.proActivatedAt === 'string' && raw.proActivatedAt.length > 0
      ? raw.proActivatedAt
      : null;

  const streakDays =
    typeof raw.streakDays === 'number' && Number.isFinite(raw.streakDays) && raw.streakDays >= 0
      ? Math.floor(raw.streakDays)
      : 0;

  const lastActiveDate =
    typeof raw.lastActiveDate === 'string' && raw.lastActiveDate.length > 0
      ? raw.lastActiveDate
      : null;

  const xpTotal =
    typeof raw.xpTotal === 'number' && Number.isFinite(raw.xpTotal) && raw.xpTotal >= 0
      ? Math.floor(raw.xpTotal)
      : 0;

  const dailyCompletedDates = Array.isArray(raw.dailyCompletedDates)
    ? Array.from(
        new Set(
          raw.dailyCompletedDates.filter(
            (d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d),
          ),
        ),
      ).slice(-120)
    : [];

  return {
    version: 1,
    proPlan: proStatus === 'inactive' ? 'free' : proPlan === 'free' ? 'annual' : proPlan,
    proStatus,
    proActivatedAt: proStatus === 'inactive' ? null : proActivatedAt,
    paymentMethod: proStatus === 'active' ? paymentMethod : null,
    diagnosticResult: sanitizeDiagnosticResult(raw.diagnosticResult),
    streakDays,
    lastActiveDate,
    xpTotal,
    dailyCompletedDates,
  };
}

function resolveStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage === null) return null;
  if (storage !== undefined) {
    return typeof storage.getItem === 'function' &&
      typeof storage.setItem === 'function' &&
      typeof storage.removeItem === 'function'
      ? storage
      : null;
  }
  try {
    const ls = globalThis.localStorage;
    return ls &&
      typeof ls.getItem === 'function' &&
      typeof ls.setItem === 'function' &&
      typeof ls.removeItem === 'function'
      ? ls
      : null;
  } catch {
    return null;
  }
}

export function loadGrowthStore(storage?: StorageLike | null): GrowthStoreV1 {
  const resolved = resolveStorage(storage);
  if (!resolved) return createDefaultGrowthStore();

  try {
    const raw = resolved.getItem(GROWTH_STORAGE_KEY);
    if (!raw) return createDefaultGrowthStore();
    const parsed: unknown = JSON.parse(raw);
    return sanitizeGrowthStore(parsed);
  } catch {
    return createDefaultGrowthStore();
  }
}

export function saveGrowthStore(
  store: GrowthStoreV1,
  storage?: StorageLike | null,
): boolean {
  const resolved = resolveStorage(storage);
  if (!resolved) return false;
  try {
    resolved.setItem(GROWTH_STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function applyToggleProDemo(
  store: GrowthStoreV1,
  nowIso: string = new Date().toISOString(),
): GrowthStoreV1 {
  if (isProActive(store)) {
    return {
      ...store,
      proPlan: 'free',
      proStatus: 'inactive',
      proActivatedAt: null,
      paymentMethod: null,
    };
  }
  return {
    ...store,
    proPlan: 'annual',
    proStatus: 'demo_trial',
    proActivatedAt: nowIso,
    paymentMethod: null,
  };
}

export function applyActivateProPlan(
  store: GrowthStoreV1,
  plan: PaidProPlanId,
  paymentMethod: PaymentMethodId,
  nowIso: string = new Date().toISOString(),
): GrowthStoreV1 {
  return {
    ...store,
    proPlan: plan,
    proStatus: 'active',
    proActivatedAt: nowIso,
    paymentMethod,
  };
}

export function applyDeactivatePro(store: GrowthStoreV1): GrowthStoreV1 {
  if (!isProActive(store)) return store;
  return {
    ...store,
    proPlan: 'free',
    proStatus: 'inactive',
    proActivatedAt: null,
    paymentMethod: null,
  };
}

export function applySaveDiagnosticResult(
  store: GrowthStoreV1,
  snapshot: DiagnosticResultSnapshot,
): GrowthStoreV1 {
  return {
    ...store,
    diagnosticResult: snapshot,
  };
}

export function applyClearDiagnosticResult(store: GrowthStoreV1): GrowthStoreV1 {
  if (store.diagnosticResult === null) return store;
  return {
    ...store,
    diagnosticResult: null,
  };
}

export function applyAddXp(store: GrowthStoreV1, amount: number): GrowthStoreV1 {
  const delta = Math.max(0, Math.round(amount));
  if (delta <= 0) return store;
  return {
    ...store,
    xpTotal: store.xpTotal + delta,
  };
}

export const DAILY_CHALLENGE_XP_REWARD = 30;

export function computeGrowthLevel(xpTotal: number): number {
  const safeXp = Number.isFinite(xpTotal) && xpTotal > 0 ? Math.floor(xpTotal) : 0;
  return Math.floor(safeXp / 100) + 1;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailySeedFromDateKey(dateKey: string): number {
  const numeric = Number(dateKey.replace(/-/g, ''));
  return Number.isFinite(numeric) && numeric > 0 ? Math.floor(numeric) : 20260101;
}

function getPreviousDateKey(dateKey: string): string | null {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] - 1));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function applyRecordDailyChallengeComplete(
  store: GrowthStoreV1,
  dateKey: string,
  xpReward: number = DAILY_CHALLENGE_XP_REWARD,
): GrowthStoreV1 {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return store;
  const alreadyCompleted = store.dailyCompletedDates.includes(dateKey);
  if (alreadyCompleted) {
    return store;
  }

  const nextDates = [...store.dailyCompletedDates, dateKey].slice(-120);

  let nextStreak = store.streakDays;
  if (store.lastActiveDate === dateKey) {
    nextStreak = Math.max(1, store.streakDays);
  } else if (store.lastActiveDate && store.lastActiveDate === getPreviousDateKey(dateKey)) {
    nextStreak = store.streakDays + 1;
  } else {
    nextStreak = 1;
  }

  const deltaXp = Math.max(0, Math.round(xpReward));

  return {
    ...store,
    streakDays: nextStreak,
    lastActiveDate: dateKey,
    xpTotal: store.xpTotal + deltaXp,
    dailyCompletedDates: nextDates,
  };
}
