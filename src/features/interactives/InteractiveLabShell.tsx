import { useId } from 'react';
import type { ReactNode } from 'react';
import type { LabId, LabPreset } from '../../types';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { MathFormula } from '../../components/math/MathFormula';
import './interactives.css';

export interface InteractiveLabShellProps {
  /** Exact frozen LabId (sets `data-testid="lab-<slug>"` and `data-lab-ready="true"`). */
  labId: LabId;
  titleTh: string;
  subtitleTh?: string;
  gradeLabel?: string;
  trackLabel?: string;
  presets: LabPreset[];
  activePresetId?: string | null;
  onSelectPreset: (presetId: string) => void;
  onReset: () => void;
  /** Primary live KaTeX formula displayed in the formula banner. */
  formulaLatex?: string;
  /** Optional custom formula banner content (used alongside or instead of `formulaLatex`). */
  formulaContent?: ReactNode;
  /** Optional secondary formula or explanation rendered under the main banner formula. */
  formulaSecondary?: ReactNode;
  /** Optional toolbar rendered above the canvas/controls workspace (e.g. mode toggles, Tabs). */
  toolbar?: ReactNode;
  /** Main SVG / interactive visualization slot. */
  canvas?: ReactNode;
  /** Sliders, inputs, and interactive controls slot. */
  controls?: ReactNode;
  /** Optional custom full-body replacement (e.g. when `<Tabs>` wraps its own workspace + readouts). */
  body?: ReactNode;
  /** Live numeric readouts rendered below the workspace (when `body` is not overriding). */
  readouts?: ReactNode;
  /** Optional academic callout / tip note below readouts. */
  footerNote?: ReactNode;
  /** Concise Thai live-region announcement for screen readers. */
  liveSummaryTh?: string;
  /** Tighter inline styling and `<h3>` heading when embedded inside M4 Revision Notes. */
  compact?: boolean;
  /** Explicit heading level override (NEVER `<h1>`; defaults to `h3` if compact, else `h2`). */
  headingLevel?: 'h2' | 'h3';
}

/**
 * Shared Academic Editorial Interactive Lab container (`F08`).
 * Enforces:
 * - `data-testid={labId}` and `data-lab-ready="true"` on the root `<section>`
 * - `data-testid={`${labId}-reset`}` and `data-testid={`${labId}-preset-${preset.id}`}`
 * - Never renders `<h1>` (uses `<h2>` in full mode, `<h3>` in `compact` embedded mode)
 * - Live KaTeX formula banner with horizontal overflow safety & `aria-live="polite"` summary
 */
export function InteractiveLabShell({
  labId,
  titleTh,
  subtitleTh,
  gradeLabel,
  trackLabel,
  presets,
  activePresetId,
  onSelectPreset,
  onReset,
  formulaLatex,
  formulaContent,
  formulaSecondary,
  toolbar,
  canvas,
  controls,
  body,
  readouts,
  footerNote,
  liveSummaryTh,
  compact = false,
  headingLevel,
}: InteractiveLabShellProps) {
  const headingId = useId();
  const HeadingTag = headingLevel ?? (compact ? 'h3' : 'h2');

  return (
    <section
      className={compact ? 'lab-shell lab-shell--compact' : 'lab-shell'}
      data-testid={labId}
      data-lab-ready="true"
      aria-labelledby={headingId}
    >
      <header className="lab-shell__header">
        <div className="lab-shell__title-group">
          {(gradeLabel || trackLabel) && (
            <div className="lab-shell__meta">
              {gradeLabel ? (
                <Badge variant="neutral" size="sm">
                  {gradeLabel}
                </Badge>
              ) : null}
              {trackLabel ? (
                <Badge variant="cobalt" size="sm">
                  {trackLabel}
                </Badge>
              ) : null}
            </div>
          )}
          <HeadingTag id={headingId} className="lab-shell__title">
            {titleTh}
          </HeadingTag>
          {subtitleTh ? <p className="lab-shell__subtitle">{subtitleTh}</p> : null}
        </div>

        <div className="lab-shell__header-actions">
          <Button
            variant="secondary"
            size="md"
            leftIcon={<span aria-hidden="true">↺</span>}
            onClick={onReset}
            data-testid={`${labId}-reset`}
          >
            รีเซ็ตค่าเริ่มต้น
          </Button>
        </div>
      </header>

      {presets.length > 0 ? (
        <div className="lab-shell__presets-wrap">
          <span className="lab-shell__section-label">ชุดค่าตัวอย่าง (Presets)</span>
          <div className="lab-shell__presets" role="group" aria-label="ชุดค่าตัวอย่าง">
            {presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="lab-preset-chip"
                data-testid={`${labId}-preset-${preset.id}`}
                aria-pressed={activePresetId === preset.id}
                title={preset.descriptionTh}
                onClick={() => onSelectPreset(preset.id)}
              >
                {preset.labelTh}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {(formulaLatex || formulaContent) ? (
        <div className="lab-shell__formula-banner" data-testid={`${labId}-formula`}>
          <div className="lab-shell__formula-row">
            {formulaContent ?? <MathFormula latex={formulaLatex ?? ''} displayMode bare />}
          </div>
          {formulaSecondary ? (
            <div className="lab-shell__formula-secondary">{formulaSecondary}</div>
          ) : null}
        </div>
      ) : null}

      {toolbar ? <div className="lab-shell__toolbar">{toolbar}</div> : null}

      {body ? (
        body
      ) : (
        <>
          {(canvas || controls) ? (
            <div className="lab-shell__workspace">
              {canvas ? <div className="lab-shell__canvas-col">{canvas}</div> : null}
              {controls ? <div className="lab-shell__controls-col">{controls}</div> : null}
            </div>
          ) : null}
          {readouts ? readouts : null}
        </>
      )}

      {footerNote ? footerNote : null}

      <div
        className="sr-only"
        aria-live="polite"
        aria-atomic="true"
        data-testid={`${labId}-live-summary`}
      >
        {liveSummaryTh ?? ''}
      </div>
    </section>
  );
}
