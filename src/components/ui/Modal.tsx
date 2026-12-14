import { useEffect, useId, useRef } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { lockBodyScroll } from './scrollLock';

export type ModalSize = 'sm' | 'md' | 'lg';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: ModalSize;
  closeOnBackdropClick?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
  testId?: string;
  'data-testid'?: string;
}

const openModalStack: symbol[] = [];
const openModalDialogs = new Map<symbol, HTMLElement>();

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) =>
      !el.hasAttribute('disabled') &&
      !el.hasAttribute('hidden') &&
      !el.closest('[hidden]') &&
      el.getAttribute('aria-hidden') !== 'true',
  );
}

/**
 * Accessible portal dialog with focus trap (`Tab`/`Shift+Tab`), `Escape` & backdrop handlers,
 * body scroll lock, and automatic focus restoration to the invoking trigger element.
 */
export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  closeOnBackdropClick = true,
  closeOnEscape = true,
  showCloseButton = true,
  testId,
  'data-testid': dataTestId,
}: ModalProps) {
  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const closeOnEscapeRef = useRef(closeOnEscape);

  onCloseRef.current = onClose;
  closeOnEscapeRef.current = closeOnEscape;

  useEffect(() => {
    if (!isOpen) return;

    const modalToken = Symbol('modal');
    openModalStack.push(modalToken);

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const releaseScrollLock = lockBodyScroll();

    const dialogEl = dialogRef.current;
    if (dialogEl) {
      openModalDialogs.set(modalToken, dialogEl);
      const autoFocusTarget = dialogEl.querySelector<HTMLElement>('[data-autofocus]');
      if (autoFocusTarget) {
        autoFocusTarget.focus();
      } else {
        const focusables = getFocusableElements(dialogEl);
        if (focusables.length > 0) {
          focusables[0].focus();
        } else {
          dialogEl.focus();
        }
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (openModalStack[openModalStack.length - 1] !== modalToken) {
        return;
      }

      if (event.key === 'Escape') {
        if (closeOnEscapeRef.current) {
          event.preventDefault();
          onCloseRef.current();
        }
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = getFocusableElements(dialogRef.current);
        if (focusables.length === 0) {
          event.preventDefault();
          dialogRef.current.focus();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (
            active === first ||
            active === dialogRef.current ||
            !dialogRef.current.contains(active)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      const wasTopmost = openModalStack[openModalStack.length - 1] === modalToken;
      const stackIndex = openModalStack.lastIndexOf(modalToken);
      if (stackIndex !== -1) {
        openModalStack.splice(stackIndex, 1);
      }
      openModalDialogs.delete(modalToken);
      releaseScrollLock();

      const restoreTarget = previousFocusRef.current;
      previousFocusRef.current = null;

      if (openModalStack.length === 0) {
        if (restoreTarget && restoreTarget.isConnected) {
          restoreTarget.focus();
        }
      } else if (wasTopmost) {
        const nextTopToken = openModalStack[openModalStack.length - 1];
        const nextTopDialog = openModalDialogs.get(nextTopToken);
        if (nextTopDialog && nextTopDialog.isConnected) {
          if (restoreTarget && restoreTarget.isConnected && nextTopDialog.contains(restoreTarget)) {
            restoreTarget.focus();
          } else {
            nextTopDialog.focus();
          }
        }
      }
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const resolvedTestId = dataTestId ?? testId;

  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && closeOnBackdropClick) {
      onClose();
    }
  };

  return createPortal(
    <div
      className="modal-backdrop"
      data-testid={resolvedTestId ? `${resolvedTestId}-backdrop` : 'modal-backdrop'}
      onMouseDown={handleBackdropMouseDown}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={`modal-dialog modal-dialog--${size}`}
        data-testid={resolvedTestId}
      >
        <div className="modal-header">
          <div>
            <h2 id={titleId} className="modal-title">
              {title}
            </h2>
            {description ? (
              <p id={descId} className="modal-description">
                {description}
              </p>
            ) : null}
          </div>

          {showCloseButton ? (
            <button
              type="button"
              className="btn btn--ghost modal-close-btn"
              aria-label="ปิดหน้าต่าง"
              data-testid={resolvedTestId ? `${resolvedTestId}-close` : 'modal-close-btn'}
              onClick={onClose}
            >
              <X size={20} strokeWidth={2} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="modal-body">{children}</div>

        {footer ? <div className="modal-footer">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
