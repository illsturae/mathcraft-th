import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Compass,
  Crown,
  RotateCcw,
  Target,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import type { ExamTrackId, Question, QuestionOptionId } from '../../types';
import { ROUTES } from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { RichMathText } from '../../components/math/RichMathText';
import { getExamTrackById, getQuestionById, getTopicById } from '../../data/curriculum';
import {
  useGrowth,
  useProgress,
  type DiagnosticChapterScore,
  type DiagnosticResultSnapshot,
} from '../../storage';
import {
  FACULTY_GOALS,
  getFacultyGoalById,
  loadSavedFacultyId,
  saveFacultyId,
  type TargetFacultyGoal,
} from './facultyGoals';
import {
  TOPIC_SHORT_LABELS_TH,
  buildFourteenDayPlan,
  evaluateDiagnosticSession,
  getDiagnosticQuestions,
} from './diagnosticBank';
import { ShareReadinessCard } from './ShareReadinessCard';
import './growth.css';

type DiagnosticPhase = 'intro' | 'running' | 'results';

const DIFFICULTY_LABELS_TH: Record<'easy' | 'medium' | 'hard', string> = {
  easy: 'ระดับง่าย',
  medium: 'ระดับกลาง',
  hard: 'ระดับยาก',
};

function formatDurationMMSS(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * 100% offline inline SVG Diagnostic Chart:
 * - 6-axis hexagonal Radar Chart for Math 1 (6 chapters)
 * - 3-bar Benchmark Chart for Math 2 (3 core chapters)
 */
function DiagnosticChart({
  chapterScores,
}: {
  chapterScores: readonly DiagnosticChapterScore[];
}) {
  if (chapterScores.length >= 4) {
    const cx = 215;
    const cy = 155;
    const maxR = 84;
    const n = chapterScores.length;

    const pointAt = (idx: number, pct: number) => {
      const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / n;
      const r = (Math.max(10, pct) / 100) * maxR;
      return {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
      };
    };

    const ringPolygon = (pct: number) =>
      chapterScores
        .map((_, idx) => {
          const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / n;
          const r = (pct / 100) * maxR;
          return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
        })
        .join(' ');

    const dataPolygon = chapterScores
      .map((entry, idx) => {
        const pt = pointAt(idx, entry.accuracyPct);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

    return (
      <div className="diagnostic-chart-wrap" data-testid="diagnostic-chart">
        <svg
          viewBox="0 0 430 310"
          className="diagnostic-radar-svg"
          role="img"
          aria-label="กราฟเรดาร์แสดงความแม่นยำรายบทจากการวัดระดับ 6 บท"
        >
          {[25, 50, 75, 100].map((level) => (
            <polygon
              key={level}
              points={ringPolygon(level)}
              className={
                level === 75 ? 'diagnostic-radar__target-ring' : 'diagnostic-radar__grid-ring'
              }
            />
          ))}

          {chapterScores.map((entry, idx) => {
            const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / n;
            const outerX = cx + maxR * Math.cos(angle);
            const outerY = cy + maxR * Math.sin(angle);
            const labelR = maxR + 22;
            const lx = cx + labelR * Math.cos(angle);
            const ly = cy + labelR * Math.sin(angle);
            const anchor =
              Math.abs(Math.cos(angle)) < 0.2 ? 'middle' : Math.cos(angle) > 0 ? 'start' : 'end';

            return (
              <g key={entry.topicId}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={outerX}
                  y2={outerY}
                  className="diagnostic-radar__axis"
                />
                <text
                  x={lx}
                  y={ly - 4}
                  textAnchor={anchor}
                  className="diagnostic-radar__label"
                >
                  {TOPIC_SHORT_LABELS_TH[entry.topicId]}
                </text>
                <text
                  x={lx}
                  y={ly + 11}
                  textAnchor={anchor}
                  className="diagnostic-radar__pct"
                >
                  {entry.accuracyPct}%
                </text>
              </g>
            );
          })}

          <polygon points={dataPolygon} className="diagnostic-radar__area" />

          {chapterScores.map((entry, idx) => {
            const pt = pointAt(idx, entry.accuracyPct);
            const dotClass =
              entry.accuracyPct >= 75
                ? 'diagnostic-radar__dot--good'
                : entry.accuracyPct >= 50
                  ? 'diagnostic-radar__dot--mid'
                  : 'diagnostic-radar__dot--weak';
            return (
              <circle
                key={`dot-${entry.topicId}`}
                cx={pt.x}
                cy={pt.y}
                r={5}
                className={`diagnostic-radar__dot ${dotClass}`}
              />
            );
          })}
        </svg>
        <div className="diagnostic-chart-legend">
          <span className="diagnostic-chart-legend__item">
            <span className="diagnostic-chart-swatch diagnostic-chart-swatch--score" />
            <span>คะแนนวัดระดับของคุณ</span>
          </span>
          <span className="diagnostic-chart-legend__item">
            <span className="diagnostic-chart-swatch diagnostic-chart-swatch--target" />
            <span>เส้นมาตรฐานสอบติด 75%</span>
          </span>
        </div>
      </div>
    );
  }

  // Math 2 (3 core chapters): crisp offline horizontal benchmark bar chart
  const rowH = 58;
  const chartW = 380;
  const chartH = Math.max(180, chapterScores.length * rowH + 46);
  const barStartX = 128;
  const barMaxW = 196;
  const targetX = barStartX + barMaxW * 0.75;

  return (
    <div className="diagnostic-chart-wrap" data-testid="diagnostic-chart">
      <svg
        viewBox={`0 0 ${chartW} ${chartH}`}
        className="diagnostic-bar-svg"
        role="img"
        aria-label="กราฟแท่งแสดงความแม่นยำรายบทของคณิตศาสตร์ประยุกต์ 2 เทียบเกณฑ์ 75 เปอร์เซ็นต์"
      >
        <line
          x1={targetX}
          y1={14}
          x2={targetX}
          y2={chartH - 26}
          className="diagnostic-bar__target-line"
        />
        <text x={targetX} y={chartH - 10} textAnchor="middle" className="diagnostic-bar__target-text">
          เป้า 75%
        </text>

        {chapterScores.map((entry, idx) => {
          const y = 26 + idx * rowH;
          const barW = Math.max(8, (entry.accuracyPct / 100) * barMaxW);
          const fillClass =
            entry.accuracyPct >= 75
              ? 'diagnostic-bar__fill--good'
              : entry.accuracyPct >= 50
                ? 'diagnostic-bar__fill--mid'
                : 'diagnostic-bar__fill--weak';
          return (
            <g key={entry.topicId}>
              <text x={barStartX - 10} y={y + 18} textAnchor="end" className="diagnostic-bar__label">
                {TOPIC_SHORT_LABELS_TH[entry.topicId]}
              </text>
              <rect
                x={barStartX}
                y={y + 4}
                width={barMaxW}
                height={22}
                rx={6}
                className="diagnostic-bar__track"
              />
              <rect
                x={barStartX}
                y={y + 4}
                width={barW}
                height={22}
                rx={6}
                className={`diagnostic-bar__fill ${fillClass}`}
              />
              <text
                x={barStartX + barMaxW + 10}
                y={y + 19}
                textAnchor="start"
                className="diagnostic-bar__pct"
              >
                {entry.accuracyPct}%
              </text>
            </g>
          );
        })}
      </svg>
      <div className="diagnostic-chart-legend">
        <span className="diagnostic-chart-legend__item">
          <span className="diagnostic-chart-swatch diagnostic-chart-swatch--score" />
          <span>ความแม่นยำรายบท (ถูก {chapterScores.reduce((s, c) => s + c.correct, 0)}/{chapterScores.reduce((s, c) => s + c.total, 0)} ข้อ)</span>
        </span>
        <span className="diagnostic-chart-legend__item">
          <span className="diagnostic-chart-swatch diagnostic-chart-swatch--target" />
          <span>เกณฑ์สอบติดคณะเป้าหมาย 75%</span>
        </span>
      </div>
    </div>
  );
}

/**
 * 3-Minute TCAS A-Level Diagnostic Assessment (`/diagnostic`).
 * Strict heading hierarchy across all 3 phases (`intro` / `running` / `results`):
 * single H1 (`page-heading`) -> H2 -> H3.
 */
export function DiagnosticQuizPage() {
  const { store: progressStore, setActiveTrack, recordQuestionAttempt } = useProgress();
  const { store: growthStore, isPro, saveDiagnosticResult } = useGrowth();

  const [phase, setPhase] = useState<DiagnosticPhase>('intro');
  const [selectedTrack, setSelectedTrack] = useState<ExamTrackId>(progressStore.activeTrack);
  const [facultyId, setFacultyId] = useState<string>(() => loadSavedFacultyId());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuestionOptionId>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [activeResult, setActiveResult] = useState<DiagnosticResultSnapshot | null>(null);
  const [sessionAnswersForResult, setSessionAnswersForResult] = useState<Record<string, string>>({});
  const startedAtRef = useRef<number>(Date.now());

  const activeGoal = useMemo(() => getFacultyGoalById(facultyId), [facultyId]);

  const questions = useMemo<Question[]>(
    () => getDiagnosticQuestions(selectedTrack),
    [selectedTrack],
  );

  // Soft pacing timer during running phase
  useEffect(() => {
    if (phase !== 'running') return undefined;
    const timer = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startedAtRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const handleSelectTrack = (trackId: ExamTrackId) => {
    setSelectedTrack(trackId);
    if (progressStore.activeTrack !== trackId) {
      setActiveTrack(trackId);
    }
    const matchingGoal = FACULTY_GOALS.find((g) => g.trackId === trackId);
    if (matchingGoal && activeGoal.trackId !== trackId) {
      setFacultyId(matchingGoal.id);
      saveFacultyId(matchingGoal.id);
    }
  };

  const handleSelectFaculty = (goal: TargetFacultyGoal) => {
    setFacultyId(goal.id);
    saveFacultyId(goal.id);
    setSelectedTrack(goal.trackId);
    if (progressStore.activeTrack !== goal.trackId) {
      setActiveTrack(goal.trackId);
    }
  };

  const handleStartDiagnostic = () => {
    setAnswers({});
    setCurrentIndex(0);
    setElapsedSec(0);
    startedAtRef.current = Date.now();
    setPhase('running');
  };

  const handleViewSavedResult = () => {
    if (!growthStore.diagnosticResult) return;
    setActiveResult(growthStore.diagnosticResult);
    setSelectedTrack(growthStore.diagnosticResult.trackId);
    setFacultyId(growthStore.diagnosticResult.facultyGoalId);
    setSessionAnswersForResult({});
    setPhase('results');
  };

  const handleChooseOption = (questionId: string, optionId: QuestionOptionId) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleNextOrFinish = () => {
    const currentQuestion = questions[currentIndex];
    if (!currentQuestion || !answers[currentQuestion.id]) return;

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      return;
    }

    const totalTimeSec = Math.max(
      elapsedSec,
      Math.round((Date.now() - startedAtRef.current) / 1000),
    );
    const snapshot = evaluateDiagnosticSession({
      trackId: selectedTrack,
      facultyGoalId: facultyId,
      questions,
      answers,
      timeSpentSec: totalTimeSec,
    });
    saveDiagnosticResult(snapshot);
    setActiveResult(snapshot);
    setSessionAnswersForResult({ ...answers });
    setPhase('results');
  };

  const handleSyncMistakes = () => {
    if (!activeResult || activeResult.syncedToMistakes) return;
    for (const qid of activeResult.wrongQuestionIds) {
      const q = getQuestionById(qid);
      if (!q) continue;
      recordQuestionAttempt({
        questionId: q.id,
        topicId: q.topicId,
        status: 'wrong',
        answerRaw: sessionAnswersForResult[q.id] ?? '',
        hintsUsed: 0,
      });
    }
    const updated: DiagnosticResultSnapshot = {
      ...activeResult,
      syncedToMistakes: true,
    };
    saveDiagnosticResult(updated);
    setActiveResult(updated);
  };

  // ---------------- PHASE 1: INTRO ----------------
  if (phase === 'intro') {
    const saved = growthStore.diagnosticResult;
    const savedTrack = saved ? getExamTrackById(saved.trackId) : null;

    return (
      <div className="growth-page" data-testid="diagnostic-page">
        <header className="pricing-hero">
          <div className="pricing-hero__content">
            <p className="pricing-hero__eyebrow">
              3-Minute TCAS A-Level Diagnostic · วัดระดับแม่นยำตามหลักสูตร สสวท. 2560
            </p>
            <h1 data-testid="page-heading" className="pricing-hero__title">
              วัดระดับ A-Level คณิตศาสตร์ใน 3 นาที (6 ข้อ) พร้อมแผนเร่งคะแนน 14 วัน
            </h1>
            <p className="pricing-hero__lead">
              ทำโจทย์ปรนัยคัดสรร 6 ข้อที่ตัวแทนจุดออกสอบจริง เพื่อรู้คะแนนคาดการณ์เทียบเกณฑ์คณะในฝัน
              พร้อมกราฟวิเคราะห์จุดอ่อนรายบทและทางลัดเข้าบทเรียนที่ควรเก็บก่อนทันที
            </p>

            {saved && savedTrack ? (
              <div className="diagnostic-saved-banner">
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>
                  คุณมีผลวัดระดับล่าสุด ({savedTrack.shortTitleTh}):{' '}
                  <strong className="tabular-nums">{saved.calibratedScore} / 100 คะแนน</strong> (ถูก{' '}
                  {saved.correctCount}/{saved.totalQuestions} ข้อ)
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  data-testid="diagnostic-view-saved-btn"
                  onClick={handleViewSavedResult}
                >
                  ดูรายงานล่าสุด
                </Button>
              </div>
            ) : null}
          </div>
        </header>

        <section className="editorial-section" aria-labelledby="diagnostic-setup-heading">
          <div className="editorial-section__header">
            <h2 id="diagnostic-setup-heading" className="editorial-section__title">
              1. เลือกสายสอบและคณะเป้าหมาย TCAS ของคุณ
            </h2>
          </div>

          <Card variant="surface" padding="lg" className="diagnostic-setup-card diagnostic-intro-card">
            <div className="diagnostic-setup-group">
              <span className="diagnostic-setup-label">สายสอบ A-Level ที่ต้องการวัดระดับ</span>
              <div className="diagnostic-track-grid" role="group" aria-label="เลือกสายสอบวัดระดับ">
                <button
                  type="button"
                  data-testid="diagnostic-track-math1"
                  aria-pressed={selectedTrack === 'a-level-math1'}
                  className={`diagnostic-track-btn${selectedTrack === 'a-level-math1' ? ' is-active' : ''}`}
                  onClick={() => handleSelectTrack('a-level-math1')}
                >
                  <span className="diagnostic-track-btn__title">A-Level คณิต 1 (รหัส 61)</span>
                  <span className="diagnostic-track-btn__sub">
                    6 ข้อ ครบทั้ง 6 บท (เซต, พาราโบลา, ตรีโกณ, ภาคตัดกรวย, สถิติ, แคลคูลัส)
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="diagnostic-track-math2"
                  aria-pressed={selectedTrack === 'a-level-math2'}
                  className={`diagnostic-track-btn${selectedTrack === 'a-level-math2' ? ' is-active' : ''}`}
                  onClick={() => handleSelectTrack('a-level-math2')}
                >
                  <span className="diagnostic-track-btn__title">A-Level คณิต 2 (รหัส 62)</span>
                  <span className="diagnostic-track-btn__sub">
                    6 ข้อ เจาะลึก 3 บทแกนหลัก (เซต, ฟังก์ชันกำลังสอง, สถิติ &amp; Z) บทละ 2 ข้อ
                  </span>
                </button>
              </div>
            </div>

            <div className="diagnostic-setup-group">
              <span className="diagnostic-setup-label">คณะเป้าหมายที่ต้องการเทียบคะแนน</span>
              <div className="tcas-faculty-pills" role="group" aria-label="เลือกคณะเป้าหมาย">
                {FACULTY_GOALS.map((goal) => {
                  const isActive = goal.id === activeGoal.id;
                  return (
                    <button
                      key={goal.id}
                      type="button"
                      aria-pressed={isActive}
                      className={`tcas-faculty-pill ${isActive ? 'is-active' : ''}`}
                      onClick={() => handleSelectFaculty(goal)}
                    >
                      <span className="tcas-faculty-pill__name">{goal.labelTh}</span>
                      <span className="tcas-faculty-pill__meta tabular-nums">
                        {goal.sublabelTh} · เป้า {goal.targetScore}+
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="diagnostic-start-row">
              <Button
                variant="primary"
                size="lg"
                data-testid="diagnostic-start-btn"
                rightIcon={<ArrowRight size={17} aria-hidden="true" />}
                onClick={handleStartDiagnostic}
              >
                เริ่มวัดระดับ 6 ข้อ (3 นาที)
              </Button>
              <span className="diagnostic-start-hint">
                ไม่ต้องสมัครสมาชิก · ไม่มีผลลบต่อสถิติคลังโจทย์จนกว่าคุณจะเลือกส่งข้อผิดพลาด
              </span>
            </div>
          </Card>
        </section>

        <section className="editorial-section" aria-labelledby="diagnostic-preview-heading">
          <div className="editorial-section__header">
            <h2 id="diagnostic-preview-heading" className="editorial-section__title">
              สิ่งที่คุณจะได้รับทันทีหลังทำครบ 6 ข้อ
            </h2>
          </div>

          <div className="editorial-grid">
            <Card variant="surface" padding="md" className="trust-card">
              <div className="trust-card__icon">
                <Target size={20} aria-hidden="true" />
              </div>
              <h3 className="trust-card__title">คะแนนคาดการณ์ A-Level ฐาน 100</h3>
              <p className="trust-card__desc">
                คาลิเบรตคะแนนจากระดับความยากของแต่ละข้อและอัปเดตตัวคาดการณ์บนหน้าหลักเทียบเกณฑ์คณะเป้าหมายให้อัตโนมัติ
              </p>
            </Card>

            <Card variant="surface" padding="md" className="trust-card">
              <div className="trust-card__icon">
                <BarChart3 size={20} aria-hidden="true" />
              </div>
              <h3 className="trust-card__title">กราฟวินิจฉัยจุดแข็ง-จุดอ่อนรายบท</h3>
              <p className="trust-card__desc">
                เห็นภาพชัดทันทีว่าบทไหนพร้อมเก็บคะแนนแล้ว และบทไหนที่กำลังดึงคะแนนรวมลงเมื่อเทียบเส้นมาตรฐาน 75%
              </p>
            </Card>

            <Card variant="surface" padding="md" className="trust-card">
              <div className="trust-card__icon">
                <BookOpenCheck size={20} aria-hidden="true" />
              </div>
              <h3 className="trust-card__title">แผนเร่งสปีด 14 วันพร้อมลิงก์ตรงทุกบท</h3>
              <p className="trust-card__desc">
                จัดตาราง 4 ช่วงวัน ลิงก์ตรงเข้าโหมดเรียนโต้ตอบ Brilliant, แล็บ SVG, คลังสูตร และจำลองสอบตามจุดอ่อนของคุณจริง
              </p>
            </Card>
          </div>
        </section>
      </div>
    );
  }

  // ---------------- PHASE 2: RUNNING ----------------
  if (phase === 'running') {
    const currentQuestion = questions[currentIndex];
    const activeTrackInfo = getExamTrackById(selectedTrack);
    const topic = currentQuestion ? getTopicById(currentQuestion.topicId) : undefined;
    const selectedOpt = currentQuestion ? (answers[currentQuestion.id] ?? '') : '';

    return (
      <div className="growth-page" data-testid="diagnostic-page">
        <header className="page-header">
          <p className="page-eyebrow">
            กำลังวัดระดับ · {activeTrackInfo.shortTitleTh} · เป้าหมาย {activeGoal.labelTh}
          </p>
          <h1 data-testid="page-heading">
            แบบทดสอบวัดระดับ A-Level 3 นาที ({activeTrackInfo.shortTitleTh})
          </h1>
        </header>

        <div className="diagnostic-runner-bar">
          <div className="diagnostic-runner-bar__progress">
            <ProgressBar
              value={currentIndex + 1}
              max={questions.length}
              label={`ข้อที่ ${currentIndex + 1} จาก ${questions.length} ข้อ`}
              variant="cobalt"
            />
          </div>

          <div className="diagnostic-runner-bar__meta">
            <span className="diagnostic-timer tabular-nums" aria-label="เวลาที่ใช้ไปแล้ว">
              <Clock size={15} aria-hidden="true" />
              <span>{formatDurationMMSS(elapsedSec)}</span>
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPhase('intro')}
            >
              ยกเลิก / เปลี่ยนสายสอบ
            </Button>
          </div>
        </div>

        {currentQuestion ? (
          <Card variant="surface" padding="lg" className="diagnostic-question-card">
            <div className="diagnostic-question-card__head">
              <div className="diagnostic-question-card__badges">
                <Badge variant="cobalt" size="sm">
                  {topic?.titleTh ?? TOPIC_SHORT_LABELS_TH[currentQuestion.topicId]}
                </Badge>
                <Badge variant="neutral" size="sm">
                  {DIFFICULTY_LABELS_TH[currentQuestion.difficulty]}
                </Badge>
              </div>
              <span className="diagnostic-question-card__counter tabular-nums">
                ข้อ {currentIndex + 1} / {questions.length}
              </span>
            </div>

            <h2 className="diagnostic-question-card__title">
              ข้อที่ {currentIndex + 1}: {topic?.titleTh ?? TOPIC_SHORT_LABELS_TH[currentQuestion.topicId]}
            </h2>

            <RichMathText as="p" text={currentQuestion.stemTh} className="note-prose-p" />

            {currentQuestion.statementsTh && currentQuestion.statementsTh.length > 0 ? (
              <div className="question-statements" aria-label="ข้อความที่ต้องพิจารณา">
                {currentQuestion.statementsTh.map((st) => (
                  <div key={st.label} className="question-statements__row">
                    <span className="question-statements__label">{st.label}</span>
                    <span>
                      <RichMathText text={st.content} />
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="diagnostic-options-list" role="group" aria-label="ตัวเลือกคำตอบ 5 ตัวเลือก">
              {(currentQuestion.options ?? []).map((opt) => {
                const isSelected = selectedOpt === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`diagnostic-option-${opt.id}`}
                    aria-pressed={isSelected}
                    className={`diagnostic-option-btn${isSelected ? ' is-selected' : ''}`}
                    onClick={() => handleChooseOption(currentQuestion.id, opt.id)}
                  >
                    <span className="diagnostic-option-btn__num" aria-hidden="true">
                      {opt.id}
                    </span>
                    <span className="diagnostic-option-btn__text">
                      <RichMathText text={opt.content} />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="diagnostic-runner-actions">
              <span className="diagnostic-runner-hint">
                {selectedOpt
                  ? `เลือกตัวเลือกที่ ${selectedOpt} แล้ว กดปุ่มถัดไปเพื่อดำเนินการต่อ`
                  : 'เลือกคำตอบที่คิดว่าถูกต้องที่สุด 1 ข้อ (ไม่ต้องกังวลหากยังไม่มั่นใจ)'}
              </span>

              <Button
                variant="primary"
                size="md"
                data-testid="diagnostic-next-btn"
                disabled={!selectedOpt}
                rightIcon={<ArrowRight size={16} aria-hidden="true" />}
                onClick={handleNextOrFinish}
              >
                {currentIndex < questions.length - 1
                  ? 'ข้อถัดไป'
                  : 'ดูผลวิเคราะห์และแผน 14 วัน'}
              </Button>
            </div>
          </Card>
        ) : null}
      </div>
    );
  }

  // ---------------- PHASE 3: RESULTS ----------------
  const result = activeResult ?? growthStore.diagnosticResult;
  if (!result) {
    return null;
  }

  const resultGoal = getFacultyGoalById(result.facultyGoalId);
  const resultTrack = getExamTrackById(result.trackId);
  const gapToTarget = Math.max(0, resultGoal.targetScore - result.calibratedScore);
  const fourteenDayPlan = buildFourteenDayPlan(result);
  const resultQuestions = getDiagnosticQuestions(result.trackId);
  const wrongSet = new Set(result.wrongQuestionIds);

  return (
    <div className="growth-page" data-testid="diagnostic-page">
      <div data-testid="diagnostic-results">
        <header className="pricing-hero">
          <div className="pricing-hero__content">
            <p className="pricing-hero__eyebrow">
              Diagnostic Report · {resultTrack.shortTitleTh} · เป้าหมาย {resultGoal.labelTh}
            </p>
            <h1 data-testid="page-heading" className="pricing-hero__title">
              รายงานวิเคราะห์คะแนน A-Level และแผนเร่งสปีด 14 วันของคุณ
            </h1>
            <p className="pricing-hero__lead">
              ระบบได้บันทึกคะแนนคาดการณ์นี้เชื่อมกับตัวคำนวณเป้าหมายคณะบนหน้าหลักให้เรียบร้อยแล้ว
            </p>

            <div className="diagnostic-score-strip">
              <div className="diagnostic-kpi-box">
                <span className="diagnostic-kpi-box__label">คะแนนคาดการณ์ A-Level</span>
                <span className="diagnostic-kpi-box__value tabular-nums" data-testid="diagnostic-calibrated-score">
                  {result.calibratedScore} / 100
                </span>
                <span className="diagnostic-kpi-box__meta">
                  ถูก {result.correctCount} / {result.totalQuestions} ข้อ · ใช้เวลา {formatDurationMMSS(result.timeSpentSec)}
                </span>
              </div>

              <div className="diagnostic-kpi-box">
                <span className="diagnostic-kpi-box__label">เทียบเกณฑ์ {resultGoal.labelTh}</span>
                <span className="diagnostic-kpi-box__value tabular-nums">
                  {gapToTarget === 0 ? 'ถึงเป้าหมายแล้ว!' : `อีก ${gapToTarget} คะแนน`}
                </span>
                <span className="diagnostic-kpi-box__meta">
                  เป้าคณะ {resultGoal.targetScore}+ · ค่าเฉลี่ยประเทศ {resultGoal.nationalMean}
                </span>
              </div>

              <div className="diagnostic-kpi-box diagnostic-kpi-box--highlight">
                <span className="diagnostic-kpi-box__label">โอกาสอัปคะแนนใน 14 วัน</span>
                <span className="diagnostic-kpi-box__value tabular-nums">
                  +{result.projectedJumpMin} ถึง +{result.projectedJumpMax}
                </span>
                <span className="diagnostic-kpi-box__meta">
                  เมื่อเก็บจุดอ่อน {result.weakestTopicIds.length} บทหลักตามแผนด้านล่าง
                </span>
              </div>
            </div>

            <div className="diagnostic-hero-actions">
              {result.wrongQuestionIds.length > 0 ? (
                result.syncedToMistakes ? (
                  <Link to={ROUTES.MISTAKES} className="btn btn--emerald btn--md">
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>ส่งเข้าคลังข้อผิดพลาดแล้ว ({result.wrongQuestionIds.length} ข้อ) · เปิดดู</span>
                  </Link>
                ) : (
                  <Button
                    variant="emerald"
                    size="md"
                    data-testid="diagnostic-sync-mistakes-btn"
                    onClick={handleSyncMistakes}
                  >
                    ส่งข้อที่พลาดเข้าคลังข้อผิดพลาด ({result.wrongQuestionIds.length} ข้อ)
                  </Button>
                )
              ) : (
                <Link to={ROUTES.MOCK} className="btn btn--emerald btn--md">
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>ถูกครบ 6/6 ข้อ! ท้าทายสนามจำลองสอบจริง</span>
                </Link>
              )}

              <Button
                variant="secondary"
                size="md"
                data-testid="diagnostic-retake-btn"
                leftIcon={<RotateCcw size={15} aria-hidden="true" />}
                onClick={handleStartDiagnostic}
              >
                วัดระดับใหม่อีกครั้ง
              </Button>
            </div>
          </div>
        </header>

        <section className="editorial-section" aria-labelledby="diagnostic-chart-heading">
          <div className="editorial-section__header">
            <h2 id="diagnostic-chart-heading" className="editorial-section__title">
              โปรไฟล์ความแม่นยำรายบทและจุดที่ควรอุดรอยรั่วก่อน
            </h2>
          </div>

          <div className="diagnostic-profile-grid">
            <Card variant="surface" padding="md">
              <DiagnosticChart chapterScores={result.chapterScores} />
            </Card>

            <Card variant="surface" padding="md" className="diagnostic-chapters-card">
              <div className="diagnostic-chapters-list">
                {result.chapterScores.map((entry) => {
                  const topic = getTopicById(entry.topicId);
                  const badgeVariant =
                    entry.accuracyPct >= 75
                      ? 'emerald'
                      : entry.accuracyPct >= 50
                        ? 'amber'
                        : 'crimson';
                  return (
                    <div key={entry.topicId} className="diagnostic-chapter-row">
                      <div className="diagnostic-chapter-row__head">
                        <span className="diagnostic-chapter-row__name">
                          {topic?.titleTh ?? TOPIC_SHORT_LABELS_TH[entry.topicId]}
                        </span>
                        <Badge variant={badgeVariant} size="sm">
                          {entry.correct}/{entry.total} ข้อ ({entry.accuracyPct}%)
                        </Badge>
                      </div>
                      <ProgressBar
                        value={entry.accuracyPct}
                        max={100}
                        variant={badgeVariant}
                        showPercentage={false}
                        size="sm"
                      />
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </section>

        <section
          className="editorial-section"
          data-testid="diagnostic-14day-plan"
          aria-labelledby="diagnostic-plan-heading"
        >
          <div className="editorial-section__header">
            <h2 id="diagnostic-plan-heading" className="editorial-section__title">
              แผนเร่งสปีดคะแนน 14 วันเฉพาะตัว (คาดการณ์ +{result.projectedJumpMin}–{result.projectedJumpMax} คะแนน)
            </h2>
            <Badge variant="cobalt" size="md">
              <TrendingUp size={14} aria-hidden="true" />
              <span>เรียงลำดับจากบทที่คุ้มคะแนนที่สุดก่อน</span>
            </Badge>
          </div>

          <div className="editorial-grid--2">
            {fourteenDayPlan.map((planPhase) => (
              <Card
                key={planPhase.phaseNumber}
                as="article"
                variant="surface"
                padding="md"
                className="study-plan-card"
              >
                <div className="study-plan-card__top">
                  <Badge variant="cobalt" size="sm">
                    ช่วงที่ {planPhase.phaseNumber} · {planPhase.daysLabelTh}
                  </Badge>
                  <Badge variant="emerald" size="sm">
                    {planPhase.estimatedGainTh}
                  </Badge>
                </div>

                <h3 className="study-plan-card__title">{planPhase.titleTh}</h3>
                <p className="study-plan-card__desc">{planPhase.summaryTh}</p>

                <div className="study-plan-card__actions">
                  {planPhase.actions.map((act) => (
                    <Link
                      key={act.to}
                      to={act.to}
                      className={`btn btn--${act.variant} btn--sm`}
                    >
                      <span>{act.labelTh}</span>
                      <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </section>

        <ShareReadinessCard headingLevel="h2" diagnosticOverride={result} />

        <section className="editorial-section" aria-labelledby="diagnostic-review-heading">
          <div className="editorial-section__header">
            <h2 id="diagnostic-review-heading" className="editorial-section__title">
              เฉลยสรุปรายข้อจากการวัดระดับ ({resultQuestions.length} ข้อ)
            </h2>
          </div>

          <div className="editorial-stack">
            {resultQuestions.map((q, idx) => {
              const isWrong = wrongSet.has(q.id);
              const topic = getTopicById(q.topicId);
              return (
                <Card key={q.id} as="article" variant="surface" padding="md" className="diagnostic-review-item">
                  <div className="diagnostic-review-item__head">
                    <div className="diagnostic-question-card__badges">
                      <Badge variant="cobalt" size="sm">
                        ข้อที่ {idx + 1}
                      </Badge>
                      <Badge variant={isWrong ? 'crimson' : 'emerald'} size="sm">
                        {isWrong ? (
                          <>
                            <XCircle size={13} aria-hidden="true" /> ควรทบทวนบทนี้
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={13} aria-hidden="true" /> ตอบถูกต้อง
                          </>
                        )}
                      </Badge>
                    </div>
                    <span className="diagnostic-review-item__key">
                      เฉลยตัวเลือกที่ <strong>{q.correctOptionId}</strong>
                    </span>
                  </div>

                  <h3 className="diagnostic-review-item__title">
                    {topic?.titleTh ?? TOPIC_SHORT_LABELS_TH[q.topicId]}
                  </h3>

                  <RichMathText as="p" text={q.stemTh} className="diagnostic-review-item__stem" />
                  <div className="diagnostic-review-item__solution">
                    <strong>แนวคิดสรุป: </strong>
                    <RichMathText text={q.workedSolutionSummaryTh} />
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        <section
          className="diagnostic-upgrade-card"
          data-testid="diagnostic-upgrade-cta"
          aria-labelledby="diagnostic-upgrade-heading"
        >
          <div className="diagnostic-upgrade-card__copy">
            <div className="diagnostic-upgrade-card__eyebrow">
              <Crown size={15} aria-hidden="true" />
              <span>
                {isPro
                  ? 'MathCraft TH Pro Pass เปิดใช้งานแล้ว ✓'
                  : 'ปลดล็อกพลังเต็มรูปแบบของแผนเร่งสปีด 14 วัน'}
              </span>
            </div>
            <h2 id="diagnostic-upgrade-heading" className="diagnostic-upgrade-card__title">
              {isPro
                ? 'คุณปลดล็อกสิทธิ์ Pro Pass แล้ว — เริ่มเก็บคะแนนตามแผน 14 วันได้ทันที'
                : `อัปเกรด MathCraft TH Pro Pass เพื่อเร่งคะแนน +${result.projectedJumpMin}–${result.projectedJumpMax} คะแนนในราคาเพียง ฿166/เดือน`}
            </h2>
            <p className="diagnostic-upgrade-card__desc">
              {isPro
                ? 'ใช้แผน 14 วันด้านบนควบคู่กับคลังโจทย์และโหมดจำลองสอบ OMR เพื่อไปให้ถึงเป้าหมายคณะของคุณ'
                : 'จ่ายครั้งเดียวไม่มีต่ออายุอัตโนมัติ รองรับ PromptPay QR และ 7-Eleven พร้อมรับประกันคืนเงินใน 7 วัน'}
            </p>
          </div>

          <div className="diagnostic-upgrade-card__actions">
            <Link to={ROUTES.PRICING} className="btn btn--primary btn--lg">
              <Compass size={17} aria-hidden="true" />
              <span>{isPro ? 'ดูรายละเอียดสิทธิ์ Pro Pass' : 'ดูแพ็กเกจ Pro Pass · ฿166/ด.'}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
