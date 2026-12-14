import type { ReactNode } from 'react';

export type BadgeVariant = 'neutral' | 'cobalt' | 'emerald' | 'amber' | 'crimson';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  'data-testid'?: string;
}

/** Matte editorial badge component (WCAG 2.1 AA contrast, zero pulsing animations). */
export function Badge({
  variant = 'neutral',
  size = 'md',
  icon,
  children,
  className,
  'data-testid': testId,
}: BadgeProps) {
  return (
    <span
      className={`badge badge--${variant} badge--${size}${className ? ` ${className}` : ''}`}
      data-variant={variant}
      data-testid={testId}
    >
      {icon ? (
        <span className="badge__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </span>
  );
}
