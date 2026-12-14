import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Clock, Flag, Pause, Play, Send } from 'lucide-react';
import type {
  ActiveMockExamState,
  MockExamResult,
  MockExamResultItem,
  MockTopicBreakdownEntry,
  TopicId,
} from '../../types';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { getQuestionById } from '../../data/curriculum';
import { gradeMcqAnswer, gradeNumericAnswer } from '../../engine';
import { QuestionCard } from '../practice/QuestionCard';
import { MockNavigatorGrid } from './MockNavigatorGrid';
import { formatMockTimer } from './mockPresets';
import './mock.css';

export interface MockSessionViewProps {
  activeExam: ActiveMockExamState;
  onUpdateActive: (nextState: ActiveMockExamState) => void;
  onComplete: (result: MockExamResult) => void;
}

export function gradeMockSession(activeExam: ActiveMockExamState): MockExamResult {
  let score = 0;
  let maxScore = 0;
  let mcqScore = 0;
  let mcqMaxScore = 0;
  let numericScore = 0;
  let numericMaxScore = 0;
  const topicBreakdown: Partial<Record<TopicId, MockTopicBreakdownEntry>> = {};
  const items: MockExamResultItem[] = [];
  const flaggedSet = new Set(activeExam.flaggedIds);

  for (const qid of activeExam.questionIds) {
    const q = getQuestionById(qid);
    if (!q) continue;
    const raw = (activeExam.answers[qid] ?? '').trim();

    let isCorrect = false;
    if (raw.length > 0) {
      if (q.type === 'mcq5') {
        isCorrect = gradeMcqAnswer(raw, q).isCorrect;
      } else if (q.numericSpec) {
        isCorrect = gradeNumericAnswer(raw, q.numericSpec).isCorrect;
      }
    }

    const earnedPoints = isCorrect ? q.points : 0;
    score += earnedPoints;
    maxScore += q.points;

    if (q.type === 'mcq5') {
      mcqScore += earnedPoints;
      mcqMaxScore += q.points;
    } else {
      numericScore += earnedPoints;
      numericMaxScore += q.points;
    }

    const existing = topicBreakdown[q.topicId] ?? {
      correct: 0,
      total: 0,
      score: 0,
      maxScore: 0,
    };
    topicBreakdown[q.topicId] = {
      correct: existing.correct + (isCorrect ? 1 : 0),
      total: existing.total + 1,
      score: existing.score + earnedPoints,
      maxScore: existing.maxScore + q.points,
    };

    items.push({
      questionId: q.id,
      topicId: q.topicId,
      userAnswerRaw: raw,
      isCorrect,
      flagged: flaggedSet.has(q.id),
      earnedPoints,
      maxPoints: q.points,
    });
  }

  const remainingNow = activeExam.paused
    ? (activeExam.remainingSecAtPause ?? 0)
    : Math.max(0, Math.ceil((activeExam.targetEndMs - Date.now()) / 1000));
  const timeSpentSec = Math.max(0, Math.min(activeExam.durationSec, activeExam.durationSec - remainingNow));

  return {
    sessionId: activeExam.sessionId,
    presetId: activeExam.presetId,
    titleTh: activeExam.titleTh,
    examSetChoice: activeExam.examSetChoice,
    completedAt: new Date().toISOString(),
    durationSec: activeExam.durationSec,
    timeSpentSec,
    score,
    maxScore,
    mcqScore,
    mcqMaxScore,
    numericScore,
    numericMaxScore,
    topicBreakdown,
    items,
  };
}

/**
 * Drift-free wall-clock Timed Mock Exam session view with Pause overlay,
 * 4-state Navigator Grid, flagging, reload resume, and timeout auto-submit.
 */
