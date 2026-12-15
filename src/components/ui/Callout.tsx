import type { ReactNode } from 'react';
import { BookMarked, CircleCheck, Lightbulb, Sigma, TriangleAlert } from 'lucide-react';
import type { CalloutVariant } from '../../types';
import { RichMathText } from '../math/RichMathText';

export type VisualCalloutVariant = 'formula' | 'definition' | 'tip' | 'warning' | 'ipst';
export type CalloutInputVariant = VisualCalloutVariant | CalloutVariant;

export interface CalloutProps {
  variant: CalloutInputVariant;
  title?: string;
  children: ReactNode;
  className?: string;
  testId?: string;
  'data-testid'?: string;
}

const DEFAULT_TITLES_TH: Record<VisualCalloutVariant, string> = {
  formula: 'สูตรสำคัญ',
  definition: 'บทนิยาม',
  tip: 'ทริคทำข้อสอบ',
  warning: 'ข้อควรระวัง',
  ipst: 'หลักสูตร สสวท. 2560',
};

function normalizeVariant(variant: CalloutInputVariant): VisualCalloutVariant {
  if (variant === 'examiner-tip') return 'tip';
  if (variant === 'curriculum-note') return 'ipst';
  return variant;
}

function renderVariantIcon(variant: VisualCalloutVariant) {
  switch (variant) {
    case 'formula':
      return <Sigma size={18} strokeWidth={2} className="callout__icon" aria-hidden="true" />;
    case 'definition':
      return <BookMarked size={18} strokeWidth={2} className="callout__icon" aria-hidden="true" />;
    case 'tip':
      return <Lightbulb size={18} strokeWidth={2} className="callout__icon" aria-hidden="true" />;
    case 'warning':
      return (
        <TriangleAlert size={18} strokeWidth={2} className="callout__icon" aria-hidden="true" />
      );
    case 'ipst':
      return <CircleCheck size={18} strokeWidth={2} className="callout__icon" aria-hidden="true" />;
  }
}

/**
 * Editorial callout box with crisp matte 3.5px left accent bar and semantic icon.
 * Accepts both visual variants (`formula`, `definition`, `tip`, `warning`, `ipst`) and
 * curriculum data variants (`examiner-tip` -> `tip`, `curriculum-note` -> `ipst`).
 */
export function Callout({
  variant,
  title,
  children,
  className,
  testId,
  'data-testid': dataTestId,
}: CalloutProps) {
  const normalized = normalizeVariant(variant);
  const resolvedTitle = title ?? DEFAULT_TITLES_TH[normalized];
  const resolvedTestId = dataTestId ?? testId;

  return (
    <aside
      className={`callout callout--${normalized}${className ? ` ${className}` : ''}`}
      data-variant={normalized}
      data-testid={resolvedTestId}
      aria-label={resolvedTitle.replace(/\$/g, '')}
    >
      <div className="callout__header">
        {renderVariantIcon(normalized)}
        <RichMathText text={resolvedTitle} />
      </div>
      <div className="callout__body">{children}</div>
    </aside>
  );
}
