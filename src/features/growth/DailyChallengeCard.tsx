import { useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Flame,
  HelpCircle,
  Lightbulb,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { GradeResult, ProceduralQuestion, TopicId } from '../../types';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { MathFormula } from '../../components/math/MathFormula';
import { RichMathText } from '../../components/math/RichMathText';
import { getTopicById } from '../../data/curriculum';
import {
  PROCEDURAL_TOPIC_IDS,
  generateProceduralQuestion,
  gradeMcqAnswer,
  gradeNumericAnswer,
} from '../../engine';
import {
  DAILY_CHALLENGE_XP_REWARD,
  computeGrowthLevel,
  getDailySeedFromDateKey,
  getLocalDateKey,
  useOptionalGrowth,
} from '../../storage';
import './growth.css';

export interface DailyChallengeSpec {
  dateKey: string;
  dailySeed: number;
  topicId: TopicId;
  question: ProceduralQuestion;
}

/**
 * Deterministically builds today's A-Level Daily Challenge using `YYYYMMDD` seed
 * and the procedural question generator (zero mutation to `ALL_QUESTIONS`).
 */
export function getDailyChallengeSpec(dateKeyOverride?: string): DailyChallengeSpec {
  const dateKey =
    dateKeyOverride && /^\d{4}-\d{2}-\d{2}$/.test(dateKeyOverride)
      ? dateKeyOverride
      : getLocalDateKey();
  const dailySeed = getDailySeedFromDateKey(dateKey);
  const topicId = PROCEDURAL_TOPIC_IDS[dailySeed % PROCEDURAL_TOPIC_IDS.length];
  const question = generateProceduralQuestion(topicId, 'medium', dailySeed);
  return { dateKey, dailySeed, topicId, question };
}

function formatThaiShortDate(dateKey: string): string {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return dateKey;
  const thaiMonths = [
    'ม.ค.',
    'ก.พ.',
    'มี.ค.',
    'เม.ย.',
    'พ.ค.',
    'มิ.ย.',
    'ก.ค.',
    'ส.ค.',
    'ก.ย.',
    'ต.ค.',
    'พ.ย.',
    'ธ.ค.',
  ];
  const monthLabel = thaiMonths[parts[1] - 1] ?? String(parts[1]);
  const beYear = parts[0] + 543;
  return `${parts[2]} ${monthLabel} ${beYear}`;
}

export interface DailyChallengeCardProps {
  /** Optional `YYYY-MM-DD` date override for deterministic tests. */
  dateKeyOverride?: string;
}

/**
 * Daily A-Level Challenge (`โจทย์เด็ดประจำวัน`) with live Study Streak (`🔥`) & Global XP (`⚡`).
 * Heading hierarchy: `<h2>` inside `<section>` -> strictly sequential on `HomePage`.
 */
export function DailyChallengeCard({ dateKeyOverride }: DailyChallengeCardProps) {
  const growth = useOptionalGrowth();
  const spec = useMemo(() => getDailyChallengeSpec(dateKeyOverride), [dateKeyOverride]);
  const { dateKey, question, topicId } = spec;

  const [answerInput, setAnswerInput] = useState('');
  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [localSolved, setLocalSolved] = useState(false);

  const topic = getTopicById(topicId);
  const streakDays = growth?.store.streakDays ?? (localSolved ? 1 : 0);
  const xpTotal = growth?.store.xpTotal ?? (localSolved ? DAILY_CHALLENGE_XP_REWARD : 0);
  const level = computeGrowthLevel(xpTotal);
  const alreadyCompletedToday =
    localSolved || (growth?.store.dailyCompletedDates.includes(dateKey) ?? false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const trimmed = answerInput.trim();
    const result =
      question.type === 'mcq5'
        ? gradeMcqAnswer(trimmed, question)
        : question.numericSpec
          ? gradeNumericAnswer(trimmed, question.numericSpec)
          : {
              status: 'error' as const,
              isCorrect: false,
              normalizedInput: trimmed,
              feedbackTh: 'ไม่พบสเปกตรวจคำตอบของข้อนี้',
            };

    setGradeResult(result);

    if (result.isCorrect) {
      setLocalSolved(true);
      growth?.recordDailyChallengeComplete(dateKey);
    }
  };

  const handlePickOption = (optionId: string) => {
    setAnswerInput(optionId);
    if (gradeResult && !gradeResult.isCorrect) {
      setGradeResult(null);
    }
  };

  return (
    <section
      className="daily-challenge-card"
      data-testid="daily-challenge-card"
      aria-labelledby="daily-challenge-heading"
    >
      <div className="daily-challenge__status-row">
        <div className="daily-challenge__badges">
          <span className="daily-pill daily-pill--streak tabular-nums" data-testid="daily-streak-badge">
            <Flame size={15} aria-hidden="true" />
            <span>🔥 สตรีค {streakDays} วันติด</span>
          </span>
          <span className="daily-pill daily-pill--xp tabular-nums" data-testid="daily-xp-badge">
            <Zap size={14} aria-hidden="true" />
            <span>
              ⚡ {xpTotal} XP · เลเวล {level}
            </span>
          </span>
        </div>

        <div className="daily-challenge__topic-meta">
          <Badge variant="cobalt" size="sm">
            {topic?.titleTh ?? topicId}
          </Badge>
          <span className="daily-challenge__date tabular-nums">
            ประจำวันที่ {formatThaiShortDate(dateKey)}
          </span>
        </div>
      </div>

      <div className="daily-challenge__header">
        <div>
          <p className="daily-challenge__eyebrow">
            Daily A-Level Challenge · ฝึกวันละ 1 ข้อ สะสมสตรีคและรับ +{DAILY_CHALLENGE_XP_REWARD} XP
          </p>
          <h2 id="daily-challenge-heading" className="daily-challenge__title">
            โจทย์เด็ดประจำวัน
          </h2>
        </div>

        {alreadyCompletedToday ? (
          <Badge variant="emerald" size="md">
            <CheckCircle2 size={14} aria-hidden="true" />
            <span>พิชิตวันนี้แล้ว ✓</span>
          </Badge>
        ) : (
          <Badge variant="amber" size="md">
            <Sparkles size={14} aria-hidden="true" />
            <span>รางวัลวันนี้ +{DAILY_CHALLENGE_XP_REWARD} XP</span>
          </Badge>
        )}
      </div>

      <div className="daily-challenge__stem-box">
        <RichMathText as="p" text={question.stemTh} className="daily-challenge__stem" />
      </div>

      {question.type === 'mcq5' && question.options ? (
        <div className="daily-challenge__options" role="group" aria-label="ตัวเลือกคำตอบโจทย์ประจำวัน">
          {question.options.map((opt) => {
            const isSelected = answerInput.trim() === opt.id;
            const isCorrectReveal =
              (alreadyCompletedToday || showSolution) && opt.id === question.correctOptionId;
            return (
              <button
                key={opt.id}
                type="button"
                data-testid={`daily-challenge-option-${opt.id}`}
                aria-pressed={isSelected}
                className={`daily-challenge__option-btn${isSelected ? ' is-selected' : ''}${
                  isCorrectReveal ? ' is-correct' : ''
                }`}
                onClick={() => handlePickOption(opt.id)}
              >
                <span className="daily-challenge__option-num" aria-hidden="true">
                  {opt.id}
                </span>
                <span className="daily-challenge__option-text">
                  <RichMathText text={opt.content} />
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      <form className="daily-challenge__form" onSubmit={handleSubmit}>
        <label className="daily-challenge__input-wrap">
          <span className="sr-only">คำตอบโจทย์เด็ดประจำวัน</span>
          <input
            type="text"
            className="daily-challenge__input"
            data-testid="daily-challenge-input"
            value={answerInput}
            onChange={(e) => setAnswerInput(e.target.value)}
            placeholder={
              question.type === 'mcq5'
                ? 'เลือกตัวเลือกด้านบน หรือพิมพ์เลขตัวเลือก 1–5'
                : 'พิมพ์คำตอบ เช่น -3/4, 12 หรือ sqrt(3)/2'
            }
            aria-label="กรอกคำตอบโจทย์เด็ดประจำวัน"
          />
        </label>

        <Button
          type="submit"
          variant="primary"
          size="md"
          data-testid="daily-challenge-submit"
        >
          {alreadyCompletedToday ? 'ตรวจคำตอบอีกครั้ง' : `ส่งคำตอบ (+${DAILY_CHALLENGE_XP_REWARD} XP)`}
        </Button>
      </form>

      {alreadyCompletedToday ? (
        <div
          className="daily-challenge__victory"
          role="status"
          data-testid="daily-challenge-victory"
        >
          <CheckCircle2 size={18} aria-hidden="true" />
          <div>
            <strong>
              ยอดเยี่ยม! คุณพิชิตโจทย์เด็ดประจำวันสำเร็จแล้ว (+{DAILY_CHALLENGE_XP_REWARD} XP · สตรีค{' '}
              {Math.max(1, streakDays)} วันติด)
            </strong>
            <p className="daily-challenge__victory-sub">
              กลับมาทำข้อใหม่พรุ่งนี้เพื่อรักษาไฟสตรีคและอัปเลเวลความพร้อม TCAS ต่อเนื่อง
            </p>
          </div>
        </div>
      ) : gradeResult && !gradeResult.isCorrect ? (
        <div
          className={`daily-challenge__feedback daily-challenge__feedback--${gradeResult.status}`}
          role="status"
          data-testid="daily-challenge-feedback"
        >
          <RichMathText text={gradeResult.feedbackTh} />
        </div>
      ) : null}

      <div className="daily-challenge__toggles">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          data-testid="daily-challenge-hint-btn"
          aria-expanded={showHint}
          leftIcon={<Lightbulb size={15} aria-hidden="true" />}
          onClick={() => setShowHint((prev) => !prev)}
        >
          {showHint ? 'ซ่อนคำใบ้' : 'ดูคำใบ้'}
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          data-testid="daily-challenge-solution-btn"
          aria-expanded={showSolution}
          leftIcon={<HelpCircle size={15} aria-hidden="true" />}
          onClick={() => setShowSolution((prev) => !prev)}
        >
          {showSolution ? 'ซ่อนเฉลยทีละขั้น' : 'ดูเฉลยทีละขั้น'}
        </Button>
      </div>

      {showHint && question.hintsTh.length > 0 ? (
        <div className="daily-challenge__drawer daily-challenge__drawer--hint" data-testid="daily-challenge-hint-panel">
          <p className="daily-challenge__drawer-title">คำใบ้ทีละขั้น</p>
          <ol className="daily-challenge__hint-list">
            {question.hintsTh.map((hint, idx) => (
              <li key={idx}>
                <RichMathText text={hint} />
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {showSolution ? (
        <div className="daily-challenge__drawer daily-challenge__drawer--solution" data-testid="daily-challenge-solution-panel">
          <p className="daily-challenge__drawer-title">เฉลยละเอียดทีละขั้น</p>
          <ol className="daily-challenge__solution-steps">
            {question.markScheme.map((step, idx) => (
              <li key={idx} className="daily-challenge__solution-step">
                <RichMathText text={step.criterionTh} />
                {step.mathLatex ? (
                  <div className="daily-challenge__solution-math">
                    <MathFormula latex={step.mathLatex} displayMode />
                  </div>
                ) : null}
              </li>
            ))}
          </ol>
          <p className="daily-challenge__solution-summary">
            <strong>สรุปคำตอบ: </strong>
            <RichMathText text={question.workedSolutionSummaryTh} />
          </p>
        </div>
      ) : null}
    </section>
  );
}
