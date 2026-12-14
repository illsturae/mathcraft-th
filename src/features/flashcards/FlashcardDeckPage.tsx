import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Layers, RotateCcw, Shuffle } from 'lucide-react';
import type { FlashcardRating, TopicId } from '../../types';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ALL_FLASHCARDS, TOPICS } from '../../data/curriculum';
import { useProgress } from '../../storage';
import { FlashcardCard } from './FlashcardCard';
import './flashcards.css';

type RatingFilter = 'all' | FlashcardRating | 'unreviewed';

const VALID_TOPICS = new Set<string>(TOPICS.map((t) => t.id));
const VALID_RATINGS = new Set<string>(['all', 'mastered', 'unsure', 'review', 'unreviewed']);

function shuffleDistinct(ids: readonly string[]): string[] {
  if (ids.length <= 1) return [...ids];
  const copy = [...ids];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  // Guarantee a genuinely reordered sequence when shuffling > 1 cards
  if (copy.every((id, idx) => id === ids[idx])) {
    const first = copy.shift();
    if (first !== undefined) copy.push(first);
  }
  return copy;
}

/**
 * Spaced-Confidence KaTeX Formula Flashcards (`/flashcards`, F22).
 * Supports 54 cards across 6 topics, topic/rating filters, shuffle, weak-card re-study loop,
 * and focus-safe keyboard shortcuts (`Space`, `1/2/3`, `ArrowLeft`/`ArrowRight`).
 */
