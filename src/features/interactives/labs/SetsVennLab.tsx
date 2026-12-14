import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { InteractiveLabProps } from '../../../types';
import { Badge } from '../../../components/ui/Badge';
import { Callout } from '../../../components/ui/Callout';
import { MathFormula } from '../../../components/math/MathFormula';
import { InteractiveLabShell } from '../InteractiveLabShell';
import {
  DEFAULT_VENN_2_COUNTS,
  DEFAULT_VENN_3_COUNTS,
  LAB_PRESETS_BY_ID,
  TCAS68_Q29_COUNTS,
  areSetExpressionsEquivalent,
  bitmaskToActiveBits,
  bitmaskToCanonicalExpr,
  computeInclusionExclusion,
  computeSetCardinality,
  evaluateSetExpression,
  formatBitmaskHex,
  formatBitmaskSummary,
  getVennLayout,
  setExprToLatex,
} from './labMath';
import type { VennMode } from './labMath';

interface SetsState {
  mode: VennMode;
  exprInput: string;
  activeMask: number;
  errorTh: string | null;
  counts2: Record<string, number>;
  counts3: Record<string, number>;
  activePresetId: string | null;
}

const REGION_SHORT_LABELS_2: Record<string, string> = {
  '00': "(A ∪ B)'",
  '01': 'A - B',
  '10': 'B - A',
  '11': 'A ∩ B',
};

const REGION_SHORT_LABELS_3: Record<string, string> = {
  '000': "(A ∪ B ∪ C)'",
  '001': 'A - (B ∪ C)',
  '010': 'B - (A ∪ C)',
  '011': '(A ∩ B) - C',
  '100': 'C - (A ∪ B)',
  '101': '(A ∩ C) - B',
  '110': '(B ∩ C) - A',
  '111': 'A ∩ B ∩ C',
};

function makeStateForPreset(presetId?: string): SetsState {
  const base: SetsState = {
    mode: 2,
    exprInput: 'A ∩ B',
    activeMask: 0x08,
    errorTh: null,
    counts2: { ...DEFAULT_VENN_2_COUNTS },
    counts3: { ...DEFAULT_VENN_3_COUNTS },
    activePresetId: null,
  };

  switch (presetId) {
    case 'tcas68-q29': {
      const expr = 'A - (B ∪ C)';
      const evalRes = evaluateSetExpression(expr, 3);
      return {
        ...base,
        mode: 3,
        exprInput: expr,
        activeMask: evalRes.ok ? evalRes.mask : 0x02,
        counts3: { ...TCAS68_Q29_COUNTS },
        activePresetId: 'tcas68-q29',
      };
    }
    case 'demorgan-union': {
      const expr = "(A ∪ B)'";
      const evalRes = evaluateSetExpression(expr, 2);
      return {
        ...base,
        mode: 2,
        exprInput: expr,
        activeMask: evalRes.ok ? evalRes.mask : 0x01,
        activePresetId: 'demorgan-union',
      };
    }
    case 'demorgan-inter': {
      const expr = "A' ∩ B'";
      const evalRes = evaluateSetExpression(expr, 2);
      return {
        ...base,
        mode: 2,
        exprInput: expr,
        activeMask: evalRes.ok ? evalRes.mask : 0x01,
        activePresetId: 'demorgan-inter',
      };
    }
    case 'sym-diff': {
      const expr = 'A △ B';
      const evalRes = evaluateSetExpression(expr, 2);
      return {
        ...base,
        mode: 2,
        exprInput: expr,
        activeMask: evalRes.ok ? evalRes.mask : 0x06,
        activePresetId: 'sym-diff',
      };
    }
    case 'triple-inter': {
      const expr = 'A ∩ B ∩ C';
      const evalRes = evaluateSetExpression(expr, 3);
      return {
        ...base,
        mode: 3,
        exprInput: expr,
        activeMask: evalRes.ok ? evalRes.mask : 0x80,
        activePresetId: 'triple-inter',
      };
    }
    default:
      return base;
  }
}

/**
 * Lab 4: Interactive Venn Diagram & Set Operations Lab (`lab-sets`, F12).
 * Exact dense-grid verified 2-set & 3-set equilateral SVG regions, safe recursive-descent
 * set expression parser, De Morgan equivalence verification, editable region counts, and
 * Inclusion-Exclusion live verifier (including TCAS68 Q29 preset).
 */
