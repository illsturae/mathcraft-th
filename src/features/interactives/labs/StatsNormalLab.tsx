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
  LAB_PRESETS_BY_ID,
  clampRange,
  clampZero,
  computeDescriptiveStats,
  computeNormalRegion,
  createPlotTransform,
  fmtFixed,
  fmtNum,
  normalCdf,
  normalPdf,
  parseDatasetInput,
  sampleNormalCurve,
} from './labMath';
import type { NormalRegionMode } from './labMath';
import { useSvgDrag } from './svgDrag';

type StatsTab = 'descriptive' | 'normal';

interface StatsState {
  tab: StatsTab;
  datasetText: string;
  zMode: NormalRegionMode;
  mu: number;
  sigma: number;
  z1: number;
  z2: number;
  activePresetId: string | null;
}

const DEFAULT_DATASET = '12, 15, 18, 20, 22, 24, 25, 28, 30, 62';

const PRESET_CONFIGS: Record<string, Partial<StatsState>> = {
  'with-outlier': {
    tab: 'descriptive',
    datasetText: DEFAULT_DATASET,
  },
  balanced: {
    tab: 'descriptive',
    datasetText: '10, 14, 16, 18, 20, 20, 22, 24, 26, 30',
  },
  'skewed-right': {
    tab: 'descriptive',
    datasetText: '5, 6, 7, 8, 8, 10, 14, 20, 32, 48',
  },
  'normal-95': {
    tab: 'normal',
    zMode: 'between',
    mu: 0,
    sigma: 1,
    z1: -1.96,
    z2: 1.96,
  },
};

const BOX_W = 480;
const BOX_H = 275;
const NORM_W = 560;
const NORM_H = 310;
const NORM_VIEWBOX = { minX: 0, minY: 0, width: NORM_W, height: NORM_H };
const Z_TICKS = [-3, -2, -1, 0, 1, 2, 3];

const EMPIRICAL_SHORTCUTS = [
  { label: 'z = 0', z: 0, symmetric: false },
  { label: '±1 (68.3%)', z: 1, symmetric: true },
  { label: '±1.96 (95%)', z: 1.96, symmetric: true },
  { label: '±2 (95.4%)', z: 2, symmetric: true },
  { label: '±2.58 (99%)', z: 2.58, symmetric: true },
] as const;

function buildInitialState(initialPresetId?: string): StatsState {
  const base: StatsState = {
    tab: 'descriptive',
    datasetText: DEFAULT_DATASET,
    zMode: 'left',
    mu: 0,
    sigma: 1,
    z1: 1.96,
    z2: 1.96,
    activePresetId: 'with-outlier',
  };
  if (initialPresetId && Object.prototype.hasOwnProperty.call(PRESET_CONFIGS, initialPresetId)) {
    return { ...base, ...PRESET_CONFIGS[initialPresetId], activePresetId: initialPresetId };
  }
  return base;
}

/**
 * Lab 6: IPST 2560 Statistics / Box Plot & Normal Z-Curve Lab (`lab-stats`, F14).
 * Tab 1: Editable Thai-numeral-aware dataset, IPST 2560 quartiles & mode, σ vs s (n-1),
 *        1.5·IQR outlier fences, non-outlier whiskers, and SVG Box-and-Whisker Plot.
 * Tab 2: Standard Normal Curve via A&S 7.1.26 erf (< 7e-8 error), draggable Z boundary handles,
 *        and side-by-side IPST 2560 cumulative Φ(z) + legacy center-to-z P(0 ≤ Z ≤ |z|).
 */
