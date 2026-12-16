import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, Compass, Crosshair, TrendingUp } from 'lucide-react';
import { ROUTES } from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { ALL_NOTES, ALL_QUESTIONS, TOPICS } from '../../data/curriculum';
import { computeAllTopicsMastery, computeOverallReadiness } from '../../engine';
import { useOptionalGrowth, useProgress } from '../../storage';
import {
  FACULTY_GOALS,
  loadSavedFacultyId,
  saveFacultyId,
  type TargetFacultyGoal,
} from '../growth/facultyGoals';

function getDaysUntilNextALevel(): number {
  const now = new Date();
  // TCAS A-Level Math typically takes place in mid-March every year
  let examDate = new Date(now.getFullYear(), 2, 14);
  if (examDate.getTime() <= now.getTime()) {
    examDate = new Date(now.getFullYear() + 1, 2, 14);
  }
  const diffMs = examDate.getTime() - now.getTime();
  return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

/**
 * TCAS A-Level Target Faculty Score Predictor & Exam Countdown.
 * Translates raw study activity or 3-minute diagnostic results into an actionable
 * score forecast vs. Thailand's national average.
 */
export function TcasScorePredictor() {
  const { store, setActiveTrack } = useProgress();
  const growth = useOptionalGrowth();
  const diagnosticResult = growth?.store.diagnosticResult ?? null;
  const [facultyId, setFacultyId] = useState<string>(() => loadSavedFacultyId());

  const goal = useMemo(
    () => FACULTY_GOALS.find((g) => g.id === facultyId) ?? FACULTY_GOALS[0],
    [facultyId],
  );

  const daysRemaining = useMemo(() => getDaysUntilNextALevel(), []);

  const projection = useMemo(() => {
    const topicIds = TOPICS.map((t) => t.id);
    const summaries = computeAllTopicsMastery(topicIds, [...ALL_QUESTIONS], store.questionAttempts);
    const readiness = computeOverallReadiness(summaries);

    const noteCoverage = ALL_NOTES.length > 0 ? store.completedSubtopics.length / ALL_NOTES.length : 0;
    const latestMock = store.mockExamHistory[0];

    let estimatedScore: number;
    let sourceLabelTh: string;

    if (latestMock) {
      const mockPct = latestMock.maxScore > 0 ? (latestMock.score / latestMock.maxScore) * 100 : 0;
      const practiceBlend =
        readiness.totalAttempted > 0 ? readiness.overallAccuracyPct : mockPct;
      estimatedScore = Math.round(mockPct * 0.65 + practiceBlend * 0.25 + noteCoverage * 10);
      sourceLabelTh = `คำนวณจากผลจำลองสอบล่าสุด (${latestMock.score}/${latestMock.maxScore}) และความแม่นยำคลังโจทย์`;
    } else if (readiness.totalAttempted >= 3) {
      const coverageBonus = Math.min(18, Math.round(noteCoverage * 18));
      const practiceScore = Math.round(readiness.overallAccuracyPct * 0.78);
      estimatedScore = Math.min(98, Math.max(12, practiceScore + coverageBonus));
      sourceLabelTh = `ประเมินจากความแม่นยำ ${readiness.overallAccuracyPct}% (${readiness.totalAttempted} ข้อ) + ชีทสรุปที่เรียนแล้ว`;
    } else if (diagnosticResult) {
      estimatedScore = diagnosticResult.calibratedScore;
      sourceLabelTh = `คาลิเบรตจากแบบวัดระดับ 3 นาที (ถูก ${diagnosticResult.correctCount}/${diagnosticResult.totalQuestions} ข้อ) · มีโอกาสเพิ่ม +${diagnosticResult.projectedJumpMin}–${diagnosticResult.projectedJumpMax} คะแนนใน 14 วัน`;
    } else {
      // Honest baseline anchored near national mean before diagnostic attempts
      estimatedScore = Math.round(goal.nationalMean + noteCoverage * 12 + readiness.totalCorrect * 2);
      sourceLabelTh = 'ค่าตั้งต้นอิงค่าเฉลี่ยประเทศ — ทำแบบวัดระดับ 3 นาที (6 ข้อ) หรือโจทย์อย่างน้อย 3 ข้อเพื่อคาลิเบรตคะแนนจริง';
    }

    const gap = Math.max(0, goal.targetScore - estimatedScore);
    return {
      estimatedScore: Math.min(100, Math.max(0, estimatedScore)),
      gap,
      sourceLabelTh,
      readiness,
    };
  }, [
    store.questionAttempts,
    store.completedSubtopics.length,
    store.mockExamHistory,
    diagnosticResult,
    goal.nationalMean,
    goal.targetScore,
  ]);

  const handleSelectFaculty = (nextGoal: TargetFacultyGoal) => {
    setFacultyId(nextGoal.id);
    saveFacultyId(nextGoal.id);
    if (store.activeTrack !== nextGoal.trackId) {
      setActiveTrack(nextGoal.trackId);
    }
  };

  return (
    <section
      className="tcas-predictor"
      aria-labelledby="tcas-predictor-heading"
      data-testid="tcas-score-predictor"
    >
      <div className="tcas-predictor__header">
        <div>
          <p className="tcas-predictor__eyebrow">TCAS A-Level Score Calibration · เป้าหมายคณะในฝัน</p>
          <h2 id="tcas-predictor-heading" className="tcas-predictor__title">
            คาดการณ์คะแนน A-Level ของคุณเทียบเกณฑ์คณะเป้าหมาย
          </h2>
        </div>

        <div className="tcas-countdown" aria-label={`เหลือเวลาอีก ${daysRemaining} วันถึงฤดูสอบ A-Level`}>
          <CalendarClock size={18} aria-hidden="true" />
          <div>
            <span className="tcas-countdown__days tabular-nums">อีก {daysRemaining} วัน</span>
            <span className="tcas-countdown__label">ถึงสนามสอบ A-Level มีนาคม</span>
          </div>
        </div>
      </div>

      <div className="tcas-faculty-pills" role="group" aria-label="เลือกคณะเป้าหมาย TCAS">
        {FACULTY_GOALS.map((item) => {
          const isActive = item.id === goal.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isActive}
              className={`tcas-faculty-pill ${isActive ? 'is-active' : ''}`}
              onClick={() => handleSelectFaculty(item)}
            >
              <span className="tcas-faculty-pill__name">{item.labelTh}</span>
              <span className="tcas-faculty-pill__meta tabular-nums">
                {item.sublabelTh} · เป้า {item.targetScore}+
              </span>
            </button>
          );
        })}
      </div>

      <div className="tcas-meter-card">
        <div className="tcas-meter-stats">
          <div className="tcas-score-big">
            <span className="tcas-score-big__label">คะแนนคาดการณ์ปัจจุบัน</span>
            <div className="tcas-score-big__value tabular-nums" data-testid="tcas-predicted-score">
              {projection.estimatedScore}
              <span> / 100</span>
            </div>
          </div>

          <div className="tcas-score-delta">
            {projection.gap === 0 ? (
              <Badge variant="emerald" size="md">
                ถึงเป้าหมาย {goal.labelTh} แล้ว!
              </Badge>
            ) : (
              <Badge variant="amber" size="md">
                <TrendingUp size={14} aria-hidden="true" />
                <span>ต้องเก็บเพิ่มอีก {projection.gap} คะแนน ถึงเป้า {goal.targetScore}</span>
              </Badge>
            )}
            <p className="tcas-score-delta__note">{projection.sourceLabelTh}</p>
          </div>
        </div>

        {/* Dual-benchmark gauge: National Mean (20.4) & Faculty Goal */}
        <div className="tcas-gauge" aria-hidden="true">
          <div className="tcas-gauge__track">
            <div
              className="tcas-gauge__fill"
              style={{ width: `${projection.estimatedScore}%` }}
            />
            <div
              className="tcas-gauge__marker tcas-gauge__marker--mean"
              style={{ left: `${goal.nationalMean}%` }}
            >
              <span>ค่าเฉลี่ยประเทศ {goal.nationalMean}</span>
            </div>
            <div
              className="tcas-gauge__marker tcas-gauge__marker--target"
              style={{ left: `${goal.targetScore}%` }}
            >
              <span>เป้าคณะ {goal.targetScore}</span>
            </div>
          </div>
        </div>

        <div className="tcas-predictor__footer">
          <span className="tcas-predictor__tip">
            <Crosshair size={15} aria-hidden="true" />
            <span>
              <strong>แผนเก็บคะแนนเร็วสุด:</strong> ปิดบทน่าเก็บ (เซต, พาราโบลา, สถิติ) ให้ได้แม่นยำ 80%+ จะดึงคะแนนขึ้นได้ทันที ~28–35 คะแนน
            </span>
          </span>
          <div className="tcas-predictor__actions">
            <Link
              to={ROUTES.DIAGNOSTIC}
              className="btn btn--primary btn--sm"
              data-testid="home-diagnostic-cta"
            >
              <Compass size={14} aria-hidden="true" />
              <span>วัดระดับ 3 นาที (6 ข้อ)</span>
            </Link>
            <Link to={`${ROUTES.TARGET_TEST}?mode=weak`} className="btn btn--secondary btn--sm">
              <span>จัดชุดฝึกปิดจุดอ่อน</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link to={ROUTES.MOCK} className="btn btn--secondary btn--sm">
              สอบวัดระดับ Mini-Mock
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
