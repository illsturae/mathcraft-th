import { useEffect, useRef } from 'react';
import type { ComponentType, MouseEvent, ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  BookOpen,
  ClipboardList,
  House,
  Layers,
  RotateCcw,
  Sigma,
  SlidersHorizontal,
  Target,
  Timer,
  TrendingUp,
  X,
} from 'lucide-react';
import { NAV_GROUPS, NAV_ITEMS, ROUTES } from '../../app/routes';
import type { NavIconKey } from '../../app/routes';

type LucideIconComponent = ComponentType<{
  size?: number | string;
  strokeWidth?: number | string;
  className?: string;
  'aria-hidden'?: boolean | 'true' | 'false';
}>;

const NAV_ICON_MAP: Record<NavIconKey, LucideIconComponent> = {
  home: House,
  notes: BookOpen,
  labs: SlidersHorizontal,
  formulas: Sigma,
  practice: ClipboardList,
  'target-test': Target,
  mock: Timer,
  flashcards: Layers,
  mistakes: RotateCcw,
  progress: TrendingUp,
};

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export interface SidebarNavProps {
  isOpen: boolean;
  onClose: (options?: { restoreFocus?: boolean }) => void;
  /** Optional top extension slot (for M4/M6 TrackPicker). */
  sidebarTopSlot?: ReactNode;
  /** Optional conversion/diagnostic promo slot rendered between primary nav and topic tree. */
  sidebarPromoSlot?: ReactNode;
  /** Optional lower extension slot (for M4/M6 3-level IPST Topic Tree). */
  sidebarTreeSlot?: ReactNode;
}

/**
 * Single-DOM responsive sidebar (`#curriculum-sidebar`):
 * - Persistent 272px parchment rail at >= 1024px
 * - Slide-over accessible drawer at < 1024px with focus trap, Escape dismiss, and focus restoration
 */
export function SidebarNav({
  isOpen,
  onClose,
  sidebarTopSlot,
  sidebarPromoSlot,
  sidebarTreeSlot,
}: SidebarNavProps) {
  const sidebarRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    const rafId = window.requestAnimationFrame(() => {
      // Force style/layout flush so `.app-sidebar.is-open` computes `visibility: visible` before `.focus()`
      void sidebarRef.current?.offsetWidth;
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      // Do not steal Escape or trap Tab if a modal dialog is open or on desktop (>= 1024px)
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
        return;
      }
      if (
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(min-width: 1024px)').matches
      ) {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current({ restoreFocus: true });
        return;
      }

      if (event.key === 'Tab' && sidebarRef.current) {
        const focusables = Array.from(
          sidebarRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter(
          (el) =>
            !el.hasAttribute('disabled') &&
            !el.hasAttribute('hidden') &&
            !el.closest('[hidden]') &&
            el.getAttribute('aria-hidden') !== 'true',
        );

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (
            active === first ||
            active === sidebarRef.current ||
            !sidebarRef.current.contains(active)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !sidebarRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleLinkClick = () => {
    if (isOpen) {
      onClose({ restoreFocus: false });
    }
  };

  const handlePromoSlotClick = (event: MouseEvent<HTMLDivElement>) => {
    if (isOpen && event.target instanceof HTMLElement && event.target.closest('a[href]')) {
      onClose({ restoreFocus: false });
    }
  };

  return (
    <>
      {isOpen ? (
        <div
          className="drawer-backdrop"
          data-testid="nav-drawer-backdrop"
          aria-hidden="true"
          onClick={() => onClose({ restoreFocus: true })}
        />
      ) : null}

      <aside
        ref={sidebarRef}
        id="curriculum-sidebar"
        data-testid="curriculum-sidebar"
        className={`app-sidebar${isOpen ? ' is-open' : ''}`}
        aria-label="สารบัญและเมนูหลัก"
      >
        <div className="sidebar-header">
          <Link to={ROUTES.HOME} className="brand-link" onClick={handleLinkClick}>
            <span className="brand-mark" aria-hidden="true">
              π
            </span>
            <span className="brand-text">
              <span className="brand-title">MathCraft TH</span>
              <span className="brand-subtitle">คณิตศาสตร์ A-Level</span>
            </span>
          </Link>

          <button
            ref={closeBtnRef}
            type="button"
            className="btn btn--ghost sidebar-close-btn"
            data-testid="nav-drawer-close"
            aria-label="ปิดเมนูบทเรียน"
            onClick={() => onClose({ restoreFocus: true })}
          >
            <X size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {sidebarTopSlot ? <div className="sidebar-slot">{sidebarTopSlot}</div> : null}

        <nav className="sidebar-nav" aria-label="เมนูหลัก">
          {NAV_GROUPS.map((group) => {
            const items = NAV_ITEMS.filter((item) => item.group === group.id);
            return (
              <div key={group.id} className="sidebar-nav__group">
                <div className="sidebar-nav__group-label">{group.labelTh}</div>
                <ul className="sidebar-nav__list">
                  {items.map((item) => {
                    const Icon = NAV_ICON_MAP[item.icon];
                    return (
                      <li key={item.id}>
                        <NavLink
                          to={item.path}
                          end={item.end}
                          data-testid={item.testId}
                          className="sidebar-nav__link"
                          onClick={handleLinkClick}
                        >
                          <Icon
                            size={18}
                            strokeWidth={1.85}
                            className="sidebar-nav__icon"
                            aria-hidden="true"
                          />
                          <span className="sidebar-nav__label">{item.labelTh}</span>
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {sidebarPromoSlot ? (
          <div className="sidebar-slot sidebar-slot--promo" onClick={handlePromoSlotClick}>
            {sidebarPromoSlot}
          </div>
        ) : null}

        {sidebarTreeSlot ? <div className="sidebar-slot">{sidebarTreeSlot}</div> : null}

        <div className="sidebar-footer">
          หลักสูตร สสวท. 2560 · คณิต 1 (61) &amp; คณิต 2 (62)
        </div>
      </aside>
    </>
  );
}
