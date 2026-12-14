import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { MockExamResult, TopicId } from '../../types';
import { ROUTES } from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { RichMathText } from '../../components/math/RichMathText';
import { getQuestionById, getTopicById } from '../../data/curriculum';
import { MarkSchemePanel } from '../practice/MarkSchemePanel';
import './mock.css';

export interface MockResultsViewProps {
  result: MockExamResult;
  onStartNew: () => void;
}

/**
 * Post-Exam Diagnostic Report showing score vs national mean (~20/100),
 * MCQ/Numeric breakdown, per-topic breakdown, and expandable question-by-question solutions.
 */
export function MockResultsView({ result, onStartNew }: MockResultsViewProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const pct = result.maxScore > 0 ? Math.round((result.score / result.maxScore) * 100) : 0;
  const scaled100 = result.maxScore > 0 ? Math.round((result.score / result.maxScore) * 1000) / 10 : 0;
  const nationalMean100 = 20.4;
  const diffFromMean = Math.round((scaled100 - nationalMean100) * 10) / 10;

  const topicEntries = Object.entries(result.topicBreakdown) as Array<
    [TopicId, { correct: number; total: number; score: number; maxScore: number }]
  >;

  const toggleReview = (qid: string) => {
    setExpandedIds((prev) => ({ ...prev, [qid]: !prev[qid] }));
  };

  return (
    <div data-testid="mock-results-view">
      <header className="page-header">
        <p className="page-eyebrow">Post-Exam Diagnostic Report · {result.titleTh}</p>
        <h1 data-testid="page-heading">ผลวิเคราะห์คะแนนจำลองสอบ A-Level</h1>
        <p className="page-lead">
          ข้อที่ตอบผิดถูกเพิ่มเข้าสู่ <strong>คลังข้อผิดพลาด</strong> และอัปเดตสถานะความพร้อมรายบทโดยอัตโนมัติแล้ว
        </p>
      </header>

      <section className="mock-score-hero" data-testid="mock-result-score">
        <div>
          <span className="track-picker__label">คะแนนรวมที่ได้</span>
          <div className="mock-score-big">
            {result.score} / {result.maxScore} คะแนน ({pct}%)
          </div>
          <p className="mcq-option__distractor" style={{ margin: '6px 0 0' }}>
            เทียบค่าเฉลี่ยระดับประเทศ A-Level คณิต 1 (~{nationalMean100}/100):{' '}
            <strong>
              {diffFromMean >= 0 ? `สูงกว่าค่าเฉลี่ย +${diffFromMean}` : `ต่ำกว่าค่าเฉลี่ย ${diffFromMean}`}{' '}
              คะแนน (ฐาน 100)
            </strong>
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
          <div className="curriculum-stat-card">
            <span className="curriculum-stat-card__label">ตอนที่ 1 ปรนัย</span>
            <span className="curriculum-stat-card__value">
              {result.mcqScore} / {result.mcqMaxScore}
            </span>
          </div>
          <div className="curriculum-stat-card">
            <span className="curriculum-stat-card__label">ตอนที่ 2 ระบายตัวเลข</span>
            <span className="curriculum-stat-card__value">
              {result.numericScore} / {result.numericMaxScore}
            </span>
          </div>
        </div>
      </section>

      <section
        className="editorial-section"
        data-testid="mock-result-topic-breakdown"
        aria-labelledby="mock-breakdown-heading"
      >
        <h2 id="mock-breakdown-heading" className="editorial-section__title">
          วิเคราะห์คะแนนแยกตามบทเรียน
        </h2>
        <div className="target-summary-grid">
          {topicEntries.map(([tid, stats]) => {
            const topic = getTopicById(tid);
            const topicPct = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
            return (
              <Card key={tid} variant="surface" padding="md">
                <div className="chapter-card__meta">
                  <Badge
                    variant={topicPct >= 75 ? 'emerald' : topicPct >= 50 ? 'amber' : 'crimson'}
                    size="sm"
                  >
                    {topicPct}%
                  </Badge>
                  <span className="mcq-option__distractor">
                    {stats.score}/{stats.maxScore} คะแนน
                  </span>
                </div>
                <h3 className="chapter-card__title">{topic?.titleTh ?? tid}</h3>
                <ProgressBar
                  value={stats.correct}
                  max={stats.total}
                  label={`ถูก ${stats.correct} / ${stats.total} ข้อ`}
                  showPercentage={false}
                />
              </Card>
            );
          })}
        </div>
      </section>

      <div className="page-actions" style={{ marginBottom: 'var(--space-6)' }}>
        <Button
          variant="primary"
          size="md"
          leftIcon={<RotateCcw size={15} aria-hidden="true" />}
          onClick={onStartNew}
        >
          จำลองสอบชุดใหม่
        </Button>
        <Link to={ROUTES.MISTAKES} className="btn btn--secondary btn--md">
          เปิดคลังข้อผิดพลาด
        </Link>
        <Link to={ROUTES.PROGRESS} className="btn btn--ghost btn--md">
          ดูจุดแข็ง-จุดอ่อนทั้งหมด
        </Link>
      </div>

      <section className="editorial-section" aria-labelledby="mock-review-heading">
        <h2 id="mock-review-heading" className="editorial-section__title">
          ตรวจเฉลยละเอียดรายข้อ ({result.items.length} ข้อ)
        </h2>

        <div className="editorial-stack">
          {result.items.map((item, idx) => {
            const question = getQuestionById(item.questionId);
            if (!question) return null;
            return (
              <article key={item.questionId} className="mock-review-item">
                <div className="question-card__header" style={{ paddingBottom: 'var(--space-2)' }}>
                  <div className="question-card__badges">
                    <Badge variant="cobalt" size="sm">
                      ข้อที่ {idx + 1}
                    </Badge>
                    <Badge variant={item.isCorrect ? 'emerald' : 'crimson'} size="sm">
                      {item.isCorrect ? (
                        <>
                          <CheckCircle2 size={13} aria-hidden="true" /> ถูกต้อง (+{item.earnedPoints})
                        </>
                      ) : (
                        <>
                          <XCircle size={13} aria-hidden="true" /> ผิด / ไม่ตอบ (0/{item.maxPoints})
                        </>
                      )}
                    </Badge>
                    {item.flagged ? (
                      <Badge variant="amber" size="sm">
                        ปักธงไว้
                      </Badge>
                    ) : null}
                  </div>
                  <span className="mcq-option__distractor">
                    คำตอบของคุณ: <strong>{item.userAnswerRaw || 'ไม่ได้ตอบ'}</strong>
                  </span>
                </div>

                <RichMathText text={question.stemTh} className="note-prose-p" />

                <MarkSchemePanel
                  question={question}
                  isOpen={Boolean(expandedIds[question.id])}
                  onToggle={() => toggleReview(question.id)}
                />
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
