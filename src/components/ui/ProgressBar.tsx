export type ProgressBarVariant = 'cobalt' | 'emerald' | 'amber' | 'crimson';
export type ProgressBarSize = 'sm' | 'md';

export interface ProgressBarProps {
  value: number;
  min?: number;
  max?: number;
  label?: string;
  showPercentage?: boolean;
  variant?: ProgressBarVariant;
  size?: ProgressBarSize;
  className?: string;
  testId?: string;
  'data-testid'?: string;
}

/** Accessible progress bar with clamped `aria-valuenow`, zero-division guard, and tabular numerals. */
export function ProgressBar({
  value,
  min = 0,
  max = 100,
  label,
  showPercentage = true,
  variant = 'cobalt',
  size = 'md',
  className,
  testId,
  'data-testid': dataTestId,
}: ProgressBarProps) {
  const safeMin = Number.isFinite(min) ? min : 0;
  const rawMax = Number.isFinite(max) ? max : Math.max(safeMin, 100);
  const safeMax = rawMax < safeMin ? safeMin : rawMax;
  const safeValue =
    value === Number.POSITIVE_INFINITY
      ? safeMax
      : Number.isFinite(value)
        ? value
        : safeMin;
  const span = safeMax - safeMin;
  const clamped = span <= 0 ? safeMin : Math.min(safeMax, Math.max(safeMin, safeValue));
  const ratio = !Number.isFinite(span)
    ? (clamped / 2 - safeMin / 2) / (safeMax / 2 - safeMin / 2)
    : span <= 0
      ? 0
      : (clamped - safeMin) / span;
  const percentage = Math.min(100, Math.max(0, Math.round(ratio * 100)));
  const resolvedTestId = dataTestId ?? testId;

  return (
    <div className={`progress-bar progress-bar--${size}${className ? ` ${className}` : ''}`}>
      {label || showPercentage ? (
        <div className="progress-bar__header">
          <span className="progress-bar__label">{label ?? ''}</span>
          {showPercentage ? (
            <span className="progress-bar__pct tabular-nums">{percentage}%</span>
          ) : null}
        </div>
      ) : null}

      <div
        role="progressbar"
        aria-label={label ?? 'ความก้าวหน้า'}
        aria-valuemin={safeMin}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        aria-valuetext={`${percentage}%`}
        data-testid={resolvedTestId}
        className="progress-bar__track"
      >
        <div
          className={`progress-bar__fill progress-bar__fill--${variant}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
