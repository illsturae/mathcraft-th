import { useId } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Pin } from 'lucide-react';
import type { FormulaCardData } from '../../types';
import { buildLabPath } from '../../app/routes';
import { Badge } from '../ui/Badge';
import { MathFormula } from './MathFormula';
import { RichMathText } from './RichMathText';

export interface FormulaCardProps {
  formula: FormulaCardData;
  topicLabelTh?: string;
  descriptionTh?: string;
  isPinned?: boolean;
  onTogglePin?: (formulaId: string) => void;
  showLabLink?: boolean;
  headingLevel?: 'h2' | 'h3';
  className?: string;
}

/**
 * Editorial formula sheet card rendering display KaTeX, variable legend, validity condition,
 * optional pin toggle (`formula-card-<id>-pin`), and optional interactive lab deep link.
 */
export function FormulaCard({
  formula,
  topicLabelTh,
  descriptionTh,
  isPinned = false,
  onTogglePin,
  showLabLink = true,
  headingLevel = 'h3',
  className,
}: FormulaCardProps) {
  const titleId = useId();
  const hasLabLink = showLabLink && Boolean(formula.relatedLabId);
  const HeadingTag = headingLevel;

  return (
    <article
      className={`formula-card${className ? ` ${className}` : ''}`}
      data-testid={`formula-card-${formula.id}`}
      aria-labelledby={titleId}
    >
      <header className="formula-card__header">
        <div className="formula-card__title-group">
          {topicLabelTh ? (
            <Badge variant="cobalt" size="sm">
              {topicLabelTh}
            </Badge>
          ) : null}
          <HeadingTag id={titleId} className="formula-card__title">
            {formula.titleTh}
          </HeadingTag>
        </div>

        {onTogglePin ? (
          <button
            type="button"
            className="btn btn--secondary btn--sm formula-card__pin-btn"
            data-testid={`formula-card-${formula.id}-pin`}
            aria-pressed={isPinned}
            aria-label={
              isPinned
                ? `เลิกปักหมุดสูตร ${formula.titleTh}`
                : `ปักหมุดสูตร ${formula.titleTh}`
            }
            onClick={() => onTogglePin(formula.id)}
          >
            <Pin size={15} strokeWidth={1.9} aria-hidden="true" />
            <span>{isPinned ? 'ปักหมุดแล้ว' : 'ปักหมุด'}</span>
          </button>
        ) : null}
      </header>

      <div className="formula-card__body">
        <MathFormula latex={formula.latex} displayMode bare={false} />

        {descriptionTh ? (
          <RichMathText as="p" text={descriptionTh} className="formula-card__description" />
        ) : null}

        {formula.variablesTh.length > 0 ? (
          <ul className="formula-card__variables">
            {formula.variablesTh.map((item, idx) => (
              <li key={idx}>
                <RichMathText text={item} />
              </li>
            ))}
          </ul>
        ) : null}

        {formula.conditionTh ? (
          <p className="formula-card__condition">
            <strong>เงื่อนไข: </strong>
            <RichMathText text={formula.conditionTh} />
          </p>
        ) : null}
      </div>

      {hasLabLink && formula.relatedLabId ? (
        <footer className="formula-card__footer">
          <Link
            to={buildLabPath(formula.relatedLabId, formula.relatedLabPresetId)}
            className="btn btn--secondary btn--sm"
            data-testid={`formula-lab-link-${formula.id}`}
          >
            <span>ทดลองในแล็บ</span>
            <ExternalLink size={14} strokeWidth={1.9} aria-hidden="true" />
          </Link>
        </footer>
      ) : null}
    </article>
  );
}