export function SetsVennLab({ initialPresetId, compact = false }: InteractiveLabProps) {
  const [state, setState] = useState<SetsState>(() => makeStateForPreset(initialPresetId));
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialPresetId) {
      const known = ['tcas68-q29', 'demorgan-union', 'demorgan-inter', 'sym-diff', 'triple-inter'];
      if (known.includes(initialPresetId)) {
        setState(makeStateForPreset(initialPresetId));
      }
    }
  }, [initialPresetId]);

  const layout = useMemo(() => getVennLayout(state.mode), [state.mode]);
  const counts = state.mode === 2 ? state.counts2 : state.counts3;
  const regionLabels = state.mode === 2 ? REGION_SHORT_LABELS_2 : REGION_SHORT_LABELS_3;

  const cardinality = useMemo(
    () => computeSetCardinality(state.activeMask, counts, state.mode),
    [state.activeMask, counts, state.mode],
  );

  const ieSummary = useMemo(
    () => computeInclusionExclusion(counts, state.mode),
    [counts, state.mode],
  );

  const activeBits = useMemo(
    () => bitmaskToActiveBits(state.activeMask, state.mode),
    [state.activeMask, state.mode],
  );

  const bitmaskHex = formatBitmaskHex(state.activeMask, state.mode);
  const bitmaskText = formatBitmaskSummary(state.activeMask, state.mode);
  const canonicalExpr = bitmaskToCanonicalExpr(state.activeMask, state.mode);

  const deMorganUnionEq = useMemo(
    () => areSetExpressionsEquivalent("(A ∪ B)'", "A' ∩ B'", state.mode).equivalent,
    [state.mode],
  );
  const deMorganInterEq = useMemo(
    () => areSetExpressionsEquivalent("(A ∩ B)'", "A' ∪ B'", state.mode).equivalent,
    [state.mode],
  );

  const applyExpression = (rawExpr: string, modeOverride?: VennMode) => {
    setState((prev) => {
      const targetMode = modeOverride ?? prev.mode;
      const res = evaluateSetExpression(rawExpr, targetMode);
      if (res.ok) {
        return {
          ...prev,
          mode: targetMode,
          exprInput: rawExpr,
          activeMask: res.mask,
          errorTh: null,
          activePresetId: null,
        };
      }
      // Preserve last valid bitmask while surfacing Thai syntax error
      return {
        ...prev,
        mode: targetMode,
        exprInput: rawExpr,
        errorTh: res.errorTh,
        activePresetId: null,
      };
    });
  };

  const handleModeSwitch = (nextMode: VennMode) => {
    setState((prev) => {
      if (prev.mode === nextMode) return prev;
      const reEval = evaluateSetExpression(prev.exprInput, nextMode);
      if (reEval.ok) {
        return {
          ...prev,
          mode: nextMode,
          activeMask: reEval.mask,
          errorTh: null,
          activePresetId: null,
        };
      }
      // Fallback cleanly when switching 3 -> 2 while expr contains C
      const fallbackMask = nextMode === 2 ? prev.activeMask & 0x0f : prev.activeMask;
      const fallbackExpr = bitmaskToCanonicalExpr(fallbackMask, nextMode);
      return {
        ...prev,
        mode: nextMode,
        exprInput: fallbackExpr,
        activeMask: fallbackMask,
        errorTh: null,
        activePresetId: null,
      };
    });
  };

  const toggleRegion = (regionIndex: number) => {
    setState((prev) => {
      const universe = prev.mode === 2 ? 0x0f : 0xff;
      const nextMask = (prev.activeMask ^ (1 << regionIndex)) & universe;
      const nextExpr = bitmaskToCanonicalExpr(nextMask, prev.mode);
      return {
        ...prev,
        activeMask: nextMask,
        exprInput: nextExpr,
        errorTh: null,
        activePresetId: null,
      };
    });
  };

  const handleRegionKeyDown = (e: ReactKeyboardEvent<SVGElement>, regionIndex: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleRegion(regionIndex);
    }
  };

  const handleCountChange = (bits: string, rawVal: string) => {
    const parsed = rawVal.trim() === '' ? 0 : Math.floor(Number(rawVal));
    const safeVal = Number.isFinite(parsed) && parsed >= 0 ? Math.min(9999, parsed) : 0;
    setState((prev) => {
      if (prev.mode === 2) {
        return { ...prev, counts2: { ...prev.counts2, [bits]: safeVal } };
      }
      return { ...prev, counts3: { ...prev.counts3, [bits]: safeVal } };
    });
  };

  const insertSymbol = (symbol: string) => {
    const input = inputRef.current;
    const isBinary = symbol === '∪' || symbol === '∩' || symbol === '-' || symbol === '△';
    const insertion = isBinary ? ` ${symbol} ` : symbol;

    if (input && input.selectionStart !== null && input.selectionEnd !== null) {
      const start = input.selectionStart;
      const end = input.selectionEnd;
      const next = state.exprInput.slice(0, start) + insertion + state.exprInput.slice(end);
      applyExpression(next);
      return;
    }
    applyExpression(`${state.exprInput}${insertion}`);
  };

  const handleSelectPreset = (presetId: string) => {
    setState(makeStateForPreset(presetId));
  };

  const handleReset = () => {
    setState(makeStateForPreset(undefined));
  };

  const symbolButtons =
    state.mode === 2
      ? ['A', 'B', '∪', '∩', '-', "'", '△', '(', ')', '∅', 'U']
      : ['A', 'B', 'C', '∪', '∩', '-', "'", '△', '(', ')', '∅', 'U'];

  const formulaLatex = `S = ${setExprToLatex(canonicalExpr)},\\quad n(S) = ${cardinality}`;
  const ControlsHeading = compact ? 'h4' : 'h3';

  const toolbar = (
    <div className="lab-segmented" role="group" aria-label="เลือกจำนวนเซตในแผนภาพเวนน์">
      <button
        type="button"
        className="lab-segmented__btn"
        data-testid="lab-sets-mode-2"
        aria-pressed={state.mode === 2}
        onClick={() => handleModeSwitch(2)}
      >
        โหมด 2 เซต (A, B)
      </button>
      <button
        type="button"
        className="lab-segmented__btn"
        data-testid="lab-sets-mode-3"
        aria-pressed={state.mode === 3}
        onClick={() => handleModeSwitch(3)}
      >
        โหมด 3 เซต (A, B, C)
      </button>
    </div>
  );

  const canvas = (
    <div className="lab-canvas-frame">
      <div className="lab-canvas-frame__header">
        <span className="lab-canvas-frame__caption">
          แผนภาพเวนน์ {state.mode} เซต (คลิกหรือกด Enter/Space ที่แต่ละบริเวณเพื่อแรเงา)
        </span>
        <Badge variant="cobalt" size="sm">
          n(U) = {ieSummary.nU}
        </Badge>
      </div>

      <svg
        className="lab-svg"
        viewBox={layout.viewBox}
        role="group"
        aria-label={`แผนภาพเวนน์ ${state.mode} เซต แรเงาบริเวณ ${canonicalExpr} มีสมาชิก ${cardinality} ตัว`}
      >
        {/* Outer Universe Full-Canvas Visual Fill (clickable anywhere outside circles; interactive button below) */}
        {layout.regions
          .filter((region) => region.index === 0)
          .map((region) => {
            const isActive = (state.activeMask & (1 << region.index)) !== 0;
            return (
              <path
                key={`${region.bits}-fill`}
                d={region.pathD}
                fillRule="evenodd"
                className={isActive ? 'lab-venn-region lab-venn-region--active' : 'lab-venn-region'}
                aria-hidden="true"
                onClick={() => toggleRegion(region.index)}
              />
            );
          })}

        {/* Interactive Inner Atomic Regions (strictly non-overlapping exact circular-arc polygons) */}
        {layout.regions
          .filter((region) => region.index !== 0)
          .map((region) => {
            const isActive = (state.activeMask & (1 << region.index)) !== 0;
            return (
              <path
                key={region.bits}
                d={region.pathD}
                fillRule="evenodd"
                className="lab-venn-region"
                data-testid={`lab-sets-region-${region.bits}`}
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
                aria-label={`บริเวณ ${region.bits}: ${region.ariaLabelTh}`}
                onClick={() => toggleRegion(region.index)}
                onKeyDown={(e) => handleRegionKeyDown(e, region.index)}
              />
            );
          })}

        {/* Universe Frame & Circle Outlines (pointer-events: none) */}
        <rect
          className="lab-venn-universe-box"
          x={layout.universeRect.x}
          y={layout.universeRect.y}
          width={layout.universeRect.width}
          height={layout.universeRect.height}
          rx={6}
        />
        {layout.circles.map((c) => (
          <circle
            key={c.id}
            className="lab-venn-circle-outline"
            cx={c.cx}
            cy={c.cy}
            r={c.r}
          />
        ))}

        {/* Unoccluded Interactive Hit-Target Button for Outer Universe Region (00 / 000) */}
        {layout.regions
          .filter((region) => region.index === 0)
          .map((region) => {
            const isActive = (state.activeMask & (1 << region.index)) !== 0;
            return (
              <rect
                key={region.bits}
                x={346}
                y={294}
                width={76}
                height={48}
                rx={8}
                className="lab-venn-outer-hit"
                data-testid={`lab-sets-region-${region.bits}`}
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
                aria-label={`บริเวณ ${region.bits}: ${region.ariaLabelTh}`}
                onClick={() => toggleRegion(region.index)}
                onKeyDown={(e) => handleRegionKeyDown(e, region.index)}
              />
            );
          })}

        {/* Set Titles */}
        <text className="lab-venn-set-title" x={layout.universeLabel.x} y={layout.universeLabel.y}>
          U
        </text>
        {layout.circles.map((c) => (
          <text
            key={`lbl-${c.id}`}
            className="lab-venn-set-title"
            x={c.labelX}
            y={c.labelY}
            textAnchor="middle"
          >
            {c.id}
          </text>
        ))}

        {/* Region Member Counts & Bit Labels at Verified Interior Centroids */}
        {layout.regions.map((region) => {
          const count = counts[region.bits] ?? 0;
          const textX = region.index === 0 ? 384 : region.labelX;
          const countY = region.index === 0 ? 315 : region.labelY;
          const bitsY = region.index === 0 ? 329 : region.labelY + 13;
          return (
            <g key={`cnt-${region.bits}`} pointerEvents="none">
              <text
                className="lab-venn-count-text"
                x={textX}
                y={countY}
                textAnchor="middle"
              >
                {count}
              </text>
              <text
                className="lab-venn-bits-sub"
                x={textX}
                y={bitsY}
                textAnchor="middle"
              >
                {region.bits}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="lab-alert lab-alert--success">
        <strong>ตรวจสอบกฎของเดอมอร์แกน ({state.mode} เซต):</strong>{' '}
        <MathFormula latex="(A \cup B)' = A' \cap B'" /> ({deMorganUnionEq ? 'สมมูลกัน ✓' : 'ไม่สมมูล'}) ·{' '}
        <MathFormula latex="(A \cap B)' = A' \cup B'" /> ({deMorganInterEq ? 'สมมูลกัน ✓' : 'ไม่สมมูล'})
      </div>
    </div>
  );

  const controls = (
    <div className="lab-controls-panel">
      <ControlsHeading className="lab-controls-panel__heading">นิพจน์เซตและจำนวนสมาชิก</ControlsHeading>

      <div className="lab-control-field">
        <label htmlFor="sets-expr-input" className="lab-control-field__label">
          นิพจน์เซต (รองรับ ∪, ∩, -, &apos;, △, ∅, U หรือ |, &amp;, \, ^)
        </label>
        <input
          ref={inputRef}
          id="sets-expr-input"
          type="text"
          className="lab-input lab-input--mono"
          data-testid="lab-sets-expr-input"
          aria-label="นิพจน์เซต (เช่น A ∪ B, (A ∪ B)', A - (B ∪ C))"
          aria-invalid={Boolean(state.errorTh)}
          aria-describedby={state.errorTh ? 'sets-expr-error' : undefined}
          value={state.exprInput}
          onChange={(e) => applyExpression(e.target.value)}
          placeholder="เช่น (A ∪ B)' หรือ A - (B ∪ C)"
        />
      </div>

      {state.errorTh ? (
        <div
          id="sets-expr-error"
          role="alert"
          className="lab-alert lab-alert--error"
          data-testid="lab-sets-error"
        >
          {state.errorTh}
        </div>
      ) : null}

      <div className="lab-quick-row" role="group" aria-label="แป้นสัญลักษณ์เซต">
        {symbolButtons.map((sym) => (
          <button
            key={sym}
            type="button"
            className="lab-quick-btn"
            aria-label={`แทรกสัญลักษณ์ ${sym}`}
            onClick={() => insertSymbol(sym)}
          >
            {sym}
          </button>
        ))}
      </div>

      <div className="lab-control-field">
        <span className="lab-shell__section-label">จำนวนสมาชิกในแต่ละบริเวณย่อย (แก้ไขได้)</span>
        <div className="lab-counts-grid">
          {layout.regions.map((region) => (
            <div key={`input-${region.bits}`} className="lab-count-cell">
              <label htmlFor={`sets-count-${region.bits}`} className="lab-count-cell__label">
                [{region.bits}] {regionLabels[region.bits]}
              </label>
              <input
                id={`sets-count-${region.bits}`}
                type="number"
                className="lab-input lab-input--mono"
                data-testid={`lab-sets-count-${region.bits}`}
                min={0}
                max={9999}
                step={1}
                aria-label={`จำนวนสมาชิกบริเวณ ${region.bits}`}
                value={counts[region.bits] ?? 0}
                onChange={(e) => handleCountChange(region.bits, e.target.value)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const readouts = (
    <dl className="lab-readouts" aria-label="ผลลัพธ์การดำเนินการเซตและหลักการเพิ่มเข้า-ตัดออก">
      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">จำนวนสมาชิกส่วนที่แรเงา n(S)</dt>
        <dd
          className="lab-metric-item__value lab-metric-item__value--accent"
          data-testid="lab-sets-output-cardinality"
        >
          {cardinality}
        </dd>
        <dd className="lab-metric-item__sub">
          จากทั้งหมด n(U) = {ieSummary.nU}
        </dd>
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">บิตมาสก์บริเวณที่แรเงา</dt>
        <dd
          className="lab-metric-item__value"
          data-testid="lab-sets-output-bitmask"
          data-bitmask={bitmaskHex}
          data-active-regions={activeBits.join(',')}
        >
          {bitmaskText}
        </dd>
        <dd className="lab-metric-item__sub">รูปย่อ: {canonicalExpr}</dd>
      </div>

      <div className="lab-metric-item lab-metric-item--wide">
        <dt className="lab-metric-item__label">ตรวจสอบสูตรหลักการเพิ่มเข้า-ตัดออก (Inclusion-Exclusion)</dt>
        <dd
          className="lab-metric-item__value lab-metric-item__value--emerald"
          data-testid="lab-sets-output-inclusion-exclusion"
        >
          {ieSummary.plainEquation}
        </dd>
        <dd className="lab-metric-item__sub">
          <MathFormula latex={ieSummary.formulaLatex} /> ·{' '}
          <Badge variant={ieSummary.verified ? 'emerald' : 'crimson'} size="sm">
            {ieSummary.verified ? 'สูตรตรงกับผลรวมแผนภาพ ✓' : 'ไม่ตรงกัน'}
          </Badge>
        </dd>
      </div>
    </dl>
  );

  const liveSummaryTh = `โหมด ${state.mode} เซต นิพจน์ ${canonicalExpr} บิตมาสก์ ${bitmaskText} จำนวนสมาชิก ${cardinality}`;

  return (
    <InteractiveLabShell
      labId="lab-sets"
      titleTh="ห้องทดลองเซตและแผนภาพเวนน์ (Venn Diagram)"
      subtitleTh="พิมพ์นิพจน์เซตหรือคลิกแรเงาแต่ละบริเวณย่อยเพื่อตรวจสอบกฎเดอมอร์แกนและสูตรการนับ"
      gradeLabel="ม.4"
      trackLabel="A-Level คณิต 1 & 2"
      presets={LAB_PRESETS_BY_ID['lab-sets']}
      activePresetId={state.activePresetId}
      onSelectPreset={handleSelectPreset}
      onReset={handleReset}
      formulaLatex={formulaLatex}
      toolbar={toolbar}
      canvas={canvas}
      controls={controls}
      readouts={readouts}
      footerNote={
        <Callout variant="tip" title="ทริคทำโจทย์เซต A-Level (เช่น TCAS68 ข้อ 29)">
          เมื่อโจทย์ให้ข้อมูลส่วนร่วมหลายเซต เช่น <MathFormula latex="n(A \cap B), n(A \cap C), n(A \cap B \cap C)" /> ให้เริ่มเติมตัวเลขจาก{' '}
          <strong>บริเวณตรงกลางในสุด</strong> (<MathFormula latex="A \cap B \cap C" />) แล้วค่อยลบออกทีละชั้นเพื่อหาบริเวณเฉพาะด้านนอก
        </Callout>
      }
      liveSummaryTh={liveSummaryTh}
      compact={compact}
    />
  );
}