export function FlashcardDeckPage() {
  const [searchParams] = useSearchParams();
  const { store, rateFlashcard } = useProgress();

  const rawTopic = searchParams.get('topic') ?? 'all';
  const rawRating = searchParams.get('rating') ?? 'all';

  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>(() =>
    VALID_TOPICS.has(rawTopic) ? (rawTopic as TopicId) : 'all',
  );
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>(() =>
    VALID_RATINGS.has(rawRating) ? (rawRating as RatingFilter) : 'all',
  );
  const [restudyWeakOnly, setRestudyWeakOnly] = useState(false);

  const cardById = useMemo(
    () => new Map(ALL_FLASHCARDS.map((card) => [card.id, card])),
    [],
  );

  const computeDeckIds = useCallback(
    (topic: TopicId | 'all', rating: RatingFilter, weakOnly: boolean): string[] => {
      return ALL_FLASHCARDS.filter((card) => {
        if (topic !== 'all' && card.topicId !== topic) return false;
        const rec = store.flashcardProgress[card.id];
        if (weakOnly) {
          return rec?.rating === 'review' || rec?.rating === 'unsure';
        }
        if (rating === 'all') return true;
        if (rating === 'unreviewed') return !rec;
        return rec?.rating === rating;
      }).map((card) => card.id);
    },
    [store.flashcardProgress],
  );

  const [deckIds, setDeckIds] = useState<string[]>(() =>
    computeDeckIds(topicFilter, ratingFilter, false),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Rebuild deck cleanly whenever filters or weak-only mode change
  const applyDeckFilter = (nextTopic: TopicId | 'all', nextRating: RatingFilter, nextWeakOnly: boolean) => {
    setTopicFilter(nextTopic);
    setRatingFilter(nextRating);
    setRestudyWeakOnly(nextWeakOnly);
    setDeckIds(computeDeckIds(nextTopic, nextRating, nextWeakOnly));
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  // Count weak cards in current topic scope live from persisted store
  const weakCardIdsInScope = useMemo(() => {
    return ALL_FLASHCARDS.filter((card) => {
      if (topicFilter !== 'all' && card.topicId !== topicFilter) return false;
      const r = store.flashcardProgress[card.id]?.rating;
      return r === 'review' || r === 'unsure';
    }).map((c) => c.id);
  }, [topicFilter, store.flashcardProgress]);

  const safeIndex = deckIds.length === 0 ? 0 : Math.min(currentIndex, deckIds.length - 1);
  const activeCard = deckIds[safeIndex] ? cardById.get(deckIds[safeIndex]) ?? null : null;

  const handleFlip = useCallback(() => {
    if (!activeCard) return;
    setIsFlipped((prev) => !prev);
  }, [activeCard]);

  const handleRate = useCallback(
    (rating: FlashcardRating) => {
      if (!activeCard || !isFlipped) return;
      rateFlashcard(activeCard.id, rating);
      setIsFlipped(false);
      if (safeIndex < deckIds.length - 1) {
        setCurrentIndex(safeIndex + 1);
      }
    },
    [activeCard, isFlipped, rateFlashcard, safeIndex, deckIds.length],
  );

  const handlePrev = useCallback(() => {
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.min(Math.max(0, deckIds.length - 1), prev + 1));
  }, [deckIds.length]);

  const handleShuffle = () => {
    setDeckIds((prev) => shuffleDistinct(prev));
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleRestudyWeak = () => {
    if (weakCardIdsInScope.length === 0) return;
    setRestudyWeakOnly(true);
    setRatingFilter('all');
    setDeckIds(weakCardIdsInScope);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  // Keyboard shortcuts (`Space`, `1/2/3`, `ArrowLeft`/`ArrowRight`) with strict input/modal focus guards
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;

      const target = event.target as HTMLElement | null;
      const active = document.activeElement as HTMLElement | null;
      const isFormElement = (el: HTMLElement | null) => {
        if (!el) return false;
        const tag = el.tagName.toUpperCase();
        return (
          tag === 'INPUT' ||
          tag === 'SELECT' ||
          tag === 'TEXTAREA' ||
          el.isContentEditable
        );
      };

      if (isFormElement(target) || isFormElement(active)) return;

      if (event.key === ' ' || event.code === 'Space') {
        const activeTag = active?.tagName.toUpperCase();
        if (activeTag === 'BUTTON' || activeTag === 'A') return;
        event.preventDefault();
        handleFlip();
      } else if (event.key === '1') {
        if (!isFlipped) return;
        event.preventDefault();
        handleRate('mastered');
      } else if (event.key === '2') {
        if (!isFlipped) return;
        event.preventDefault();
        handleRate('unsure');
      } else if (event.key === '3') {
        if (!isFlipped) return;
        event.preventDefault();
        handleRate('review');
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleFlip, handleRate, handlePrev, handleNext, isFlipped]);

  return (
    <div data-testid="flashcards-page">
      <header className="page-header">
        <p className="page-eyebrow">
          Active Recall Flashcards · {ALL_FLASHCARDS.length} การ์ดสูตรครบทั้ง 6 บท
        </p>
        <h1 data-testid="page-heading">แฟลชการ์ดจำสูตรคณิตศาสตร์ A-Level</h1>
        <p className="page-lead">
          ฝึกจำสูตรและสมบัติสำคัญแบบ Active Recall โดยไม่ต้องพึ่งใบสูตรในห้องสอบ
          ประเมินความจำ 3 ระดับและทบทวนซ้ำเฉพาะการ์ดที่ยังลังเลได้ทันที
        </p>
      </header>

      <section className="flashcards-toolbar" aria-label="ตัวกรองและเครื่องมือชุดแฟลชการ์ด">
        <div className="flashcards-toolbar__filters">
          <div className="practice-filter-field">
            <label htmlFor="fc-topic-filter">บทเรียน</label>
            <select
              id="fc-topic-filter"
              className="practice-select"
              data-testid="flashcard-filter-topic"
              value={topicFilter}
              onChange={(e) =>
                applyDeckFilter(e.target.value as TopicId | 'all', ratingFilter, false)
              }
            >
              <option value="all">ทุกบทเรียน ({ALL_FLASHCARDS.length} การ์ด)</option>
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.titleTh} (9 การ์ด)
                </option>
              ))}
            </select>
          </div>

          <div className="practice-filter-field">
            <label htmlFor="fc-rating-filter">ระดับความจำ</label>
            <select
              id="fc-rating-filter"
              className="practice-select"
              data-testid="flashcard-filter-rating"
              value={ratingFilter}
              onChange={(e) =>
                applyDeckFilter(topicFilter, e.target.value as RatingFilter, false)
              }
            >
              <option value="all">ทั้งหมด</option>
              <option value="unreviewed">ยังไม่เคยประเมิน</option>
              <option value="mastered">จำได้แม่น</option>
              <option value="unsure">ยังลังเล</option>
              <option value="review">ต้องทบทวน</option>
            </select>
          </div>
        </div>

        <div className="flashcards-toolbar__actions">
          <Button
            variant="secondary"
            size="sm"
            data-testid="flashcard-shuffle-btn"
            disabled={deckIds.length <= 1}
            leftIcon={<Shuffle size={15} aria-hidden="true" />}
            onClick={handleShuffle}
          >
            สลับลำดับการ์ด
          </Button>

          <Button
            variant={restudyWeakOnly ? 'primary' : 'secondary'}
            size="sm"
            data-testid="flashcard-restudy-weak-btn"
            disabled={weakCardIdsInScope.length === 0}
            leftIcon={<RotateCcw size={15} aria-hidden="true" />}
            onClick={handleRestudyWeak}
          >
            ทบทวนเฉพาะการ์ดที่ยังไม่แม่น ({weakCardIdsInScope.length})
          </Button>
        </div>
      </section>

      {!activeCard ? (
        <EmptyState
          icon={<Layers size={26} strokeWidth={1.85} />}
          title="ไม่พบแฟลชการ์ดในหมวดความจำที่เลือก"
          description="ยังไม่มีการ์ดที่ถูกประเมินในระดับนี้ คุณสามารถสลับตัวกรองกลับไปดูการ์ดทั้งหมดได้ทันที"
          action={
            <Button
              variant="primary"
              size="md"
              onClick={() => applyDeckFilter(topicFilter, 'all', false)}
            >
              แสดงการ์ดทั้งหมดในบทนี้
            </Button>
          }
        />
      ) : (
        <div className="flashcard-stage">
          <div className="flashcard-status-row">
            <span>
              การ์ดใบที่{' '}
              <strong>
                {safeIndex + 1} / {deckIds.length}
              </strong>{' '}
              ({deckIds.length} ใบ)
            </span>
            {restudyWeakOnly ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => applyDeckFilter(topicFilter, 'all', false)}
              >
                ออกจากโหมดทบทวนจุดอ่อน
              </Button>
            ) : null}
          </div>

          <FlashcardCard
            card={activeCard}
            isFlipped={isFlipped}
            currentRating={store.flashcardProgress[activeCard.id]?.rating}
            onFlip={handleFlip}
          />

          <div className="flashcard-controls">
            <div className="flashcard-rating-row" role="group" aria-label="ประเมินความจำของการ์ดใบนี้">
              <Button
                variant="secondary"
                size="md"
                data-testid="flashcard-rate-mastered"
                disabled={!isFlipped}
                onClick={() => handleRate('mastered')}
              >
                1 · จำได้แม่น
              </Button>
              <Button
                variant="secondary"
                size="md"
                data-testid="flashcard-rate-unsure"
                disabled={!isFlipped}
                onClick={() => handleRate('unsure')}
              >
                2 · ยังลังเล
              </Button>
              <Button
                variant="secondary"
                size="md"
                data-testid="flashcard-rate-review"
                disabled={!isFlipped}
                onClick={() => handleRate('review')}
              >
                3 · ต้องทบทวน
              </Button>
            </div>

            <div className="flashcard-nav-row">
              <Button
                variant="ghost"
                size="sm"
                disabled={safeIndex === 0}
                leftIcon={<ArrowLeft size={15} aria-hidden="true" />}
                onClick={handlePrev}
              >
                การ์ดก่อนหน้า (←)
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={safeIndex >= deckIds.length - 1}
                rightIcon={<ArrowRight size={15} aria-hidden="true" />}
                onClick={handleNext}
              >
                การ์ดถัดไป (→)
              </Button>
            </div>

            <p className="flashcard-shortcut-hint">
              คีย์ลัด: Space พลิกการ์ด · ปุ่ม 1 / 2 / 3 ประเมินหลังพลิก · ← / → เลื่อนการ์ด
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
