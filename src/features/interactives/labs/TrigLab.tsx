import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { InteractiveLabProps } from '../../../types';
import { Badge } from '../../../components/ui/Badge';
import { Callout } from '../../../components/ui/Callout';
import { MathFormula } from '../../../components/math/MathFormula';
import { InteractiveLabShell } from '../InteractiveLabShell';
import {
  LAB_PRESETS_BY_ID,
  TRIG_SPECIAL_ANGLES,
  clampRange,
  clampZero,
  createPlotTransform,
  degToExactRadPlain,
  evaluateTrig,
  fmtFixed,
  fmtNum,
  generateTanBranches,
  sampleTrigWave,
  snapToSpecialAngle,
} from './labMath';
import { useSvgDrag } from './svgDrag';

interface TrigState {
  angleDeg: number;
  snapEnabled: boolean;
  unit: 'deg' | 'rad';
  showSin: boolean;
  showCos: boolean;
  showTan: boolean;
  activePresetId: string | null;
}

const PRESET_CONFIGS: Record<string, Partial<TrigState> & { angleDeg: number }> = {
  'q1-30': { angleDeg: 30, showSin: true, showCos: true, showTan: false },
  'asymptote-90': { angleDeg: 90, showSin: true, showCos: true, showTan: true },
  'q2-135': { angleDeg: 135, showSin: true, showCos: true, showTan: false },
  'axis-180': { angleDeg: 180, showSin: true, showCos: true, showTan: false },
};

const CIRCLE_SIZE = 320;
const CIRCLE_VIEWBOX = { minX: 0, minY: 0, width: CIRCLE_SIZE, height: CIRCLE_SIZE };
const CIRCLE_CX = 160;
const CIRCLE_CY = 160;
const CIRCLE_R = 110;

const WAVE_W = 440;
const WAVE_H = 320;
const WAVE_MIN_DEG = -360;
const WAVE_MAX_DEG = 360;
const WAVE_DEG_TICKS = [-360, -270, -180, -90, 0, 90, 180, 270, 360];

function formatTrigReadout(val: number, exactPlain: string | null): string {
  const dec = fmtFixed(val, 4);
  if (!exactPlain || exactPlain === '0' || exactPlain === '1' || exactPlain === '-1') {
    return dec;
  }
  return `${dec} (${exactPlain})`;
}

function buildInitialState(initialPresetId?: string): TrigState {
  const base: TrigState = {
    angleDeg: 30,
    snapEnabled: true,
    unit: 'deg',
    showSin: true,
    showCos: true,
    showTan: false,
    activePresetId: 'q1-30',
  };
  if (initialPresetId && Object.prototype.hasOwnProperty.call(PRESET_CONFIGS, initialPresetId)) {
    return { ...base, ...PRESET_CONFIGS[initialPresetId], activePresetId: initialPresetId };
  }
  return base;
}

/**
 * Lab 2: Unit Circle & Synchronized Trig Wave Lab (`lab-trig`, F10).
 * Links a draggable unit circle point with sin/cos/tan wave plots, exact 17-angle KaTeX values,
 * ASTC quadrant helper, signed-zero clamping, and clean analytical tan asymptotes.
 */
