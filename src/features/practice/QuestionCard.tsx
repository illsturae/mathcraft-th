import { useEffect, useRef, useState } from 'react';
import { Bookmark, CheckCircle2, PenTool, RotateCcw, TriangleAlert, XCircle } from 'lucide-react';
import type { ConfidenceLevel, GradeResult, Question, QuestionOptionId } from '../../types';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { RichMathText } from '../../components/math/RichMathText';
import { getTopicById } from '../../data/curriculum';
import { gradeMcqAnswer, gradeNumericAnswer } from '../../engine';
import { useProgress } from '../../storage';
import { HintLadder } from './HintLadder';
import { MarkSchemePanel } from './MarkSchemePanel';
import { McqRenderer } from './McqRenderer';
import { NumericInputWithOmr } from './NumericInputWithOmr';
import { QuestionPacingTimer } from './QuestionPacingTimer';
import { ScratchpadCanvas } from './ScratchpadCanvas';
import './practice.css';

const DIFFICULTY_META: Record<Question['difficulty'], { labelTh: string; variant: 'emerald' | 'amber' | 'crimson' }> = {
  easy: { labelTh: 'ง่าย', variant: 'emerald' },
  medium: { labelTh: 'ปานกลาง', variant: 'amber' },
  hard: { labelTh: 'ยาก', variant: 'crimson' },
};

const CONFIDENCE_OPTIONS: Array<{ id: ConfidenceLevel; labelTh: string }> = [
  { id: 'high', labelTh: 'มั่นใจมาก' },
  { id: 'medium', labelTh: 'พอเข้าใจ' },
  { id: 'low', labelTh: 'ยังไม่มั่นใจ' },
];

function buildTrapDiagnostic(
  question: Question,
  gradeResult: GradeResult,
  selectedMcq: string,
): string | null {
  if (gradeResult.status !== 'wrong') return null;

  if (question.type === 'mcq5') {
    const pickedOpt = question.options?.find((opt) => opt.id === selectedMcq);
    if (pickedOpt?.distractorNoteTh) {
      return `สาเหตุที่ตัวเลือกที่ ${pickedOpt.id} เป็นกับดัก: ${pickedOpt.distractorNoteTh}`;
    }
    if (question.examinerTipTh) {
      return `จุดที่มักพลาดในข้อนี้: ${question.examinerTipTh}`;
    }
    return 'ลองตรวจสอบเครื่องหมายบวก-ลบ เงื่อนไขขอบเขต หรือเปิดคำใบ้ทีละขั้นเพื่อเช็กขั้นตอนที่คลาดเคลื่อน';
  }

  // Intelligent numeric trap diagnosis for OMR fill-ins
  const target = question.numericSpec?.expectedValue;
  const userVal = gradeResult.numericValue;
  if (typeof target === 'number' && typeof userVal === 'number' && Number.isFinite(userVal)) {
    const diff = Math.abs(userVal - target);
    if (Math.abs(userVal + target) < 0.02 && target !== 0) {
      return 'กับดักเครื่องหมาย: ตัวเลขของคุณตรงกับคำตอบแต่เครื่องหมายสลับกัน ลองตรวจสอบการย้ายข้างหรือค่าสัมบูรณ์อีกครั้ง';
    }
    if (target !== 0 && (Math.abs(userVal * 2 - target) < 0.05 || Math.abs(userVal / 2 - target) < 0.05)) {
      return 'กับดักตัวคูณ 2: คำตอบของคุณคลาดเคลื่อนอยู่ 2 เท่า (เช่น ตอบ $c$ แทน $2c$ หรือลืมหารด้วย $2$) ลองเช็กคำถามตอนท้ายอีกครั้ง';
    }
    if (diff > 0 && diff <= 0.15) {
      return 'ใกล้เคียงมาก! คำตอบต่างจากเฉลยไม่เกิน 0.15 — ลองตรวจการปัดเศษทศนิยม 2 ตำแหน่งหรือการบวกลบขั้นสุดท้าย';
    }
  }

  if (question.examinerTipTh) {
    return `จุดที่มักพลาดในข้อนี้: ${question.examinerTipTh}`;
  }
  return 'ลองเปิดกระดาษทดเพื่อไล่แทนค่าทีละขั้น หรือกด “ขอคำใบ้” เพื่อเช็กจุดที่คำนวณพลาด';
}

