import { useState } from 'react';
import type { WorkedExample } from '../../types';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { MathFormula } from '../../components/math/MathFormula';
import { RichMathText } from '../../components/math/RichMathText';
import './notes.css';

const DIFFICULTY_LABEL: Record<WorkedExample['difficulty'], { labelTh: string; variant: 'emerald' | 'amber' | 'crimson' }> = {
  easy: { labelTh: 'ระดับง่าย', variant: 'emerald' },
  medium: { labelTh: 'ระดับปานกลาง', variant: 'amber' },
  hard: { labelTh: 'ระดับยาก', variant: 'crimson' },
};

export interface WorkedExampleStepperProps {
  example: WorkedExample;
}

/**
 * Collapsible SaveMyExams-style Worked Example Stepper (`เปิดดูทีละขั้น`).
 * Supports progressive step reveal (`-next`), reveal all (`-reveal-all`), and reset (`-reset`).
 */
export function WorkedExampleStepper({ example }: WorkedExampleStepperProps) {
  const [revealedCount, setRevealedCount] = useState(0);
  const totalSteps = example.steps.length;
  const allRevealed = revealedCount >= totalSteps;
  const diffMeta = DIFFICULTY_LABEL[example.difficulty];

  return (
    <article className="worked-example" data-testid={`worked-example-${example.id}`}>
      <header className="worked-example__header">
        <h3 className="worked-example__title">
          ตัวอย่างโจทย์: <RichMathText text={example.titleTh} />
        </h3>
        <Badge variant={diffMeta.variant} size="sm">
          {diffMeta.labelTh}
        </Badge>
      </header>

      <div className="worked-example__problem">
        <RichMathText text={example.problemTh} />
      </div>

      {example.strategyTh ? (
        <p className="worked-example__strategy">
          <strong>แนวคิดเริ่มต้น: </strong>
          <RichMathText text={example.strategyTh} />
        </p>
      ) : null}

      <div className="worked-example__controls">
        <Button
          variant="primary"
          size="sm"
          disabled={allRevealed}
          data-testid={`worked-example-${example.id}-next`}
          onClick={() => setRevealedCount((prev) => Math.min(totalSteps, prev + 1))}
        >
          เปิดดูทีละขั้น
        </Button>

        <Button
          variant="secondary"
          size="sm"
          disabled={allRevealed}
          data-testid={`worked-example-${example.id}-reveal-all`}
          onClick={() => setRevealedCount(totalSteps)}
        >
          ดูวิธีทำทั้งหมด
        </Button>

        <Button
          variant="ghost"
          size="sm"
          disabled={revealedCount === 0}
          data-testid={`worked-example-${example.id}-reset`}
          onClick={() => setRevealedCount(0)}
        >
          ซ่อนวิธีทำ
        </Button>

        <span className="worked-example__progress">
          แสดงแล้ว {revealedCount} / {totalSteps} ขั้น
        </span>
      </div>

      {revealedCount > 0 ? (
        <ol className="worked-example__steps">
          {example.steps.slice(0, revealedCount).map((step) => (
            <li key={step.stepNumber} className="worked-example__step">
              <div className="worked-example__step-head">
                ขั้นที่ {step.stepNumber}: <RichMathText text={step.titleTh} />
              </div>
              <RichMathText as="p" text={step.explanationTh} className="note-prose-p" />
              {step.mathLatex ? <MathFormula latex={step.mathLatex} displayMode /> : null}
              {step.tipTh ? (
                <p className="worked-example__step-tip">
                  <strong>ข้อควรจำ: </strong>
                  <RichMathText text={step.tipTh} />
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      ) : null}

      {allRevealed ? (
        <div className="worked-example__answer">
          <div className="worked-example__answer-label">คำตอบสุดท้าย</div>
          <MathFormula latex={example.finalAnswerLatex} displayMode />
        </div>
      ) : null}
    </article>
  );
}
