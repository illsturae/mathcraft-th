import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { InteractiveLabProps } from '../../../types';
import { Badge } from '../../../components/ui/Badge';
import { Callout } from '../../../components/ui/Callout';
import { Tabs } from '../../../components/ui/Tabs';
import type { TabItem } from '../../../components/ui/Tabs';
import { MathFormula } from '../../../components/math/MathFormula';
import { InteractiveLabShell } from '../InteractiveLabShell';
import {
  CALCULUS_FUNCTIONS,
  LAB_PRESETS_BY_ID,
  clampRange,
  clampZero,
  clipLineToBox,
  computeDerivativeAnalysis,
  computeIntegralAnalysis,
  createPlotTransform,
  fmtNum,
  pointsToSvgPath,
  sampleCalculusCurve,
} from './labMath';
import type { CalculusFnId, RiemannRule } from './labMath';
import { useSvgDrag } from './svgDrag';

type CalculusTab = 'derivative' | 'integral';

interface CalculusState {
  tab: CalculusTab;
  fnId: CalculusFnId;
  x0: number;
  h: number;
  a: number;
  b: number;
  n: number;
  rule: RiemannRule;
  activePresetId: string | null;
}

const PRESET_CONFIGS: Record<string, Partial<CalculusState>> = {
  'cubic-tangent': {
    tab: 'derivative',
    fnId: 'cubic',
    x0: 2,
    h: 0.5,
  },
  'critical-point': {
    tab: 'derivative',
    fnId: 'cubic',
    x0: 1,
    h: 0.5,
  },
  'quad-integral': {
    tab: 'integral',
    fnId: 'quadratic',
    a: 0,
    b: 3,
    n: 4,
    rule: 'midpoint',
  },
  'signed-area': {
    tab: 'integral',
    fnId: 'cubic',
    a: -1,
    b: 2,
    n: 20,
    rule: 'midpoint',
  },
};

const SVG_W = 560;
const SVG_H = 380;
const SVG_VIEWBOX = { minX: 0, minY: 0, width: SVG_W, height: SVG_H };
const X_MIN = -4;
const X_MAX = 4.5;
const X_TICKS = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
const QUICK_H_VALUES = [1, 0.5, 0.1, 0.01, 0] as const;
const QUICK_N_VALUES = [4, 10, 50, 100] as const;

const FN_OPTIONS: CalculusFnId[] = ['cubic', 'quadratic', 'parabola-shift', 'sine', 'cubic-pos'];

function buildInitialState(initialPresetId?: string): CalculusState {
  const base: CalculusState = {
    tab: 'derivative',
    fnId: 'cubic',
    x0: 2,
    h: 0.5,
    a: 0,
    b: 3,
    n: 4,
    rule: 'midpoint',
    activePresetId: 'cubic-tangent',
  };
  if (initialPresetId && Object.prototype.hasOwnProperty.call(PRESET_CONFIGS, initialPresetId)) {
    return { ...base, ...PRESET_CONFIGS[initialPresetId], activePresetId: initialPresetId };
  }
  return base;
}

/**
 * Lab 3: Calculus Derivative & Definite Integral Lab (`lab-calculus`, F11).
 * Tab 1: Draggable x₀, secant h → 0 convergence to exact tangent line, h = 0 guard.
 * Tab 2: Left/Right/Midpoint/Trapezoid Riemann sums (n ∈ [1, 100]) vs exact signed & geometric area.
 */
