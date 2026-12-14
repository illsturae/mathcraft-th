import type { RefObject } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { ROUTES } from '../../app/routes';
import type { BreadcrumbItem } from '../../app/routes';
import { Breadcrumbs } from './Breadcrumbs';

export interface HeaderProps {
  breadcrumbs: BreadcrumbItem[];
  isDrawerOpen: boolean;
  onToggleDrawer: () => void;
  onOpenSearch: () => void;
  drawerToggleRef: RefObject<HTMLButtonElement | null>;
}

/**
 * Sticky 56px top bar with mobile drawer toggle (`nav-drawer-toggle`), compact mobile brand,
 * desktop breadcrumb trail, and quick-search trigger (`global-search-trigger`).
 */
export function Header({
  breadcrumbs,
  isDrawerOpen,
  onToggleDrawer,
  onOpenSearch,
  drawerToggleRef,
}: HeaderProps) {
  return (
    <header className="app-header">
      <div className="header-left">
        <button
          ref={drawerToggleRef}
          type="button"
          className="btn btn--ghost nav-drawer-toggle"
          data-testid="nav-drawer-toggle"
          aria-expanded={isDrawerOpen}
          aria-controls="curriculum-sidebar"
          aria-label={isDrawerOpen ? 'ปิดเมนูบทเรียน' : 'เปิดเมนูบทเรียน'}
          onClick={onToggleDrawer}
        >
          {isDrawerOpen ? (
            <X size={20} strokeWidth={2} aria-hidden="true" />
          ) : (
            <Menu size={20} strokeWidth={2} aria-hidden="true" />
          )}
        </button>

        <Link to={ROUTES.HOME} className="header-mobile-brand">
          <span className="brand-mark" aria-hidden="true">
            π
          </span>
          <span>MathCraft TH</span>
        </Link>

        <div className="header-desktop-breadcrumbs">
          <Breadcrumbs items={breadcrumbs} />
        </div>
      </div>

      <div className="header-right">
        <button
          type="button"
          className="btn btn--secondary header-search-btn"
          data-testid="global-search-trigger"
          aria-label="ค้นหาเนื้อหาและสูตร (Ctrl+K)"
          aria-keyshortcuts="Control+K Meta+K"
          onClick={onOpenSearch}
        >
          <Search size={16} strokeWidth={2} aria-hidden="true" />
          <span className="header-search-label">ค้นหา...</span>
          <kbd className="header-search-kbd" aria-hidden="true">
            Ctrl K
          </kbd>
        </button>
      </div>
    </header>
  );
}
