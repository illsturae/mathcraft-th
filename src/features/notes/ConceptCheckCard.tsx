import { useId, useState } from 'react';
import type { ConceptCheck } from '../../types';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { RichMathText } from '../../components/math/RichMathText';
import { gradeNumericAnswer } from '../../engine';
import { useProgress } from '../../storage';
import './notes.css';

export interface ConceptCheckCardProps {
  check: ConceptCheck;
}

/**
 * Inline comprehension micro-check embedded inside a Revision Note.
 * Persists solved checks into `store.conceptCheckSolved` and validates empty submissions cleanly.
 */
export function ConceptCheckCard({ check }: ConceptCheckCardProps) {
  const groupName = useId();
  const { store, markConceptCheckSolved } = useProgress();
  const isSolvedPersisted = store.conceptCheckSolved.includes(check.id);

  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [numericValue, setNumericValue] = useState<string>('');
  const [feedback, setFeedback] = useState<{
    kind: 'correct' | 'wrong' | 'warn';
    messageTh: string;
  } | null>(null);

  const handleSubmit = () => {
    if (check.type === 'mcq') {
      if (!selectedOptionId) {
        setFeedback({
          kind: 'warn',
          messageTh: 'กรุณาเลือกคำตอบก่อนตรวจคำตอบ',
        });
        return;
      }
      if (selectedOptionId === check.correctOptionId) {
        markConceptCheckSolved(check.id);
        setFeedback({
          kind: 'correct',
          messageTh: `ถูกต้อง! ${check.explanationTh}`,
        });
      } else {
        setFeedback({
          kind: 'wrong',
          messageTh: 'ยังไม่ถูกต้อง ลองทบทวนเงื่อนไขแล้วเลือกคำตอบใหม่อีกครั้ง',
        });
      }
      return;
    }

    // Numeric fill concept check
    if (!numericValue.trim()) {
      setFeedback({
        kind: 'warn',
        messageTh: 'กรุณากรอกคำตอบก่อนตรวจคำตอบ',
      });
      return;
    }

    if (check.numericSpec) {
      const graded = gradeNumericAnswer(numericValue, check.numericSpec);
      if (graded.status === 'error') {
        setFeedback({ kind: 'warn', messageTh: graded.feedbackTh });
        return;
      }
      if (graded.isCorrect) {
        markConceptCheckSolved(check.id);
        setFeedback({
          kind: 'correct',
          messageTh: `ถูกต้อง! ${check.explanationTh}`,
        });
      } else {
        setFeedback({
          kind: 'wrong',
          messageTh: `ยังไม่ถูกต้อง (${graded.feedbackTh}) ลองคำนวณใหม่อีกครั้ง`,
        });
      }
    }
  };

  return (
    <article className="concept-check" data-testid={`concept-check-${check.id}`}>
      <header className="concept-check__header">
        <h3 className="concept-check__title">เช็กความเข้าใจทันที (Concept Check)</h3>
        {isSolvedPersisted ? (
          <Badge variant="emerald" size="sm">
            ผ่านแล้ว ✓
          </Badge>
        ) : null}
      </header>

      <RichMathText as="p" text={check.promptTh} className="note-prose-p" />

      {check.type === 'mcq' && check.options ? (
        <div className="concept-check__options" role="radiogroup" aria-label="ตัวเลือกเช็กความเข้าใจ">
          {check.options.map((opt) => {
            const checked = selectedOptionId === opt.id;
            return (
              <label
                key={opt.id}
                className={`concept-check__option${checked ? ' is-selected' : ''}`}
              >
                <input
                  type="radio"
                  name={groupName}
                  value={opt.id}
                  checked={checked}
                  onChange={() => {
                    setSelectedOptionId(opt.id);
                    if (feedback?.kind === 'warn') setFeedback(null);
                  }}
                />
                <span>
                  <RichMathText text={opt.labelTh} />
                </span>
              </label>
            );
          })}
        </div>
      ) : (
        <div>
          <input
            type="text"
            className="global-search__input"
            aria-label="กรอกคำตอบเช็กความเข้าใจ"
            placeholder="พิมพ์คำตอบ เช่น 25 หรือ 3/4"
            value={numericValue}
            onChange={(e) => setNumericValue(e.target.value)}
          />
        </div>
      )}

      <div>
        <Button
          variant="primary"
          size="sm"
          data-testid={`concept-check-${check.id}-submit`}
          onClick={handleSubmit}
        >
          ตรวจคำตอบ
        </Button>
      </div>

      {feedback ? (
        <div
          className={`concept-check__feedback concept-check__feedback--${feedback.kind}`}
          data-testid={`concept-check-${check.id}-feedback`}
          role={feedback.kind === 'warn' ? 'alert' : 'status'}
        >
          <RichMathText text={feedback.messageTh} />
        </div>
      ) : null}
    </article>
  );
}
