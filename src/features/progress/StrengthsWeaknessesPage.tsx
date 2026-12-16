import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Timer } from 'lucide-react';
import {
  ROUTES,
  buildNotePath,
  buildPracticePath,
  buildTargetTestPath,
} from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { ALL_NOTES, ALL_QUESTIONS, TOPICS, getNotesByTopic } from '../../data/curriculum';
import {
  computeAllTopicsMastery,
  computeOverallReadiness,
  recommendHighRoiTopics,
} from '../../engine';
import { useProgress } from '../../storage';
import { ShareReadinessCard } from '../growth/ShareReadinessCard';
import { BookmarksHubSection } from './BookmarksHubSection';
import { DataPortabilityPanel } from './DataPortabilityPanel';
import './progress.css';

/**
 * Strengths & Weaknesses Dashboard, Mock History, Bookmarks Hub & Data Portability (`/progress`, F23 & F24).
 */
export function StrengthsWeaknessesPage() {
  const { store } = useProgress();

  const summaries = useMemo(
    () =>
      computeAllTopicsMastery(
        TOPICS.map((t) => t.id),
        [...ALL_QUESTIONS],
        store.questionAttempts,
      ),
    [store.questionAttempts],
  );

  const summaryByTopic = useMemo(
    () => new Map(summaries.map((s) => [s.topicId, s])),
    [summaries],
  );

  const readiness = useMemo(() => computeOverallReadiness(summaries), [summaries]);

  const recommendations = useMemo(
    () => recommendHighRoiTopics([...TOPICS], summaries, 3),
    [summaries],
  );

  const unresolvedMistakes = Object.values(store.mistakeNotebook).filter((m) => !m.resolved).length;

  return (
    <div data-testid="progress-page">
      <header className="page-header">
        <p className="page-eyebrow">
          Strengths &amp; Weaknesses Analytics · บุ๊กมาร์ก &amp; สำรองข้อมูล
        </p>
        <h1 data-testid="page-heading">จุดแข็ง-จุดอ่อน และความก้าวหน้าการเรียน</h1>
        <p className="page-lead">
          ติดตามความพร้อมรายบทด้วยระบบไฟจราจร (แข็งแกร่ง / กำลังพัฒนา / ควรทบทวนเร่งด่วน)
          โดยใช้เกณฑ์ขั้นต่ำ 3 ข้อต่อบทเพื่อความแม่นยำในการประเมิน
        </p>
      </header>

      <section className="curriculum-stats-row" aria-label="สรุปภาพรวมความก้าวหน้า">
        <div className="curriculum-stat-card">
          <span className="curriculum-stat-card__label">สรุปเนื้อหาที่เรียนจบ</span>
          <span className="curriculum-stat-card__value">
            {store.completedSubtopics.length} / {ALL_NOTES.length} บทย่อย
          </span>
        </div>
        <div className="curriculum-stat-card">
          <span className="curriculum-stat-card__label">โจทย์ที่ทำแล้ว (คิดคะแนน)</span>
          <span className="curriculum-stat-card__value">
            {readiness.totalAttempted} / {ALL_QUESTIONS.length} ข้อ
          </span>
        </div>
        <div className="curriculum-stat-card">
          <span className="curriculum-stat-card__label">ความแม่นยำโดยรวม</span>
          <span className="curriculum-stat-card__value">{readiness.overallAccuracyPct}%</span>
        </div>
        <div className="curriculum-stat-card">
          <span className="curriculum-stat-card__label">จำลองสอบที่เสร็จแล้ว</span>
          <span className="curriculum-stat-card__value">{store.mockExamHistory.length} ครั้ง</span>
        </div>
      </section>

      <ShareReadinessCard headingLevel="h2" />

      <section className="editorial-section" aria-labelledby="traffic-light-heading">
        <div className="editorial-section__header">
          <h2 id="traffic-light-heading" className="editorial-section__title">
            ระดับความเชี่ยวชาญรายบท (ทั้ง 6 บทหลัก)
          </h2>
          <Link to={buildTargetTestPath({ mode: 'weak' })} className="btn btn--secondary btn--sm">
            <Sparkles size={14} aria-hidden="true" />
            <span>สร้างชุดฝึกจากจุดอ่อน</span>
          </Link>
        </div>

        <div className="mastery-list">
          {TOPICS.map((topic) => {
            const summary = summaryByTopic.get(topic.id)!;
            const topicNotes = getNotesByTopic(topic.id);
            const notesDone = topicNotes.filter((n) =>
              store.completedSubtopics.includes(n.id),
            ).length;

            return (
              <article
                key={topic.id}
                className="mastery-row"
                data-testid={`progress-topic-row-${topic.id}`}
              >
                <div className="mastery-row__info">
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <h3 className="mastery-row__title">{topic.titleTh}</h3>
                    {topic.isHighRoi ? (
                      <Badge variant="emerald" size="sm">
                        บทน่าเก็บ
                      </Badge>
                    ) : null}
                    {summary.hasOverconfidenceFlag ? (
                      <Badge variant="amber" size="sm">
                        ระวังความเข้าใจคลาดเคลื่อน
                      </Badge>
                    ) : null}
                  </div>
                  <span className="mastery-row__meta">
                    อ่านสรุป {notesDone}/{topicNotes.length} บทย่อย · ทำโจทย์แล้ว{' '}
                    {summary.attemptedCount}/{summary.totalQuestions} ข้อ (ถูก{' '}
                    {summary.correctCount} ข้อ · ความแม่นยำ {summary.accuracyPct}%)
                    {summary.remainingForRating > 0
                      ? ` · ทำเพิ่มอีก ${summary.remainingForRating} ข้อเพื่อประเมินระดับ`
                      : ''}
                  </span>
                </div>

                <ProgressBar
                  value={
                    summary.weightedScorePct !== null
                      ? summary.weightedScorePct
                      : summary.attemptedCount
                  }
                  max={summary.weightedScorePct !== null ? 100 : 3}
                  label={
                    summary.weightedScorePct !== null
                      ? `คะแนนความเชี่ยวชาญ ${summary.weightedScorePct}%`
                      : `กำลังเก็บข้อมูล (${summary.attemptedCount}/3 ข้อก่อนประเมิน)`
                  }
                  showPercentage={false}
                />

                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <span
                    className="traffic-light"
                    data-testid={`progress-traffic-light-${topic.id}`}
                    data-status={summary.status}
                  >
                    <span className="traffic-light__dot" aria-hidden="true" />
                    <span>{summary.statusLabelTh}</span>
                  </span>
                  <Link
                    to={buildPracticePath({ topic: topic.id })}
                    className="btn btn--ghost btn--sm"
                  >
                    ฝึกบทนี้
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {recommendations.length > 0 ? (
        <section className="editorial-section" aria-labelledby="roi-recs-heading">
          <h2 id="roi-recs-heading" className="editorial-section__title" style={{ marginBottom: 'var(--space-4)' }}>
            แผนแนะนำการอ่านและฝึกทำโจทย์ (High-ROI บทน่าเก็บ)
          </h2>
          <div className="editorial-grid">
            {recommendations.map((rec) => {
              const recTopic = TOPICS.find((t) => t.id === rec.topicId);
              if (!recTopic) return null;
              const notes = getNotesByTopic(rec.topicId);
              return (
                <Card key={rec.topicId} variant="surface" padding="md" className="chapter-card">
                  <div className="chapter-card__main">
                    <div className="chapter-card__meta">
                      <Badge variant="cobalt" size="sm">
                        {recTopic.gradeLevel}
                      </Badge>
                      <Badge variant="neutral" size="sm">
                        {rec.summary.statusLabelTh}
                      </Badge>
                    </div>
                    <h3 className="chapter-card__title">{recTopic.titleTh}</h3>
                    <p className="chapter-card__desc">{rec.reasonTh}</p>
                  </div>
                  <div className="chapter-card__footer">
                    <div className="chapter-card__links">
                      <Link
                        to={buildPracticePath({ topic: rec.topicId })}
                        className="btn btn--primary btn--sm"
                      >
                        <span>เริ่มฝึกโจทย์</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                      {notes[0] ? (
                        <Link
                          to={buildNotePath(rec.topicId, notes[0].id)}
                          className="btn btn--secondary btn--sm"
                        >
                          ทบทวนสรุป
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="editorial-section" aria-labelledby="mock-history-heading">
        <div className="editorial-section__header">
          <h2 id="mock-history-heading" className="editorial-section__title">
            ประวัติผลจำลองสอบ ({store.mockExamHistory.length} ครั้ง)
          </h2>
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <Link to={ROUTES.MISTAKES} className="btn btn--ghost btn--sm">
              คลังข้อผิดพลาด ({unresolvedMistakes})
            </Link>
            <Link to={ROUTES.MOCK} className="btn btn--secondary btn--sm">
              <Timer size={14} aria-hidden="true" />
              <span>เริ่มจำลองสอบ</span>
            </Link>
          </div>
        </div>

        {store.mockExamHistory.length === 0 ? (
          <Card variant="surface" padding="md">
            <p className="mcq-option__distractor" style={{ margin: 0 }}>
              ยังไม่มีประวัติการจำลองสอบ — ลองทำชุด Mini-Mock 10 ข้อ (30 นาที) หรือชุดเต็ม A-Level คณิต 1 เพื่อประเมินคะแนนเทียบค่าเฉลี่ยประเทศ
            </p>
          </Card>
        ) : (
          <div className="note-table-wrap">
            <table className="note-table">
              <thead>
                <tr>
                  <th scope="col">ชุดจำลองสอบ</th>
                  <th scope="col">คะแนนรวม</th>
                  <th scope="col">ปรนัย / ระบายตัวเลข</th>
                  <th scope="col">วันที่สอบ</th>
                </tr>
              </thead>
              <tbody>
                {store.mockExamHistory.map((item) => {
                  const pct =
                    item.maxScore > 0 ? Math.round((item.score / item.maxScore) * 100) : 0;
                  return (
                    <tr key={item.sessionId}>
                      <td>{item.titleTh}</td>
                      <td>
                        <strong>
                          {item.score}/{item.maxScore}
                        </strong>{' '}
                        ({pct}%)
                      </td>
                      <td>
                        ปรนัย {item.mcqScore}/{item.mcqMaxScore} · ตัวเลข {item.numericScore}/
                        {item.numericMaxScore}
                      </td>
                      <td>{item.completedAt.slice(0, 10)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <BookmarksHubSection />

      <DataPortabilityPanel />
    </div>
  );
}
