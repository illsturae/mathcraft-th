import type { Flashcard, FlashcardRating } from '../../types';
import { Badge } from '../../components/ui/Badge';
import { MathFormula } from '../../components/math/MathFormula';
import { RichMathText } from '../../components/math/RichMathText';
import { getTopicById } from '../../data/curriculum';
import './flashcards.css';

const RATING_BADGE: Record<FlashcardRating, { labelTh: string; variant: 'emerald' | 'amber' | 'crimson' }> = {
  mastered: { labelTh: 'จำได้แม่น', variant: 'emerald' },
  unsure: { labelTh: 'ยังลังเล', variant: 'amber' },
  review: { labelTh: 'ต้องทบทวน', variant: 'crimson' },
};

export interface FlashcardCardProps {
  card: Flashcard;
  isFlipped: boolean;
  currentRating?: FlashcardRating;
  onFlip: () => void;
}

/**
 * Accessible KaTeX Flashcard using clean conditional DOM face switching
 * (100% compatible with `prefers-reduced-motion: reduce` and zero 3D clipping).
 */
export function FlashcardCard({
  card,
  isFlipped,
  currentRating,
  onFlip,
}: FlashcardCardProps) {
  const topic = getTopicById(card.topicId);
  const ratingMeta = currentRating ? RATING_BADGE[currentRating] : null;

  return (
    <article
      className="flashcard-surface"
      data-testid="flashcard-card"
      data-flipped={isFlipped ? 'true' : 'false'}
      aria-live="polite"
    >
      <header className="flashcard-face-header">
        <div className="question-card__badges">
          <Badge variant="cobalt" size="sm">
            {topic?.titleTh ?? card.topicId}
          </Badge>
          <Badge variant={isFlipped ? 'emerald' : 'neutral'} size="sm">
            {isFlipped ? 'ด้านหลัง · สูตรและคำอธิบาย' : 'ด้านหน้า · คำถามทบทวน'}
          </Badge>
        </div>

        {ratingMeta ? (
          <Badge variant={ratingMeta.variant} size="sm">
            {ratingMeta.labelTh}
          </Badge>
        ) : (
          <Badge variant="neutral" size="sm">
            ยังไม่เคยประเมิน
          </Badge>
        )}
      </header>

      {!isFlipped ? (
        <div className="flashcard-face-body" data-testid="flashcard-front">
          <RichMathText as="p" text={card.frontTh} className="flashcard-prompt" />
          {card.frontLatex ? <MathFormula latex={card.frontLatex} displayMode /> : null}
        </div>
      ) : (
        <div className="flashcard-face-body" data-testid="flashcard-back">
          {card.backLatex ? <MathFormula latex={card.backLatex} displayMode /> : null}
          <RichMathText as="p" text={card.backExplanationTh} className="note-prose-p" />
          {card.exampleTh ? (
            <div className="flashcard-example">
              <strong>ตัวอย่างใช้งาน: </strong>
              <RichMathText text={card.exampleTh} />
            </div>
          ) : null}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button
          type="button"
          className="btn btn--secondary btn--md"
          data-testid="flashcard-flip-btn"
          aria-pressed={isFlipped}
          onClick={onFlip}
        >
          {isFlipped ? 'พลิกกลับด้านหน้า (Space)' : 'พลิกดูสูตรและคำอธิบาย (Space)'}
        </button>
      </div>
    </article>
  );
}