export interface QuestionCardProps {
  question: Question;
  questionNumber?: number;
  mode?: 'practice' | 'mock' | 'procedural' | 'retry';
  /** Controlled answer string in `mock` mode. */
  mockAnswer?: string;
  onMockAnswerChange?: (answerRaw: string) => void;
  /** Optional callback invoked when a scored attempt is submitted in practice/retry/target mode. */
  onScoredSubmit?: (result: GradeResult, answerRaw: string) => void;
}

/**
 * Reusable Dual-Engine Question Card supporting 5-Choice MCQs (incl. ก/ข/ค + strike-out),
 * Numeric/OMR Fill-In, Digital Scratchpad (Mouse/Touch/Apple Pencil), 3-min A-Level Pacing Timer,
 * Wrong-Choice Trap Diagnostics, and IPST vs Exam-Hack solutions.
 */
export function QuestionCard({
  question,
  questionNumber,
  mode = 'practice',
  mockAnswer,
  onMockAnswerChange,
  onScoredSubmit,
}: QuestionCardProps) {
  const {
    store,
    recordQuestionAttempt,
    setQuestionConfidence,
    toggleQuestionBookmark,
  } = useProgress();

  const existingRecord = store.questionAttempts[question.id];
  const isBookmarked =
    store.bookmarkedQuestions.includes(question.id) || Boolean(existingRecord?.bookmarked);

  const [selectedMcq, setSelectedMcq] = useState<string>('');
  const [numericInput, setNumericInput] = useState<string>('');
  const [struckOptions, setStruckOptions] = useState<string[]>([]);
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [solutionOpen, setSolutionOpen] = useState<boolean>(false);
  const [scratchpadOpen, setScratchpadOpen] = useState<boolean>(false);
  const [pacingResetKey, setPacingResetKey] = useState<number>(0);
  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);
  const scratchpadWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scratchpadOpen && scratchpadWrapRef.current && typeof scratchpadWrapRef.current.scrollIntoView === 'function') {
      scratchpadWrapRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [scratchpadOpen]);

  const isMock = mode === 'mock';
  const isProcedural = mode === 'procedural' || Boolean(question.isProcedural);
  const topic = getTopicById(question.topicId);
  const diffMeta = DIFFICULTY_META[question.difficulty];

  const activeMcqValue = isMock ? (mockAnswer ?? '') : selectedMcq;
  const activeNumericValue = isMock ? (mockAnswer ?? '') : numericInput;

  const handleToggleStrike = (optId: QuestionOptionId) => {
    setStruckOptions((prev) =>
      prev.includes(optId) ? prev.filter((id) => id !== optId) : [...prev, optId],
    );
  };

  const handleSelectMcq = (optId: QuestionOptionId) => {
    if (isMock) {
      onMockAnswerChange?.(optId);
      return;
    }
    setSelectedMcq(optId);
    if (gradeResult?.status === 'error') {
      setGradeResult(null);
    }
  };

  const handleNumericChange = (nextVal: string) => {
    if (isMock) {
      onMockAnswerChange?.(nextVal);
      return;
    }
    setNumericInput(nextVal);
    if (gradeResult?.status === 'error') {
      setGradeResult(null);
    }
  };

  const handleSubmit = () => {
    if (isMock) return;

    if (question.type === 'mcq5') {
      if (!selectedMcq) {
        setGradeResult({
          status: 'error',
          isCorrect: false,
          normalizedInput: '',
          errorCode: 'EMPTY_INPUT',
          feedbackTh: 'กรุณาเลือกคำตอบอย่างน้อย 1 ตัวเลือกก่อนตรวจคำตอบ',
        });
        return;
      }
      const graded = gradeMcqAnswer(selectedMcq, question);
      setGradeResult(graded);
      if (!isProcedural && graded.status !== 'error') {
        recordQuestionAttempt({
          questionId: question.id,
          topicId: question.topicId,
          status: graded.isCorrect ? 'correct' : 'wrong',
          answerRaw: selectedMcq,
          hintsUsed: revealedHints,
        });
      }
      if (graded.status !== 'error') {
        onScoredSubmit?.(graded, selectedMcq);
      }
      return;
    }

    // Numeric fill-in grading (safe zero-eval recursive descent + Anti-Calculator AST)
    if (!question.numericSpec) return;
    const graded = gradeNumericAnswer(numericInput, question.numericSpec);
    setGradeResult(graded);

    // CRITICAL: `status === 'error'` (syntax, Anti-Calculator, negative/out-of-range OMR, >64 chars, blank)
    // NEVER penalizes attempts or pollutes Mistake Notebook!
    if (graded.status === 'error') {
      return;
    }

    if (!isProcedural) {
      recordQuestionAttempt({
        questionId: question.id,
        topicId: question.topicId,
        status: graded.isCorrect ? 'correct' : 'wrong',
        answerRaw: graded.normalizedInput || numericInput.trim(),
        hintsUsed: revealedHints,
      });
    }
    onScoredSubmit?.(graded, graded.normalizedInput || numericInput.trim());
  };

  const handleToggleSolution = () => {
    const nextOpen = !solutionOpen;
    setSolutionOpen(nextOpen);
    // Honesty guard: opening Mark Scheme before answering records `revealed_only`
    if (nextOpen && !isMock && !isProcedural && !existingRecord && !gradeResult) {
      recordQuestionAttempt({
        questionId: question.id,
        topicId: question.topicId,
        status: 'revealed_only',
        answerRaw: '',
        hintsUsed: revealedHints,
      });
    }
  };

  const handleResetAttempt = () => {
    setSelectedMcq('');
    setNumericInput('');
    setGradeResult(null);
    setPacingResetKey((prev) => prev + 1);
  };

  const currentConfidence = existingRecord?.confidence;
  const hasScoredAttempt =
    !isMock &&
    !isProcedural &&
    (Boolean(gradeResult && gradeResult.status !== 'error') ||
      Boolean(existingRecord && existingRecord.lastStatus !== 'revealed_only'));

  const trapDiagnostic = gradeResult ? buildTrapDiagnostic(question, gradeResult, selectedMcq) : null;

  return (
    <article className="question-card" data-testid="practice-question-card">
      <header className="question-card__header">
        <div className="question-card__badges">
          {questionNumber !== undefined ? (
            <Badge variant="cobalt" size="sm">
              ข้อที่ {questionNumber}
            </Badge>
          ) : null}
          {topic ? (
            <Badge variant="neutral" size="sm">
              {topic.titleTh}
            </Badge>
          ) : null}
          <Badge variant={diffMeta.variant} size="sm">
            {diffMeta.labelTh}
          </Badge>
          <Badge variant="neutral" size="sm">
            {question.type === 'mcq5' ? 'ปรนัย 5 ตัวเลือก' : 'ระบายตัวเลข OMR'} · {question.points}{' '}
            คะแนน
          </Badge>
          {isProcedural ? (
            <Badge variant="amber" size="sm">
              โจทย์สุ่มฝึกเพิ่ม (Seed #{question.seed ?? 0})
            </Badge>
          ) : null}
          {!isMock ? (
            <QuestionPacingTimer
              questionId={question.id}
              resetKey={pacingResetKey}
              stopped={Boolean(gradeResult && gradeResult.status !== 'error')}
            />
          ) : null}
        </div>

        <div className="question-card__header-actions">
          <Button
            variant={scratchpadOpen ? 'primary' : 'secondary'}
            size="sm"
            data-testid="practice-scratchpad-toggle"
            aria-pressed={scratchpadOpen}
            leftIcon={<PenTool size={15} aria-hidden="true" />}
            onClick={() => setScratchpadOpen((prev) => !prev)}
          >
            {scratchpadOpen ? 'ซ่อนกระดาษทด' : 'กระดาษทด'}
          </Button>

          {!isMock && !isProcedural ? (
            <Button
              variant={isBookmarked ? 'primary' : 'secondary'}
              size="sm"
              data-testid="practice-bookmark-btn"
              aria-pressed={isBookmarked}
              leftIcon={<Bookmark size={15} aria-hidden="true" />}
              onClick={() => toggleQuestionBookmark(question.id)}
            >
              {isBookmarked ? 'บุ๊กมาร์กแล้ว' : 'บุ๊กมาร์ก'}
            </Button>
          ) : null}
        </div>
      </header>

      <div className="question-card__stem">
        <RichMathText text={question.stemTh} />
      </div>

      {scratchpadOpen ? (
        <div ref={scratchpadWrapRef}>
          <ScratchpadCanvas questionId={question.id} />
        </div>
      ) : null}

      {question.type === 'mcq5' ? (
        <McqRenderer
          question={question}
          selectedOptionId={activeMcqValue}
          onSelect={handleSelectMcq}
          struckOptionIds={struckOptions}
          onToggleStrike={handleToggleStrike}
          showOutcome={!isMock && Boolean(gradeResult && gradeResult.status !== 'error')}
        />
      ) : question.numericSpec ? (
        <NumericInputWithOmr
          value={activeNumericValue}
          onChange={handleNumericChange}
          spec={question.numericSpec}
        />
      ) : null}

      {!isMock ? (
        <>
          <div className="practice-action-bar">
            <Button
              variant="primary"
              size="md"
              data-testid="practice-submit-btn"
              onClick={handleSubmit}
            >
              ตรวจคำตอบ
            </Button>

            {gradeResult ? (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw size={14} aria-hidden="true" />}
                onClick={handleResetAttempt}
              >
                ลองใหม่
              </Button>
            ) : null}
          </div>

          {gradeResult ? (
            <div
              className={`practice-feedback practice-feedback--${gradeResult.status}`}
              data-testid="practice-feedback-banner"
              role={gradeResult.status === 'error' ? 'alert' : 'status'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontWeight: 700 }}>
                {gradeResult.status === 'correct' ? (
                  <>
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <span>คำตอบถูกต้อง! (+{question.points} คะแนน)</span>
                  </>
                ) : gradeResult.status === 'wrong' ? (
                  <>
                    <XCircle size={18} aria-hidden="true" />
                    <span>ยังไม่ถูกต้อง — ลองดูคำใบ้หรือเฉลยละเอียดด้านล่าง</span>
                  </>
                ) : (
                  <>
                    <TriangleAlert size={18} aria-hidden="true" />
                    <span>ตรวจสอบรูปแบบคำตอบ (ยังไม่หักสิทธิ์การทำข้อนี้)</span>
                  </>
                )}
              </div>
              <RichMathText text={gradeResult.feedbackTh} />

              {trapDiagnostic ? (
                <div className="trap-diagnostic" data-testid="practice-trap-diagnostic">
                  <strong>วิเคราะห์กับดักที่คุณพลาด: </strong>
                  <RichMathText text={trapDiagnostic} />
                </div>
              ) : null}
            </div>
          ) : null}

          {hasScoredAttempt ? (
            <div className="confidence-bar" role="group" aria-label="ประเมินความมั่นใจหลังทำโจทย์">
              <span className="confidence-bar__label">ความมั่นใจของคุณในข้อนี้:</span>
              {CONFIDENCE_OPTIONS.map((opt) => (
                <Button
                  key={opt.id}
                  variant={currentConfidence === opt.id ? 'primary' : 'secondary'}
                  size="sm"
                  data-testid={`practice-confidence-${opt.id}`}
                  aria-pressed={currentConfidence === opt.id}
                  onClick={() => setQuestionConfidence(question.id, opt.id)}
                >
                  {opt.labelTh}
                </Button>
              ))}
            </div>
          ) : null}

          <HintLadder
            hintsTh={question.hintsTh}
            revealedCount={revealedHints}
            onRevealNext={() =>
              setRevealedHints((prev) => Math.min(question.hintsTh.length, prev + 1))
            }
          />

          <MarkSchemePanel
            question={question}
            isOpen={solutionOpen}
            onToggle={handleToggleSolution}
          />
        </>
      ) : null}
    </article>
  );
}
