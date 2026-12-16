import type { ExamTrackId, Question, TopicId } from '../../types';
import {
  ROUTES,
  buildFormulasPath,
  buildLabPath,
  buildNotePath,
  buildPracticePath,
  buildTargetTestPath,
} from '../../app/routes';
import {
  getNotesByTopic,
  getQuestionById,
  getTopicById,
} from '../../data/curriculum';
import type { DiagnosticChapterScore, DiagnosticResultSnapshot } from '../../storage';

/**
 * Curated 6-question 3-minute diagnostic banks verified directly against `ALL_QUESTIONS`:
 * - Math 1 (รหัส 61): 1 representative MCQ per chapter across all 6 chapters (includes ก/ข/ค compound item)
 * - Math 2 (รหัส 62): 2 representative MCQs per core chapter (sets, functions-quadratic, statistics)
 */
export const DIAGNOSTIC_QUESTION_IDS: Record<ExamTrackId, readonly string[]> = {
  'a-level-math1': [
    'q-sets-003',
    'q-quad-001',
    'q-trig-004',
    'q-conics-004',
    'q-stats-005',
    'q-calc-004',
  ],
  'a-level-math2': [
    'q-sets-001',
    'q-sets-003',
    'q-quad-001',
    'q-quad-004',
    'q-stats-001',
    'q-stats-005',
  ],
} as const;

export const TOPIC_SHORT_LABELS_TH: Record<TopicId, string> = {
  sets: 'เซต',
  'functions-quadratic': 'ฟังก์ชันกำลังสอง',
  trig: 'ตรีโกณมิติ',
  conics: 'ภาคตัดกรวย',
  statistics: 'สถิติ & Z',
  calculus: 'แคลคูลัส',
};

export function getDiagnosticQuestions(trackId: ExamTrackId): Question[] {
  const ids = DIAGNOSTIC_QUESTION_IDS[trackId];
  const resolved: Question[] = [];
  for (const id of ids) {
    const q = getQuestionById(id);
    if (q) resolved.push(q);
  }
  return resolved;
}

export interface EvaluateDiagnosticInput {
  trackId: ExamTrackId;
  facultyGoalId: string;
  questions: readonly Question[];
  answers: Record<string, string>;
  timeSpentSec: number;
  completedAt?: string;
}

/**
 * Calibrates a 6-question diagnostic into an honest TCAS A-Level score forecast (18..92),
 * projected 14-day score jump range, chapter breakdown, and prioritized weakest topics.
 */
export function evaluateDiagnosticSession(
  input: EvaluateDiagnosticInput,
): DiagnosticResultSnapshot {
  const { trackId, facultyGoalId, questions, answers, timeSpentSec } = input;
  const totalQuestions = Math.max(1, questions.length);

  const byTopic = new Map<TopicId, { correct: number; total: number }>();
  const orderedTopics: TopicId[] = [];
  const wrongQuestionIds: string[] = [];

  let correctCount = 0;
  let weightedEarned = 0;
  let weightedTotal = 0;

  for (const q of questions) {
    if (!byTopic.has(q.topicId)) {
      byTopic.set(q.topicId, { correct: 0, total: 0 });
      orderedTopics.push(q.topicId);
    }
    const bucket = byTopic.get(q.topicId)!;
    bucket.total += 1;

    const topicWeight = q.difficulty === 'hard' ? 1.2 : q.difficulty === 'medium' ? 1.1 : 1.0;
    weightedTotal += topicWeight;

    const chosen = answers[q.id] ?? '';
    const isCorrect = Boolean(q.correctOptionId && chosen === q.correctOptionId);
    if (isCorrect) {
      correctCount += 1;
      bucket.correct += 1;
      weightedEarned += topicWeight;
    } else {
      wrongQuestionIds.push(q.id);
    }
  }

  const chapterScores: DiagnosticChapterScore[] = orderedTopics.map((topicId) => {
    const bucket = byTopic.get(topicId)!;
    const accuracyPct = Math.round((bucket.correct / bucket.total) * 100);
    return {
      topicId,
      correct: bucket.correct,
      total: bucket.total,
      accuracyPct,
    };
  });

  // Calibrated score anchored near Thailand's national mean (~20) at 0/6 up to 90–92 at 6/6
  const ratio = weightedTotal > 0 ? weightedEarned / weightedTotal : 0;
  const baseFloor = trackId === 'a-level-math2' ? 20 : 18;
  const rawScore = Math.round(baseFloor + ratio * 72);
  const calibratedScore = Math.min(92, Math.max(18, rawScore));

  // Realistic 14-day score-jump forecast based on current headroom
  let projectedJumpMin: number;
  let projectedJumpMax: number;
  if (calibratedScore <= 35) {
    projectedJumpMin = 18;
    projectedJumpMax = 26;
  } else if (calibratedScore <= 58) {
    projectedJumpMin = 14;
    projectedJumpMax = 22;
  } else if (calibratedScore <= 76) {
    projectedJumpMin = 10;
    projectedJumpMax = 16;
  } else {
    projectedJumpMin = 5;
    projectedJumpMax = 8;
  }
  const maxHeadroom = Math.max(4, 98 - calibratedScore);
  projectedJumpMax = Math.min(projectedJumpMax, maxHeadroom);
  projectedJumpMin = Math.min(projectedJumpMin, projectedJumpMax);

  // Rank weakest topics: lowest accuracy first, tie-break with High-ROI chapters first so students gain fast points
  const sortedForPriority = [...chapterScores].sort((a, b) => {
    if (a.accuracyPct !== b.accuracyPct) return a.accuracyPct - b.accuracyPct;
    const aRoi = getTopicById(a.topicId)?.isHighRoi ? 1 : 0;
    const bRoi = getTopicById(b.topicId)?.isHighRoi ? 1 : 0;
    return bRoi - aRoi;
  });

  const failingTopics = sortedForPriority
    .filter((entry) => entry.accuracyPct < 100)
    .map((entry) => entry.topicId);
  const weakestTopicIds =
    failingTopics.length > 0
      ? failingTopics.slice(0, 3)
      : sortedForPriority.slice(0, 2).map((entry) => entry.topicId);

  return {
    completedAt: input.completedAt ?? new Date().toISOString(),
    trackId,
    facultyGoalId,
    correctCount,
    totalQuestions,
    calibratedScore,
    projectedJumpMin,
    projectedJumpMax,
    chapterScores,
    weakestTopicIds,
    wrongQuestionIds,
    timeSpentSec: Math.max(0, Math.round(timeSpentSec)),
    syncedToMistakes: false,
  };
}