export function CalculusLab({ initialPresetId, compact = false }: InteractiveLabProps) {
  const [state, setState] = useState<CalculusState>(() => buildInitialState(initialPresetId));
  const derivSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (initialPresetId && Object.prototype.hasOwnProperty.call(PRESET_CONFIGS, initialPresetId)) {
      setState((prev) => ({
        ...prev,
        ...PRESET_CONFIGS[initialPresetId],
        activePresetId: initialPresetId,
      }));
    }
  }, [initialPresetId]);

  const fnDef = CALCULUS_FUNCTIONS[state.fnId];

  const deriv = useMemo(
    () => computeDerivativeAnalysis(state.fnId, state.x0, state.h),
    [state.fnId, state.x0, state.h],
  );

  const integ = useMemo(
    () => computeIntegralAnalysis(state.fnId, state.a, state.b, state.n, state.rule),
    [state.fnId, state.a, state.b, state.n, state.rule],
  );

  const [yMin, yMax] = useMemo<[number, number]>(() => {
    const [baseMin, baseMax] = fnDef.yRange;
    if (state.tab !== 'integral') {
      return [baseMin, baseMax];
    }
    let lo = baseMin;
    let hi = baseMax;
    for (const s of integ.slices) {
      const vals = [s.sampleY, s.yLeft, s.yRight];
      for (const v of vals) {
        if (Number.isFinite(v)) {
          if (v < lo) lo = v;
          if (v > hi) hi = v;
        }
      }
    }
    const pad = Math.max(1, (hi - lo) * 0.12);
    const nextMin = lo < baseMin ? Math.floor(lo - pad) : baseMin;
    const nextMax = hi > baseMax ? Math.ceil(hi + pad) : baseMax;
    return [nextMin, nextMax];
  }, [fnDef.yRange, state.tab, integ.slices]);

  const plot = useMemo(
    () => createPlotTransform(SVG_W, SVG_H, X_MIN, X_MAX, yMin, yMax),
    [yMin, yMax],
  );

  const curvePath = useMemo(() => {
    const pts = sampleCalculusCurve(state.fnId, X_MIN, X_MAX, yMin, yMax, 180);
    return pointsToSvgPath(pts, plot);
  }, [state.fnId, yMin, yMax, plot]);

  const yTicks = useMemo(() => {
    const span = yMax - yMin;
    const step = span > 24 ? 5 : span > 12 ? 3 : span > 10 ? 2 : 1;
    const list: number[] = [];
    const start = Math.ceil(yMin / step) * step;
    for (let y = start; y <= yMax; y += step) {
      list.push(clampZero(y));
    }
    return list;
  }, [yMin, yMax]);

  const x0Drag = useSvgDrag({
    svgRef: derivSvgRef,
    viewBox: SVG_VIEWBOX,
    disabled: state.tab !== 'derivative',
    onDrag: (pt, event) => {
      const step = event.shiftKey ? 0.05 : 0.1;
      const rawX = clampRange(plot.toMathX(pt.x), -3, 3);
      const snapped = clampZero(Math.round(rawX / step) * step);
      setState((prev) => ({ ...prev, x0: snapped, activePresetId: null }));
    },
  });

  const handleX0KeyDown = (e: ReactKeyboardEvent<SVGGElement>) => {
    const step = e.shiftKey ? 0.05 : 0.1;
    let nextX = state.x0;
    let handled = true;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        nextX += step;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        nextX -= step;
        break;
      case 'Home':
        nextX = 0;
        break;
      case 'End':
        nextX = 3;
        break;
      default:
        handled = false;
    }
    if (handled) {
      e.preventDefault();
      setState((prev) => ({
        ...prev,
        x0: clampZero(clampRange(Number(nextX.toFixed(2)), -3, 3)),
        activePresetId: null,
      }));
    }
  };

  const handleSelectPreset = (presetId: string) => {
    if (!Object.prototype.hasOwnProperty.call(PRESET_CONFIGS, presetId)) return;
    setState((prev) => ({
      ...prev,
      ...PRESET_CONFIGS[presetId],
      activePresetId: presetId,
    }));
  };

  const handleReset = () => {
    setState(buildInitialState('cubic-tangent'));
  };

  const handleFnChange = (nextFnId: CalculusFnId) => {
    const nextDef = CALCULUS_FUNCTIONS[nextFnId];
    setState((prev) => ({
      ...prev,
      fnId: nextFnId,
      x0: nextDef.defaultX0,
      a: nextDef.defaultA,
      b: nextDef.defaultB,
      activePresetId: null,
    }));
  };

  // Clipped tangent line: y - (m x + c) = 0  <=>  m x - y + c = 0
  const tangentSegment = useMemo(
    () => clipLineToBox(deriv.tangentSlope, -1, deriv.tangentIntercept, X_MIN, X_MAX, yMin, yMax),
    [deriv.tangentSlope, deriv.tangentIntercept, yMin, yMax],
  );

  // Clipped secant line when h !== 0
  const secantSegment = useMemo(() => {
    if (!deriv.secantDefined || deriv.secantSlope === null) return null;
    const secIntercept = deriv.y0 - deriv.secantSlope * deriv.x0;
    return clipLineToBox(deriv.secantSlope, -1, secIntercept, X_MIN, X_MAX, yMin, yMax);
  }, [deriv.secantDefined, deriv.secantSlope, deriv.y0, deriv.x0, yMin, yMax]);

  const originX = plot.toSvgX(0);
  const originY = plot.toSvgY(0);
  const ControlsHeading = compact ? 'h4' : 'h3';

  const formulaLatex =
    state.tab === 'derivative'
      ? `f(x) = ${fnDef.fLatex},\\quad f'(x) = ${fnDef.dfLatex},\\quad f'(${fmtNum(deriv.x0, 2)}) = ${fmtNum(deriv.tangentSlope, 4)}`
      : `\\int_{${fmtNum(integ.a, 2)}}^{${fmtNum(integ.b, 2)}} \\left(${fnDef.fLatex}\\right)\\,dx = ${fmtNum(integ.exactSigned, 4)}`;

  const formulaSecondary =
    state.tab === 'derivative' ? (
      <span>
        สมการเส้นสัมผัสที่ <MathFormula latex={`x_0 = ${fmtNum(deriv.x0, 2)}`} /> คือ{' '}
        <MathFormula latex={deriv.tangentLatex} />
      </span>
    ) : (
      <span>
        ปฏิยานุพันธ์: <MathFormula latex={`F(x) = ${fnDef.FLatex}`} /> · พื้นที่เรขาคณิต{' '}
        <MathFormula
          latex={`\\int_{${fmtNum(Math.min(integ.a, integ.b), 2)}}^{${fmtNum(Math.max(integ.a, integ.b), 2)}} |f(x)|\\,dx = ${fmtNum(integ.geometricArea, 4)}`}
        />
      </span>
    );

  // Shared function selector mounted ONCE above Tabs (strict count === 1)
  const toolbar = (
    <div className="lab-control-field" style={{ flex: '1 1 260px', maxWidth: '380px' }}>
      <label htmlFor="calc-fn-select" className="lab-control-field__label">
        เลือกฟังก์ชัน f(x)
      </label>
      <select
        id="calc-fn-select"
        className="lab-select"
        data-testid="lab-calculus-fn-select"
        aria-label="เลือกฟังก์ชัน f(x)"
        value={state.fnId}
        onChange={(e) => handleFnChange(e.target.value as CalculusFnId)}
      >
        {FN_OPTIONS.map((id) => (
          <option key={id} value={id}>
            {CALCULUS_FUNCTIONS[id].labelTh}
          </option>
        ))}
      </select>
    </div>
  );

  const monotoneBadgeVariant =
    deriv.monotoneStatus === 'increasing'
      ? 'emerald'
      : deriv.monotoneStatus === 'decreasing'
        ? 'amber'
        : 'cobalt';

  const derivativeTabContent = (
    <div className="editorial-stack">
      <div className="lab-shell__workspace">
        <div className="lab-shell__canvas-col">
          <div className="lab-canvas-frame">
            <div className="lab-canvas-frame__header">
              <span className="lab-canvas-frame__caption">เส้นสัมผัส vs เส้นตัดโค้ง (h → 0)</span>
              <div className="lab-legend" aria-hidden="true">
                <span className="lab-legend__item">
                  <span className="lab-legend__swatch lab-legend__swatch--c1" />
                  f(x)
                </span>
                <span className="lab-legend__item">
                  <span className="lab-legend__swatch lab-legend__swatch--c2" />
                  เส้นสัมผัส
                </span>
                <span className="lab-legend__item">
                  <span className="lab-legend__swatch lab-legend__swatch--c3" />
                  เส้นตัดโค้ง
                </span>
              </div>
            </div>

            <svg
              ref={derivSvgRef}
              className="lab-svg"
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              role="group"
              aria-label={`กราฟอนุพันธ์ของ ${fnDef.labelTh} ที่ x0 = ${fmtNum(deriv.x0, 2)}`}
            >
              {/* Grid */}
              {X_TICKS.map((tx) => (
                <line
                  key={`dx-${tx}`}
                  className="lab-svg-grid-line"
                  x1={plot.toSvgX(tx)}
                  y1={plot.pad.top}
                  x2={plot.toSvgX(tx)}
                  y2={SVG_H - plot.pad.bottom}
                />
              ))}
              {yTicks.map((ty) => (
                <line
                  key={`dy-${ty}`}
                  className="lab-svg-grid-line"
                  x1={plot.pad.left}
                  y1={plot.toSvgY(ty)}
                  x2={SVG_W - plot.pad.right}
                  y2={plot.toSvgY(ty)}
                />
              ))}

              {/* Axes */}
              <line
                className="lab-svg-axis-line"
                x1={plot.pad.left}
                y1={originY}
                x2={SVG_W - plot.pad.right}
                y2={originY}
              />
              <line
                className="lab-svg-axis-line"
                x1={originX}
                y1={plot.pad.top}
                x2={originX}
                y2={SVG_H - plot.pad.bottom}
              />

              {/* Axis Ticks */}
              {X_TICKS.filter((t) => t !== 0).map((tx) => (
                <text
                  key={`dxt-${tx}`}
                  className="lab-svg-tick"
                  x={plot.toSvgX(tx)}
                  y={Math.min(SVG_H - 10, originY + 15)}
                  textAnchor="middle"
                >
                  {tx}
                </text>
              ))}
              {yTicks
                .filter((t) => t !== 0)
                .map((ty) => (
                  <text
                    key={`dyt-${ty}`}
                    className="lab-svg-tick"
                    x={originX - 8}
                    y={plot.toSvgY(ty) + 4}
                    textAnchor="end"
                  >
                    {ty}
                  </text>
                ))}

              {/* Function Curve */}
              {curvePath ? <path className="lab-svg-curve-1" d={curvePath} /> : null}

              {/* Tangent Line */}
              {tangentSegment ? (
                <line
                  className="lab-svg-curve-2"
                  x1={plot.toSvgX(tangentSegment[0].x)}
                  y1={plot.toSvgY(tangentSegment[0].y)}
                  x2={plot.toSvgX(tangentSegment[1].x)}
                  y2={plot.toSvgY(tangentSegment[1].y)}
                />
              ) : null}

              {/* Secant Line & Second Point */}
              {secantSegment && deriv.secantPoint ? (
                <g>
                  <line
                    className="lab-svg-curve-3"
                    strokeDasharray="6 4"
                    x1={plot.toSvgX(secantSegment[0].x)}
                    y1={plot.toSvgY(secantSegment[0].y)}
                    x2={plot.toSvgX(secantSegment[1].x)}
                    y2={plot.toSvgY(secantSegment[1].y)}
                  />
                  {deriv.secantPoint.x >= X_MIN &&
                  deriv.secantPoint.x <= X_MAX &&
                  deriv.secantPoint.y >= yMin &&
                  deriv.secantPoint.y <= yMax ? (
                    <circle
                      cx={plot.toSvgX(deriv.secantPoint.x)}
                      cy={plot.toSvgY(deriv.secantPoint.y)}
                      r={5.5}
                      fill="var(--graph-curve-3)"
                      stroke="var(--bg-surface)"
                      strokeWidth={2}
                    />
                  ) : null}
                </g>
              ) : null}

              {/* Draggable x₀ Point Handle */}
              <g
                className="lab-svg-handle"
                data-testid="lab-calculus-x0-handle"
                tabIndex={0}
                role="slider"
                aria-label="ลากจุดสัมผัส x₀ บนเส้นโค้ง"
                aria-valuemin={-3}
                aria-valuemax={3}
                aria-valuenow={clampRange(state.x0, -3, 3)}
                aria-valuetext={`x₀ เท่ากับ ${fmtNum(deriv.x0, 2)}, f(x₀) เท่ากับ ${fmtNum(deriv.y0, 2)}`}
                onKeyDown={handleX0KeyDown}
                {...x0Drag}
              >
                <circle
                  className="lab-svg-handle__hit"
                  cx={plot.toSvgX(deriv.x0)}
                  cy={plot.toSvgY(clampRange(deriv.y0, yMin, yMax))}
                  r={24}
                />
                <circle
                  className="lab-svg-handle__focus"
                  cx={plot.toSvgX(deriv.x0)}
                  cy={plot.toSvgY(clampRange(deriv.y0, yMin, yMax))}
                  r={13}
                />
                <circle
                  className="lab-svg-handle__dot lab-svg-handle__dot--emerald"
                  cx={plot.toSvgX(deriv.x0)}
                  cy={plot.toSvgY(clampRange(deriv.y0, yMin, yMax))}
                  r={7.5}
                />
              </g>
            </svg>

            <p className="lab-canvas-hint">
              ลากจุดสัมผัสสีเขียวตามเส้นโค้ง หรือปรับระยะห่าง h เข้าใกล้ 0 เพื่อดูความชันเส้นตัดโค้งลู่เข้าสู่ f′(x₀)
            </p>
          </div>
        </div>

        <div className="lab-shell__controls-col">
          <div className="lab-controls-panel">
            <ControlsHeading className="lab-controls-panel__heading">พารามิเตอร์อนุพันธ์</ControlsHeading>

            <div className="lab-control-field">
              <div className="lab-control-field__top">
                <label htmlFor="calc-x0-slider" className="lab-control-field__label">
                  ตำแหน่ง x₀
                </label>
                <span className="lab-control-field__value">
                  x₀ = {fmtNum(deriv.x0, 2)}, f(x₀) = {fmtNum(deriv.y0, 2)}
                </span>
              </div>
              <input
                id="calc-x0-slider"
                type="range"
                className="lab-slider"
                data-testid="lab-calculus-x0-slider"
                min={-3}
                max={3}
                step={0.1}
                value={state.x0}
                aria-label="ตำแหน่ง x₀"
                aria-valuemin={-3}
                aria-valuemax={3}
                aria-valuenow={clampRange(state.x0, -3, 3)}
                aria-valuetext={`ตำแหน่ง x₀ เท่ากับ ${fmtNum(deriv.x0, 2)}`}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    x0: clampZero(Number(e.target.value)),
                    activePresetId: null,
                  }))
                }
              />
            </div>

            <div className="lab-control-field">
              <div className="lab-control-field__top">
                <label htmlFor="calc-h-slider" className="lab-control-field__label">
                  ระยะห่างเส้นตัดโค้ง h (ลู่เข้าใกล้ 0)
                </label>
                <span className="lab-control-field__value">h = {fmtNum(deriv.h, 2)}</span>
              </div>
              <input
                id="calc-h-slider"
                type="range"
                className="lab-slider"
                data-testid="lab-calculus-h-slider"
                min={-2}
                max={2}
                step={0.01}
                value={state.h}
                aria-label="ระยะห่าง h"
                aria-valuemin={-2}
                aria-valuemax={2}
                aria-valuenow={clampRange(state.h, -2, 2)}
                aria-valuetext={`ระยะห่าง h เท่ากับ ${fmtNum(deriv.h, 2)}`}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    h: clampZero(Number(e.target.value)),
                    activePresetId: null,
                  }))
                }
              />
              <div className="lab-quick-row" role="group" aria-label="ปุ่มลัดระยะห่าง h">
                {QUICK_H_VALUES.map((hv) => (
                  <button
                    key={hv}
                    type="button"
                    className="lab-quick-btn"
                    aria-pressed={Math.abs(state.h - hv) < 1e-6}
                    onClick={() => setState((prev) => ({ ...prev, h: hv, activePresetId: null }))}
                  >
                    h = {hv}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Badge variant={monotoneBadgeVariant} size="md">
                {deriv.monotoneLabelTh}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <dl className="lab-readouts" aria-label="ผลลัพธ์ความชันและสมการเส้นสัมผัส">
        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ความชันแม่นตรง f′(x₀)</dt>
          <dd
            className="lab-metric-item__value lab-metric-item__value--emerald"
            data-testid="lab-calculus-output-slope-exact"
          >
            {fmtNum(deriv.tangentSlope, 6)}
          </dd>
          <dd className="lab-metric-item__sub">{deriv.monotoneLabelTh}</dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ความชันเส้นตัดโค้ง (Secant)</dt>
          <dd className="lab-metric-item__value" data-testid="lab-calculus-output-slope-secant">
            {deriv.secantDefined && deriv.secantSlope !== null
              ? fmtNum(deriv.secantSlope, 6)
              : 'เส้นสัมผัสพอดี (h = 0)'}
          </dd>
          <dd className="lab-metric-item__sub">
            {deriv.secantDefined ? `(f(x₀+h) - f(x₀)) / h` : 'ไม่หารด้วย 0 — แสดงเส้นสัมผัสล้วน'}
          </dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">สมการเส้นสัมผัส</dt>
          <dd
            className="lab-metric-item__value lab-metric-item__value--accent"
            data-testid="lab-calculus-output-tangent-eq"
          >
            {deriv.tangentLatex}
          </dd>
          <dd className="lab-metric-item__sub">
            <MathFormula latex={deriv.tangentLatex} />
          </dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ความคลาดเคลื่อน |m_sec - f′(x₀)|</dt>
          <dd className="lab-metric-item__value" data-testid="lab-calculus-output-error">
            {fmtNum(deriv.slopeError, 6)}
          </dd>
          <dd className="lab-metric-item__sub">ลดเข้าใกล้ 0 เมื่อ h → 0</dd>
        </div>
      </dl>
    </div>
  );

  const integralTabContent = (
    <div className="editorial-stack">
      <div className="lab-shell__workspace">
        <div className="lab-shell__canvas-col">
          <div className="lab-canvas-frame">
            <div className="lab-canvas-frame__header">
              <span className="lab-canvas-frame__caption">
                ผลบวกรีมันน์ ({state.n} ช่วงย่อย) บน [{fmtNum(integ.a, 2)}, {fmtNum(integ.b, 2)}]
              </span>
              <div className="lab-legend" aria-hidden="true">
                <span className="lab-legend__item">
                  <span className="lab-legend__swatch lab-legend__swatch--c4" />
                  พื้นที่เหนือแกน x (+)
                </span>
                <span className="lab-legend__item">
                  <span className="lab-legend__swatch lab-legend__swatch--c3" />
                  พื้นที่ใต้แกน x (-)
                </span>
              </div>
            </div>

            <svg
              className="lab-svg"
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              role="img"
              aria-label={`กราฟผลบวกรีมันน์ของ ${fnDef.labelTh} บนช่วง [${fmtNum(integ.a, 2)}, ${fmtNum(integ.b, 2)}]`}
            >
              {/* Grid */}
              {X_TICKS.map((tx) => (
                <line
                  key={`ix-${tx}`}
                  className="lab-svg-grid-line"
                  x1={plot.toSvgX(tx)}
                  y1={plot.pad.top}
                  x2={plot.toSvgX(tx)}
                  y2={SVG_H - plot.pad.bottom}
                />
              ))}
              {yTicks.map((ty) => (
                <line
                  key={`iy-${ty}`}
                  className="lab-svg-grid-line"
                  x1={plot.pad.left}
                  y1={plot.toSvgY(ty)}
                  x2={SVG_W - plot.pad.right}
                  y2={plot.toSvgY(ty)}
                />
              ))}

              {/* Riemann Rectangles or Trapezoids */}
              {integ.slices.map((s, idx) => {
                const x1 = plot.toSvgX(s.xLeft);
                const x2 = plot.toSvgX(s.xRight);
                const cls = s.isPositive ? 'lab-svg-riemann-pos' : 'lab-svg-riemann-neg';
                if (state.rule === 'trapezoid') {
                  const y0Svg = originY;
                  const yLSvg = plot.toSvgY(clampRange(s.yLeft, yMin, yMax));
                  const yRSvg = plot.toSvgY(clampRange(s.yRight, yMin, yMax));
                  const pts = `${x1.toFixed(2)},${y0Svg.toFixed(2)} ${x1.toFixed(2)},${yLSvg.toFixed(2)} ${x2.toFixed(2)},${yRSvg.toFixed(2)} ${x2.toFixed(2)},${y0Svg.toFixed(2)}`;
                  return <polygon key={`trap-${idx}`} className={cls} points={pts} />;
                }
                const yValSvg = plot.toSvgY(clampRange(s.sampleY, yMin, yMax));
                const rectY = Math.min(originY, yValSvg);
                const rectH = Math.abs(originY - yValSvg);
                return (
                  <rect
                    key={`rect-${idx}`}
                    className={cls}
                    x={x1}
                    y={rectY}
                    width={Math.max(0.5, x2 - x1)}
                    height={rectH}
                  />
                );
              })}

              {/* Axes */}
              <line
                className="lab-svg-axis-line"
                x1={plot.pad.left}
                y1={originY}
                x2={SVG_W - plot.pad.right}
                y2={originY}
              />
              <line
                className="lab-svg-axis-line"
                x1={originX}
                y1={plot.pad.top}
                x2={originX}
                y2={SVG_H - plot.pad.bottom}
              />

              {/* Bounds a and b */}
              <line
                className="lab-svg-dashed-axis"
                x1={plot.toSvgX(integ.a)}
                y1={plot.pad.top}
                x2={plot.toSvgX(integ.a)}
                y2={SVG_H - plot.pad.bottom}
              />
              <line
                className="lab-svg-dashed-axis"
                x1={plot.toSvgX(integ.b)}
                y1={plot.pad.top}
                x2={plot.toSvgX(integ.b)}
                y2={SVG_H - plot.pad.bottom}
              />

              {/* Axis Ticks */}
              {X_TICKS.filter((t) => t !== 0).map((tx) => (
                <text
                  key={`ixt-${tx}`}
                  className="lab-svg-tick"
                  x={plot.toSvgX(tx)}
                  y={Math.min(SVG_H - 10, originY + 15)}
                  textAnchor="middle"
                >
                  {tx}
                </text>
              ))}
              {yTicks
                .filter((t) => t !== 0)
                .map((ty) => (
                  <text
                    key={`iyt-${ty}`}
                    className="lab-svg-tick"
                    x={originX - 8}
                    y={plot.toSvgY(ty) + 4}
                    textAnchor="end"
                  >
                    {ty}
                  </text>
                ))}

              {/* Function Curve on Top */}
              {curvePath ? <path className="lab-svg-curve-1" d={curvePath} /> : null}
            </svg>
          </div>
        </div>

        <div className="lab-shell__controls-col">
          <div className="lab-controls-panel">
            <ControlsHeading className="lab-controls-panel__heading">พารามิเตอร์ปริพันธ์จำกัดเขต</ControlsHeading>

            {integ.reversedBounds ? (
              <div className="lab-alert lab-alert--warning" role="status">
                <strong>ขอบเขตกลับด้าน (a &gt; b):</strong> ค่าปริพันธ์จำกัดเขตจะกลับเครื่องหมายตามสมบัติ{' '}
                ∫ₐᵇ f(x)dx = -∫ᵇₐ f(x)dx
              </div>
            ) : null}

            {integ.degenerateBounds ? (
              <div className="lab-alert lab-alert--info" role="status">
                <strong>ขอบเขตเท่ากัน (a = b):</strong> ปริพันธ์จำกัดเขตและพื้นที่เท่ากับ 0
              </div>
            ) : null}

            <div className="lab-controls-grid lab-controls-grid--responsive">
              <div className="lab-control-field">
                <div className="lab-control-field__top">
                  <label htmlFor="calc-a-slider" className="lab-control-field__label">
                    ขอบเขตล่าง a
                  </label>
                  <span className="lab-control-field__value">{fmtNum(state.a, 2)}</span>
                </div>
                <input
                  id="calc-a-slider"
                  type="range"
                  className="lab-slider"
                  data-testid="lab-calculus-a-slider"
                  min={-3}
                  max={4}
                  step={0.25}
                  value={state.a}
                  aria-label="ขอบเขตล่าง a"
                  aria-valuemin={-3}
                  aria-valuemax={4}
                  aria-valuenow={clampRange(state.a, -3, 4)}
                  aria-valuetext={`ขอบเขตล่าง a เท่ากับ ${fmtNum(state.a, 2)}`}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      a: clampZero(Number(e.target.value)),
                      activePresetId: null,
                    }))
                  }
                />
              </div>

              <div className="lab-control-field">
                <div className="lab-control-field__top">
                  <label htmlFor="calc-b-slider" className="lab-control-field__label">
                    ขอบเขตบน b
                  </label>
                  <span className="lab-control-field__value">{fmtNum(state.b, 2)}</span>
                </div>
                <input
                  id="calc-b-slider"
                  type="range"
                  className="lab-slider"
                  data-testid="lab-calculus-b-slider"
                  min={-3}
                  max={4}
                  step={0.25}
                  value={state.b}
                  aria-label="ขอบเขตบน b"
                  aria-valuemin={-3}
                  aria-valuemax={4}
                  aria-valuenow={clampRange(state.b, -3, 4)}
                  aria-valuetext={`ขอบเขตบน b เท่ากับ ${fmtNum(state.b, 2)}`}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      b: clampZero(Number(e.target.value)),
                      activePresetId: null,
                    }))
                  }
                />
              </div>

              <div className="lab-control-field">
                <div className="lab-control-field__top">
                  <label htmlFor="calc-n-slider" className="lab-control-field__label">
                    จำนวนช่วงย่อย n
                  </label>
                  <span className="lab-control-field__value">n = {state.n}</span>
                </div>
                <input
                  id="calc-n-slider"
                  type="range"
                  className="lab-slider"
                  data-testid="lab-calculus-n-slider"
                  min={1}
                  max={100}
                  step={1}
                  value={state.n}
                  aria-label="จำนวนช่วงย่อย n"
                  aria-valuemin={1}
                  aria-valuemax={100}
                  aria-valuenow={clampRange(state.n, 1, 100)}
                  aria-valuetext={`จำนวนช่วงย่อย n เท่ากับ ${state.n} ช่วง`}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      n: Math.round(Number(e.target.value)),
                      activePresetId: null,
                    }))
                  }
                />
                <div className="lab-quick-row" role="group" aria-label="ปุ่มลัดจำนวนช่วงย่อย n">
                  {QUICK_N_VALUES.map((nv) => (
                    <button
                      key={nv}
                      type="button"
                      className="lab-quick-btn"
                      aria-pressed={state.n === nv}
                      onClick={() => setState((prev) => ({ ...prev, n: nv, activePresetId: null }))}
                    >
                      n = {nv}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lab-control-field">
                <label htmlFor="calc-rule-select" className="lab-control-field__label">
                  วิธีประมาณผลบวกรีมันน์
                </label>
                <select
                  id="calc-rule-select"
                  className="lab-select"
                  data-testid="lab-calculus-rule-select"
                  aria-label="วิธีประมาณผลบวกรีมันน์"
                  value={state.rule}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      rule: e.target.value as RiemannRule,
                      activePresetId: null,
                    }))
                  }
                >
                  <option value="left">ปลายซ้าย (Left Riemann)</option>
                  <option value="right">ปลายขวา (Right Riemann)</option>
                  <option value="midpoint">จุดกึ่งกลาง (Midpoint)</option>
                  <option value="trapezoid">สี่เหลี่ยมคางหมู (Trapezoid)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <dl className="lab-readouts" aria-label="ผลลัพธ์ปริพันธ์จำกัดเขตและผลบวกรีมันน์">
        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ผลบวกรีมันน์ (R_n)</dt>
          <dd
            className="lab-metric-item__value lab-metric-item__value--accent"
            data-testid="lab-calculus-output-riemann"
          >
            {fmtNum(integ.riemannSum, 6)}
          </dd>
          <dd className="lab-metric-item__sub">
            n = {integ.n} · วิธี {state.rule}
          </dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ปริพันธ์มีเครื่องหมาย (F(b) - F(a))</dt>
          <dd
            className="lab-metric-item__value lab-metric-item__value--emerald"
            data-testid="lab-calculus-output-exact-integral"
          >
            {fmtNum(integ.exactSigned, 6)}
          </dd>
          <dd className="lab-metric-item__sub">พื้นที่เหนือแกนเป็นบวก ใต้แกนเป็นลบ</dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">พื้นที่เรขาคณิต ∫|f(x)|dx</dt>
          <dd className="lab-metric-item__value" data-testid="lab-calculus-output-geometric-area">
            {fmtNum(integ.geometricArea, 6)}
          </dd>
          <dd className="lab-metric-item__sub">รวมขนาดพื้นที่ทุกช่วงแบบไม่หักล้างกัน</dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ความคลาดเคลื่อน |R_n - I|</dt>
          <dd className="lab-metric-item__value" data-testid="lab-calculus-output-error">
            {fmtNum(integ.approximationError, 6)}
          </dd>
          <dd className="lab-metric-item__sub">ยิ่งเพิ่ม n ยิ่งลู่เข้าสู่ค่าแม่นตรง</dd>
        </div>
      </dl>
    </div>
  );

  const tabItems: TabItem[] = [
    {
      id: 'derivative',
      label: 'โหมดอนุพันธ์และเส้นสัมผัส',
      testId: 'lab-calculus-tab-derivative',
      content: derivativeTabContent,
    },
    {
      id: 'integral',
      label: 'โหมดปริพันธ์จำกัดเขตและพื้นที่',
      testId: 'lab-calculus-tab-integral',
      content: integralTabContent,
    },
  ];

  const liveSummaryTh =
    state.tab === 'derivative'
      ? `โหมดอนุพันธ์ ที่ x0 = ${fmtNum(deriv.x0, 2)} ความชันแม่นตรง ${fmtNum(deriv.tangentSlope, 4)} เส้นสัมผัส ${deriv.tangentLatex}`
      : `โหมดปริพันธ์ ช่วง ${fmtNum(integ.a, 2)} ถึง ${fmtNum(integ.b, 2)} ผลบวกรีมันน์ ${fmtNum(integ.riemannSum, 4)} ปริพันธ์แม่นตรง ${fmtNum(integ.exactSigned, 4)} พื้นที่เรขาคณิต ${fmtNum(integ.geometricArea, 4)}`;

  return (
    <InteractiveLabShell
      labId="lab-calculus"
      titleTh="ห้องทดลองแคลคูลัส: อนุพันธ์และปริพันธ์จำกัดเขต"
      subtitleTh="สังเกตเส้นตัดโค้งลู่เข้าเส้นสัมผัสเมื่อ h → 0 และผลบวกรีมันน์ลู่เข้าสู่ปริพันธ์จำกัดเขต"
      gradeLabel="ม.6"
      trackLabel="A-Level คณิต 1"
      presets={LAB_PRESETS_BY_ID['lab-calculus']}
      activePresetId={state.activePresetId}
      onSelectPreset={handleSelectPreset}
      onReset={handleReset}
      formulaLatex={formulaLatex}
      formulaSecondary={formulaSecondary}
      toolbar={toolbar}
      body={
        <Tabs
          items={tabItems}
          activeId={state.tab}
          onChange={(id) =>
            setState((prev) => ({ ...prev, tab: id as CalculusTab, activePresetId: null }))
          }
          ariaLabel="เลือกโหมดห้องทดลองแคลคูลัส"
          keepMounted={false}
        />
      }
      footerNote={
        <Callout variant="tip" title="ข้อควรระวังเรื่องพื้นที่ใต้กราฟในข้อสอบ A-Level">
          หากโจทย์ถาม <strong>พื้นที่ปิดล้อมด้วยเส้นโค้งและแกน x</strong> ต้องแยกช่วงที่จุดตัดแกน x แล้วนำค่าสัมบูรณ์มาบวกกัน (<MathFormula latex="\int |f(x)|\,dx" />)
          เพราะค่าปริพันธ์จำกัดเขตปกติ <MathFormula latex="\int_a^b f(x)\,dx" /> จะนำพื้นที่ใต้แกน x มาหักลบ!
        </Callout>
      }
      liveSummaryTh={liveSummaryTh}
      compact={compact}
    />
  );
}