export function TrigLab({ initialPresetId, compact = false }: InteractiveLabProps) {
  const [state, setState] = useState<TrigState>(() => buildInitialState(initialPresetId));
  const circleSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (initialPresetId && Object.prototype.hasOwnProperty.call(PRESET_CONFIGS, initialPresetId)) {
      setState((prev) => ({
        ...prev,
        ...PRESET_CONFIGS[initialPresetId],
        activePresetId: initialPresetId,
      }));
    }
  }, [initialPresetId]);

  const evalTrig = useMemo(() => evaluateTrig(state.angleDeg), [state.angleDeg]);

  const yLimit = state.showTan ? 4 : 1.5;
  const wavePlot = useMemo(
    () =>
      createPlotTransform(WAVE_W, WAVE_H, WAVE_MIN_DEG, WAVE_MAX_DEG, -yLimit, yLimit, {
        top: 22,
        right: 20,
        bottom: 34,
        left: 36,
      }),
    [yLimit],
  );

  const sinPath = useMemo(() => {
    const pts = sampleTrigWave('sin', WAVE_MIN_DEG, WAVE_MAX_DEG, 180);
    return pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${wavePlot.toSvgX(p.deg).toFixed(2)} ${wavePlot.toSvgY(p.y).toFixed(2)}`)
      .join(' ');
  }, [wavePlot]);

  const cosPath = useMemo(() => {
    const pts = sampleTrigWave('cos', WAVE_MIN_DEG, WAVE_MAX_DEG, 180);
    return pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${wavePlot.toSvgX(p.deg).toFixed(2)} ${wavePlot.toSvgY(p.y).toFixed(2)}`)
      .join(' ');
  }, [wavePlot]);

  const tanGeom = useMemo(() => generateTanBranches(WAVE_MIN_DEG, WAVE_MAX_DEG, 4, 48), []);

  const setAngle = (rawDeg: number, presetId: string | null = null) => {
    const clamped = clampRange(clampZero(Math.round(rawDeg)), -360, 360);
    setState((prev) => ({ ...prev, angleDeg: clamped, activePresetId: presetId }));
  };

  const circleDrag = useSvgDrag({
    svgRef: circleSvgRef,
    viewBox: CIRCLE_VIEWBOX,
    onDrag: (pt) => {
      const dx = pt.x - CIRCLE_CX;
      const dy = CIRCLE_CY - pt.y;
      if (Math.hypot(dx, dy) < 2) return;
      let rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (rawDeg < 0) rawDeg += 360;
      const snapped = state.snapEnabled ? snapToSpecialAngle(rawDeg, 4) : Math.round(rawDeg);
      setAngle(snapped, null);
    },
  });

  const handlePointKeyDown = (e: ReactKeyboardEvent<SVGGElement>) => {
    const step = e.shiftKey ? 1 : 5;
    let nextDeg = state.angleDeg;
    let handled = true;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        nextDeg += step;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        nextDeg -= step;
        break;
      case 'PageUp':
        nextDeg += 15;
        break;
      case 'PageDown':
        nextDeg -= 15;
        break;
      case 'Home':
        nextDeg = 0;
        break;
      case 'End':
        nextDeg = 360;
        break;
      default:
        handled = false;
    }
    if (handled) {
      e.preventDefault();
      setAngle(nextDeg, null);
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
    setState(buildInitialState('q1-30'));
  };

  const px = CIRCLE_CX + CIRCLE_R * evalTrig.cos;
  const py = CIRCLE_CY - CIRCLE_R * evalTrig.sin;

  // Small angle arc on unit circle
  const arcR = 26;
  const normRad = (evalTrig.normDeg * Math.PI) / 180;
  const arcEndX = CIRCLE_CX + arcR * Math.cos(normRad);
  const arcEndY = CIRCLE_CY - arcR * Math.sin(normRad);
  const largeArc = evalTrig.normDeg > 180 ? 1 : 0;
  const arcPath =
    evalTrig.normDeg > 0
      ? `M ${CIRCLE_CX + arcR} ${CIRCLE_CY} A ${arcR} ${arcR} 0 ${largeArc} 0 ${arcEndX.toFixed(2)} ${arcEndY.toFixed(2)}`
      : '';

  const degText = `${fmtNum(evalTrig.deg, 0)}°`;
  const radText = evalTrig.radPlain
    ? `${evalTrig.radPlain} (${fmtFixed(evalTrig.rad, 4)} rad)`
    : `${fmtFixed(evalTrig.rad, 4)} rad`;
  const sinText = formatTrigReadout(evalTrig.sin, evalTrig.sinPlain);
  const cosText = formatTrigReadout(evalTrig.cos, evalTrig.cosPlain);
  const tanText = evalTrig.tanUndefined
    ? 'ไม่นิยาม (Undefined)'
    : formatTrigReadout(evalTrig.tan ?? 0, evalTrig.tanPlain);

  const formulaLatex = `\\theta = ${fmtNum(evalTrig.deg, 0)}^\\circ${evalTrig.radLatex ? ` = ${evalTrig.radLatex}` : ''},\\quad \\sin\\theta = ${evalTrig.sinLatex},\\quad \\cos\\theta = ${evalTrig.cosLatex},\\quad \\tan\\theta = ${evalTrig.tanLatex}`;

  const ControlsHeading = compact ? 'h4' : 'h3';

  const toolbar = (
    <>
      <div className="lab-quick-row">
        <button
          type="button"
          className="lab-preset-chip"
          data-testid="lab-trig-snap-toggle"
          aria-pressed={state.snapEnabled}
          aria-label="เปิดหรือปิดการดูดเข้ามุมพิเศษ"
          onClick={() => setState((prev) => ({ ...prev, snapEnabled: !prev.snapEnabled }))}
        >
          ดูดเข้ามุมพิเศษ (±4°): {state.snapEnabled ? 'เปิด' : 'ปิด'}
        </button>

        <button
          type="button"
          className="lab-preset-chip"
          data-testid="lab-trig-unit-toggle"
          aria-pressed={state.unit === 'rad'}
          aria-label="สลับหน่วยองศาและเรเดียน"
          onClick={() =>
            setState((prev) => ({ ...prev, unit: prev.unit === 'deg' ? 'rad' : 'deg' }))
          }
        >
          หน่วยแกน: {state.unit === 'deg' ? 'องศา (°)' : 'เรเดียน (rad)'}
        </button>
      </div>

      <div className="lab-checkbox-row" role="group" aria-label="เลือกกราฟคลื่นตรีโกณมิติที่แสดง">
        <label className="lab-checkbox-label">
          <input
            type="checkbox"
            data-testid="lab-trig-wave-sin"
            checked={state.showSin}
            onChange={(e) => setState((prev) => ({ ...prev, showSin: e.target.checked }))}
          />
          <span>sin x</span>
        </label>
        <label className="lab-checkbox-label">
          <input
            type="checkbox"
            data-testid="lab-trig-wave-cos"
            checked={state.showCos}
            onChange={(e) => setState((prev) => ({ ...prev, showCos: e.target.checked }))}
          />
          <span>cos x</span>
        </label>
        <label className="lab-checkbox-label">
          <input
            type="checkbox"
            data-testid="lab-trig-wave-tan"
            checked={state.showTan}
            onChange={(e) => setState((prev) => ({ ...prev, showTan: e.target.checked }))}
          />
          <span>tan x</span>
        </label>
      </div>
    </>
  );

  const canvas = (
    <div className="lab-canvas-frame">
      <div className="lab-canvas-frame__header">
        <span className="lab-canvas-frame__caption">วงกลมหนึ่งหน่วยเชื่อมโยงกราฟคลื่นตรีโกณมิติ</span>
        <div className="lab-legend" aria-hidden="true">
          <span className="lab-legend__item">
            <span className="lab-legend__swatch lab-legend__swatch--c1" />
            sin θ
          </span>
          <span className="lab-legend__item">
            <span className="lab-legend__swatch lab-legend__swatch--c2" />
            cos θ
          </span>
          <span className="lab-legend__item">
            <span className="lab-legend__swatch lab-legend__swatch--c3" />
            tan θ
          </span>
        </div>
      </div>

      <div className="lab-dual-svg">
        {/* Left SVG: Interactive Unit Circle */}
        <svg
          ref={circleSvgRef}
          className="lab-svg"
          viewBox={`0 0 ${CIRCLE_SIZE} ${CIRCLE_SIZE}`}
          role="group"
          aria-label={`วงกลมหนึ่งหน่วยที่มุม ${degText}`}
        >
          {/* Subtle ASTC Quadrant Labels */}
          <text
            className="lab-svg-tick"
            x={CIRCLE_CX + 62}
            y={CIRCLE_CY - 62}
            textAnchor="middle"
            fontWeight={evalTrig.quadrant === 'Q1' ? 700 : 400}
          >
            Q1 (All+)
          </text>
          <text
            className="lab-svg-tick"
            x={CIRCLE_CX - 62}
            y={CIRCLE_CY - 62}
            textAnchor="middle"
            fontWeight={evalTrig.quadrant === 'Q2' ? 700 : 400}
          >
            Q2 (sin+)
          </text>
          <text
            className="lab-svg-tick"
            x={CIRCLE_CX - 62}
            y={CIRCLE_CY + 72}
            textAnchor="middle"
            fontWeight={evalTrig.quadrant === 'Q3' ? 700 : 400}
          >
            Q3 (tan+)
          </text>
          <text
            className="lab-svg-tick"
            x={CIRCLE_CX + 62}
            y={CIRCLE_CY + 72}
            textAnchor="middle"
            fontWeight={evalTrig.quadrant === 'Q4' ? 700 : 400}
          >
            Q4 (cos+)
          </text>

          {/* Axes */}
          <line className="lab-svg-axis-line" x1={22} y1={CIRCLE_CY} x2={CIRCLE_SIZE - 22} y2={CIRCLE_CY} />
          <line className="lab-svg-axis-line" x1={CIRCLE_CX} y1={22} x2={CIRCLE_CX} y2={CIRCLE_SIZE - 22} />

          {/* Unit Circle */}
          <circle
            cx={CIRCLE_CX}
            cy={CIRCLE_CY}
            r={CIRCLE_R}
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth={1.8}
          />

          {/* Angle Arc */}
          {arcPath ? (
            <path d={arcPath} fill="none" stroke="var(--accent-cobalt)" strokeWidth={1.8} />
          ) : null}

          {/* Cosine horizontal leg */}
          <line
            x1={CIRCLE_CX}
            y1={CIRCLE_CY}
            x2={px}
            y2={CIRCLE_CY}
            stroke="var(--graph-curve-2)"
            strokeWidth={3}
          />

          {/* Sine vertical leg */}
          <line
            x1={px}
            y1={CIRCLE_CY}
            x2={px}
            y2={py}
            stroke="var(--graph-curve-1)"
            strokeWidth={3}
          />

          {/* Radius Vector */}
          <line
            x1={CIRCLE_CX}
            y1={CIRCLE_CY}
            x2={px}
            y2={py}
            stroke="var(--ink-primary)"
            strokeWidth={2}
          />

          {/* Axis Labels */}
          <text className="lab-svg-tick" x={CIRCLE_CX + CIRCLE_R + 12} y={CIRCLE_CY + 4}>
            1
          </text>
          <text className="lab-svg-tick" x={CIRCLE_CX - CIRCLE_R - 14} y={CIRCLE_CY + 4} textAnchor="middle">
            -1
          </text>
          <text className="lab-svg-tick" x={CIRCLE_CX + 8} y={CIRCLE_CY - CIRCLE_R - 6}>
            1
          </text>
          <text className="lab-svg-tick" x={CIRCLE_CX + 8} y={CIRCLE_CY + CIRCLE_R + 14}>
            -1
          </text>

          {/* Draggable Point Handle P(cos θ, sin θ) */}
          <g
            className="lab-svg-handle"
            data-testid="lab-trig-point-handle"
            tabIndex={0}
            role="slider"
            aria-label="จุด P บนวงกลมหนึ่งหน่วย"
            aria-valuemin={-360}
            aria-valuemax={360}
            aria-valuenow={state.angleDeg}
            aria-valuetext={`${fmtNum(state.angleDeg, 0)} องศา`}
            onKeyDown={handlePointKeyDown}
            {...circleDrag}
          >
            <circle className="lab-svg-handle__hit" cx={px} cy={py} r={22} />
            <circle className="lab-svg-handle__focus" cx={px} cy={py} r={12} />
            <circle className="lab-svg-handle__dot" cx={px} cy={py} r={7} />
          </g>
        </svg>

        {/* Right SVG: Synchronized Trig Waves */}
        <svg
          className="lab-svg"
          viewBox={`0 0 ${WAVE_W} ${WAVE_H}`}
          role="img"
          aria-label="กราฟคลื่น sin, cos และ tan สัมพันธ์กับมุมบนวงกลมหนึ่งหน่วย"
        >
          {/* Vertical Degree/Radian Gridlines */}
          {WAVE_DEG_TICKS.map((d) => (
            <g key={`wave-x-${d}`}>
              <line
                className="lab-svg-grid-line"
                x1={wavePlot.toSvgX(d)}
                y1={wavePlot.pad.top}
                x2={wavePlot.toSvgX(d)}
                y2={WAVE_H - wavePlot.pad.bottom}
              />
              {d % 180 === 0 ? (
                <text
                  className="lab-svg-tick"
                  x={wavePlot.toSvgX(d)}
                  y={WAVE_H - 12}
                  textAnchor="middle"
                >
                  {state.unit === 'deg' ? `${d}°` : (degToExactRadPlain(d) ?? `${d}°`)}
                </text>
              ) : null}
            </g>
          ))}

          {/* Horizontal Gridlines */}
          {[-1, 0, 1].map((yv) => (
            <g key={`wave-y-${yv}`}>
              <line
                className={yv === 0 ? 'lab-svg-axis-line' : 'lab-svg-grid-line'}
                x1={wavePlot.pad.left}
                y1={wavePlot.toSvgY(yv)}
                x2={WAVE_W - wavePlot.pad.right}
                y2={wavePlot.toSvgY(yv)}
              />
              <text
                className="lab-svg-tick"
                x={wavePlot.pad.left - 8}
                y={wavePlot.toSvgY(yv) + 4}
                textAnchor="end"
              >
                {yv}
              </text>
            </g>
          ))}

          {/* Y Axis at 0° */}
          <line
            className="lab-svg-axis-line"
            x1={wavePlot.toSvgX(0)}
            y1={wavePlot.pad.top}
            x2={wavePlot.toSvgX(0)}
            y2={WAVE_H - wavePlot.pad.bottom}
          />

          {/* Tan Asymptotes & Disjoint Analytical Branches */}
          {state.showTan ? (
            <g>
              {tanGeom.asymptotesDeg.map((aDeg) => (
                <line
                  key={`tan-asym-${aDeg}`}
                  className="lab-svg-asymptote"
                  data-testid={`lab-trig-asymptote-${aDeg}`}
                  x1={wavePlot.toSvgX(aDeg)}
                  y1={wavePlot.pad.top}
                  x2={wavePlot.toSvgX(aDeg)}
                  y2={WAVE_H - wavePlot.pad.bottom}
                />
              ))}
              {tanGeom.branches.map((branch, idx) => {
                const d = branch
                  .map(
                    (p, i) =>
                      `${i === 0 ? 'M' : 'L'} ${wavePlot.toSvgX(p.deg).toFixed(2)} ${wavePlot.toSvgY(p.y).toFixed(2)}`,
                  )
                  .join(' ');
                return (
                  <path
                    key={`tan-branch-${idx}`}
                    className="lab-svg-curve-3"
                    data-testid={`lab-trig-tan-branch-${idx}`}
                    d={d}
                  />
                );
              })}
            </g>
          ) : null}

          {/* Sin & Cos Curves */}
          {state.showSin ? <path className="lab-svg-curve-1" d={sinPath} /> : null}
          {state.showCos ? <path className="lab-svg-curve-2" d={cosPath} /> : null}

          {/* Synchronized Vertical Cursor */}
          <line
            className="lab-svg-dashed-axis"
            x1={wavePlot.toSvgX(state.angleDeg)}
            y1={wavePlot.pad.top}
            x2={wavePlot.toSvgX(state.angleDeg)}
            y2={WAVE_H - wavePlot.pad.bottom}
          />

          {state.showSin ? (
            <circle
              cx={wavePlot.toSvgX(state.angleDeg)}
              cy={wavePlot.toSvgY(evalTrig.sin)}
              r={5.5}
              fill="var(--graph-curve-1)"
              stroke="var(--bg-surface)"
              strokeWidth={2}
            />
          ) : null}

          {state.showCos ? (
            <circle
              cx={wavePlot.toSvgX(state.angleDeg)}
              cy={wavePlot.toSvgY(evalTrig.cos)}
              r={5.5}
              fill="var(--graph-curve-2)"
              stroke="var(--bg-surface)"
              strokeWidth={2}
            />
          ) : null}

          {state.showTan && !evalTrig.tanUndefined && evalTrig.tan !== null && Math.abs(evalTrig.tan) <= 4 ? (
            <circle
              cx={wavePlot.toSvgX(state.angleDeg)}
              cy={wavePlot.toSvgY(evalTrig.tan)}
              r={5.5}
              fill="var(--graph-curve-3)"
              stroke="var(--bg-surface)"
              strokeWidth={2}
            />
          ) : null}
        </svg>
      </div>

      <p className="lab-canvas-hint">
        ลากจุดสีน้ำเงินบนวงกลมหนึ่งหน่วย หรือใช้ปุ่มลูกศร (Shift ทีละ 1°, PageUp/Down ทีละ 15°) เพื่อดูการเปลี่ยนแปลงของคลื่นพร้อมกัน
      </p>
    </div>
  );

  const controls = (
    <div className="lab-controls-panel">
      <ControlsHeading className="lab-controls-panel__heading">ควบคุมมุม θ และมุมพิเศษ</ControlsHeading>

      <div className="lab-control-field">
        <div className="lab-control-field__top">
          <label htmlFor="trig-angle-slider" className="lab-control-field__label">
            มุม θ ({state.unit === 'deg' ? 'องศา' : 'เรเดียน'})
          </label>
          <span className="lab-control-field__value">
            {state.unit === 'deg' ? degText : radText}
          </span>
        </div>
        <input
          id="trig-angle-slider"
          type="range"
          className="lab-slider"
          data-testid="lab-trig-angle-slider"
          min={-360}
          max={360}
          step={1}
          value={state.angleDeg}
          aria-label="มุม θ (องศา)"
          aria-valuemin={-360}
          aria-valuemax={360}
          aria-valuenow={state.angleDeg}
          aria-valuetext={`${fmtNum(state.angleDeg, 0)} องศา`}
          onChange={(e) => setAngle(Number(e.target.value), null)}
        />
      </div>

      {evalTrig.tanUndefined ? (
        <div className="lab-alert lab-alert--warning" role="status">
          ที่มุม {degText} ค่า cos θ = 0 จึงทำให้ tan θ = sin θ / cos θ <strong>ไม่นิยาม</strong>{' '}
          (เส้นกำกับแนวตั้งบนกราฟ tan x)
        </div>
      ) : null}

      <div className="lab-control-field">
        <span className="lab-shell__section-label">มุมพิเศษ สสวท. (0° – 360°)</span>
        <div className="lab-quick-row" role="group" aria-label="ปุ่มเลือกมุมพิเศษ">
          {TRIG_SPECIAL_ANGLES.map((deg) => {
            const radLabel = degToExactRadPlain(deg) ?? `${deg}°`;
            return (
              <button
                key={deg}
                type="button"
                className="lab-quick-btn"
                data-testid={`lab-trig-special-${deg}`}
                aria-pressed={state.angleDeg === deg}
                aria-label={`มุม ${deg} องศา`}
                onClick={() => setAngle(deg, null)}
              >
                {state.unit === 'deg' ? `${deg}°` : radLabel}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const readouts = (
    <dl className="lab-readouts" aria-label="ค่าฟังก์ชันตรีโกณมิติและจตุภาค">
      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">มุมองศา (θ°)</dt>
        <dd className="lab-metric-item__value lab-metric-item__value--accent" data-testid="lab-trig-output-deg">
          {degText}
        </dd>
        <dd className="lab-metric-item__sub">มุมมาตรฐาน [0°, 360°): {fmtNum(evalTrig.normDeg, 0)}°</dd>
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">มุมเรเดียน (rad)</dt>
        <dd className="lab-metric-item__value" data-testid="lab-trig-output-rad">
          {radText}
        </dd>
        {evalTrig.radLatex ? (
          <dd className="lab-metric-item__sub">
            <MathFormula latex={`\\theta = ${evalTrig.radLatex}`} />
          </dd>
        ) : null}
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">sin θ (พิกัด y)</dt>
        <dd className="lab-metric-item__value" data-testid="lab-trig-output-sin">
          {sinText}
        </dd>
        <dd className="lab-metric-item__sub">
          <MathFormula latex={`\\sin\\theta = ${evalTrig.sinLatex}`} />
        </dd>
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">cos θ (พิกัด x)</dt>
        <dd className="lab-metric-item__value" data-testid="lab-trig-output-cos">
          {cosText}
        </dd>
        <dd className="lab-metric-item__sub">
          <MathFormula latex={`\\cos\\theta = ${evalTrig.cosLatex}`} />
        </dd>
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">tan θ (= sin θ / cos θ)</dt>
        <dd className="lab-metric-item__value" data-testid="lab-trig-output-tan">
          {tanText}
        </dd>
        <dd className="lab-metric-item__sub">
          <MathFormula latex={`\\tan\\theta = ${evalTrig.tanLatex}`} />
        </dd>
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">จตุภาค & กฎเครื่องหมาย ASTC</dt>
        <dd className="lab-metric-item__value" data-testid="lab-trig-output-quadrant">
          {evalTrig.quadrantLabelTh}
        </dd>
        <dd className="lab-metric-item__sub">
          <Badge variant="emerald" size="sm" data-testid="lab-trig-output-identity">
            sin²θ + cos²θ = {fmtFixed(evalTrig.identitySum, 4)}
          </Badge>
        </dd>
      </div>
    </dl>
  );

  const liveSummaryTh = `มุม ${degText} ค่า sin เท่ากับ ${sinText} ค่า cos เท่ากับ ${cosText} ค่า tan เท่ากับ ${tanText} ${evalTrig.quadrantLabelTh}`;

  return (
    <InteractiveLabShell
      labId="lab-trig"
      titleTh="ห้องทดลองวงกลมหนึ่งหน่วยและกราฟตรีโกณมิติ"
      subtitleTh="หมุนจุดบนวงกลมหนึ่งหน่วยเพื่อสังเกตความสัมพันธ์ของ sin, cos, tan, จตุภาค ASTC และเส้นกำกับ"
      gradeLabel="ม.5"
      trackLabel="A-Level คณิต 1"
      presets={LAB_PRESETS_BY_ID['lab-trig']}
      activePresetId={state.activePresetId}
      onSelectPreset={handleSelectPreset}
      onReset={handleReset}
      formulaLatex={formulaLatex}
      toolbar={toolbar}
      canvas={canvas}
      controls={controls}
      readouts={readouts}
      footerNote={
        <Callout variant="formula" title="เอกลักษณ์และหลัก ASTC">
          จุด <MathFormula latex="P(\cos\theta, \sin\theta)" /> อยู่บนวงกลม <MathFormula latex="x^2 + y^2 = 1" /> เสมอ
          จำเครื่องหมายบวกตามจตุภาคด้วย <strong>All – Sin – Tan – Cos (Q1 → Q4)</strong>
        </Callout>
      }
      liveSummaryTh={liveSummaryTh}
      compact={compact}
    />
  );
}
