import { useMemo } from 'react';
import katex from 'katex';

export interface MathFormulaProps {
  /** Raw LaTeX expression (without surrounding `$` or `$$` delimiters). */
  latex: string;
  /** Render in KaTeX display mode inside a horizontally scrollable wrapper. */
  displayMode?: boolean;
  /** Omit shaded box border/background in display mode (e.g. inside headers or tight layouts). */
  bare?: boolean;
  /** Optional explicit Thai screen-reader override. Leaves native MathML exposed when omitted. */
  ariaLabel?: string;
  className?: string;
  'data-testid'?: string;
}

interface RenderOutcome {
  html: string | null;
  fallbackText: string;
}

/**
 * Hardened offline KaTeX renderer (`katex@0.19.1`).
 * - `output: 'htmlAndMathml'` exposes accessible MathML alongside visual HTML.
 * - `trust: false` blocks unsafe commands (`\href`, `\url`, `\htmlData`, `\htmlStyle`, etc.).
 * - `throwOnError: false` & defensive `try/catch` ensure malformed TeX never crashes the UI.
 * - Uses `<span className="math-display-wrap">` (styled `display: block`) for valid HTML5 nesting
 *   even inside `<p>`, `<li>`, or `<td>`.
 */
export function MathFormula({
  latex,
  displayMode = false,
  bare = false,
  ariaLabel,
  className,
  'data-testid': testId,
}: MathFormulaProps) {
  const trimmed = typeof latex === 'string' ? latex.trim() : '';

  const rendered = useMemo<RenderOutcome>(() => {
    if (!trimmed) {
      return { html: null, fallbackText: '' };
    }

    try {
      const html = katex.renderToString(trimmed, {
        displayMode,
        output: 'htmlAndMathml',
        throwOnError: false,
        trust: false,
        strict: 'ignore',
        errorColor: '#B91C1C',
        maxSize: 10,
        maxExpand: 500,
      });
      return { html, fallbackText: '' };
    } catch {
      return { html: null, fallbackText: trimmed };
    }
  }, [trimmed, displayMode]);

  if (!trimmed) {
    return null;
  }

  const mode = displayMode ? 'display' : 'inline';

  if (rendered.html === null) {
    return (
      <code
        className={`math-error-fallback${className ? ` ${className}` : ''}`}
        data-math-mode={mode}
        data-testid={testId}
        role={ariaLabel ? 'math' : undefined}
        aria-label={ariaLabel}
      >
        {rendered.fallbackText}
      </code>
    );
  }

  const classes = displayMode
    ? `math-display-wrap${bare ? ' math-display-wrap--bare' : ''}${className ? ` ${className}` : ''}`
    : `math-inline${className ? ` ${className}` : ''}`;

  return (
    <span
      className={classes}
      data-math-mode={mode}
      data-testid={testId}
      role={ariaLabel ? 'math' : undefined}
      aria-label={ariaLabel}
      dangerouslySetInnerHTML={{ __html: rendered.html }}
    />
  );
}
