import type {
  ConfidenceLevel,
  MasteryStatus,
  Question,
  QuestionAttemptRecord,
  Topic,
  TopicId,
  TopicMasterySummary,
} from '../types';

/** Minimum number of scored (`correct` or `wrong`) unique questions required to exit neutral `'unrated'` guard. */
export const MIN_ATTEMPTS_FOR_RATING = 3;

/** Numeric confidence percentages mapped from 3-level post-solution self-checks. */
export const CONFIDENCE_SCORE_PCT: Readonly<Record<ConfidenceLevel, number>> = {
  high: 100,
  medium: 60,
  low: 20,
} as const;

/** Authentic Thai Traffic-Light mastery labels aligned with SaveMyExams + Survey 2 §6.3. */
export const MASTERY_STATUS_LABELS_TH: Readonly<Record<MasteryStatus, string>> = {
  green: 'แข็งแกร่ง',
  amber: 'กำลังพัฒนา',
  red: 'ควรทบทวนเร่งด่วน',
  unrated: 'กำลังเก็บข้อมูล',
} as const;

/** Aggregate readiness metrics across all active topics for the Strengths & Weaknesses Dashboard. */
export interface OverallReadinessSummary {
  totalQuestions: number;
  totalAttempted: number;
  totalCorrect: number;
  totalWrong: number;
  totalRevealedOnly: number;
  overallAccuracyPct: number;
  overallWeightedScorePct: number | null;
  ratedTopicCount: number;
  totalTopicCount: number;
  countsByStatus: Record<MasteryStatus, number>;
  readinessStatus: MasteryStatus;
  readinessLabelTh: string;
}

export type RecommendationActionKind =
  | 'remediate'
  | 'strengthen'
  | 'start_high_roi'
  | 'maintain';

export interface RecommendedTopicAction {
  topicId: TopicId;
  summary: TopicMasterySummary;
  isHighRoi: boolean;
  actionKind: RecommendationActionKind;
  reasonTh: string;
}