export function MockSessionView({
  activeExam,
  onUpdateActive,
  onComplete,
}: MockSessionViewProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const submittedSessionRef = useRef<string | null>(null);
  const activeExamRef = useRef(activeExam);
  activeExamRef.current = activeExam;

  const computeRemainingSec = useCallback((state: ActiveMockExamState): number => {
    if (state.paused) {
      return Math.max(0, state.remainingSecAtPause ?? 0);
    }
    return Math.max(0, Math.ceil((state.targetEndMs - Date.now()) / 1000));
  }, []);

  const [remainingSec, setRemainingSec] = useState<number>(() => computeRemainingSec(activeExam));

  const finalizeExamIdempotent = useCallback(() => {
    const current = activeExamRef.current;
    if (submittedSessionRef.current === current.sessionId) return;
    submittedSessionRef.current = current.sessionId;
    setConfirmOpen(false);
    const result = gradeMockSession(current);
    onComplete(result);
  }, [onComplete]);

  // Wall-clock tick & immediate expiry auto-submit
  useEffect(() => {
    if (activeExam.paused) {
      setRemainingSec(Math.max(0, activeExam.remainingSecAtPause ?? 0));
      return;
    }

    const syncClock = () => {
      const next = computeRemainingSec(activeExamRef.current);
      setRemainingSec(next);
      if (next <= 0) {
        finalizeExamIdempotent();
      }
    };

    syncClock();
    const timerId = window.setInterval(syncClock, 250);
    return () => window.clearInterval(timerId);
  }, [
    activeExam.paused,
    activeExam.targetEndMs,
    activeExam.remainingSecAtPause,
    computeRemainingSec,
    finalizeExamIdempotent,
  ]);

  const currentIdx = Math.max(
    0,
    Math.min(activeExam.currentIndex, activeExam.questionIds.length - 1),
  );
  const currentQId = activeExam.questionIds[currentIdx];
  const currentQuestion = getQuestionById(currentQId);
  const isFlagged = activeExam.flaggedIds.includes(currentQId);

  const answeredCount = activeExam.questionIds.filter(
    (qid) => (activeExam.answers[qid] ?? '').trim().length > 0,
  ).length;
  const unansweredCount = activeExam.questionIds.length - answeredCount;
  const flaggedCount = activeExam.flaggedIds.length;

  const handleSelectIndex = (nextIdx: number) => {
    if (activeExam.paused) return;
    const bounded = Math.max(0, Math.min(activeExam.questionIds.length - 1, nextIdx));
    onUpdateActive({
      ...activeExam,
      currentIndex: bounded,
    });
  };

  const handleAnswerChange = (answerRaw: string) => {
    if (activeExam.paused) return;
    onUpdateActive({
      ...activeExam,
      answers: {
        ...activeExam.answers,
        [currentQId]: answerRaw,
      },
    });
  };

  const handleToggleFlag = () => {
    if (activeExam.paused) return;
    const nextFlags = isFlagged
      ? activeExam.flaggedIds.filter((id) => id !== currentQId)
      : [...activeExam.flaggedIds, currentQId];
    onUpdateActive({
      ...activeExam,
      flaggedIds: nextFlags,
    });
  };

  const handlePause = () => {
    const rem = computeRemainingSec(activeExam);
    setRemainingSec(rem);
    onUpdateActive({
      ...activeExam,
      paused: true,
      remainingSecAtPause: rem,
    });
  };

  const handleResume = () => {
    const rem = Math.max(1, activeExam.remainingSecAtPause ?? remainingSec);
    onUpdateActive({
      ...activeExam,
      paused: false,
      targetEndMs: Date.now() + rem * 1000,
      remainingSecAtPause: undefined,
    });
  };

  const isUrgent = remainingSec <= 300;

  return (
    <div data-testid="mock-session-view">
      <header className="page-header" style={{ marginBottom: 'var(--space-4)' }}>
        <p className="page-eyebrow">
          กำลังจำลองสอบ · {activeExam.titleTh}
          {activeExam.examSetChoice ? ` · ข้อ 0 ชุดที่ ${activeExam.examSetChoice}` : ''}
        </p>
        <h1 data-testid="page-heading">
          ข้อที่ {currentIdx + 1} จาก {activeExam.questionIds.length} ข้อ
        </h1>
      </header>

      <div className="mock-topbar">
        <div
          className={`mock-timer-badge${isUrgent ? ' mock-timer-badge--urgent' : ''}`}
          data-testid="mock-timer"
          aria-live="off"
          aria-label={`เวลาคงเหลือ ${formatMockTimer(remainingSec)}`}
        >
          <Clock size={18} aria-hidden="true" />
          <span>{formatMockTimer(remainingSec)}</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          {!activeExam.paused ? (
            <Button
              variant="secondary"
              size="sm"
              data-testid="mock-pause-btn"
              leftIcon={<Pause size={15} aria-hidden="true" />}
              onClick={handlePause}
            >
              พักชั่วคราว
            </Button>
          ) : null}

          <Button
            variant={isFlagged ? 'primary' : 'secondary'}
            size="sm"
            data-testid="mock-flag-btn"
            aria-pressed={isFlagged}
            disabled={activeExam.paused}
            leftIcon={<Flag size={15} aria-hidden="true" />}
            onClick={handleToggleFlag}
          >
            {isFlagged ? 'ยกเลิกปักธง' : 'ปักธงทบทวน'}
          </Button>

          <Button
            variant="primary"
            size="sm"
            data-testid="mock-submit-btn"
            leftIcon={<Send size={15} aria-hidden="true" />}
            onClick={() => setConfirmOpen(true)}
          >
            ส่งกระดาษคำตอบ
          </Button>
        </div>
      </div>

      {activeExam.paused ? (
        <section
          className="mock-pause-overlay"
          data-testid="mock-pause-overlay"
          role="region"
          aria-label="พักการสอบชั่วคราว"
        >
          <h2 style={{ margin: 0 }}>หยุดเวลาชั่วคราว (ซ่อนโจทย์เพื่อรักษาความเที่ยงตรง)</h2>
          <p className="note-prose-p">
            เวลาคงเหลือที่บันทึกไว้: <strong>{formatMockTimer(remainingSec)}</strong> —
            กดปุ่มด้านล่างเมื่อพร้อมกลับมาทำข้อสอบต่อ
          </p>
          <Button
            variant="primary"
            size="lg"
            data-testid="mock-resume-btn"
            leftIcon={<Play size={16} aria-hidden="true" />}
            onClick={handleResume}
          >
            ทำข้อสอบต่อ
          </Button>
        </section>
      ) : (
        <div className="mock-workspace">
          <div className="mock-main-col">
            {currentQuestion ? (
              <QuestionCard
                key={currentQuestion.id}
                question={currentQuestion}
                questionNumber={currentIdx + 1}
                mode="mock"
                mockAnswer={activeExam.answers[currentQuestion.id] ?? ''}
                onMockAnswerChange={handleAnswerChange}
              />
            ) : null}

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
              <Button
                variant="secondary"
                size="md"
                disabled={currentIdx === 0}
                leftIcon={<ArrowLeft size={15} aria-hidden="true" />}
                onClick={() => handleSelectIndex(currentIdx - 1)}
              >
                ข้อก่อนหน้า
              </Button>
              <Button
                variant="secondary"
                size="md"
                disabled={currentIdx >= activeExam.questionIds.length - 1}
                rightIcon={<ArrowRight size={15} aria-hidden="true" />}
                onClick={() => handleSelectIndex(currentIdx + 1)}
              >
                ข้อถัดไป
              </Button>
            </div>
          </div>

          <MockNavigatorGrid
            questionIds={activeExam.questionIds}
            answers={activeExam.answers}
            flaggedIds={activeExam.flaggedIds}
            currentIndex={currentIdx}
            onSelectIndex={handleSelectIndex}
          />
        </div>
      )}

      <Modal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="ยืนยันการส่งกระดาษคำตอบ"
        description="เมื่อส่งแล้วจะไม่สามารถกลับไปแก้ไขคำตอบได้ และระบบจะคำนวณคะแนนพร้อมเฉลยละเอียดทันที"
        testId="mock-submit-modal"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <Button variant="secondary" size="md" onClick={() => setConfirmOpen(false)}>
              กลับไปตรวจทาน
            </Button>
            <Button
              variant="primary"
              size="md"
              data-testid="mock-confirm-submit-btn"
              onClick={finalizeExamIdempotent}
            >
              ยืนยันส่งกระดาษคำตอบ
            </Button>
          </div>
        }
      >
        <ul className="note-bullet-list" style={{ fontSize: 'var(--text-sm)' }}>
          <li>
            ตอบแล้ว: <strong>{answeredCount} ข้อ</strong>
          </li>
          <li>
            ยังไม่ได้ตอบ: <strong>{unansweredCount} ข้อ</strong>
          </li>
          <li>
            ปักธงทบทวน: <strong>{flaggedCount} ข้อ</strong>
          </li>
        </ul>
      </Modal>
    </div>
  );
}