export interface StudyPlanActionLink {
  labelTh: string;
  to: string;
  variant: 'primary' | 'secondary';
}

export interface StudyPlanPhase {
  phaseNumber: number;
  daysLabelTh: string;
  titleTh: string;
  focusTopicId: TopicId;
  focusTopicTitleTh: string;
  summaryTh: string;
  estimatedGainTh: string;
  actions: StudyPlanActionLink[];
}

/**
 * Generates a personalized 4-phase 14-Day Score-Jump Plan wired directly into
 * Brilliant Interactive Mode (`?mode=interactive`), Interactive Labs, Formulas, Practice, and Mock Exam.
 */
export function buildFourteenDayPlan(snapshot: DiagnosticResultSnapshot): StudyPlanPhase[] {
  const orderedFallback: TopicId[] =
    snapshot.trackId === 'a-level-math2'
      ? ['statistics', 'functions-quadratic', 'sets']
      : ['statistics', 'functions-quadratic', 'calculus', 'sets', 'trig', 'conics'];

  const prioritized = Array.from(
    new Set<TopicId>([...snapshot.weakestTopicIds, ...orderedFallback]),
  );

  const primaryWeakId = prioritized[0];
  const secondaryWeakId = prioritized[1] ?? prioritized[0];
  const thirdFocusId = prioritized[2] ?? secondaryWeakId;

  const primaryTopic = getTopicById(primaryWeakId);
  const secondaryTopic = getTopicById(secondaryWeakId);
  const thirdTopic = getTopicById(thirdFocusId);

  const primaryNote = getNotesByTopic(primaryWeakId)[0];
  const secondaryNote = getNotesByTopic(secondaryWeakId)[0];
  const thirdNote = getNotesByTopic(thirdFocusId)[0];

  const primaryTitle = primaryTopic?.titleTh ?? TOPIC_SHORT_LABELS_TH[primaryWeakId];
  const secondaryTitle = secondaryTopic?.titleTh ?? TOPIC_SHORT_LABELS_TH[secondaryWeakId];
  const thirdTitle = thirdTopic?.titleTh ?? TOPIC_SHORT_LABELS_TH[thirdFocusId];

  const phase1Actions: StudyPlanActionLink[] = [];
  if (primaryNote) {
    phase1Actions.push({
      labelTh: 'เรียนโหมด Brilliant ทีละขั้น',
      to: `${buildNotePath(primaryWeakId, primaryNote.id)}?mode=interactive`,
      variant: 'primary',
    });
  }
  if (primaryTopic?.featuredLabId) {
    phase1Actions.push({
      labelTh: 'เปิดแล็บ SVG โต้ตอบ',
      to: buildLabPath(primaryTopic.featuredLabId),
      variant: 'secondary',
    });
  }

  const phase2Actions: StudyPlanActionLink[] = [];
  if (secondaryNote) {
    phase2Actions.push({
      labelTh: 'สรุปบทนี้แบบ Brilliant',
      to: `${buildNotePath(secondaryWeakId, secondaryNote.id)}?mode=interactive`,
      variant: 'primary',
    });
  }
  phase2Actions.push({
    labelTh: 'ฝึกโจทย์แยกบท (เฉลย [M1]/[A1])',
    to: buildPracticePath({ topic: secondaryWeakId }),
    variant: 'secondary',
  });

  const phase3Actions: StudyPlanActionLink[] = [
    {
      labelTh: 'ทบทวนคลังสูตรบทนี้',
      to: buildFormulasPath({ topic: thirdFocusId }),
      variant: 'primary',
    },
    {
      labelTh: 'จัดชุดฝึกปิดจุดอ่อนอัตโนมัติ',
      to: buildTargetTestPath({ mode: 'weak', topic: primaryWeakId }),
      variant: 'secondary',
    },
  ];
  if (thirdNote && phase3Actions.length < 3) {
    phase3Actions.push({
      labelTh: 'เก็บคอนเซปต์บทเสริม',
      to: `${buildNotePath(thirdFocusId, thirdNote.id)}?mode=interactive`,
      variant: 'secondary',
    });
  }

  const phase4Actions: StudyPlanActionLink[] = [
    {
      labelTh: 'ลงสนามจำลองสอบจับเวลา OMR',
      to: ROUTES.MOCK,
      variant: 'primary',
    },
    {
      labelTh: 'เคลียร์คลังข้อผิดพลาดให้เป็น 0',
      to: ROUTES.MISTAKES,
      variant: 'secondary',
    },
  ];

  return [
    {
      phaseNumber: 1,
      daysLabelTh: 'วันที่ 1–4',
      titleTh: `อุดรอยรั่วด่วนที่สุด: ${primaryTitle}`,
      focusTopicId: primaryWeakId,
      focusTopicTitleTh: primaryTitle,
      summaryTh:
        'ปูความเข้าใจเชิงภาพด้วยบทเรียนโต้ตอบ Brilliant Interactive และลากปรับค่าจริงในห้องทดลอง SVG เพื่อแก้จุดที่พลาดจากแบบวัดระดับทันที',
      estimatedGainTh: '+6 ถึง +9 คะแนน',
      actions: phase1Actions,
    },
    {
      phaseNumber: 2,
      daysLabelTh: 'วันที่ 5–8',
      titleTh: `เร่งความแม่นยำบททำคะแนน: ${secondaryTitle}`,
      focusTopicId: secondaryWeakId,
      focusTopicTitleTh: secondaryTitle,
      summaryTh:
        'ฝึกโจทย์ปรนัย 5 ตัวเลือกและระบายตัวเลข OMR พร้อมอ่านวิธีลัด 30 วิ และตรวจจับกับดักช้อยส์หลอกทีละข้อให้ได้แม่นยำ 80%+',
      estimatedGainTh: '+5 ถึง +7 คะแนน',
      actions: phase2Actions,
    },
    {
      phaseNumber: 3,
      daysLabelTh: 'วันที่ 9–11',
      titleTh: `ล็อกสูตรสำคัญ & อุดจุดอ่อน: ${thirdTitle}`,
      focusTopicId: thirdFocusId,
      focusTopicTitleTh: thirdTitle,
      summaryTh:
        'ปักหมุดสูตรหลัก สสวท. 2560 ที่ออกสอบซ้ำทุกปี แล้วจัดชุดฝึกเฉพาะจุดเพื่อดึงคะแนนบทระดับกลางให้กลายเป็นคะแนนชัวร์',
      estimatedGainTh: '+4 ถึง +6 คะแนน',
      actions: phase3Actions.slice(0, 2),
    },
    {
      phaseNumber: 4,
      daysLabelTh: 'วันที่ 12–14',
      titleTh: 'จำลองสอบจับเวลาจริง 90 นาที & เคลียร์ข้อพลาด',
      focusTopicId: primaryWeakId,
      focusTopicTitleTh: 'จำลองสอบรวมทุกบท',
      summaryTh:
        'คุมสปีดเฉลี่ย 3 นาที/ข้อ บนกระดาษคำตอบ OMR 0000.00 และย้อนแก้โจทย์ในคลังข้อผิดพลาดจนความแม่นยำทะลุเป้าคณะ',
      estimatedGainTh: 'ล็อกคะแนน + ความเร็วห้องสอบ',
      actions: phase4Actions,
    },
  ];
}
