import type { HTMLAttributes, ReactNode } from 'react';

export type CardAs = 'div' | 'section' | 'article';
export type CardVariant = 'surface' | 'alt' | 'inset';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: CardAs;
  variant?: CardVariant;
  padding?: CardPadding;
  interactive?: boolean;
  children: ReactNode;
}

/**
 * Paper-surface container enforcing max nesting depth 2:
 * Page Canvas (`#FAF8F4`) -> Card (`surface`) -> Flat tonal inset (`inset`, no shadow).
 */
export function Card({
  as: Tag = 'div',
  variant = 'surface',
  padding = 'md',
  interactive = false,
  className,
  children,
  ...rest
}: CardProps) {
  const classes = [
    'card',
    `card--${variant}`,
    `card--pad-${padding}`,
    interactive ? 'card--interactive' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
}

export interface CardSectionProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function CardHeader({ className, children, ...rest }: CardSectionProps) {
  return (
    <div className={`card__header${className ? ` ${className}` : ''}`} {...rest}>
      {children}
    </div>
  );
}

export function CardBody({ className, children, ...rest }: CardSectionProps) {
  return (
    <div className={`card__body${className ? ` ${className}` : ''}`} {...rest}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...rest }: CardSectionProps) {
  return (
    <div className={`card__footer${className ? ` ${className}` : ''}`} {...rest}>
      {children}
    </div>
  );
}
