import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { BreadcrumbItem } from '../../app/routes';

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

/** Semantic breadcrumb trail (`<nav aria-label="เส้นทางนำทาง">`) for desktop header and pages. */
export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="เส้นทางนำทาง"
      className={`breadcrumbs${className ? ` ${className}` : ''}`}
      data-testid="breadcrumbs"
    >
      <ol className="breadcrumbs__list">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.labelTh}-${index}`} className="breadcrumbs__item">
              {index > 0 ? (
                <ChevronRight
                  size={14}
                  strokeWidth={2}
                  className="breadcrumbs__separator"
                  aria-hidden="true"
                />
              ) : null}

              {!isLast && item.to ? (
                <Link to={item.to} className="breadcrumbs__link">
                  {item.labelTh}
                </Link>
              ) : (
                <span
                  className="breadcrumbs__current"
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.labelTh}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
