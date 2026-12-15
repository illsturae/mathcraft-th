import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardList, RotateCcw } from 'lucide-react';
import { ROUTES } from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { RichMathText } from '../../components/math/RichMathText';
import { getQuestionById, getTopicById } from '../../data/curriculum';
import { useProgress } from '../../storage';
import { QuestionCard } from '../practice/QuestionCard';
import './progress.css';

/**
 * Mistake Notebook (`/mistakes`, F23).
 * Auto-populates missed questions from Practice & Mock Exams with inline retry
 * and graduation (`แก้ไขได้แล้ว`).
 */
export function MistakeNotebookPage() {
  const { store, resolveMistake } = useProgress();
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [showResolved, setShowResolved] = useState(false);

  const allEntries = useMemo(
    () =>
      Object.values(store.mistakeNotebook).sort((a, b) =>
        b.lastWrongAt.localeCompare(a.lastWrongAt),
      ),
    [store.mistakeNotebook],
  );

  const unresolved = useMemo(() => allEntries.filter((e) => !e.resolved), [allEntries]);
  const resolved = useMemo(() => allEntries.filter((e) => e.resolved), [allEntries]);
  const displayed = showResolved ? resolved : unresolved;

  const activeRetryQuestion = retryingId ? getQuestionById(retryingId) : undefined;

  return (
    <div data-testid="mistakes-page">
      <header className="page-header">
        <p className="page-eyebrow">Mistake Notebook · ปิดจุดอ่อนจากข้อที่เคยพลาด</p>
        <h1 data-testid="page-heading">คลังข้อผิดพลาด</h1>
        <p className="page-lead">
          ทุกข้อที่ตอบผิดจากคลังโจทย์และโหมดจำลองสอบจะถูกรวบรวมไว้ที่นี่โดยอัตโนมัติ
          ฝึกทำซ้ำจนตอบถูกเพื่อปลดล็อกสถานะ "แก้ไขได้แล้ว"
        </p>
      </header>

      <div className="formulas-toolbar">
        <div className="formulas-tabs" role="tablist" aria-label="กรองรายการคลังข้อผิดพลาด">
          <button
            type="button"
            role="tab"
            className="formulas-tab-btn"
            aria-selected={!showResolved}
            onClick={() => setShowResolved(false)}
          >
            รอทบทวน ({unresolved.length})
          </button>
          <button
            type="button"
            role="tab"
            className="formulas-tab-btn"
            aria-selected={showResolved}
            onClick={() => setShowResolved(true)}
          >
            แก้ไขได้แล้ว ({resolved.length})
          </button>
        </div>

        {unresolved.length > 0 ? (
          <Link to={ROUTES.TARGET_TEST} className="btn btn--secondary btn--sm">
            สร้างชุดฝึกเฉพาะจุดจากจุดอ่อน ({unresolved.length} ข้อ)
          </Link>
        ) : (
          <Link to={ROUTES.PRACTICE} className="btn btn--secondary btn--sm">
            ไปฝึกโจทย์เพื่อหาจุดอ่อน
          </Link>
        )}
      </div>

      {activeRetryQuestion ? (
        <section
          className="editorial-section"
          style={{ marginBottom: 'var(--space-6)' }}
          aria-labelledby="mistake-inline-retry-heading"
        >
          <div className="editorial-section__header">
            <h2 id="mistake-inline-retry-heading" className="editorial-section__title">
              ฝึกทำข้อผิดพลาดซ้ำ (ตอบถูกเพื่อปลดล็อกอัตโนมัติ)
            </h2>
            <Button variant="ghost" size="sm" onClick={() => setRetryingId(null)}>
              ปิดหน้าต่างฝึกซ้ำ
            </Button>
          </div>

          <QuestionCard
            key={activeRetryQuestion.id}
            question={activeRetryQuestion}
            mode="retry"
          />
        </section>
      ) : null}

      {displayed.length === 0 ? (
        <EmptyState
          icon={<ClipboardList size={26} strokeWidth={1.85} />}
          title={
            showResolved
              ? 'ยังไม่มีข้อผิดพลาดที่ปลดล็อกแล้ว'
              : 'ยังไม่มีข้อผิดพลาดค้างทบทวน — ยอดเยี่ยม!'
          }
          description={
            showResolved
              ? 'เมื่อคุณฝึกทำข้อที่เคยพลาดซ้ำจนตอบถูก รายการจะย้ายมาเก็บประวัติที่นี่'
              : 'เริ่มฝึกทำโจทย์แยกบทหรือลองจำลองสอบ หากตอบผิดระบบจะบันทึกข้อนั้นไว้ให้ทบทวนซ้ำโดยอัตโนมัติ'
          }
          action={
            <Link to={ROUTES.PRACTICE} className="btn btn--primary btn--md">
              ไปฝึกทำโจทย์แยกบท
            </Link>
          }
        />
      ) : (
        <section
          className="mistakes-list"
          data-testid="mistakes-list"
          aria-label="รายการข้อผิดพลาด"
        >
          {displayed.map((entry) => {
            const question = getQuestionById(entry.questionId);
            if (!question) return null;
            const topic = getTopicById(entry.topicId);

            return (
              <article
                key={entry.questionId}
                className={`mistake-card${entry.resolved ? ' mistake-card--resolved' : ''}`}
              >
                <div className="question-card__badges">
                  <Badge variant="cobalt" size="sm">
                    {topic?.titleTh ?? entry.topicId}
                  </Badge>
                  <Badge variant={entry.resolved ? 'emerald' : 'crimson'} size="sm">
                    {entry.resolved ? 'แก้ไขได้แล้ว ✓' : `เคยตอบผิด ${entry.wrongCount} ครั้ง`}
                  </Badge>
                  {entry.lastWrongAnswer ? (
                    <span className="mcq-option__distractor">
                      คำตอบผิดล่าสุด: {entry.lastWrongAnswer}
                    </span>
                  ) : null}
                </div>

                <RichMathText text={question.stemTh} className="note-prose-p" />

                <div className="mistake-card__actions">
                  <Button
                    variant="primary"
                    size="sm"
                    data-testid={`mistakes-retry-${entry.questionId}`}
                    leftIcon={<RotateCcw size={14} aria-hidden="true" />}
                    onClick={() => setRetryingId(entry.questionId)}
                  >
                    ฝึกทำข้อนี้ซ้ำ
                  </Button>

                  {!entry.resolved ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      data-testid={`mistakes-resolve-${entry.questionId}`}
                      leftIcon={<CheckCircle2 size={14} aria-hidden="true" />}
                      onClick={() => resolveMistake(entry.questionId, true)}
                    >
                      ทำเครื่องหมายว่าแก้ไขได้แล้ว
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => resolveMistake(entry.questionId, false)}
                    >
                      นำกลับมารอทบทวน
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
