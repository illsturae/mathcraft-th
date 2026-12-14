import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Play, RotateCcw, Sparkles } from 'lucide-react';
import type { Difficulty, GradeResult, Question, TopicId } from '../../types';
import { ROUTES } from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { ALL_QUESTIONS, TOPICS, getTopicById } from '../../data/curriculum';
import { computeAllTopicsMastery, getWeakTopicIds } from '../../engine';
import { useProgress } from '../../storage';
import { QuestionCard } from './QuestionCard';
import './practice.css';

interface TargetSessionState {
  questions: Question[];
  activeIdx: number;
  outcomes: Record<string, boolean>;
  finished: boolean;
}

/**
 * Target Test Custom Quiz Builder (`/target-test`, F20).
 * Supports multi-chapter selection, 1-click "เลือกจากจุดอ่อนของฉัน", sparse-filter count clamping,
 * instant marking, and post-session per-chapter breakdown.
 */
export function TargetTestPage() {
  const [searchParams] = useSearchParams();
  const { store } = useProgress();

  const topicIds = useMemo(() => TOPICS.map((t) => t.id), []);

  const weakTopics = useMemo(() => {
    const summaries = computeAllTopicsMastery(topicIds, ALL_QUESTIONS, store.questionAttempts);
    return getWeakTopicIds(summaries);
  }, [topicIds, store.questionAttempts]);

  const [selectedTopics, setSelectedTopics] = useState<TopicId[]>(() => {
    if (searchParams.get('mode') === 'weak' && weakTopics.length > 0) {
      return weakTopics;
    }
    const paramTopic = searchParams.get('topic') as TopicId | null;
    if (paramTopic && TOPICS.some((t) => t.id === paramTopic)) {
      return [paramTopic];
    }
    return TOPICS.map((t) => t.id);
  });

  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all');
  const [requestedCount, setRequestedCount] = useState<number>(10);
  const [weakNotice, setWeakNotice] = useState<string | null>(null);
  const [session, setSession] = useState<TargetSessionState | null>(null);

  const matchingPool = useMemo(() => {
    const topicSet = new Set(selectedTopics);
    return ALL_QUESTIONS.filter((q) => {
      if (!topicSet.has(q.topicId)) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [selectedTopics, difficultyFilter]);

  const effectiveCount = Math.min(Math.max(1, requestedCount), matchingPool.length);

  const toggleTopic = (topicId: TopicId) => {
    setWeakNotice(null);
    setSelectedTopics((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId],
    );
  };

  const handleSelectWeakTopics = () => {
    const freshSummaries = computeAllTopicsMastery(topicIds, ALL_QUESTIONS, store.questionAttempts);
    const freshWeak = getWeakTopicIds(freshSummaries);
    if (freshWeak.length > 0) {
      setSelectedTopics(freshWeak);
      setWeakNotice(
        `เลือกบทที่ควรทบทวนอัตโนมัติ ${freshWeak.length} บท: ${freshWeak
          .map((id) => getTopicById(id)?.titleTh ?? id)
          .join(', ')}`,
      );
      return;
    }

    // Fallback: topics with unresolved mistakes, else high-ROI chapters
    const mistakeTopics = Array.from(
      new Set(
        Object.values(store.mistakeNotebook)
          .filter((m) => !m.resolved)
          .map((m) => m.topicId),
      ),
    );
    if (mistakeTopics.length > 0) {
      setSelectedTopics(mistakeTopics);
      setWeakNotice(`เลือกบทที่มีข้อผิดพลาดค้างทบทวน ${mistakeTopics.length} บท`);
    } else {
      const highRoi = TOPICS.filter((t) => t.isHighRoi).map((t) => t.id);
      setSelectedTopics(highRoi);
      setWeakNotice('ยังไม่มีบทที่เป็นจุดอ่อน — แนะนำชุดบทน่าเก็บ (High-ROI) ให้แทน');
    }
  };

  const handleStartSession = () => {
    if (selectedTopics.length === 0 || matchingPool.length === 0) return;
    // Distribute evenly across selected chapters so multi-chapter Target Tests cover every selected chapter
    const byTopic = new Map<TopicId, Question[]>();
    for (const tid of selectedTopics) {
      byTopic.set(
        tid,
        matchingPool.filter((q) => q.topicId === tid),
      );
    }

    const picked: Question[] = [];
    let round = 0;
    while (picked.length < effectiveCount) {
      let addedAny = false;
      for (const tid of selectedTopics) {
        const list = byTopic.get(tid) ?? [];
        if (round < list.length && picked.length < effectiveCount) {
          picked.push(list[round]);
          addedAny = true;
        }
      }
      if (!addedAny) break;
      round += 1;
    }

    setSession({
      questions: picked,
      activeIdx: 0,
      outcomes: {},
      finished: false,
    });
  };

  const handleQuestionScored = (questionId: string, result: GradeResult) => {
    setSession((prev) =>
      prev
        ? {
            ...prev,
            outcomes: {
              ...prev.outcomes,
              [questionId]: result.isCorrect,
            },
          }
        : null,
    );
  };

  if (session && session.finished) {
    const total = session.questions.length;
    const correct = session.questions.filter((q) => session.outcomes[q.id] === true).length;
    const accuracyPct = total > 0 ? Math.round((correct / total) * 100) : 0;

    const topicIdsInSession = Array.from(new Set(session.questions.map((q) => q.topicId)));

    return (
      <div data-testid="target-test-summary">
        <header className="page-header">
          <p className="page-eyebrow">Target Test Complete · สรุปผลชุดฝึกเฉพาะจุด</p>
          <h1 data-testid="page-heading">สรุปผลคะแนนชุดฝึกเฉพาะจุด</h1>
          <p className="page-lead">
            ทำถูกต้อง {correct} จาก {total} ข้อ (ความแม่นยำ {accuracyPct}%) —
            ผลคะแนนถูกบันทึกลงในวิเคราะห์จุดแข็ง-จุดอ่อนและคลังข้อผิดพลาดเรียบร้อยแล้ว
          </p>
        </header>

        <div className="curriculum-stats-row">
          <div className="curriculum-stat-card">
            <span className="curriculum-stat-card__label">คะแนนรวม</span>
            <span className="curriculum-stat-card__value">
              {correct} / {total} ข้อ
            </span>
          </div>
          <div className="curriculum-stat-card">
            <span className="curriculum-stat-card__label">ความแม่นยำ</span>
            <span className="curriculum-stat-card__value">{accuracyPct}%</span>
          </div>
        </div>

        <section className="editorial-section" aria-labelledby="target-breakdown-heading">
          <h2 id="target-breakdown-heading" className="editorial-section__title">
            ผลคะแนนแยกตามบทเรียน
          </h2>
          <div className="target-summary-grid">
            {topicIdsInSession.map((tid) => {
              const topic = getTopicById(tid);
              const qs = session.questions.filter((q) => q.topicId === tid);
              const ok = qs.filter((q) => session.outcomes[q.id] === true).length;
              const pct = qs.length > 0 ? Math.round((ok / qs.length) * 100) : 0;

              return (
                <Card key={tid} variant="surface" padding="md">
                  <div className="chapter-card__meta">
                    <Badge variant={pct >= 75 ? 'emerald' : pct >= 50 ? 'amber' : 'crimson'} size="sm">
                      {pct}%
                    </Badge>
                  </div>
                  <h3 className="chapter-card__title">{topic?.titleTh ?? tid}</h3>
                  <ProgressBar
                    value={ok}
                    max={qs.length}
                    label={`ถูกต้อง ${ok} / ${qs.length} ข้อ`}
                    showPercentage={false}
                  />
                </Card>
              );
            })}
          </div>
        </section>

        <div className="page-actions">
          <Button
            variant="primary"
            size="md"
            leftIcon={<RotateCcw size={15} aria-hidden="true" />}
            onClick={() => setSession(null)}
          >
            สร้างชุดฝึกใหม่
          </Button>
          <Link to={ROUTES.PROGRESS} className="btn btn--secondary btn--md">
            ดูวิเคราะห์จุดแข็ง-จุดอ่อน
          </Link>
          <Link to={ROUTES.MISTAKES} className="btn btn--ghost btn--md">
            ไปที่คลังข้อผิดพลาด
          </Link>
        </div>
      </div>
    );
  }

  if (session) {
    const activeQ = session.questions[session.activeIdx];
    const answeredCount = Object.keys(session.outcomes).length;

    return (
      <div data-testid="target-test-active">
        <header className="page-header">
          <p className="page-eyebrow">
            Target Test Session · ทำแล้ว {answeredCount} / {session.questions.length} ข้อ
          </p>
          <h1 data-testid="page-heading">ชุดฝึกเฉพาะจุด ({session.questions.length} ข้อ)</h1>
          <div className="page-actions">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<CheckCircle2 size={15} aria-hidden="true" />}
              onClick={() => setSession((prev) => (prev ? { ...prev, finished: true } : null))}
            >
              ส่งชุดฝึกและสรุปผล
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setSession(null)}>
              ยกเลิกและปรับชุดใหม่
            </Button>
          </div>
        </header>

        <nav className="practice-stepper-wrap" aria-label="เลือกข้อในชุดฝึกเฉพาะจุด">
          {session.questions.map((q, idx) => {
            const outcome = session.outcomes[q.id];
            const cls =
              outcome === true
                ? 'practice-stepper-btn--correct'
                : outcome === false
                  ? 'practice-stepper-btn--wrong'
                  : '';
            return (
              <button
                key={q.id}
                type="button"
                className={`practice-stepper-btn ${cls}`}
                data-testid={`practice-stepper-${idx}`}
                aria-current={idx === session.activeIdx ? 'step' : undefined}
                onClick={() => setSession((prev) => (prev ? { ...prev, activeIdx: idx } : null))}
              >
                {idx + 1}
              </button>
            );
          })}
        </nav>

        {activeQ ? (
          <QuestionCard
            key={activeQ.id}
            question={activeQ}
            questionNumber={session.activeIdx + 1}
            mode="practice"
            onScoredSubmit={(res) => handleQuestionScored(activeQ.id, res)}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div data-testid="target-test-builder">
      <header className="page-header">
        <p className="page-eyebrow">Target Test Custom Quiz Builder</p>
        <h1 data-testid="page-heading">สร้างชุดฝึกเฉพาะจุด</h1>
        <p className="page-lead">
          เลือกบทเรียน ระดับความยาก และจำนวนข้อที่ต้องการฝึก หรือคลิกเลือกจากบทที่เป็นจุดอ่อนของคุณโดยอัตโนมัติ
        </p>
      </header>

      <Card variant="surface" padding="lg">
        <div className="editorial-stack">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
            <h2 className="editorial-section__title" style={{ margin: 0 }}>
              1. เลือกบทเรียนที่ต้องการฝึก ({selectedTopics.length} / {TOPICS.length} บท)
            </h2>
            <Button
              variant="secondary"
              size="sm"
              data-testid="target-test-weak-btn"
              leftIcon={<Sparkles size={15} aria-hidden="true" />}
              onClick={handleSelectWeakTopics}
            >
              เลือกจากจุดอ่อนของฉัน
            </Button>
          </div>

          {weakNotice ? (
            <p className="worked-example__strategy" role="status">
              {weakNotice}
            </p>
          ) : null}

          <div className="target-topics-grid">
            {TOPICS.map((topic) => {
              const checked = selectedTopics.includes(topic.id);
              const count = ALL_QUESTIONS.filter((q) => q.topicId === topic.id).length;
              return (
                <label
                  key={topic.id}
                  className={`target-topic-toggle${checked ? ' is-checked' : ''}`}
                >
                  <input
                    type="checkbox"
                    data-testid={`target-test-topic-${topic.id}`}
                    checked={checked}
                    onChange={() => toggleTopic(topic.id)}
                  />
                  <span>
                    <strong>{topic.titleTh}</strong>
                    <br />
                    <span className="mcq-option__distractor">
                      {topic.gradeLevel} · {count} ข้อในคลัง
                    </span>
                  </span>
                </label>
              );
            })}
          </div>

          <div className="practice-filters" style={{ margin: 0, padding: 'var(--space-4)' }}>
            <div className="practice-filter-field">
              <label htmlFor="target-difficulty">2. ระดับความยาก</label>
              <select
                id="target-difficulty"
                className="practice-select"
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as Difficulty | 'all')}
              >
                <option value="all">คละทุกระดับความยาก</option>
                <option value="easy">เฉพาะระดับง่าย</option>
                <option value="medium">เฉพาะระดับปานกลาง</option>
                <option value="hard">เฉพาะระดับยาก</option>
              </select>
            </div>

            <div className="practice-filter-field">
              <label htmlFor="target-count-input">3. จำนวนข้อที่ต้องการ (มีในคลัง {matchingPool.length} ข้อ)</label>
              <input
                id="target-count-input"
                type="number"
                className="practice-select"
                data-testid="target-test-count"
                min={1}
                max={60}
                value={requestedCount}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setRequestedCount(Number.isFinite(val) ? Math.max(1, Math.min(60, Math.round(val))) : 10);
                }}
              />
            </div>
          </div>

          {selectedTopics.length === 0 ? (
            <p className="mcq-option__distractor" role="alert">
              กรุณาเลือกอย่างน้อย 1 บทเรียนก่อนเริ่มชุดฝึก
            </p>
          ) : requestedCount > matchingPool.length ? (
            <p className="mcq-option__distractor">
              คลังโจทย์ที่ตรงเงื่อนไขมี {matchingPool.length} ข้อ — ระบบจะจัดชุดให้ครบ{' '}
              {effectiveCount} ข้อโดยอัตโนมัติ
            </p>
          ) : null}

          <div>
            <Button
              variant="primary"
              size="lg"
              data-testid="target-test-start-btn"
              disabled={selectedTopics.length === 0 || matchingPool.length === 0}
              leftIcon={<Play size={16} aria-hidden="true" />}
              onClick={handleStartSession}
            >
              เริ่มชุดฝึกเฉพาะจุด ({matchingPool.length === 0 ? 0 : effectiveCount} ข้อ)
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
