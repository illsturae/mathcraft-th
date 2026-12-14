import { Lightbulb } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { RichMathText } from '../../components/math/RichMathText';
import './practice.css';

export interface HintLadderProps {
  hintsTh: readonly string[];
  revealedCount: number;
  onRevealNext: () => void;
}

/**
 * Progressive Hint Ladder (`ขอคำใบ้`) revealing 1 hint at a time without spoiling Mark Scheme.
 */
export function HintLadder({ hintsTh, revealedCount, onRevealNext }: HintLadderProps) {
  if (hintsTh.length === 0) return null;
  const allShown = revealedCount >= hintsTh.length;

  return (
    <div className="editorial-stack">
      <div>
        <Button
          variant="secondary"
          size="sm"
          data-testid="practice-hint-btn"
          disabled={allShown}
          leftIcon={<Lightbulb size={15} aria-hidden="true" />}
          onClick={onRevealNext}
        >
          {allShown
            ? `เปิดคำใบ้ครบแล้ว (${hintsTh.length}/${hintsTh.length})`
            : `ขอคำใบ้ (${revealedCount}/${hintsTh.length})`}
        </Button>
      </div>

      {revealedCount > 0 ? (
        <ol className="hint-list">
          {hintsTh.slice(0, revealedCount).map((hint, idx) => (
            <li key={idx} className="hint-item">
              <strong>คำใบ้ที่ {idx + 1}: </strong>
              <RichMathText text={hint} />
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
