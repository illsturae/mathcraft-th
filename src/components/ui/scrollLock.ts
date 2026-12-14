let lockCount = 0;
let previousOverflow = '';

/**
 * Reference-counted `document.body.style.overflow` scroll lock.
 * Safe for overlapping overlays (e.g., mobile drawer + modal or stacked modals)
 * closing in any order, including non-LIFO order. Returned release callback is idempotent.
 */
export function lockBodyScroll(): () => void {
  if (typeof document === 'undefined' || !document.body) {
    return () => {};
  }

  if (lockCount === 0) {
    previousOverflow = document.body.style.overflow;
  }
  lockCount += 1;
  document.body.style.overflow = 'hidden';

  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) {
      document.body.style.overflow = previousOverflow;
      previousOverflow = '';
    }
  };
}
