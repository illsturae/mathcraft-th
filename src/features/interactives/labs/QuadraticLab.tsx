import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { InteractiveLabProps } from '../../../types';
import { Badge } from '../../../components/ui/Badge';
import { Callout } from '../../../components/ui/Callout';
import { MathFormula } from '../../../components/math/MathFormula';
import { InteractiveLabShell } from '../InteractiveLabShell';
import {
  LAB_PRESETS_BY_ID,
  analyzeQuadratic,
  clampRange,
  clampZero,
  createPlotTransform,
  fmtNum,
  formatPoint,
  pointsToSvgPath,
  sampleQuadraticCurve,
  vertexToStandard,
} from './labMath';
import { useSvgDrag } from './svgDrag';

type QuadraticMode = 'standard' | 'vertex';

interface QuadraticState {
  mode: QuadraticMode;
  a: number;
  b: number;
  c: number;
  probeX: number;
  activePresetId: string | null;
}

const PRESET_CONFIGS: Record<string, Omit<QuadraticState, 'activePresetId'>> = {
  'two-roots': { mode: 'standard', a: 1, b: -4, c: 3, probeX: 0 },
  'double-root': { mode: 'standard', a: -2, b: 4, c: -2, probeX: 0 },
  'no-real-roots': { mode: 'standard', a: 1, b: 2, c: 5, probeX: 0 },
  'linear-degenerate': { mode: 'standard', a: 0, b: 2, c: -4, probeX: 0 },
};

const SVG_WIDTH = 560;
const SVG_HEIGHT = 400;
const SVG_VIEWBOX = { minX: 0, minY: 0, width: SVG_WIDTH, height: SVG_HEIGHT };
const X_MIN = -10;
const X_MAX = 10;
const Y_MIN = -10;
const Y_MAX = 10;
const GRID_TICKS = [-8, -6, -4, -2, 0, 2, 4, 6, 8];

function normalizePresetId(presetId?: string): string | null {
  if (!presetId) return null;
  if (presetId === 'two-real-roots') return 'two-roots';
  if (Object.prototype.hasOwnProperty.call(PRESET_CONFIGS, presetId)) {
    return presetId;
  }
  return null;
}

function buildInitialState(initialPresetId?: string): QuadraticState {
  const resolved = normalizePresetId(initialPresetId) ?? 'two-roots';
  return { ...PRESET_CONFIGS[resolved], activePresetId: resolved };
}

/**
 * Lab 1: Quadratic & Parabola Explorer (`lab-quadratic`, F09).
 * Bi-directional standard ↔ vertex form synchronization, draggable SVG vertex handle,
 * discriminant/root classification, domain/range, coordinate probe, and degenerate a = 0 safety.
 */