function hasOwn(obj: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function isConfidenceLevel(value: unknown): value is ConfidenceLevel {
  return value === 'high' || value === 'medium' || value === 'low';
}

function roundToTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Computes Traffic-Light Strengths & Weaknesses mastery for a single topic using Survey 2 §6.3:
 * - Weighted per-question score = `70% accuracy + 30% confidence` (or `100% accuracy` when unrated).
 * - `< 3` scored unique attempts -> `'unrated'` (`กำลังเก็บข้อมูล`, `weightedScorePct: null`).
 * - `>= 75%` -> `'green'`, `50–74.9%` -> `'amber'`, `< 50%` -> `'red'`.
 * - `revealed_only` attempts are tracked separately and NEVER inflate accuracy or exit `< 3` guard.
 */
export function computeTopicMastery(
  topicId: TopicId,
  questions: readonly Question[],
  attempts: Record<string, QuestionAttemptRecord>,
): TopicMasterySummary {
  const seenQuestionIds = new Set<string>();
  const uniqueTopicQuestions: Question[] = [];

  for (const q of questions) {
    if (q.topicId === topicId && !seenQuestionIds.has(q.id)) {
      seenQuestionIds.add(q.id);
      uniqueTopicQuestions.push(q);
    }
  }

  const totalQuestions = uniqueTopicQuestions.length;
  let correctCount = 0;
  let wrongCount = 0;
  let revealedOnlyCount = 0;
  let weightedSum = 0;
  let confidenceSum = 0;
  let confidenceRatedCount = 0;
  let hasWrongWithHighConfidence = false;

  for (const q of uniqueTopicQuestions) {
    const rec = hasOwn(attempts, q.id) ? attempts[q.id] : undefined;
    if (!rec) continue;

    if (rec.lastStatus === 'revealed_only') {
      revealedOnlyCount += 1;
      continue;
    }

    if (rec.lastStatus === 'correct' || rec.lastStatus === 'wrong') {
      const isCorrect = rec.lastStatus === 'correct';
      if (isCorrect) {
        correctCount += 1;
      } else {
        wrongCount += 1;
      }

      const accScore = isCorrect ? 100 : 0;

      if (isConfidenceLevel(rec.confidence)) {
        const confScore = CONFIDENCE_SCORE_PCT[rec.confidence];
        confidenceSum += confScore;
        confidenceRatedCount += 1;
        // Exact integer arithmetic: yields 100, 88, 76, 30, 18, or 6 (zero IEEE-754 float drift)
        weightedSum += (70 * accScore + 30 * confScore) / 100;

        if (!isCorrect && rec.confidence === 'high') {
          hasWrongWithHighConfidence = true;
        }
      } else {
        weightedSum += accScore;
      }
    }
  }

  const attemptedCount = correctCount + wrongCount;
  const accuracyPct =
    attemptedCount === 0 ? 0 : roundToTenth((correctCount / attemptedCount) * 100);
  const confidenceScorePct =
    confidenceRatedCount === 0 ? null : roundToTenth(confidenceSum / confidenceRatedCount);
  const remainingForRating = Math.max(0, MIN_ATTEMPTS_FOR_RATING - attemptedCount);

  let status: MasteryStatus;
  let weightedScorePct: number | null;

  if (attemptedCount < MIN_ATTEMPTS_FOR_RATING) {
    status = 'unrated';
    weightedScorePct = null;
  } else {
    // Exact integer threshold checks immune to floating-point rounding drift
    const isGreen = weightedSum >= 75 * attemptedCount;
    const isAmber = !isGreen && weightedSum >= 50 * attemptedCount;
    status = isGreen ? 'green' : isAmber ? 'amber' : 'red';

    let rounded = roundToTenth(weightedSum / attemptedCount);
    if (status === 'amber' && rounded >= 75) {
      rounded = 74.9;
    } else if (status === 'red' && rounded >= 50) {
      rounded = 49.9;
    }
    weightedScorePct = rounded;
  }

  const hasOverconfidenceFlag =
    hasWrongWithHighConfidence ||
    (attemptedCount >= MIN_ATTEMPTS_FOR_RATING &&
      accuracyPct < 50 &&
      confidenceScorePct !== null &&
      confidenceScorePct >= 80);

  return {
    topicId,
    status,
    totalQuestions,
    attemptedCount,
    correctCount,
    wrongCount,
    revealedOnlyCount,
    accuracyPct,
    confidenceScorePct,
    weightedScorePct,
    hasOverconfidenceFlag,
    statusLabelTh: MASTERY_STATUS_LABELS_TH[status],
    remainingForRating,
  };
}

/** Computes `TopicMasterySummary` for an ordered list of topic IDs. */
export function computeAllTopicsMastery(
  topicIds: readonly TopicId[],
  questions: readonly Question[],
  attempts: Record<string, QuestionAttemptRecord>,
): TopicMasterySummary[] {
  return topicIds.map((topicId) => computeTopicMastery(topicId, questions, attempts));
}

/** Computes aggregate readiness statistics across a set of topic mastery summaries. */
export function computeOverallReadiness(
  summaries: readonly TopicMasterySummary[],
): OverallReadinessSummary {
  let totalQuestions = 0;
  let totalAttempted = 0;
  let totalCorrect = 0;
  let totalWrong = 0;
  let totalRevealedOnly = 0;
  let ratedWeightedSum = 0;
  let ratedTopicCount = 0;

  const countsByStatus: Record<MasteryStatus, number> = {
    green: 0,
    amber: 0,
    red: 0,
    unrated: 0,
  };

  for (const s of summaries) {
    totalQuestions += s.totalQuestions;
    totalAttempted += s.attemptedCount;
    totalCorrect += s.correctCount;
    totalWrong += s.wrongCount;
    totalRevealedOnly += s.revealedOnlyCount;
    countsByStatus[s.status] += 1;

    if (s.status !== 'unrated' && s.weightedScorePct !== null) {
      ratedWeightedSum += s.weightedScorePct;
      ratedTopicCount += 1;
    }
  }

  const overallAccuracyPct =
    totalAttempted === 0 ? 0 : roundToTenth((totalCorrect / totalAttempted) * 100);

  let overallWeightedScorePct: number | null = null;
  let readinessStatus: MasteryStatus = 'unrated';

  if (ratedTopicCount > 0) {
    const rawAvg = ratedWeightedSum / ratedTopicCount;
    const isGreen = rawAvg >= 75 - 1e-12;
    const isAmber = !isGreen && rawAvg >= 50 - 1e-12;
    readinessStatus = isGreen ? 'green' : isAmber ? 'amber' : 'red';

    let rounded = roundToTenth(rawAvg);
    if (readinessStatus === 'amber' && rounded >= 75) {
      rounded = 74.9;
    } else if (readinessStatus === 'red' && rounded >= 50) {
      rounded = 49.9;
    }
    overallWeightedScorePct = rounded;
  }

  return {
    totalQuestions,
    totalAttempted,
    totalCorrect,
    totalWrong,
    totalRevealedOnly,
    overallAccuracyPct,
    overallWeightedScorePct,
    ratedTopicCount,
    totalTopicCount: summaries.length,
    countsByStatus,
    readinessStatus,
    readinessLabelTh: MASTERY_STATUS_LABELS_TH[readinessStatus],
  };
}

const STATUS_TIER: Readonly<Record<MasteryStatus, number>> = {
  red: 0,
  amber: 1,
  unrated: 2,
  green: 3,
} as const;

/**
 * Recommends study actions sorted deterministically by priority:
 * `red` (remediate) -> `amber` (strengthen) -> `unrated` high-ROI "บทน่าเก็บ" first -> `green` (maintain).
 */
export function recommendHighRoiTopics(
  topics: readonly Topic[],
  summaries: readonly TopicMasterySummary[],
  limit?: number,
): RecommendedTopicAction[] {
  const topicById = new Map<TopicId, Topic>();
  for (const t of topics) {
    topicById.set(t.id, t);
  }

  interface SortEntry {
    action: RecommendedTopicAction;
    tier: number;
    scoreSort: number;
    avgQ: number;
    order: number;
  }

  const entries: SortEntry[] = [];

  for (const summary of summaries) {
    const topic = topicById.get(summary.topicId);
    const isHighRoi = topic?.isHighRoi === true;
    const avgQ = topic?.aLevelAvgQuestions ?? 0;
    const order = topic?.order ?? Number.MAX_SAFE_INTEGER;
    const tier = STATUS_TIER[summary.status];

    let actionKind: RecommendationActionKind;
    let reasonTh: string;

    switch (summary.status) {
      case 'red':
        actionKind = 'remediate';
        reasonTh = summary.hasOverconfidenceFlag
          ? 'คะแนนยังต่ำกว่าเกณฑ์และมีข้อที่มั่นใจสูงแต่ตอบผิด แนะนำทบทวนเนื้อหาและแก้ข้อผิดพลาดเร่งด่วน'
          : isHighRoi
            ? 'บทน่าเก็บที่ยังมีคะแนนต่ำกว่า 50% ควรรีบทบทวนเพื่อดึงคะแนนรวมขึ้นได้เร็ว'
            : 'คะแนนความแม่นยำยังต่ำกว่า 50% แนะนำทบทวนสรุปเนื้อหาและทำโจทย์ระดับง่าย–ปานกลาง';
        break;
      case 'amber':
        actionKind = 'strengthen';
        reasonTh = isHighRoi
          ? 'บทน่าเก็บที่ใกล้ผ่านเกณฑ์แข็งแกร่งแล้ว ฝึกเพิ่มอีกเล็กน้อยจะช่วยการันตีคะแนน'
          : 'อยู่ระหว่างพัฒนา (50–74%) แนะนำฝึกโจทย์เพิ่มเติมเพื่อดันระดับให้ถึงเกณฑ์แข็งแกร่ง';
        break;
      case 'unrated':
        actionKind = 'start_high_roi';
        reasonTh = isHighRoi
          ? `บทน่าเก็บคะแนน — ทำเพิ่มอีก ${summary.remainingForRating} ข้อเพื่อเริ่มประเมินความพร้อม`
          : `กำลังเก็บข้อมูล — ทำเพิ่มอีก ${summary.remainingForRating} ข้อเพื่อแสดงระดับความแม่นยำ`;
        break;
      case 'green':
        actionKind = 'maintain';
        reasonTh = 'ความพร้อมอยู่ในระดับแข็งแกร่งแล้ว แนะนำทบทวนแฟลชการ์ดและฝึกจับเวลาเพื่อรักษาความแม่นยำ';
        break;
    }

    entries.push({
      action: {
        topicId: summary.topicId,
        summary,
        isHighRoi,
        actionKind,
        reasonTh,
      },
      tier,
      scoreSort: summary.weightedScorePct ?? Number.POSITIVE_INFINITY,
      avgQ,
      order,
    });
  }

  entries.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;

    if (a.action.summary.status === 'unrated') {
      if (a.action.isHighRoi !== b.action.isHighRoi) {
        return a.action.isHighRoi ? -1 : 1;
      }
      if (a.avgQ !== b.avgQ) return b.avgQ - a.avgQ;
      if (a.order !== b.order) return a.order - b.order;
    } else {
      if (a.scoreSort !== b.scoreSort) return a.scoreSort - b.scoreSort;
      if (a.action.isHighRoi !== b.action.isHighRoi) {
        return a.action.isHighRoi ? -1 : 1;
      }
      if (a.avgQ !== b.avgQ) return b.avgQ - a.avgQ;
      if (a.order !== b.order) return a.order - b.order;
    }

    return a.action.topicId < b.action.topicId
      ? -1
      : a.action.topicId > b.action.topicId
        ? 1
        : 0;
  });

  const actions = entries.map((e) => e.action);
  if (typeof limit === 'number' && Number.isFinite(limit) && limit >= 0) {
    return actions.slice(0, Math.floor(limit));
  }
  return actions;
}

/**
 * Returns weak (`'red'` or `'amber'`) topic IDs ordered `'red'` before `'amber'`,
 * then lowest `weightedScorePct` first, then lexicographically by `topicId`.
 */
export function getWeakTopicIds(summaries: readonly TopicMasterySummary[]): TopicId[] {
  return summaries
    .filter((s) => s.status === 'red' || s.status === 'amber')
    .slice()
    .sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === 'red' ? -1 : 1;
      }
      const sa = a.weightedScorePct ?? 0;
      const sb = b.weightedScorePct ?? 0;
      if (sa !== sb) return sa - sb;
      return a.topicId < b.topicId ? -1 : a.topicId > b.topicId ? 1 : 0;
    })
    .map((s) => s.topicId);
}
