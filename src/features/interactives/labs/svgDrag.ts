import { useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';

export interface SvgViewBox {
  minX: number;
  minY: number;
  width: number;
  height: number;
}

export interface SvgPoint {
  x: number;
  y: number;
}

/**
 * Maps viewport client coordinates into SVG viewBox coordinates safely in BOTH
 * real browsers (`getScreenCTM()` 2D affine inversion without `createSVGPoint()`)
 * and `jsdom` (`getBoundingClientRect()` fallback with `xMidYMid meet` letterboxing
 * and strict zero-size rect guard to prevent division-by-zero NaN).
 */
export function clientToSvgPoint(
  svg: SVGSVGElement | null,
  clientX: number,
  clientY: number,
  viewBox: SvgViewBox,
): SvgPoint | null {
  if (!svg || !Number.isFinite(clientX) || !Number.isFinite(clientY)) {
    return null;
  }

  // Browser fast path: direct 2D affine matrix inversion (no SVGSVGElement.createSVGPoint needed)
  if (typeof svg.getScreenCTM === 'function') {
    try {
      const ctm = svg.getScreenCTM();
      if (ctm) {
        const det = ctm.a * ctm.d - ctm.b * ctm.c;
        if (Number.isFinite(det) && Math.abs(det) > 1e-12) {
          const dx = clientX - ctm.e;
          const dy = clientY - ctm.f;
          const x = (ctm.d * dx - ctm.c * dy) / det;
          const y = (-ctm.b * dx + ctm.a * dy) / det;
          if (Number.isFinite(x) && Number.isFinite(y)) {
            return { x, y };
          }
        }
      }
    } catch {
      // Fall through cleanly to getBoundingClientRect()
    }
  }

  // jsdom / fallback path using preserveAspectRatio="xMidYMid meet"
  const rect = svg.getBoundingClientRect();
  if (!rect || rect.width <= 0 || rect.height <= 0 || viewBox.width <= 0 || viewBox.height <= 0) {
    return null;
  }

  const scale = Math.min(rect.width / viewBox.width, rect.height / viewBox.height);
  if (!Number.isFinite(scale) || scale <= 0) return null;

  const offsetX = (rect.width - viewBox.width * scale) / 2;
  const offsetY = (rect.height - viewBox.height * scale) / 2;

  return {
    x: viewBox.minX + (clientX - rect.left - offsetX) / scale,
    y: viewBox.minY + (clientY - rect.top - offsetY) / scale,
  };
}

export function safeSetPointerCapture(target: Element, pointerId: number): void {
  try {
    if (typeof target.setPointerCapture === 'function') {
      target.setPointerCapture(pointerId);
    }
  } catch {
    // Safe ignore in synthetic / jsdom environments
  }
}

export function safeReleasePointerCapture(target: Element, pointerId: number): void {
  try {
    if (typeof target.releasePointerCapture === 'function') {
      const hasCapture =
        typeof target.hasPointerCapture === 'function'
          ? target.hasPointerCapture(pointerId)
          : true;
      if (hasCapture) {
        target.releasePointerCapture(pointerId);
      }
    }
  } catch {
    // Safe ignore in synthetic / jsdom environments
  }
}

export interface UseSvgDragOptions {
  svgRef: RefObject<SVGSVGElement | null>;
  viewBox: SvgViewBox;
  disabled?: boolean;
  onDrag: (point: SvgPoint, event: ReactPointerEvent<SVGGElement>) => void;
}

/**
 * Reusable pointer-drag lifecycle hook for interactive SVG handles.
 * Tracks active drag via a React ref (`activePointerIdRef`) instead of gating
 * `onPointerMove` on `hasPointerCapture()`, ensuring 100% compatibility with
 * both real touch/mouse browsers and Vitest `jsdom` where `hasPointerCapture` returns `false`.
 */
export function useSvgDrag({ svgRef, viewBox, disabled = false, onDrag }: UseSvgDragOptions) {
  const activePointerIdRef = useRef<number | null>(null);

  const onPointerDown = (e: ReactPointerEvent<SVGGElement>) => {
    if (disabled) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    e.preventDefault();
    const pid = e.pointerId ?? 0;
    activePointerIdRef.current = pid;
    safeSetPointerCapture(e.currentTarget, pid);

    if (typeof e.currentTarget.focus === 'function') {
      try {
        e.currentTarget.focus({ preventScroll: true });
      } catch {
        e.currentTarget.focus();
      }
    }

    const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY, viewBox);
    if (pt) {
      onDrag(pt, e);
    }
  };

  const onPointerMove = (e: ReactPointerEvent<SVGGElement>) => {
    if (disabled) return;
    const pid = e.pointerId ?? 0;
    if (activePointerIdRef.current === null || activePointerIdRef.current !== pid) {
      return;
    }
    const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY, viewBox);
    if (pt) {
      onDrag(pt, e);
    }
  };

  const endDrag = (e: ReactPointerEvent<SVGGElement>) => {
    const pid = e.pointerId ?? 0;
    if (activePointerIdRef.current === pid) {
      activePointerIdRef.current = null;
    }
    safeReleasePointerCapture(e.currentTarget, pid);
  };

  const onLostPointerCapture = () => {
    activePointerIdRef.current = null;
  };

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onLostPointerCapture,
  };
}