export function StatsNormalLab({ initialPresetId, compact = false }: InteractiveLabProps) {
  const [state, setState] = useState<StatsState>(() => buildInitialState(initialPresetId));
  const normSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (initialPresetId && Object.prototype.hasOwnProperty.call(PRESET_CONFIGS, initialPresetId)) {
      setState((prev) => ({
        ...prev,
        ...PRESET_CONFIGS[initialPresetId],
        activePresetId: initialPresetId,
      }));
    }
  }, [initialPresetId]);

  const parsed = useMemo(() => parseDatasetInput(state.datasetText), [state.datasetText]);
  const stats = useMemo(() => computeDescriptiveStats(parsed.values), [parsed.values]);

  const normalRes = useMemo(
    () => computeNormalRegion(state.zMode, state.z1, state.z2, state.mu, state.sigma),
    [state.zMode, state.z1, state.z2, state.mu, state.sigma],
  );

  // Box Plot transform
  const boxPlot = useMemo(
    () =>
      createPlotTransform(BOX_W, BOX_H, stats.plotDomain[0], stats.plotDomain[1], 0, 10, {
        top: 32,
        right: 32,
        bottom: 55,
        left: 32,
      }),
    [stats.plotDomain],
  );

  // Normal Curve transform
  const normPlot = useMemo(
    () =>
      createPlotTransform(NORM_W, NORM_H, -4, 4, 0, 0.45, {
        top: 24,
        right: 24,
        bottom: 48,
        left: 24,
      }),
    [],
  );

  const normalCurvePath = useMemo(() => {
    const pts = sampleNormalCurve(-4, 4, 160);
    return pts
      .map(
        (p, idx) =>
          `${idx === 0 ? 'M' : 'L'} ${normPlot.toSvgX(p.z).toFixed(2)} ${normPlot.toSvgY(p.y).toFixed(2)}`,
      )
      .join(' ');
  }, [normPlot]);

  const normalShadedPath = useMemo(() => {
    const [zStart, zEnd] = normalRes.shadeRange;
    if (zEnd <= zStart + 1e-6) return '';
    const steps = 80;
    const baseSvgY = normPlot.toSvgY(0);
    const cmds: string[] = [`M ${normPlot.toSvgX(zStart).toFixed(2)} ${baseSvgY.toFixed(2)}`];
    for (let i = 0; i <= steps; i++) {
      const z = zStart + ((zEnd - zStart) * i) / steps;
      cmds.push(`L ${normPlot.toSvgX(z).toFixed(2)} ${normPlot.toSvgY(normalPdf(z)).toFixed(2)}`);
    }
    cmds.push(`L ${normPlot.toSvgX(zEnd).toFixed(2)} ${baseSvgY.toFixed(2)} Z`);
    return cmds.join(' ');
  }, [normalRes.shadeRange, normPlot]);

  const z1Drag = useSvgDrag({
    svgRef: normSvgRef,
    viewBox: NORM_VIEWBOX,
    disabled: state.tab !== 'normal',
    onDrag: (pt, event) => {
      const step = event.shiftKey ? 0.01 : 0.05;
      const rawZ = clampRange(normPlot.toMathX(pt.x), -3.5, 3.5);
      const snapped = clampZero(Number((Math.round(rawZ / step) * step).toFixed(2)));
      setState((prev) => ({ ...prev, z1: snapped, activePresetId: null }));
    },
  });

  const z2Drag = useSvgDrag({
    svgRef: normSvgRef,
    viewBox: NORM_VIEWBOX,
    disabled: state.tab !== 'normal' || state.zMode !== 'between',
    onDrag: (pt, event) => {
      const step = event.shiftKey ? 0.01 : 0.05;
      const rawZ = clampRange(normPlot.toMathX(pt.x), -3.5, 3.5);
      const snapped = clampZero(Number((Math.round(rawZ / step) * step).toFixed(2)));
      setState((prev) => ({ ...prev, z2: snapped, activePresetId: null }));
    },
  });

  const makeZKeyHandler =
    (field: 'z1' | 'z2') => (e: ReactKeyboardEvent<SVGGElement>) => {
      const step = e.shiftKey ? 0.01 : 0.05;
      let next = state[field];
      let handled = true;
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowUp':
          next += step;
          break;
        case 'ArrowLeft':
        case 'ArrowDown':
          next -= step;
          break;
        case 'Home':
          next = 0;
          break;
        case 'End':
          next = 3.5;
          break;
        default:
          handled = false;
      }
      if (handled) {
        e.preventDefault();
        setState((prev) => ({
          ...prev,
          [field]: clampZero(clampRange(Number(next.toFixed(2)), -3.5, 3.5)),
          activePresetId: null,
        }));
      }
    };

  const handleZModeChange = (nextMode: NormalRegionMode) => {
    setState((prev) => {
      if (nextMode === 'between' && Math.abs(prev.z1 - prev.z2) < 1e-6) {
        return { ...prev, zMode: nextMode, z1: -1.96, z2: 1.96, activePresetId: null };
      }
      return { ...prev, zMode: nextMode, activePresetId: null };
    });
  };

  const handleEmpiricalShortcut = (zVal: number, symmetric: boolean) => {
    setState((prev) => {
      if (symmetric && prev.zMode === 'between') {
        return { ...prev, z1: -zVal, z2: zVal, activePresetId: null };
      }
      return { ...prev, z1: zVal, activePresetId: null };
    });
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
    setState(buildInitialState('with-outlier'));
  };

  const ControlsHeading = compact ? 'h4' : 'h3';

  // Box Plot axis ticks (5 evenly spaced ticks)
  const boxTicks = useMemo(() => {
    const [dMin, dMax] = stats.plotDomain;
    return [0, 0.25, 0.5, 0.75, 1].map((t) => clampZero(dMin + t * (dMax - dMin)));
  }, [stats.plotDomain]);

  const formulaLatex =
    state.tab === 'descriptive'
      ? stats.valid
        ? `n = ${stats.n},\\quad \\bar{x} = ${fmtFixed(stats.mean, 2)},\\quad Q_1 = ${fmtNum(stats.q1, 2)},\\; Q_2 = ${fmtNum(stats.q2, 2)},\\; Q_3 = ${fmtNum(stats.q3, 2)},\\quad \\mathrm{IQR} = ${fmtNum(stats.iqr, 2)}`
        : '\\text{กรุณากรอกชุดข้อมูลตัวเลขอย่างน้อย 1 ค่า}'
      : normalRes.formulaLatex;

  const formulaSecondary =
    state.tab === 'descriptive' && stats.valid ? (
      <span>
        รั้วค่านอกเกณฑ์ สสวท. 2560: <MathFormula latex={`[Q_1 - 1.5\\,\\mathrm{IQR},\\; Q_3 + 1.5\\,\\mathrm{IQR}] = [${fmtNum(stats.lowerFence, 3)},\\; ${fmtNum(stats.upperFence, 3)}]`} />
      </span>
    ) : state.tab === 'normal' ? (
      <span>
        แปลงค่ามาตรฐาน <MathFormula latex={`Z = \\frac{X - \\mu}{\\sigma}`} /> เมื่อ{' '}
        <MathFormula latex={`\\mu = ${fmtNum(normalRes.mu, 1)},\\; \\sigma = ${fmtNum(normalRes.sigma, 1)}`} />
        {state.zMode === 'between'
          ? ` ⇒ x ∈ [${fmtNum(Math.min(normalRes.x1, normalRes.x2), 2)}, ${fmtNum(Math.max(normalRes.x1, normalRes.x2), 2)}]`
          : ` ⇒ x₁ = ${fmtNum(normalRes.x1, 2)}`}
      </span>
    ) : null;

  const descriptiveTabContent = (
    <div className="editorial-stack">
      <div className="lab-shell__workspace">
        <div className="lab-shell__canvas-col">
          <div className="lab-canvas-frame">
            <div className="lab-canvas-frame__header">
              <span className="lab-canvas-frame__caption">
                แผนภาพกล่อง (Box-and-Whisker Plot · สสวท. 2560)
              </span>
              <div className="lab-legend" aria-hidden="true">
                <span className="lab-legend__item">
                  <span className="lab-legend__swatch lab-legend__swatch--c1" />
                  กล่อง Q₁–Q₃
                </span>
                <span className="lab-legend__item">
                  <span className="lab-legend__swatch lab-legend__swatch--c2" />
                  มัธยฐาน Q₂
                </span>
                <span className="lab-legend__item">
                  <span className="lab-legend__swatch lab-legend__swatch--c3" />
                  ค่านอกเกณฑ์
                </span>
              </div>
            </div>

            {!stats.valid ? (
              <div className="lab-alert lab-alert--error" role="alert">
                {stats.errorTh}
              </div>
            ) : !stats.canPlotBoxPlot ? (
              <div className="lab-alert lab-alert--warning" role="status">
                ต้องมีข้อมูลอย่างน้อย 4 ค่าเพื่อสร้างแผนภาพกล่อง (ขณะนี้มี {stats.n} ค่า) — ค่าสถิติพื้นฐานด้านล่างยังคงคำนวณตามปกติ
              </div>
            ) : (
              <svg
                className="lab-svg"
                viewBox={`0 0 ${BOX_W} ${BOX_H}`}
                role="img"
                aria-label={`แผนภาพกล่อง Q1=${fmtNum(stats.q1, 2)}, มัธยฐาน=${fmtNum(stats.q2, 2)}, Q3=${fmtNum(stats.q3, 2)}, ค่านอกเกณฑ์ ${stats.outliers.length} ค่า`}
              >
                {/* Number Line */}
                <line
                  className="lab-svg-axis-line"
                  x1={boxPlot.pad.left}
                  y1={220}
                  x2={BOX_W - boxPlot.pad.right}
                  y2={220}
                />
                {boxTicks.map((tv, idx) => (
                  <g key={`bt-${idx}`}>
                    <line
                      className="lab-svg-axis-line"
                      x1={boxPlot.toSvgX(tv)}
                      y1={215}
                      x2={boxPlot.toSvgX(tv)}
                      y2={225}
                    />
                    <text
                      className="lab-svg-tick"
                      x={boxPlot.toSvgX(tv)}
                      y={244}
                      textAnchor="middle"
                    >
                      {fmtNum(tv, 1)}
                    </text>
                  </g>
                ))}

                {/* Outlier Fences (within plot domain) */}
                {stats.lowerFence >= stats.plotDomain[0] && stats.lowerFence <= stats.plotDomain[1] ? (
                  <line
                    className="lab-svg-asymptote"
                    x1={boxPlot.toSvgX(stats.lowerFence)}
                    y1={74}
                    x2={boxPlot.toSvgX(stats.lowerFence)}
                    y2={212}
                  />
                ) : null}
                {stats.upperFence >= stats.plotDomain[0] && stats.upperFence <= stats.plotDomain[1] ? (
                  <line
                    className="lab-svg-asymptote"
                    x1={boxPlot.toSvgX(stats.upperFence)}
                    y1={74}
                    x2={boxPlot.toSvgX(stats.upperFence)}
                    y2={212}
                  />
                ) : null}

                {/* Whiskers */}
                <line
                  x1={boxPlot.toSvgX(stats.whiskerMin)}
                  y1={122}
                  x2={boxPlot.toSvgX(stats.whiskerMax)}
                  y2={122}
                  stroke="var(--ink-primary)"
                  strokeWidth={2}
                />
                <line
                  x1={boxPlot.toSvgX(stats.whiskerMin)}
                  y1={98}
                  x2={boxPlot.toSvgX(stats.whiskerMin)}
                  y2={146}
                  stroke="var(--ink-primary)"
                  strokeWidth={2}
                />
                <line
                  x1={boxPlot.toSvgX(stats.whiskerMax)}
                  y1={98}
                  x2={boxPlot.toSvgX(stats.whiskerMax)}
                  y2={146}
                  stroke="var(--ink-primary)"
                  strokeWidth={2}
                />

                {/* IQR Box [Q1, Q3] */}
                <rect
                  x={boxPlot.toSvgX(stats.q1)}
                  y={84}
                  width={Math.max(2, boxPlot.toSvgX(stats.q3) - boxPlot.toSvgX(stats.q1))}
                  height={76}
                  fill="var(--accent-cobalt)"
                  fillOpacity={0.22}
                  stroke="var(--accent-cobalt)"
                  strokeWidth={2.2}
                  rx={3}
                />

                {/* Median Bar Q2 */}
                <line
                  x1={boxPlot.toSvgX(stats.q2)}
                  y1={84}
                  x2={boxPlot.toSvgX(stats.q2)}
                  y2={160}
                  stroke="var(--semantic-emerald)"
                  strokeWidth={3}
                />

                {/* Labels for Q1, Q2, Q3 */}
                <text
                  className="lab-svg-tick"
                  x={boxPlot.toSvgX(stats.q1)}
                  y={68}
                  textAnchor="middle"
                >
                  Q₁={fmtNum(stats.q1, 2)}
                </text>
                <text
                  className="lab-svg-point-label"
                  x={boxPlot.toSvgX(stats.q2)}
                  y={48}
                  textAnchor="middle"
                >
                  Q₂={fmtNum(stats.q2, 2)}
                </text>
                <text
                  className="lab-svg-tick"
                  x={boxPlot.toSvgX(stats.q3)}
                  y={68}
                  textAnchor="middle"
                >
                  Q₃={fmtNum(stats.q3, 2)}
                </text>

                {/* Non-outlier data strip */}
                {stats.sorted
                  .filter((x) => !stats.outliers.includes(x))
                  .map((val, idx) => (
                    <circle
                      key={`pt-${idx}`}
                      cx={boxPlot.toSvgX(val)}
                      cy={188}
                      r={4}
                      fill="var(--graph-axis)"
                      fillOpacity={0.78}
                    />
                  ))}

                {/* Outliers */}
                {stats.outliers.map((val, idx) => (
                  <g key={`out-${idx}`}>
                    <circle
                      cx={boxPlot.toSvgX(val)}
                      cy={122}
                      r={6}
                      fill="var(--semantic-crimson)"
                      stroke="var(--bg-surface)"
                      strokeWidth={2}
                    />
                    <text
                      className="lab-svg-point-label"
                      x={boxPlot.toSvgX(val)}
                      y={104}
                      textAnchor="middle"
                    >
                      {fmtNum(val, 2)}
                    </text>
                  </g>
                ))}
              </svg>
            )}
          </div>
        </div>

        <div className="lab-shell__controls-col">
          <div className="lab-controls-panel">
            <ControlsHeading className="lab-controls-panel__heading">ชุดข้อมูลตัวเลข</ControlsHeading>

            <div className="lab-control-field">
              <label htmlFor="stats-dataset-input" className="lab-control-field__label">
                กรอกข้อมูล (คั่นด้วยจุลภาคหรือเว้นวรรค · รองรับเลขไทย ๐–๙)
              </label>
              <textarea
                id="stats-dataset-input"
                className="lab-textarea"
                data-testid="lab-stats-dataset-input"
                aria-label="ชุดข้อมูลตัวเลข (คั่นด้วยจุลภาคหรือเว้นวรรค)"
                rows={3}
                value={state.datasetText}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    datasetText: e.target.value,
                    activePresetId: null,
                  }))
                }
              />
            </div>

            {parsed.invalidTokens.length > 0 ? (
              <div
                className="lab-alert lab-alert--warning"
                role="status"
                data-testid="lab-stats-dataset-error"
              >
                ข้ามข้อความที่ไม่ใช่ตัวเลข: {parsed.invalidTokens.slice(0, 5).join(', ')}
              </div>
            ) : null}

            <div className="lab-alert lab-alert--info">
              จำนวนข้อมูลที่อ่านได้: <strong>n = {stats.n}</strong>{' '}
              {stats.valid ? `(เรียงจาก ${fmtNum(stats.min, 2)} ถึง ${fmtNum(stats.max, 2)})` : ''}
            </div>
          </div>
        </div>
      </div>

      <dl className="lab-readouts" aria-label="ผลลัพธ์สถิติเชิงพรรณนา สสวท. 2560">
        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ค่าเฉลี่ยเลขคณิต (x̄)</dt>
          <dd
            className="lab-metric-item__value lab-metric-item__value--accent"
            data-testid="lab-stats-output-mean"
          >
            {stats.valid ? fmtFixed(stats.mean, 2) : '—'}
          </dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">มัธยฐาน (Median / Q₂)</dt>
          <dd className="lab-metric-item__value" data-testid="lab-stats-output-median">
            {stats.valid ? fmtNum(stats.median, 2) : '—'}
          </dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ฐานนิยม (Mode · สสวท.)</dt>
          <dd className="lab-metric-item__value" data-testid="lab-stats-output-mode">
            {stats.valid ? stats.mode.labelTh : '—'}
          </dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ส่วนเบี่ยงเบนมาตรฐานประชากร (σ)</dt>
          <dd className="lab-metric-item__value" data-testid="lab-stats-output-sd-pop">
            {stats.valid ? fmtFixed(stats.sdPop, 2) : '—'}
          </dd>
          <dd className="lab-metric-item__sub">ตัวหาร N</dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ส่วนเบี่ยงเบนมาตรฐานตัวอย่าง (s)</dt>
          <dd className="lab-metric-item__value" data-testid="lab-stats-output-sd-sample">
            {!stats.valid
              ? '—'
              : stats.sdSample !== null
                ? fmtFixed(stats.sdSample, 2)
                : 'ไม่นิยาม (ต้องมีข้อมูล ≥ 2 ค่า)'}
          </dd>
          <dd className="lab-metric-item__sub">ตัวหาร n - 1</dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ควอร์ไทล์ที่ 1 (Q₁)</dt>
          <dd className="lab-metric-item__value" data-testid="lab-stats-output-q1">
            {stats.valid ? fmtNum(stats.q1, 2) : '—'}
          </dd>
          <dd className="lab-metric-item__sub">ตำแหน่ง (n+1)/4</dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ควอร์ไทล์ที่ 3 (Q₃)</dt>
          <dd className="lab-metric-item__value" data-testid="lab-stats-output-q3">
            {stats.valid ? fmtFixed(stats.q3, 2) : '—'}
          </dd>
          <dd className="lab-metric-item__sub">ตำแหน่ง 3(n+1)/4</dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">พิสัยระหว่างควอร์ไทล์ (IQR)</dt>
          <dd className="lab-metric-item__value" data-testid="lab-stats-output-iqr">
            {stats.valid ? fmtFixed(stats.iqr, 2) : '—'}
          </dd>
          <dd className="lab-metric-item__sub">Q₃ - Q₁</dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ค่านอกเกณฑ์ (Outliers)</dt>
          <dd className="lab-metric-item__value" data-testid="lab-stats-output-outliers">
            {!stats.valid
              ? '—'
              : stats.outliers.length > 0
                ? stats.outliers.map((o) => fmtNum(o, 2)).join(', ')
                : 'ไม่มีค่านอกเกณฑ์'}
          </dd>
          {stats.valid ? (
            <dd className="lab-metric-item__sub">
              หนวด: [{fmtNum(stats.whiskerMin, 2)}, {fmtNum(stats.whiskerMax, 2)}]
            </dd>
          ) : null}
        </div>
      </dl>
    </div>
  );

  const phiCumText =
    state.zMode === 'between'
      ? `Φ(${fmtNum(normalRes.zLo, 2)}) = ${fmtFixed(normalCdf(normalRes.zLo), 4)}, Φ(${fmtNum(normalRes.zHi, 2)}) = ${fmtFixed(normalCdf(normalRes.zHi), 4)}`
      : fmtFixed(normalRes.phiCum, 4);

  const phiHalfText =
    state.zMode === 'between'
      ? `|z₁| → ${fmtFixed(normalRes.phiHalf, 4)}, |z₂| → ${fmtFixed(normalRes.phiHalfZ2, 4)}`
      : fmtFixed(normalRes.phiHalf, 4);

  const normalTabContent = (
    <div className="editorial-stack">
      <div className="lab-shell__workspace">
        <div className="lab-shell__canvas-col">
          <div className="lab-canvas-frame">
            <div className="lab-canvas-frame__header">
              <span className="lab-canvas-frame__caption">
                โค้งปกติมาตรฐาน N(0, 1) (A&amp;S 7.1.26 ความแม่นยำ &lt; 10⁻⁷)
              </span>
              <Badge variant="cobalt" size="sm">
                {fmtFixed(normalRes.percent, 2)}%
              </Badge>
            </div>

            <svg
              ref={normSvgRef}
              className="lab-svg"
              viewBox={`0 0 ${NORM_W} ${NORM_H}`}
              role="group"
              aria-label={`กราฟโค้งปกติมาตรฐาน ความน่าจะเป็น ${fmtFixed(normalRes.probability, 4)}`}
            >
              {/* Shaded Probability Area */}
              {normalShadedPath ? (
                <path className="lab-svg-normal-fill" d={normalShadedPath} />
              ) : null}

              {/* Vertical Mean Line at z = 0 */}
              <line
                className="lab-svg-dashed-axis"
                x1={normPlot.toSvgX(0)}
                y1={normPlot.pad.top}
                x2={normPlot.toSvgX(0)}
                y2={normPlot.toSvgY(0)}
              />

              {/* Horizontal Axis */}
              <line
                className="lab-svg-axis-line"
                x1={normPlot.pad.left}
                y1={normPlot.toSvgY(0)}
                x2={NORM_W - normPlot.pad.right}
                y2={normPlot.toSvgY(0)}
              />

              {/* Gaussian Bell Curve */}
              <path className="lab-svg-curve-1" d={normalCurvePath} />

              {/* Z Axis Ticks & Raw X Ticks */}
              {Z_TICKS.map((zt) => (
                <g key={`zt-${zt}`}>
                  <line
                    className="lab-svg-axis-line"
                    x1={normPlot.toSvgX(zt)}
                    y1={normPlot.toSvgY(0)}
                    x2={normPlot.toSvgX(zt)}
                    y2={normPlot.toSvgY(0) + 5}
                  />
                  <text
                    className="lab-svg-tick"
                    x={normPlot.toSvgX(zt)}
                    y={normPlot.toSvgY(0) + 18}
                    textAnchor="middle"
                  >
                    {zt}
                  </text>
                  {state.mu !== 0 || state.sigma !== 1 ? (
                    <text
                      className="lab-svg-tick"
                      x={normPlot.toSvgX(zt)}
                      y={normPlot.toSvgY(0) + 33}
                      textAnchor="middle"
                    >
                      ({fmtNum(state.mu + zt * Math.max(0.1, state.sigma), 1)})
                    </text>
                  ) : null}
                </g>
              ))}

              {/* Boundary Line & Draggable Handle for z₁ */}
              <line
                className="lab-svg-curve-2"
                x1={normPlot.toSvgX(clampRange(state.z1, -3.5, 3.5))}
                y1={normPlot.toSvgY(0)}
                x2={normPlot.toSvgX(clampRange(state.z1, -3.5, 3.5))}
                y2={normPlot.toSvgY(normalPdf(state.z1))}
              />
              <g
                className="lab-svg-handle"
                data-testid="lab-stats-z1-handle"
                tabIndex={0}
                role="slider"
                aria-label="ลากเส้นขอบเขต z₁ บนโค้งปกติ"
                aria-valuemin={-3.5}
                aria-valuemax={3.5}
                aria-valuenow={clampRange(state.z1, -3.5, 3.5)}
                aria-valuetext={`z₁ เท่ากับ ${fmtNum(state.z1, 2)}`}
                onKeyDown={makeZKeyHandler('z1')}
                {...z1Drag}
              >
                <circle
                  className="lab-svg-handle__hit"
                  cx={normPlot.toSvgX(clampRange(state.z1, -3.5, 3.5))}
                  cy={normPlot.toSvgY(normalPdf(state.z1))}
                  r={24}
                />
                <circle
                  className="lab-svg-handle__focus"
                  cx={normPlot.toSvgX(clampRange(state.z1, -3.5, 3.5))}
                  cy={normPlot.toSvgY(normalPdf(state.z1))}
                  r={12}
                />
                <circle
                  className="lab-svg-handle__dot lab-svg-handle__dot--emerald"
                  cx={normPlot.toSvgX(clampRange(state.z1, -3.5, 3.5))}
                  cy={normPlot.toSvgY(normalPdf(state.z1))}
                  r={6.5}
                />
              </g>

              {/* Boundary Line & Draggable Handle for z₂ (between mode only) */}
              {state.zMode === 'between' ? (
                <>
                  <line
                    className="lab-svg-curve-3"
                    x1={normPlot.toSvgX(clampRange(state.z2, -3.5, 3.5))}
                    y1={normPlot.toSvgY(0)}
                    x2={normPlot.toSvgX(clampRange(state.z2, -3.5, 3.5))}
                    y2={normPlot.toSvgY(normalPdf(state.z2))}
                  />
                  <g
                    className="lab-svg-handle"
                    data-testid="lab-stats-z2-handle"
                    tabIndex={0}
                    role="slider"
                    aria-label="ลากเส้นขอบเขต z₂ บนโค้งปกติ"
                    aria-valuemin={-3.5}
                    aria-valuemax={3.5}
                    aria-valuenow={clampRange(state.z2, -3.5, 3.5)}
                    aria-valuetext={`z₂ เท่ากับ ${fmtNum(state.z2, 2)}`}
                    onKeyDown={makeZKeyHandler('z2')}
                    {...z2Drag}
                  >
                    <circle
                      className="lab-svg-handle__hit"
                      cx={normPlot.toSvgX(clampRange(state.z2, -3.5, 3.5))}
                      cy={normPlot.toSvgY(normalPdf(state.z2))}
                      r={24}
                    />
                    <circle
                      className="lab-svg-handle__focus"
                      cx={normPlot.toSvgX(clampRange(state.z2, -3.5, 3.5))}
                      cy={normPlot.toSvgY(normalPdf(state.z2))}
                      r={12}
                    />
                    <circle
                      className="lab-svg-handle__dot lab-svg-handle__dot--sienna"
                      cx={normPlot.toSvgX(clampRange(state.z2, -3.5, 3.5))}
                      cy={normPlot.toSvgY(normalPdf(state.z2))}
                      r={6.5}
                    />
                  </g>
                </>
              ) : null}
            </svg>

            <p className="lab-canvas-hint">
              ลากจุดขอบเขตบนโค้งปกติ หรือใช้สไลเดอร์ทีละ 0.01 เพื่อเทียบตารางพื้นที่ใต้โค้ง สสวท. 2560 กับตารางหลักสูตรเก่า
            </p>
          </div>
        </div>

        <div className="lab-shell__controls-col">
          <div className="lab-controls-panel">
            <ControlsHeading className="lab-controls-panel__heading">พารามิเตอร์โค้งปกติมาตรฐาน</ControlsHeading>

            <div className="lab-control-field">
              <label htmlFor="stats-z-mode" className="lab-control-field__label">
                รูปแบบพื้นที่ใต้โค้ง
              </label>
              <select
                id="stats-z-mode"
                className="lab-select"
                data-testid="lab-stats-z-mode"
                aria-label="รูปแบบพื้นที่ใต้โค้งปกติมาตรฐาน"
                value={state.zMode}
                onChange={(e) => handleZModeChange(e.target.value as NormalRegionMode)}
              >
                <option value="left">หางซ้ายสะสม P(Z ≤ z₁) = Φ(z₁)</option>
                <option value="right">หางขวา P(Z ≥ z₁) = 1 - Φ(z₁)</option>
                <option value="between">ช่วงระหว่าง P(z₁ ≤ Z ≤ z₂)</option>
                <option value="center">จากกึ่งกลาง (ตารางเก่า) P(0 ≤ Z ≤ |z₁|)</option>
              </select>
            </div>

            {normalRes.swapped ? (
              <div className="lab-alert lab-alert--info" role="status">
                สลับขอบเขตอัตโนมัติเป็น [{fmtNum(normalRes.zLo, 2)}, {fmtNum(normalRes.zHi, 2)}] เพื่อไม่ให้พื้นที่ติดลบ
              </div>
            ) : null}

            <div className="lab-controls-grid lab-controls-grid--responsive">
              <div className="lab-control-field">
                <div className="lab-control-field__top">
                  <label htmlFor="stats-z1-slider" className="lab-control-field__label">
                    ค่ามาตรฐาน z₁
                  </label>
                  <span className="lab-control-field__value">{fmtNum(state.z1, 2)}</span>
                </div>
                <input
                  id="stats-z1-slider"
                  type="range"
                  className="lab-slider"
                  data-testid="lab-stats-z1-slider"
                  min={-3.5}
                  max={3.5}
                  step={0.01}
                  value={state.z1}
                  aria-label="ค่ามาตรฐาน z₁"
                  aria-valuemin={-3.5}
                  aria-valuemax={3.5}
                  aria-valuenow={clampRange(state.z1, -3.5, 3.5)}
                  aria-valuetext={`ค่ามาตรฐาน z₁ เท่ากับ ${fmtNum(state.z1, 2)}`}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      z1: clampZero(Number(e.target.value)),
                      activePresetId: null,
                    }))
                  }
                />
              </div>

              {state.zMode === 'between' ? (
                <div className="lab-control-field">
                  <div className="lab-control-field__top">
                    <label htmlFor="stats-z2-slider" className="lab-control-field__label">
                      ค่ามาตรฐาน z₂
                    </label>
                    <span className="lab-control-field__value">{fmtNum(state.z2, 2)}</span>
                  </div>
                  <input
                    id="stats-z2-slider"
                    type="range"
                    className="lab-slider"
                    data-testid="lab-stats-z2-slider"
                    min={-3.5}
                    max={3.5}
                    step={0.01}
                    value={state.z2}
                    aria-label="ค่ามาตรฐาน z₂"
                    aria-valuemin={-3.5}
                    aria-valuemax={3.5}
                    aria-valuenow={clampRange(state.z2, -3.5, 3.5)}
                    aria-valuetext={`ค่ามาตรฐาน z₂ เท่ากับ ${fmtNum(state.z2, 2)}`}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        z2: clampZero(Number(e.target.value)),
                        activePresetId: null,
                      }))
                    }
                  />
                </div>
              ) : null}

              <div className="lab-control-field">
                <div className="lab-control-field__top">
                  <label htmlFor="stats-mu-slider" className="lab-control-field__label">
                    ค่าเฉลี่ยประชากร μ
                  </label>
                  <span className="lab-control-field__value">{fmtNum(state.mu, 1)}</span>
                </div>
                <input
                  id="stats-mu-slider"
                  type="range"
                  className="lab-slider"
                  data-testid="lab-stats-mu-slider"
                  min={-50}
                  max={100}
                  step={1}
                  value={state.mu}
                  aria-label="ค่าเฉลี่ยประชากร μ"
                  aria-valuemin={-50}
                  aria-valuemax={100}
                  aria-valuenow={clampRange(state.mu, -50, 100)}
                  aria-valuetext={`ค่าเฉลี่ยประชากร μ เท่ากับ ${fmtNum(state.mu, 1)}`}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      mu: clampZero(Number(e.target.value)),
                      activePresetId: null,
                    }))
                  }
                />
              </div>

              <div className="lab-control-field">
                <div className="lab-control-field__top">
                  <label htmlFor="stats-sigma-slider" className="lab-control-field__label">
                    ส่วนเบี่ยงเบนมาตรฐาน σ (≥ 0.1)
                  </label>
                  <span className="lab-control-field__value">{fmtNum(normalRes.sigma, 1)}</span>
                </div>
                <input
                  id="stats-sigma-slider"
                  type="range"
                  className="lab-slider"
                  data-testid="lab-stats-sigma-slider"
                  min={0.1}
                  max={25}
                  step={0.1}
                  value={normalRes.sigma}
                  aria-label="ส่วนเบี่ยงเบนมาตรฐาน σ"
                  aria-valuemin={0.1}
                  aria-valuemax={25}
                  aria-valuenow={clampRange(normalRes.sigma, 0.1, 25)}
                  aria-valuetext={`ส่วนเบี่ยงเบนมาตรฐาน σ เท่ากับ ${fmtNum(normalRes.sigma, 1)}`}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      sigma: Math.max(0.1, clampZero(Number(e.target.value))),
                      activePresetId: null,
                    }))
                  }
                />
              </div>
            </div>

            <div className="lab-control-field">
              <span className="lab-shell__section-label">กฎเชิงประจักษ์และค่า z ยอดนิยม</span>
              <div className="lab-quick-row" role="group" aria-label="ปุ่มลัดค่า z สำคัญ">
                {EMPIRICAL_SHORTCUTS.map((sc) => (
                  <button
                    key={sc.label}
                    type="button"
                    className="lab-quick-btn"
                    onClick={() => handleEmpiricalShortcut(sc.z, sc.symmetric)}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <dl className="lab-readouts" aria-label="ผลลัพธ์ความน่าจะเป็นใต้โค้งปกติมาตรฐาน">
        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ความน่าจะเป็นพื้นที่ที่แรเงา</dt>
          <dd
            className="lab-metric-item__value lab-metric-item__value--accent"
            data-testid="lab-stats-output-prob"
          >
            {fmtFixed(normalRes.probability, 4)}
          </dd>
          <dd className="lab-metric-item__sub">
            <Badge variant="emerald" size="sm">
              {fmtFixed(normalRes.percent, 2)}%
            </Badge>
          </dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ตาราง สสวท. 2560: Φ(z) = P(Z ≤ z)</dt>
          <dd className="lab-metric-item__value" data-testid="lab-stats-output-phi-cum">
            {phiCumText}
          </dd>
          <dd className="lab-metric-item__sub">พื้นที่สะสมจาก −∞ ถึง z (ใช้ใน A-Level ปัจจุบัน)</dd>
        </div>

        <div className="lab-metric-item">
          <dt className="lab-metric-item__label">ตารางเก่า 2551: P(0 ≤ Z ≤ |z|)</dt>
          <dd className="lab-metric-item__value" data-testid="lab-stats-output-phi-half">
            {phiHalfText}
          </dd>
          <dd className="lab-metric-item__sub">พื้นที่ครึ่งโค้งจาก 0 ถึง |z| (เท่ากับ |Φ(z) − 0.5|)</dd>
        </div>
      </dl>
    </div>
  );

  const tabItems: TabItem[] = [
    {
      id: 'descriptive',
      label: 'สถิติเชิงพรรณนา & แผนภาพกล่อง',
      testId: 'lab-stats-tab-descriptive',
      content: descriptiveTabContent,
    },
    {
      id: 'normal',
      label: 'การแจกแจงปกติมาตรฐาน (Z-Curve)',
      testId: 'lab-stats-tab-normal',
      content: normalTabContent,
    },
  ];

  const liveSummaryTh =
    state.tab === 'descriptive'
      ? stats.valid
        ? `ข้อมูล ${stats.n} ค่า ค่าเฉลี่ย ${fmtFixed(stats.mean, 2)} มัธยฐาน ${fmtNum(stats.median, 2)} ค่านอกเกณฑ์ ${stats.outliers.length} ค่า`
        : 'ไม่มีข้อมูลตัวเลข'
      : `โค้งปกติมาตรฐาน ความน่าจะเป็น ${fmtFixed(normalRes.probability, 4)} หรือ ${fmtFixed(normalRes.percent, 2)} เปอร์เซ็นต์`;

  return (
    <InteractiveLabShell
      labId="lab-stats"
      titleTh="ห้องทดลองสถิติ แผนภาพกล่อง และโค้งปกติมาตรฐาน"
      subtitleTh="คำนวณสถิติเชิงพรรณนา ควอร์ไทล์ ค่านอกเกณฑ์ และพื้นที่ใต้โค้งปกติเทียบตาราง สสวท. 2560"
      gradeLabel="ม.6"
      trackLabel="A-Level คณิต 1 & 2"
      presets={LAB_PRESETS_BY_ID['lab-stats']}
      activePresetId={state.activePresetId}
      onSelectPreset={handleSelectPreset}
      onReset={handleReset}
      formulaLatex={formulaLatex}
      formulaSecondary={formulaSecondary}
      body={
        <Tabs
          items={tabItems}
          activeId={state.tab}
          onChange={(id) => setState((prev) => ({ ...prev, tab: id as StatsTab }))}
          ariaLabel="เลือกโหมดห้องทดลองสถิติ"
          keepMounted={false}
        />
      }
      footerNote={
        <Callout variant="ipst" title="จุดเปลี่ยนสำคัญในหลักสูตร สสวท. 2560">
          ข้อสอบ A-Level ปัจจุบันใช้ตารางพื้นที่สะสม <MathFormula latex="\Phi(z) = P(Z \le z)" /> จากซ้ายสุด (เช่น{' '}
          <MathFormula latex="\Phi(1.96) \approx 0.9750" />) แทนตารางหลักสูตรเก่าที่เริ่มจาก <MathFormula latex="0" /> (0.4750)
          และใช้ตำแหน่งควอร์ไทล์ <MathFormula latex="p_r = \frac{r(n+1)}{4}" /> พร้อมเกณฑ์ค่านอกเกณฑ์ <MathFormula latex="1.5 \times \mathrm{IQR}" />
        </Callout>
      }
      liveSummaryTh={liveSummaryTh}
      compact={compact}
    />
  );
}
