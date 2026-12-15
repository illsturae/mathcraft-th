import { Flag } from 'lucide-react';
import './mock.css';

export interface MockNavigatorGridProps {
  questionIds: readonly string[];
  answers: Readonly<Record<string, string>>;
  flaggedIds: readonly string[];
  currentIndex: number;
  onSelectIndex: (index: number) => void;
}

/**
 * 4-State Semantic Navigator Grid distinguishing Current, Flagged, Answered, and Unanswered items.
 */
export function MockNavigatorGrid({
  questionIds,
  answers,
  flaggedIds,
  currentIndex,
  onSelectIndex,
}: MockNavigatorGridProps) {
  const flaggedSet = new Set(flaggedIds);

  return (
    <aside className="mock-nav-panel" aria-label="แผนผังข้อสอบทั้งหมด">
      <h2 style={{ margin: 0, fontSize: 'var(--text-sm)', fontWeight: 700 }}>
        แผนผังข้อสอบ ({questionIds.length} ข้อ)
      </h2>

      <div className="mock-nav-grid" role="group" aria-label="เลือกข้ามข้อสอบ">
        {questionIds.map((qid, idx) => {
          const isCurrent = idx === currentIndex;
          const isFlagged = flaggedSet.has(qid);
          const isAnswered = Boolean((answers[qid] ?? '').trim().length > 0);

          const state: 'current' | 'flagged' | 'answered' | 'unanswered' = isCurrent
            ? 'current'
            : isFlagged
              ? 'flagged'
              : isAnswered
                ? 'answered'
                : 'unanswered';

          const stateLabelTh =
            state === 'current'
              ? 'กำลังทำอยู่'
              : state === 'flagged'
                ? 'ปักธงทบทวน'
                : state === 'answered'
                  ? 'ตอบแล้ว'
                  : 'ยังไม่ตอบ';

          return (
            <button
              key={qid}
              type="button"
              className={`mock-nav-btn mock-nav-btn--${state}`}
              data-testid={`mock-nav-q-${idx}`}
              data-state={state}
              data-current={isCurrent ? 'true' : 'false'}
              data-answered={isAnswered ? 'true' : 'false'}
              data-flagged={isFlagged ? 'true' : 'false'}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={`ข้อ ${idx + 1} ${stateLabelTh}`}
              onClick={() => onSelectIndex(idx)}
            >
              <span>{idx + 1}</span>
              {isFlagged ? <Flag size={10} aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>

      <div className="mock-nav-legend" aria-hidden="true">
        <span className="mock-legend-item">
          <span className="mock-legend-swatch mock-legend-swatch--current" />
          <span>กำลังทำ</span>
        </span>
        <span className="mock-legend-item">
          <span className="mock-legend-swatch mock-legend-swatch--answered" />
          <span>ตอบแล้ว</span>
        </span>
        <span className="mock-legend-item">
          <span className="mock-legend-swatch mock-legend-swatch--flagged" />
          <span>ปักธง</span>
        </span>
        <span className="mock-legend-item">
          <span className="mock-legend-swatch mock-legend-swatch--unanswered" />
          <span>ยังไม่ตอบ</span>
        </span>
      </div>
    </aside>
  );
}