export function QuadraticLab({ initialPresetId, compact = false }: InteractiveLabProps) {
  const [state, setState] = useState<QuadraticState>(() => buildInitialState(initialPresetId));
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const resolved = normalizePresetId(initialPresetId);
    if (resolved) {
      setState({ ...PRESET_CONFIGS[resolved], activePresetId: resolved });
    }
  }, [initialPresetId]);

  const analysis = useMemo(
    () => analyzeQuadratic(state.a, state.b, state.c, state.probeX),
    [state.a, state.b, state.c, state.probeX],
  );

  const plot = useMemo(
    () => createPlotTransform(SVG_WIDTH, SVG_HEIGHT, X_MIN, X_MAX, Y_MIN, Y_MAX),
    [],
  );

  const curvePath = useMemo(() => {
    const pts = sampleQuadraticCurve(state.a, state.b, state.c, X_MIN, X_MAX, Y_MIN, Y_MAX, 160);
    return pointsToSvgPath(pts, plot);
  }, [state.a, state.b, state.c, plot]);

  const handleSelectPreset = (presetId: string) => {
    const resolved = normalizePresetId(presetId);
    if (!resolved) return;
    setState({ ...PRESET_CONFIGS[resolved], activePresetId: resolved });
  };

  const handleReset = () => {
    setState({ ...PRESET_CONFIGS['two-roots'], activePresetId: 'two-roots' });
  };

  const updateStandard = (patch: Partial<Pick<QuadraticState, 'a' | 'b' | 'c'>>) => {
    setState((prev) => ({
      ...prev,
      ...patch,
      activePresetId: null,
    }));
  };

  const updateVertex = (nextH: number, nextK: number, nextA = state.a) => {
    const aClean = clampZero(nextA);
    if (aClean === 0) return;
    const hClamped = clampRange(clampZero(nextH), -6, 6);
    const kClamped = clampRange(clampZero(nextK), -8, 8);
    const std = vertexToStandard(aClean, hClamped, kClamped);
    setState((prev) => ({
      ...prev,
      a: std.a,
      b: std.b,
      c: std.c,
      activePresetId: null,
    }));
  };

  const handleSliderA = (val: number) => {
    const aClean = clampZero(val);
    if (state.mode === 'vertex' && aClean !== 0 && analysis.vertex) {
      updateVertex(analysis.vertex.h, analysis.vertex.k, aClean);
    } else {
      updateStandard({ a: aClean });
    }
  };

  const vertexDrag = useSvgDrag({
    svgRef,
    viewBox: SVG_VIEWBOX,
    disabled: analysis.vertex === null,
    onDrag: (pt, event) => {
      if (state.a === 0) return;
      const step = event.shiftKey ? 0.1 : 0.5;
      const rawH = plot.toMathX(pt.x);
      const rawK = plot.toMathY(pt.y);
      const snappedH = Math.round(rawH / step) * step;
      const snappedK = Math.round(rawK / step) * step;
      updateVertex(snappedH, snappedK, state.a);
    },
  });

  const handleVertexKeyDown = (e: ReactKeyboardEvent<SVGGElement>) => {
    if (!analysis.vertex) return;
    const step = e.shiftKey ? 0.1 : 0.5;
    let nextH = analysis.vertex.h;
    let nextK = analysis.vertex.k;
    let handled = true;

    switch (e.key) {
      case 'ArrowLeft':
        nextH -= step;
        break;
      case 'ArrowRight':
        nextH += step;
        break;
      case 'ArrowUp':
        nextK += step;
        break;
      case 'ArrowDown':
        nextK -= step;
        break;
      case 'Home':
        nextH = 0;
        nextK = 0;
        break;
      case 'End':
        nextH = 6;
        break;
      default:
        handled = false;
    }

    if (handled) {
      e.preventDefault();
      updateVertex(nextH, nextK, state.a);
    }
  };

  const currentH = analysis.vertex ? analysis.vertex.h : 0;
  const currentK = analysis.vertex ? analysis.vertex.k : 0;

  const vertexOutputText = analysis.vertex
    ? formatPoint({ x: analysis.vertex.h, y: analysis.vertex.k }, 2)
    : analysis.kind === 'linear'
      ? 'ไม่มีจุดยอด (สมการเชิงเส้น)'
      : 'ไม่มีจุดยอด (ฟังก์ชันคงตัว)';

  const discriminantOutputText =
    analysis.discriminant !== null
      ? fmtNum(analysis.discriminant, 2)
      : analysis.kind === 'linear'
        ? 'ไม่ใช้กับสมการเชิงเส้น'
        : 'ไม่ใช้กับฟังก์ชันคงตัว';

  const discriminantBadge =
    analysis.discriminant === null
      ? { variant: 'amber' as const, text: analysis.openingTh }
      : analysis.discriminant > 0
        ? { variant: 'emerald' as const, text: 'Δ > 0 : รากจริง 2 ค่าต่างกัน' }
        : analysis.discriminant === 0
          ? { variant: 'cobalt' as const, text: 'Δ = 0 : รากจริงซ้ำ 1 ค่า' }
          : { variant: 'crimson' as const, text: 'Δ < 0 : ไม่มีรากจริง (รากเชิงซ้อน)' };

  const originX = plot.toSvgX(0);
  const originY = plot.toSvgY(0);
  const probeInPlot =
    analysis.probe.y >= Y_MIN - 0.5 &&
    analysis.probe.y <= Y_MAX + 0.5 &&
    analysis.probe.x >= X_MIN &&
    analysis.probe.x <= X_MAX;

  const controlsHeadingTag = compact ? 'h4' : 'h3';
  const ControlsHeading = controlsHeadingTag;

  const toolbar = (
    <div className="lab-segmented" role="group" aria-label="เลือกรูปแบบสมการกำลังสอง">
      <button
        type="button"
        className="lab-segmented__btn"
        data-testid="lab-quadratic-mode-standard"
        aria-pressed={state.mode === 'standard'}
        onClick={() => setState((prev) => ({ ...prev, mode: 'standard' }))}
      >
        รูปแบบมาตรฐาน (ax² + bx + c)
      </button>
      <button
        type="button"
        className="lab-segmented__btn"
        data-testid="lab-quadratic-mode-vertex"
        aria-pressed={state.mode === 'vertex'}
        onClick={() => setState((prev) => ({ ...prev, mode: 'vertex' }))}
      >
        รูปแบบจุดยอด a(x - h)² + k
      </button>
    </div>
  );

  const canvas = (
    <div className="lab-canvas-frame">
      <div className="lab-canvas-frame__header">
        <span className="lab-canvas-frame__caption">กราฟพาราโบลาบนระนาบพิกัดฉาก [-10, 10]</span>
        <div className="lab-legend" aria-hidden="true">
          <span className="lab-legend__item">
            <span className="lab-legend__swatch lab-legend__swatch--c1" />
            f(x)
          </span>
          <span className="lab-legend__item">
            <span className="lab-legend__swatch lab-legend__swatch--dashed" />
            แกนสมมาตร
          </span>
          <span className="lab-legend__item">
            <span className="lab-legend__swatch lab-legend__swatch--c2" />
            รากจริง
          </span>
          <span className="lab-legend__item">
            <span className="lab-legend__swatch lab-legend__swatch--c3" />
            จุดสำรวจ
          </span>
        </div>
      </div>

      <svg
        ref={svgRef}
        className="lab-svg"
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        role="group"
        aria-label={`กราฟฟังก์ชัน ${analysis.standardLatex}`}
      >
        {/* Coordinate Grid */}
        {GRID_TICKS.map((t) => (
          <g key={`grid-${t}`}>
            <line
              className="lab-svg-grid-line"
              x1={plot.toSvgX(t)}
              y1={plot.pad.top}
              x2={plot.toSvgX(t)}
              y2={SVG_HEIGHT - plot.pad.bottom}
            />
            <line
              className="lab-svg-grid-line"
              x1={plot.pad.left}
              y1={plot.toSvgY(t)}
              x2={SVG_WIDTH - plot.pad.right}
              y2={plot.toSvgY(t)}
            />
          </g>
        ))}

        {/* Coordinate Axes */}
        <line
          className="lab-svg-axis-line"
          x1={plot.pad.left}
          y1={originY}
          x2={SVG_WIDTH - plot.pad.right}
          y2={originY}
        />
        <line
          className="lab-svg-axis-line"
          x1={originX}
          y1={plot.pad.top}
          x2={originX}
          y2={SVG_HEIGHT - plot.pad.bottom}
        />

        {/* Tick Labels */}
        {GRID_TICKS.filter((t) => t !== 0).map((t) => (
          <g key={`tick-${t}`}>
            <text
              className="lab-svg-tick"
              x={plot.toSvgX(t)}
              y={originY + 15}
              textAnchor="middle"
            >
              {t}
            </text>
            <text
              className="lab-svg-tick"
              x={originX - 8}
              y={plot.toSvgY(t) + 4}
              textAnchor="end"
            >
              {t}
            </text>
          </g>
        ))}
        <text className="lab-svg-axis-label" x={SVG_WIDTH - plot.pad.right - 2} y={originY - 8} textAnchor="end">
          x
        </text>
        <text className="lab-svg-axis-label" x={originX + 10} y={plot.pad.top + 12}>
          y
        </text>

        {/* Axis of Symmetry */}
        {analysis.axisOfSymmetry !== null &&
        analysis.axisOfSymmetry >= X_MIN &&
        analysis.axisOfSymmetry <= X_MAX ? (
          <line
            className="lab-svg-dashed-axis"
            x1={plot.toSvgX(analysis.axisOfSymmetry)}
            y1={plot.pad.top}
            x2={plot.toSvgX(analysis.axisOfSymmetry)}
            y2={SVG_HEIGHT - plot.pad.bottom}
          />
        ) : null}

        {/* Parabola / Degenerate Line Curve */}
        {curvePath ? <path className="lab-svg-curve-1" d={curvePath} /> : null}

        {/* Real Roots Markers */}
        {analysis.realRoots
          .filter((r) => r >= X_MIN && r <= X_MAX)
          .map((r, idx) => (
            <g key={`root-${idx}`}>
              <circle
                cx={plot.toSvgX(r)}
                cy={originY}
                r={5.5}
                fill="var(--graph-curve-2)"
                stroke="var(--bg-surface)"
                strokeWidth={2}
              />
              <text
                className="lab-svg-point-label"
                x={plot.toSvgX(r)}
                y={originY - 11}
                textAnchor="middle"
              >
                ({fmtNum(r, 2)}, 0)
              </text>
            </g>
          ))}

        {/* Y-Intercept Marker */}
        {analysis.yIntercept.y >= Y_MIN && analysis.yIntercept.y <= Y_MAX ? (
          <circle
            cx={originX}
            cy={plot.toSvgY(analysis.yIntercept.y)}
            r={4.5}
            fill="var(--graph-curve-4)"
            stroke="var(--bg-surface)"
            strokeWidth={1.8}
          />
        ) : null}

        {/* Coordinate Probe */}
        {probeInPlot ? (
          <g>
            <line
              className="lab-svg-dashed-axis"
              x1={plot.toSvgX(analysis.probe.x)}
              y1={originY}
              x2={plot.toSvgX(analysis.probe.x)}
              y2={plot.toSvgY(analysis.probe.y)}
            />
            <line
              className="lab-svg-dashed-axis"
              x1={originX}
              y1={plot.toSvgY(analysis.probe.y)}
              x2={plot.toSvgX(analysis.probe.x)}
              y2={plot.toSvgY(analysis.probe.y)}
            />
            <circle
              cx={plot.toSvgX(analysis.probe.x)}
              cy={plot.toSvgY(analysis.probe.y)}
              r={5.5}
              fill="var(--graph-curve-3)"
              stroke="var(--bg-surface)"
              strokeWidth={2}
            />
          </g>
        ) : null}

        {/* Draggable Vertex Handle (only when a !== 0) */}
        {analysis.vertex ? (
          <>
            <g
              className="lab-svg-handle"
              data-testid="lab-quadratic-vertex-handle"
              tabIndex={0}
              role="slider"
              aria-label="ลากจุดยอดพาราโบลา"
              aria-valuemin={-6}
              aria-valuemax={6}
              aria-valuenow={clampRange(analysis.vertex.h, -6, 6)}
              aria-valuetext={`จุดยอด (${fmtNum(analysis.vertex.h, 2)}, ${fmtNum(analysis.vertex.k, 2)})`}
              onKeyDown={handleVertexKeyDown}
              {...vertexDrag}
            >
              <circle
                className="lab-svg-handle__hit"
                cx={plot.toSvgX(clampRange(analysis.vertex.h, X_MIN, X_MAX))}
                cy={plot.toSvgY(clampRange(analysis.vertex.k, Y_MIN, Y_MAX))}
                r={24}
              />
              <circle
                className="lab-svg-handle__focus"
                cx={plot.toSvgX(clampRange(analysis.vertex.h, X_MIN, X_MAX))}
                cy={plot.toSvgY(clampRange(analysis.vertex.k, Y_MIN, Y_MAX))}
                r={13}
              />
              <circle
                className="lab-svg-handle__dot"
                cx={plot.toSvgX(clampRange(analysis.vertex.h, X_MIN, X_MAX))}
                cy={plot.toSvgY(clampRange(analysis.vertex.k, Y_MIN, Y_MAX))}
                r={7.5}
              />
            </g>
            <text
              className="lab-svg-point-label"
              x={
                plot.toSvgX(clampRange(analysis.vertex.h, X_MIN + 1.5, X_MAX - 1.5)) +
                (analysis.vertex.h > 4 ? -12 : 12)
              }
              y={
                plot.toSvgY(clampRange(analysis.vertex.k, Y_MIN + 1, Y_MAX - 1)) +
                (state.a > 0 ? 18 : -10)
              }
              textAnchor={analysis.vertex.h > 4 ? 'end' : 'start'}
              paintOrder="stroke"
              stroke="var(--bg-surface)"
              strokeWidth="4"
              style={{ pointerEvents: 'none' }}
            >
              V({fmtNum(analysis.vertex.h, 2)}, {fmtNum(analysis.vertex.k, 2)})
            </text>
          </>
        ) : null}
      </svg>

      <p className="lab-canvas-hint">
        {analysis.vertex
          ? 'ลากจุดยอดสีน้ำเงินบนกราฟ หรือกดปุ่มลูกศร (กด Shift เพื่อปรับละเอียดทีละ 0.1, Home เพื่อกลับจุดกำเนิด)'
          : 'กรณี a = 0 ฟังก์ชันลดรูปเป็นเส้นตรงหรือฟังก์ชันคงตัว จึงไม่มีจุดยอดพาราโบลา'}
      </p>
    </div>
  );

  const controls = (
    <div className="lab-controls-panel">
      <ControlsHeading className="lab-controls-panel__heading">พารามิเตอร์ฟังก์ชัน</ControlsHeading>

      {state.a === 0 ? (
        <div className="lab-alert lab-alert--warning" role="status">
          <strong>{analysis.openingTh}</strong>
          {state.mode === 'vertex'
            ? ' — รูปแบบจุดยอดต้องมี a ≠ 0 กรุณาปรับค่า a หรือสลับกลับไปใช้รูปแบบมาตรฐาน'
            : ' — เมื่อ a = 0 พจน์กำลังสองหายไป ทำให้กราฟเป็นเส้นตรงหรือค่าคงตัว'}
        </div>
      ) : null}

      <div className="lab-controls-grid lab-controls-grid--responsive">
        {/* Shared Slider a — mounted ONCE above mode-specific sliders (strict count === 1) */}
        <div className="lab-control-field">
          <div className="lab-control-field__top">
            <label htmlFor="quad-slider-a" className="lab-control-field__label">
              สัมประสิทธิ์ a (ความกว้างและทิศทาง)
            </label>
            <span className="lab-control-field__value">{fmtNum(state.a, 2)}</span>
          </div>
          <input
            id="quad-slider-a"
            type="range"
            className="lab-slider"
            data-testid="lab-quadratic-slider-a"
            min={-5}
            max={5}
            step={0.5}
            value={state.a}
            aria-label="สัมประสิทธิ์ a"
            aria-valuemin={-5}
            aria-valuemax={5}
            aria-valuenow={clampRange(state.a, -5, 5)}
            aria-valuetext={`a เท่ากับ ${fmtNum(state.a, 2)}`}
            onChange={(e) => handleSliderA(Number(e.target.value))}
          />
        </div>

        {state.mode === 'standard' ? (
          <>
            <div className="lab-control-field">
              <div className="lab-control-field__top">
                <label htmlFor="quad-slider-b" className="lab-control-field__label">
                  สัมประสิทธิ์ b
                </label>
                <span className="lab-control-field__value">{fmtNum(state.b, 2)}</span>
              </div>
              <input
                id="quad-slider-b"
                type="range"
                className="lab-slider"
                data-testid="lab-quadratic-slider-b"
                min={-10}
                max={10}
                step={0.5}
                value={clampRange(state.b, -10, 10)}
                aria-label="สัมประสิทธิ์ b"
                aria-valuemin={-10}
                aria-valuemax={10}
                aria-valuenow={clampRange(state.b, -10, 10)}
                aria-valuetext={`b เท่ากับ ${fmtNum(state.b, 2)}`}
                onChange={(e) => updateStandard({ b: Number(e.target.value) })}
              />
            </div>

            <div className="lab-control-field">
              <div className="lab-control-field__top">
                <label htmlFor="quad-slider-c" className="lab-control-field__label">
                  ค่าคงตัว c (จุดตัดแกน y)
                </label>
                <span className="lab-control-field__value">{fmtNum(state.c, 2)}</span>
              </div>
              <input
                id="quad-slider-c"
                type="range"
                className="lab-slider"
                data-testid="lab-quadratic-slider-c"
                min={-10}
                max={10}
                step={0.5}
                value={clampRange(state.c, -10, 10)}
                aria-label="ค่าคงตัว c"
                aria-valuemin={-10}
                aria-valuemax={10}
                aria-valuenow={clampRange(state.c, -10, 10)}
                aria-valuetext={`c เท่ากับ ${fmtNum(state.c, 2)}`}
                onChange={(e) => updateStandard({ c: Number(e.target.value) })}
              />
            </div>
          </>
        ) : (
          <>
            <div className="lab-control-field">
              <div className="lab-control-field__top">
                <label htmlFor="quad-slider-h" className="lab-control-field__label">
                  พิกัดจุดยอด h (เลื่อนซ้าย-ขวา)
                </label>
                <span className="lab-control-field__value">
                  {analysis.vertex ? fmtNum(currentH, 2) : '—'}
                </span>
              </div>
              <input
                id="quad-slider-h"
                type="range"
                className="lab-slider"
                data-testid="lab-quadratic-slider-h"
                min={-6}
                max={6}
                step={0.5}
                value={clampRange(currentH, -6, 6)}
                disabled={state.a === 0}
                aria-label="พิกัดจุดยอด h"
                aria-valuemin={-6}
                aria-valuemax={6}
                aria-valuenow={clampRange(currentH, -6, 6)}
                aria-valuetext={`h เท่ากับ ${fmtNum(currentH, 2)}`}
                onChange={(e) => updateVertex(Number(e.target.value), currentK)}
              />
            </div>

            <div className="lab-control-field">
              <div className="lab-control-field__top">
                <label htmlFor="quad-slider-k" className="lab-control-field__label">
                  พิกัดจุดยอด k (เลื่อนขึ้น-ลง)
                </label>
                <span className="lab-control-field__value">
                  {analysis.vertex ? fmtNum(currentK, 2) : '—'}
                </span>
              </div>
              <input
                id="quad-slider-k"
                type="range"
                className="lab-slider"
                data-testid="lab-quadratic-slider-k"
                min={-8}
                max={8}
                step={0.5}
                value={clampRange(currentK, -8, 8)}
                disabled={state.a === 0}
                aria-label="พิกัดจุดยอด k"
                aria-valuemin={-8}
                aria-valuemax={8}
                aria-valuenow={clampRange(currentK, -8, 8)}
                aria-valuetext={`k เท่ากับ ${fmtNum(currentK, 2)}`}
                onChange={(e) => updateVertex(currentH, Number(e.target.value))}
              />
            </div>
          </>
        )}

        <div className="lab-control-field">
          <div className="lab-control-field__top">
            <label htmlFor="quad-probe-x" className="lab-control-field__label">
              จุดสำรวจพิกัด x
            </label>
            <span className="lab-control-field__value">
              f({fmtNum(analysis.probe.x, 2)}) = {fmtNum(analysis.probe.y, 2)}
            </span>
          </div>
          <input
            id="quad-probe-x"
            type="range"
            className="lab-slider"
            data-testid="lab-quadratic-probe-x"
            min={-8}
            max={8}
            step={0.5}
            value={state.probeX}
            aria-label="จุดสำรวจค่า x"
            aria-valuemin={-8}
            aria-valuemax={8}
            aria-valuenow={clampRange(state.probeX, -8, 8)}
            aria-valuetext={`x เท่ากับ ${fmtNum(state.probeX, 2)}`}
            onChange={(e) => setState((prev) => ({ ...prev, probeX: Number(e.target.value) }))}
          />
        </div>
      </div>
    </div>
  );

  const readouts = (
    <dl className="lab-readouts" aria-label="ผลลัพธ์การวิเคราะห์ฟังก์ชันกำลังสอง">
      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">จุดยอด (Vertex)</dt>
        <dd className="lab-metric-item__value lab-metric-item__value--accent" data-testid="lab-quadratic-output-vertex">
          {vertexOutputText}
        </dd>
        <dd className="lab-metric-item__sub">{analysis.openingTh}</dd>
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">ดิสคริมิแนนต์ (Δ = b² - 4ac)</dt>
        <dd className="lab-metric-item__value" data-testid="lab-quadratic-output-discriminant">
          {discriminantOutputText}
        </dd>
        <dd className="lab-metric-item__sub">
          <Badge variant={discriminantBadge.variant} size="sm">
            {discriminantBadge.text}
          </Badge>
        </dd>
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">จุดตัดแกน x / รากสมการ</dt>
        <dd className="lab-metric-item__value" data-testid="lab-quadratic-output-roots">
          {analysis.rootsTextTh}
        </dd>
        <dd className="lab-metric-item__sub">
          <MathFormula latex={analysis.rootsLatex} />
        </dd>
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">เรนจ์ของฟังก์ชัน (Range)</dt>
        <dd className="lab-metric-item__value" data-testid="lab-quadratic-output-range">
          {analysis.rangeText}
        </dd>
        <dd className="lab-metric-item__sub">
          โดเมน: {analysis.domainText} · <MathFormula latex={`R_f = ${analysis.rangeLatex}`} />
        </dd>
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">แกนสมมาตร & จุดตัดแกน y</dt>
        <dd className="lab-metric-item__value" data-testid="lab-quadratic-output-axis">
          {analysis.axisOfSymmetry !== null ? `x = ${fmtNum(analysis.axisOfSymmetry, 2)}` : 'ไม่มี'}
        </dd>
        <dd className="lab-metric-item__sub" data-testid="lab-quadratic-output-y-intercept">
          จุดตัดแกน y: (0, {fmtNum(analysis.yIntercept.y, 2)})
        </dd>
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">ค่าที่จุดสำรวจ</dt>
        <dd className="lab-metric-item__value" data-testid="lab-quadratic-output-probe">
          f({fmtNum(analysis.probe.x, 2)}) = {fmtNum(analysis.probe.y, 2)}
        </dd>
        <dd className="lab-metric-item__sub">
          พิกัด ({fmtNum(analysis.probe.x, 2)}, {fmtNum(analysis.probe.y, 2)})
        </dd>
      </div>
    </dl>
  );

  const formulaSecondary = analysis.vertexLatex ? (
    <span>
      รูปแบบจุดยอด: <MathFormula latex={analysis.vertexLatex} />
    </span>
  ) : (
    <span>กรณีลดรูป: ไม่มีรูปแบบจุดยอดเนื่องจาก a = 0</span>
  );

  const liveSummaryTh = `ฟังก์ชันกำลังสอง จุดยอด ${vertexOutputText} ดิสคริมิแนนต์ ${discriminantOutputText} รากสมการ ${analysis.rootsTextTh} เรนจ์ ${analysis.rangeText}`;

  return (
    <InteractiveLabShell
      labId="lab-quadratic"
      titleTh="ห้องทดลองฟังก์ชันกำลังสองและพาราโบลา"
      subtitleTh="เชื่อมโยงรูปแบบมาตรฐานกับรูปแบบจุดยอดแบบเรียลไทม์ พร้อมลากจุดยอดและตรวจสอบดิสคริมิแนนต์"
      gradeLabel="ม.4"
      trackLabel="A-Level คณิต 1 & 2"
      presets={LAB_PRESETS_BY_ID['lab-quadratic']}
      activePresetId={state.activePresetId}
      onSelectPreset={handleSelectPreset}
      onReset={handleReset}
      formulaLatex={analysis.standardLatex}
      formulaSecondary={formulaSecondary}
      toolbar={toolbar}
      canvas={canvas}
      controls={controls}
      readouts={readouts}
      footerNote={
        <Callout variant="tip" title="ทริคทำข้อสอบ A-Level">
          จัดรูปกำลังสองสมบูรณ์เป็น <MathFormula latex="f(x) = a(x-h)^2 + k" /> จะอ่านจุดยอด{' '}
          <MathFormula latex="(h, k)" /> และค่าสูงสุด/ต่ำสุดได้ทันที โดย{' '}
          <MathFormula latex="h = -\frac{b}{2a}" /> และตรวจสอบจำนวนจุดตัดแกน x จาก{' '}
          <MathFormula latex="\Delta = b^2 - 4ac" />
        </Callout>
      }
      liveSummaryTh={liveSummaryTh}
      compact={compact}
    />
  );
}
