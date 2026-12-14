import { useEffect, useState } from 'react';
import { Timer } from 'lucide-react';
import './practice.css';

const BUDGET_SECONDS = 180; // Official TCAS A-Level Math: 90 minutes / 30 questions = 3:00/question

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface QuestionPacingTimerProps {
  /** Resets timer whenever questionId or resetKey changes. */
  questionId: string;
  resetKey?: number;
  /** Stops ticking once the student submits a scored answer. */
  stopped?: boolean;
}

/**
 * Unobtrusive Per-Question 3-Minute A-Level Pacing Tracker.
 * Helps students calibrate real exam speed (90 min / 30 questions = 3:00 budget).
 */
export function QuestionPacingTimer({
  questionId,
  resetKey = 0,
  stopped = false,
}: QuestionPacingTimerProps) {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    setElapsedSec(0);
  }, [questionId, resetKey]);

  useEffect(() => {
    if (stopped) return;
    const interval = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [stopped, questionId, resetKey]);

  const paceState: 'fast' | 'warn' | 'over' =
    elapsedSec <= 120 ? 'fast' : elapsedSec <= BUDGET_SECONDS ? 'warn' : 'over';

  const statusText = stopped
    ? paceState === 'fast'
      ? 'เร็วกว่าเกณฑ์ห้องสอบ'
      : paceState === 'warn'
        ? 'ทันงบ 3 นาที'
        : 'เกินงบ 3 นาที'
    : paceState === 'over'
      ? 'เกิน 3 นาที/ข้อ'
      : 'งบ 3:00/ข้อ';

  return (
    <span
      className={`pacing-pill pacing-pill--${paceState}`}
      data-testid="practice-pacing-timer"
      title="เกณฑ์เวลาสอบจริง A-Level คณิตศาสตร์ เฉลี่ยข้อละ 3 นาที (90 นาที / 30 ข้อ)"
    >
      <Timer size={13} aria-hidden="true" />
      <span className="tabular-nums">
        {formatClock(elapsedSec)} / 03:00
      </span>
      <span className="pacing-pill__label">· {statusText}</span>
    </span>
  );
}
