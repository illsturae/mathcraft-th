import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { InteractiveLabProps } from '../../../types';
import { Badge } from '../../../components/ui/Badge';
import { Callout } from '../../../components/ui/Callout';
import { MathFormula } from '../../../components/math/MathFormula';
import { InteractiveLabShell } from '../InteractiveLabShell';
import {
  LAB_PRESETS_BY_ID,
  clampRange,
  clampZero,
  clipLineToBox,
  computeCircle,
  computeEllipse,
  computeHyperbola,
  computeParabola,
  computePointToLineDistance,
  createPlotTransform,
  fmtAdaptive,
  fmtFixed,
  fmtNum,
  formatPoint,
  pointsToSvgPath,
} from './labMath';
import type { ConicOrientation, ConicType } from './labMath';
import { useSvgDrag } from './svgDrag';

interface ConicsState {
  type: ConicType;
  orientation: ConicOrientation;
  h: number;
  k: number;
  a: number; // semi-major a | radius r | parabola c | line A
  b: number; // semi-minor b | conjugate b | line B
  lineC: number; // line C
  probeAngle: number; // radians for circle/ellipse
  probeT: number; // hyperbolic param t for hyperbola
  probeOffset: number; // offset from vertex for parabola
  activePresetId: string | null;
}

const CONIC_TABS: Array<{ id: ConicType; labelTh: string; testId: string }> = [
  { id: 'circle', labelTh: 'วงกลม', testId: 'lab-conics-type-circle' },
  { id: 'ellipse', labelTh: 'วงรี', testId: 'lab-conics-type-ellipse' },
  { id: 'hyperbola', labelTh: 'ไฮเพอร์โบลา', testId: 'lab-conics-type-hyperbola' },
  { id: 'parabola', labelTh: 'พาราโบลา (4c)', testId: 'lab-conics-type-parabola' },
  { id: 'line-distance', labelTh: 'ระยะจุด-เส้นตรง', testId: 'lab-conics-type-line-distance' },
];

const PRESET_CONFIGS: Record<string, Partial<ConicsState>> = {
  'ellipse-default': {
    type: 'ellipse',
    orientation: 'horizontal',
    h: 1,
    k: -2,
    a: 5,
    b: 3,
    probeAngle: Math.PI / 4,
  },
  'ellipse-circle': {
    type: 'ellipse',
    orientation: 'horizontal',
    h: 0,
    k: 0,
    a: 4,
    b: 4,
    probeAngle: Math.PI / 4,
  },
  'hyperbola-345': {
    type: 'hyperbola',
    orientation: 'horizontal',
    h: 0,
    k: 0,
    a: 3,
    b: 4,
    probeT: 0.7,
  },
  'parabola-up': {
    type: 'parabola',
    orientation: 'vertical',
    h: 0,
    k: 0,
    a: 2,
    probeOffset: 4,
  },
  'line-dist-345': {
    type: 'line-distance',
    h: 2,
    k: 6,
    a: 3,
    b: 4,
    lineC: -10,
  },
};

// Strictly 1:1 isotropic inner plot box: (462 - 38 - 24) = 400px by (456 - 24 - 32) = 400px
// over [-10, 10] × [-10, 10] => scaleX === scaleY === 20.0 px/unit (true circles & 90° normals).
const SVG_W = 462;
const SVG_H = 456;
const SVG_VIEWBOX = { minX: 0, minY: 0, width: SVG_W, height: SVG_H };
const BOUNDS = { xMin: -10, xMax: 10, yMin: -10, yMax: 10 };
const GRID_TICKS = [-8, -6, -4, -2, 0, 2, 4, 6, 8];

function wrapAngleRad(rad: number): number {
  if (!Number.isFinite(rad)) return 0;
  const wrapped = (((rad + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  return clampZero(wrapped === -Math.PI ? Math.PI : wrapped);
}

function buildInitialState(initialPresetId?: string): ConicsState {
  const base: ConicsState = {
    type: 'ellipse',
    orientation: 'horizontal',
    h: 1,
    k: -2,
    a: 5,
    b: 3,
    lineC: -10,
    probeAngle: Math.PI / 4,
    probeT: 0.7,
    probeOffset: 4,
    activePresetId: 'ellipse-default',
  };
  if (initialPresetId && Object.prototype.hasOwnProperty.call(PRESET_CONFIGS, initialPresetId)) {
    return { ...base, ...PRESET_CONFIGS[initialPresetId], activePresetId: initialPresetId };
  }
  return base;
}

/**
 * Lab 5: Analytic Geometry & Conic Sections Lab (`lab-conics`, F13).
 * Supports Circle, Ellipse (IPST a >= b, PF1+PF2=2a), Hyperbola (2 separate SVG branches,
 * asymptotes, |PF1-PF2|=2a), Parabola (IPST 4c form), and Point-to-Line Distance.
 */
export function ConicsLab({ initialPresetId, compact = false }: InteractiveLabProps) {
  const [state, setState] = useState<ConicsState>(() => buildInitialState(initialPresetId));
  const svgRef = useRef<SVGSVGElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const tabIdPrefix = useId();
  const panelId = `${tabIdPrefix}-panel`;

  useEffect(() => {
    if (initialPresetId && Object.prototype.hasOwnProperty.call(PRESET_CONFIGS, initialPresetId)) {
      setState((prev) => ({
        ...prev,
        ...PRESET_CONFIGS[initialPresetId],
        activePresetId: initialPresetId,
      }));
    }
  }, [initialPresetId]);

  const plot = useMemo(
    () => createPlotTransform(SVG_W, SVG_H, BOUNDS.xMin, BOUNDS.xMax, BOUNDS.yMin, BOUNDS.yMax),
    [],
  );

  // Compute active conic model
  const circleRes = useMemo(
    () => computeCircle(state.h, state.k, Math.max(0.5, Math.abs(state.a) || 4), state.probeAngle),
    [state.h, state.k, state.a, state.probeAngle],
  );

  const ellipseRes = useMemo(
    () =>
      computeEllipse(
        state.h,
        state.k,
        Math.max(0.5, state.a),
        Math.max(0.5, state.b),
        state.orientation,
        state.probeAngle,
      ),
    [state.h, state.k, state.a, state.b, state.orientation, state.probeAngle],
  );

  const hyperRes = useMemo(
    () =>
      computeHyperbola(
        state.h,
        state.k,
        Math.max(0.5, state.a),
        Math.max(0.5, state.b),
        state.orientation,
        BOUNDS,
        state.probeT,
      ),
    [state.h, state.k, state.a, state.b, state.orientation, state.probeT],
  );

  const parabolaC = state.a === 0 ? 1 : state.a;
  const parabolaRes = useMemo(
    () =>
      computeParabola(
        state.h,
        state.k,
        parabolaC,
        state.orientation,
        BOUNDS,
        state.probeOffset,
      ),
    [state.h, state.k, parabolaC, state.orientation, state.probeOffset],
  );

  const lineRes = useMemo(
    () => computePointToLineDistance(state.a, state.b, state.lineC, state.h, state.k, BOUNDS),
    [state.a, state.b, state.lineC, state.h, state.k],
  );

  const switchConicType = (nextType: ConicType) => {
    setState((prev) => {
      if (nextType === prev.type) return prev;
      if (nextType === 'circle') {
        return {
          ...prev,
          type: 'circle',
          h: clampRange(prev.h, -5, 5),
          k: clampRange(prev.k, -5, 5),
          a: clampRange(Math.max(1, Math.abs(prev.a)), 0.5, 6),
          activePresetId: null,
        };
      }
      if (nextType === 'ellipse') {
        const safeA = clampRange(Math.max(1, Math.abs(prev.a)), 0.5, 6);
        const safeB = clampRange(Math.max(0.5, Math.min(safeA, Math.abs(prev.b) || 3)), 0.5, safeA);
        return {
          ...prev,
          type: 'ellipse',
          h: clampRange(prev.h, -5, 5),
          k: clampRange(prev.k, -5, 5),
          a: safeA,
          b: safeB,
          activePresetId: null,
        };
      }
      if (nextType === 'hyperbola') {
        return {
          ...prev,
          type: 'hyperbola',
          h: clampRange(prev.h, -5, 5),
          k: clampRange(prev.k, -5, 5),
          a: clampRange(Math.max(1, Math.abs(prev.a)), 0.5, 6),
          b: clampRange(Math.max(1, Math.abs(prev.b) || 4), 0.5, 6),
          activePresetId: null,
        };
      }
      if (nextType === 'parabola') {
        const nextC = prev.a === 0 ? 2 : clampRange(prev.a, -4, 4);
        return {
          ...prev,
          type: 'parabola',
          orientation: 'vertical',
          h: clampRange(prev.h, -5, 5),
          k: clampRange(prev.k, -5, 5),
          a: nextC === 0 ? 2 : nextC,
          activePresetId: null,
        };
      }
      // line-distance
      return {
        ...prev,
        type: 'line-distance',
        h: 2,
        k: 6,
        a: 3,
        b: 4,
        lineC: -10,
        activePresetId: null,
      };
    });
  };

  const handleTabKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % CONIC_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + CONIC_TABS.length) % CONIC_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = CONIC_TABS.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const target = CONIC_TABS[nextIdx];
      switchConicType(target.id);
      tabRefs.current[target.id]?.focus();
    }
  };

  const handleSliderA = (rawVal: number) => {
    const val = clampZero(rawVal);
    setState((prev) => {
      if (prev.type === 'ellipse') {
        const nextA = clampRange(val, 0.5, 6);
        // Enforce IPST convention a >= b > 0
        const nextB = Math.min(prev.b, nextA);
        return { ...prev, a: nextA, b: nextB, activePresetId: null };
      }
      if (prev.type === 'parabola') {
        // Skip c = 0 cleanly
        const nextC = Math.abs(val) < 0.25 ? (prev.a >= 0 ? -0.5 : 0.5) : clampRange(val, -4, 4);
        return { ...prev, a: nextC, activePresetId: null };
      }
      if (prev.type === 'line-distance') {
        const nextA = Math.round(clampRange(val, -6, 6));
        if (nextA === 0 && prev.b === 0) {
          return { ...prev, a: nextA, b: 1, activePresetId: null };
        }
        return { ...prev, a: nextA, activePresetId: null };
      }
      return { ...prev, a: clampRange(val, 0.5, 6), activePresetId: null };
    });
  };

  const handleSliderB = (rawVal: number) => {
    const val = clampZero(rawVal);
    setState((prev) => {
      if (prev.type === 'ellipse') {
        const nextB = clampRange(val, 0.5, 6);
        // Enforce IPST convention a >= b > 0
        const nextA = Math.max(prev.a, nextB);
        return { ...prev, a: nextA, b: nextB, activePresetId: null };
      }
      if (prev.type === 'line-distance') {
        const nextB = Math.round(clampRange(val, -6, 6));
        if (prev.a === 0 && nextB === 0) {
          return { ...prev, a: 1, b: nextB, activePresetId: null };
        }
        return { ...prev, b: nextB, activePresetId: null };
      }
      return { ...prev, b: clampRange(val, 0.5, 6), activePresetId: null };
    });
  };

  const centerBound = state.type === 'line-distance' ? 6 : 5;

  const centerDrag = useSvgDrag({
    svgRef,
    viewBox: SVG_VIEWBOX,
    onDrag: (pt, event) => {
      const step = event.shiftKey ? 0.1 : 0.5;
      const nx = clampRange(Math.round(plot.toMathX(pt.x) / step) * step, -centerBound, centerBound);
      const ny = clampRange(Math.round(plot.toMathY(pt.y) / step) * step, -centerBound, centerBound);
      setState((prev) => ({ ...prev, h: clampZero(nx), k: clampZero(ny), activePresetId: null }));
    },
  });

  const locusDrag = useSvgDrag({
    svgRef,
    viewBox: SVG_VIEWBOX,
    disabled: state.type === 'line-distance',
    onDrag: (pt) => {
      const mx = plot.toMathX(pt.x);
      const my = plot.toMathY(pt.y);
      if (state.type === 'circle' || state.type === 'ellipse') {
        const angle = wrapAngleRad(Math.atan2(my - state.k, mx - state.h));
        setState((prev) => ({ ...prev, probeAngle: angle }));
      } else if (state.type === 'hyperbola') {
        const ratio =
          state.orientation === 'horizontal'
            ? (my - state.k) / Math.max(0.5, state.b)
            : (mx - state.h) / Math.max(0.5, state.b);
        setState((prev) => ({ ...prev, probeT: clampRange(Math.asinh(ratio), -1.2, 1.2) }));
      } else if (state.type === 'parabola') {
        const off =
          state.orientation === 'vertical'
            ? clampRange(mx - state.h, -6, 6)
            : clampRange(my - state.k, -6, 6);
        setState((prev) => ({ ...prev, probeOffset: clampZero(off) }));
      }
    },
  });

  const handleCenterKeyDown = (e: ReactKeyboardEvent<SVGGElement>) => {
    const step = e.shiftKey ? 0.1 : 0.5;
    let nh = state.h;
    let nk = state.k;
    let handled = true;
    switch (e.key) {
      case 'ArrowLeft':
        nh -= step;
        break;
      case 'ArrowRight':
        nh += step;
        break;
      case 'ArrowUp':
        nk += step;
        break;
      case 'ArrowDown':
        nk -= step;
        break;
      case 'Home':
        nh = 0;
        nk = 0;
        break;
      case 'End':
        nh = centerBound;
        break;
      default:
        handled = false;
    }
    if (handled) {
      e.preventDefault();
      setState((prev) => ({
        ...prev,
        h: clampZero(clampRange(nh, -centerBound, centerBound)),
        k: clampZero(clampRange(nk, -centerBound, centerBound)),
        activePresetId: null,
      }));
    }
  };

  const handleLocusKeyDown = (e: ReactKeyboardEvent<SVGGElement>) => {
    const fine = e.shiftKey;
    if (e.key === 'Home') {
      e.preventDefault();
      if (state.type === 'circle' || state.type === 'ellipse') {
        setState((prev) => ({ ...prev, probeAngle: 0 }));
      } else if (state.type === 'hyperbola') {
        setState((prev) => ({ ...prev, probeT: 0 }));
      } else if (state.type === 'parabola') {
        setState((prev) => ({ ...prev, probeOffset: 0 }));
      }
      return;
    }
    if (e.key === 'End') {
      e.preventDefault();
      if (state.type === 'circle' || state.type === 'ellipse') {
        setState((prev) => ({ ...prev, probeAngle: Math.PI }));
      } else if (state.type === 'hyperbola') {
        setState((prev) => ({ ...prev, probeT: 1.2 }));
      } else if (state.type === 'parabola') {
        setState((prev) => ({ ...prev, probeOffset: 6 }));
      }
      return;
    }
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') {
      return;
    }
    e.preventDefault();
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : -1;
    if (state.type === 'circle' || state.type === 'ellipse') {
      const step = fine ? 0.03 : 0.15;
      setState((prev) => ({ ...prev, probeAngle: wrapAngleRad(prev.probeAngle + dir * step) }));
    } else if (state.type === 'hyperbola') {
      const step = fine ? 0.03 : 0.15;
      setState((prev) => ({
        ...prev,
        probeT: clampZero(clampRange(prev.probeT + dir * step, -1.2, 1.2)),
      }));
    } else if (state.type === 'parabola') {
      const step = fine ? 0.1 : 0.5;
      setState((prev) => ({
        ...prev,
        probeOffset: clampZero(clampRange(prev.probeOffset + dir * step, -6, 6)),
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
    setState(buildInitialState('ellipse-default'));
  };

  // Assemble mode-specific readouts & formula banner
  let formulaLatex = '';
  let formulaSecondary: React.ReactNode = null;
  let fociText = '';
  let verticesText = '';
  let eccentricityText = '';
  let latusRectumText = '';
  let focalPropertyText = '';
  let extraLabel = '';
  let extraText = '';

  if (state.type === 'circle') {
    formulaLatex = circleRes.standardLatex;
    formulaSecondary = (
      <span>
        รูปทั่วไป: <MathFormula latex={circleRes.generalLatex} />
      </span>
    );
    fociText = `จุดศูนย์กลาง ${formatPoint(circleRes.center, 2)}`;
    verticesText = circleRes.vertices.map((v) => formatPoint(v, 2)).join(', ');
    eccentricityText = '0';
    latusRectumText = `เส้นผ่านศูนย์กลาง ${fmtNum(circleRes.diameter, 2)}`;
    focalPropertyText = `CP = ${fmtFixed(circleRes.probe.distance, 2)} = r`;
    extraLabel = 'รัศมี (r)';
    extraText = fmtNum(circleRes.r, 2);
  } else if (state.type === 'ellipse') {
    formulaLatex = ellipseRes.standardLatex;
    formulaSecondary = (
      <span>
        ความสัมพันธ์ สสวท.: <MathFormula latex={`c^2 = a^2 - b^2 \\Rightarrow c = ${fmtNum(ellipseRes.c, 2)}`} />
      </span>
    );
    fociText = ellipseRes.isCircle
      ? formatPoint({ x: ellipseRes.h, y: ellipseRes.k }, 2)
      : `${formatPoint(ellipseRes.foci[0], 2)}, ${formatPoint(ellipseRes.foci[1], 2)}`;
    verticesText = `${formatPoint(ellipseRes.vertices[0], 2)}, ${formatPoint(ellipseRes.vertices[1], 2)}`;
    eccentricityText = fmtAdaptive(ellipseRes.eccentricity, 2, 4);
    latusRectumText = fmtAdaptive(ellipseRes.latusRectum, 2, 4);
    focalPropertyText = `PF₁ + PF₂ = ${fmtFixed(ellipseRes.probe.sum, 2)} = 2a`;
    extraLabel = 'ระยะโฟกัส (c)';
    extraText = fmtNum(ellipseRes.c, 2);
  } else if (state.type === 'hyperbola') {
    formulaLatex = hyperRes.standardLatex;
    formulaSecondary = (
      <span>
        เส้นกำกับ: <MathFormula latex={hyperRes.asymptotesLatex} /> ·{' '}
        <MathFormula latex={`c = \\sqrt{a^2 + b^2} = ${fmtNum(hyperRes.c, 2)}`} />
      </span>
    );
    fociText = `${formatPoint(hyperRes.foci[0], 2)}, ${formatPoint(hyperRes.foci[1], 2)}`;
    verticesText = `${formatPoint(hyperRes.vertices[0], 2)}, ${formatPoint(hyperRes.vertices[1], 2)}`;
    eccentricityText = fmtAdaptive(hyperRes.eccentricity, 2, 4);
    latusRectumText = fmtAdaptive(hyperRes.latusRectum, 2, 4);
    focalPropertyText = `|PF₁ - PF₂| = ${fmtFixed(hyperRes.probe.diff, 2)} = 2a`;
    extraLabel = 'สมการเส้นกำกับ (Asymptotes)';
    extraText = hyperRes.asymptotesPlain;
  } else if (state.type === 'parabola' && parabolaRes.valid) {
    formulaLatex = parabolaRes.standardLatex;
    formulaSecondary = (
      <span>
        ไดเรกตริกซ์: <MathFormula latex={parabolaRes.directrixLatex} /> · {parabolaRes.openingTh}
      </span>
    );
    fociText = formatPoint(parabolaRes.focus, 2);
    verticesText = formatPoint(parabolaRes.vertex, 2);
    eccentricityText = '1';
    latusRectumText = fmtNum(parabolaRes.latusRectum, 2);
    focalPropertyText = `PF = Pd = ${fmtFixed(parabolaRes.probe.pf, 2)}`;
    extraLabel = 'เส้นไดเรกตริกซ์ (Directrix)';
    extraText = parabolaRes.directrixPlain;
  } else if (state.type === 'line-distance' && lineRes.valid) {
    formulaLatex = `${lineRes.lineLatex},\\quad ${lineRes.formulaLatex}`;
    formulaSecondary = <span>จุดตั้งฉากบนเส้นตรง H = {formatPoint(lineRes.foot, 2)}</span>;
    fociText = `จุดตั้งฉาก ${formatPoint(lineRes.foot, 2)}`;
    verticesText = `จุด P${formatPoint(lineRes.point, 2)}`;
    eccentricityText = '—';
    latusRectumText = '—';
    focalPropertyText = `d = ${fmtNum(lineRes.distance, 4)}`;
    extraLabel = 'ระยะทางตั้งฉาก (d)';
    extraText = fmtNum(lineRes.distance, 4);
  }

  // Hyperbola asymptote clipped segments
  const hyperAsymSegments = useMemo(() => {
    if (state.type !== 'hyperbola') return [];
    return hyperRes.asymptoteSlopes
      .map((m) => clipLineToBox(m, -1, hyperRes.k - m * hyperRes.h, BOUNDS.xMin, BOUNDS.xMax, BOUNDS.yMin, BOUNDS.yMax))
      .filter((seg): seg is NonNullable<typeof seg> => seg !== null);
  }, [state.type, hyperRes]);

  const originX = plot.toSvgX(0);
  const originY = plot.toSvgY(0);
  const scaleX = (plot.width - plot.pad.left - plot.pad.right) / (BOUNDS.xMax - BOUNDS.xMin);
  const scaleY = (plot.height - plot.pad.top - plot.pad.bottom) / (BOUNDS.yMax - BOUNDS.yMin);
  const ControlsHeading = compact ? 'h4' : 'h3';

  const toolbar = (
    <>
      <div className="lab-segmented" role="tablist" aria-label="เลือกประเภทภาคตัดกรวย">
        {CONIC_TABS.map((tab, idx) => (
          <button
            key={tab.id}
            id={`${tabIdPrefix}-tab-${tab.id}`}
            ref={(el) => {
              tabRefs.current[tab.id] = el;
            }}
            type="button"
            role="tab"
            className="lab-segmented__btn"
            data-testid={tab.testId}
            aria-selected={state.type === tab.id}
            aria-controls={state.type === tab.id ? panelId : undefined}
            tabIndex={state.type === tab.id ? 0 : -1}
            onClick={() => switchConicType(tab.id)}
            onKeyDown={(e) => handleTabKeyDown(e, idx)}
          >
            {tab.labelTh}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="lab-preset-chip"
        data-testid="lab-conics-orientation-toggle"
        aria-pressed={state.orientation === 'vertical'}
        disabled={state.type === 'circle' || state.type === 'line-distance'}
        onClick={() =>
          setState((prev) => ({
            ...prev,
            orientation: prev.orientation === 'horizontal' ? 'vertical' : 'horizontal',
            activePresetId: null,
          }))
        }
      >
        แนวแกนหลัก: {state.orientation === 'horizontal' ? 'แนวนอน (แกน x)' : 'แนวตั้ง (แกน y)'}
      </button>
    </>
  );

  // Determine locus handle position for active conic
  const locusPoint =
    state.type === 'circle'
      ? circleRes.probe.point
      : state.type === 'ellipse'
        ? ellipseRes.probe.point
        : state.type === 'hyperbola'
          ? hyperRes.probe.point
          : state.type === 'parabola' && parabolaRes.valid
            ? parabolaRes.probe.point
            : null;

  const locusDeg = clampRange(Math.round((wrapAngleRad(state.probeAngle) * 180) / Math.PI), -180, 180);
  const locusAria =
    state.type === 'hyperbola'
      ? {
          min: -120,
          max: 120,
          now: clampRange(Math.round(state.probeT * 100), -120, 120),
          text: `จุด P${locusPoint ? formatPoint(locusPoint, 2) : ''} (พารามิเตอร์ t = ${fmtNum(state.probeT, 2)})`,
        }
      : state.type === 'parabola'
        ? {
            min: -6,
            max: 6,
            now: clampRange(state.probeOffset, -6, 6),
            text: `จุด P${locusPoint ? formatPoint(locusPoint, 2) : ''} (ระยะเลื่อนจากจุดยอด ${fmtNum(state.probeOffset, 2)})`,
          }
        : {
            min: -180,
            max: 180,
            now: locusDeg,
            text: `จุด P${locusPoint ? formatPoint(locusPoint, 2) : ''} (มุม ${locusDeg}°)`,
          };

  const canvas = (
    <div className="lab-canvas-frame">
      <div className="lab-canvas-frame__header">
        <span className="lab-canvas-frame__caption">ระนาบพิกัดเรขาคณิตวิเคราะห์ [-10, 10]</span>
        <div className="lab-legend" aria-hidden="true">
          <span className="lab-legend__item">
            <span className="lab-legend__swatch lab-legend__swatch--c1" />
            ภาคตัดกรวย / เส้นตรง
          </span>
          <span className="lab-legend__item">
            <span className="lab-legend__swatch lab-legend__swatch--c3" />
            โฟกัส / ระยะห่าง
          </span>
          <span className="lab-legend__item">
            <span className="lab-legend__swatch lab-legend__swatch--dashed" />
            เส้นกำกับ / ไดเรกตริกซ์
          </span>
        </div>
      </div>

      <svg
        ref={svgRef}
        className="lab-svg"
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        role="group"
        aria-label={`กราฟภาคตัดกรวยประเภท ${state.type}`}
      >
        {/* Grid */}
        {GRID_TICKS.map((t) => (
          <g key={`cg-${t}`}>
            <line
              className="lab-svg-grid-line"
              x1={plot.toSvgX(t)}
              y1={plot.pad.top}
              x2={plot.toSvgX(t)}
              y2={SVG_H - plot.pad.bottom}
            />
            <line
              className="lab-svg-grid-line"
              x1={plot.pad.left}
              y1={plot.toSvgY(t)}
              x2={SVG_W - plot.pad.right}
              y2={plot.toSvgY(t)}
            />
          </g>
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
        {GRID_TICKS.filter((t) => t !== 0).map((t) => (
          <g key={`ct-${t}`}>
            <text className="lab-svg-tick" x={plot.toSvgX(t)} y={originY + 15} textAnchor="middle">
              {t}
            </text>
            <text className="lab-svg-tick" x={originX - 8} y={plot.toSvgY(t) + 4} textAnchor="end">
              {t}
            </text>
          </g>
        ))}

        {/* Circle Geometry */}
        {state.type === 'circle' ? (
          <g>
            <ellipse
              className="lab-svg-curve-1"
              cx={plot.toSvgX(circleRes.h)}
              cy={plot.toSvgY(circleRes.k)}
              rx={circleRes.r * scaleX}
              ry={circleRes.r * scaleY}
            />
            <line
              className="lab-svg-curve-3"
              strokeDasharray="5 3"
              x1={plot.toSvgX(circleRes.h)}
              y1={plot.toSvgY(circleRes.k)}
              x2={plot.toSvgX(circleRes.probe.point.x)}
              y2={plot.toSvgY(circleRes.probe.point.y)}
            />
          </g>
        ) : null}

        {/* Ellipse Geometry */}
        {state.type === 'ellipse' ? (
          <g>
            <ellipse
              className="lab-svg-curve-1"
              cx={plot.toSvgX(ellipseRes.h)}
              cy={plot.toSvgY(ellipseRes.k)}
              rx={(ellipseRes.orientation === 'horizontal' ? ellipseRes.a : ellipseRes.b) * scaleX}
              ry={(ellipseRes.orientation === 'horizontal' ? ellipseRes.b : ellipseRes.a) * scaleY}
            />
            {/* Focal Sum Chords PF1 & PF2 */}
            {ellipseRes.foci.map((f, idx) => (
              <g key={`ef-${idx}`}>
                <line
                  className="lab-svg-curve-3"
                  strokeDasharray="5 3"
                  x1={plot.toSvgX(ellipseRes.probe.point.x)}
                  y1={plot.toSvgY(ellipseRes.probe.point.y)}
                  x2={plot.toSvgX(f.x)}
                  y2={plot.toSvgY(f.y)}
                />
                <circle
                  cx={plot.toSvgX(f.x)}
                  cy={plot.toSvgY(f.y)}
                  r={5}
                  fill="var(--graph-curve-3)"
                  stroke="var(--bg-surface)"
                  strokeWidth={1.8}
                />
              </g>
            ))}
          </g>
        ) : null}

        {/* Hyperbola Geometry — STRICTLY TWO SEPARATE <path> ELEMENTS (NEVER connected!) */}
        {state.type === 'hyperbola' ? (
          <g>
            {hyperAsymSegments.map((seg, idx) => (
              <line
                key={`hasym-${idx}`}
                className="lab-svg-asymptote"
                x1={plot.toSvgX(seg[0].x)}
                y1={plot.toSvgY(seg[0].y)}
                x2={plot.toSvgX(seg[1].x)}
                y2={plot.toSvgY(seg[1].y)}
              />
            ))}
            {hyperRes.branches[0].length > 1 ? (
              <path
                className="lab-svg-curve-1"
                data-testid="lab-conics-hyperbola-branch-1"
                d={pointsToSvgPath(hyperRes.branches[0], plot)}
              />
            ) : null}
            {hyperRes.branches[1].length > 1 ? (
              <path
                className="lab-svg-curve-1"
                data-testid="lab-conics-hyperbola-branch-2"
                d={pointsToSvgPath(hyperRes.branches[1], plot)}
              />
            ) : null}
            {hyperRes.foci.map((f, idx) => (
              <g key={`hf-${idx}`}>
                <line
                  className="lab-svg-curve-3"
                  strokeDasharray="5 3"
                  x1={plot.toSvgX(clampRange(hyperRes.probe.point.x, BOUNDS.xMin, BOUNDS.xMax))}
                  y1={plot.toSvgY(clampRange(hyperRes.probe.point.y, BOUNDS.yMin, BOUNDS.yMax))}
                  x2={plot.toSvgX(clampRange(f.x, BOUNDS.xMin, BOUNDS.xMax))}
                  y2={plot.toSvgY(clampRange(f.y, BOUNDS.yMin, BOUNDS.yMax))}
                />
                {f.x >= BOUNDS.xMin && f.x <= BOUNDS.xMax && f.y >= BOUNDS.yMin && f.y <= BOUNDS.yMax ? (
                  <circle
                    cx={plot.toSvgX(f.x)}
                    cy={plot.toSvgY(f.y)}
                    r={5}
                    fill="var(--graph-curve-3)"
                    stroke="var(--bg-surface)"
                    strokeWidth={1.8}
                  />
                ) : null}
              </g>
            ))}
          </g>
        ) : null}

        {/* Parabola Geometry */}
        {state.type === 'parabola' && parabolaRes.valid ? (
          <g>
            {/* Directrix */}
            {parabolaRes.directrixAxis === 'y' &&
            parabolaRes.directrixValue >= BOUNDS.yMin &&
            parabolaRes.directrixValue <= BOUNDS.yMax ? (
              <line
                className="lab-svg-asymptote"
                x1={plot.pad.left}
                y1={plot.toSvgY(parabolaRes.directrixValue)}
                x2={SVG_W - plot.pad.right}
                y2={plot.toSvgY(parabolaRes.directrixValue)}
              />
            ) : null}
            {parabolaRes.directrixAxis === 'x' &&
            parabolaRes.directrixValue >= BOUNDS.xMin &&
            parabolaRes.directrixValue <= BOUNDS.xMax ? (
              <line
                className="lab-svg-asymptote"
                x1={plot.toSvgX(parabolaRes.directrixValue)}
                y1={plot.pad.top}
                x2={plot.toSvgX(parabolaRes.directrixValue)}
                y2={SVG_H - plot.pad.bottom}
              />
            ) : null}

            {/* Curve */}
            {parabolaRes.points.length > 1 ? (
              <path className="lab-svg-curve-1" d={pointsToSvgPath(parabolaRes.points, plot)} />
            ) : null}

            {/* PF and Pd segments */}
            <line
              className="lab-svg-curve-3"
              strokeDasharray="5 3"
              x1={plot.toSvgX(clampRange(parabolaRes.probe.point.x, BOUNDS.xMin, BOUNDS.xMax))}
              y1={plot.toSvgY(clampRange(parabolaRes.probe.point.y, BOUNDS.yMin, BOUNDS.yMax))}
              x2={plot.toSvgX(clampRange(parabolaRes.focus.x, BOUNDS.xMin, BOUNDS.xMax))}
              y2={plot.toSvgY(clampRange(parabolaRes.focus.y, BOUNDS.yMin, BOUNDS.yMax))}
            />
            <line
              className="lab-svg-curve-2"
              strokeDasharray="5 3"
              x1={plot.toSvgX(clampRange(parabolaRes.probe.point.x, BOUNDS.xMin, BOUNDS.xMax))}
              y1={plot.toSvgY(clampRange(parabolaRes.probe.point.y, BOUNDS.yMin, BOUNDS.yMax))}
              x2={plot.toSvgX(clampRange(parabolaRes.probe.directrixFoot.x, BOUNDS.xMin, BOUNDS.xMax))}
              y2={plot.toSvgY(clampRange(parabolaRes.probe.directrixFoot.y, BOUNDS.yMin, BOUNDS.yMax))}
            />

            {/* Focus dot */}
            <circle
              cx={plot.toSvgX(clampRange(parabolaRes.focus.x, BOUNDS.xMin, BOUNDS.xMax))}
              cy={plot.toSvgY(clampRange(parabolaRes.focus.y, BOUNDS.yMin, BOUNDS.yMax))}
              r={5}
              fill="var(--graph-curve-3)"
              stroke="var(--bg-surface)"
              strokeWidth={1.8}
            />
          </g>
        ) : null}

        {/* Point-to-Line Distance Geometry */}
        {state.type === 'line-distance' && lineRes.valid ? (
          <g>
            {lineRes.clippedSegment ? (
              <line
                className="lab-svg-curve-1"
                x1={plot.toSvgX(lineRes.clippedSegment[0].x)}
                y1={plot.toSvgY(lineRes.clippedSegment[0].y)}
                x2={plot.toSvgX(lineRes.clippedSegment[1].x)}
                y2={plot.toSvgY(lineRes.clippedSegment[1].y)}
              />
            ) : null}
            <line
              className="lab-svg-curve-3"
              strokeDasharray="5 3"
              x1={plot.toSvgX(lineRes.point.x)}
              y1={plot.toSvgY(lineRes.point.y)}
              x2={plot.toSvgX(clampRange(lineRes.foot.x, BOUNDS.xMin, BOUNDS.xMax))}
              y2={plot.toSvgY(clampRange(lineRes.foot.y, BOUNDS.yMin, BOUNDS.yMax))}
            />
            <circle
              cx={plot.toSvgX(clampRange(lineRes.foot.x, BOUNDS.xMin, BOUNDS.xMax))}
              cy={plot.toSvgY(clampRange(lineRes.foot.y, BOUNDS.yMin, BOUNDS.yMax))}
              r={5}
              fill="var(--graph-curve-2)"
              stroke="var(--bg-surface)"
              strokeWidth={1.8}
            />
          </g>
        ) : null}

        {/* Draggable Center / Vertex / Point P Handle */}
        <g
          className="lab-svg-handle"
          data-testid="lab-conics-center-handle"
          tabIndex={0}
          role="slider"
          aria-label={
            state.type === 'line-distance'
              ? 'ลากจุด P(x₁, y₁)'
              : state.type === 'parabola'
                ? 'ลากจุดยอดพาราโบลา (h, k)'
                : 'ลากจุดศูนย์กลาง (h, k)'
          }
          aria-valuemin={-centerBound}
          aria-valuemax={centerBound}
          aria-valuenow={clampRange(state.h, -centerBound, centerBound)}
          aria-valuetext={`(${fmtNum(state.h, 2)}, ${fmtNum(state.k, 2)})`}
          onKeyDown={handleCenterKeyDown}
          {...centerDrag}
        >
          <circle
            className="lab-svg-handle__hit"
            cx={plot.toSvgX(state.h)}
            cy={plot.toSvgY(state.k)}
            r={24}
          />
          <circle
            className="lab-svg-handle__focus"
            cx={plot.toSvgX(state.h)}
            cy={plot.toSvgY(state.k)}
            r={13}
          />
          <circle
            className="lab-svg-handle__dot"
            cx={plot.toSvgX(state.h)}
            cy={plot.toSvgY(state.k)}
            r={7}
          />
        </g>

        {/* Draggable Locus Point P Handle (for verifying focal sum/diff/directrix property) */}
        {locusPoint &&
        locusPoint.x >= BOUNDS.xMin &&
        locusPoint.x <= BOUNDS.xMax &&
        locusPoint.y >= BOUNDS.yMin &&
        locusPoint.y <= BOUNDS.yMax ? (
          <g
            className="lab-svg-handle"
            data-testid="lab-conics-locus-handle"
            tabIndex={0}
            role="slider"
            aria-label="ลากจุด P บนภาคตัดกรวยเพื่อตรวจสมบัติโฟกัส"
            aria-valuemin={locusAria.min}
            aria-valuemax={locusAria.max}
            aria-valuenow={locusAria.now}
            aria-valuetext={locusAria.text}
            onKeyDown={handleLocusKeyDown}
            {...locusDrag}
          >
            <circle
              className="lab-svg-handle__hit"
              cx={plot.toSvgX(locusPoint.x)}
              cy={plot.toSvgY(locusPoint.y)}
              r={24}
            />
            <circle
              className="lab-svg-handle__focus"
              cx={plot.toSvgX(locusPoint.x)}
              cy={plot.toSvgY(locusPoint.y)}
              r={12}
            />
            <circle
              className="lab-svg-handle__dot lab-svg-handle__dot--sienna"
              cx={plot.toSvgX(locusPoint.x)}
              cy={plot.toSvgY(locusPoint.y)}
              r={6.5}
            />
          </g>
        ) : null}
      </svg>

      <p className="lab-canvas-hint">
        ลากจุดสีน้ำเงินเพื่อย้ายจุดศูนย์กลาง/จุด P และลากจุดสีส้มบนเส้นโค้งเพื่อตรวจสอบสมบัติโฟกัสแบบเรียลไทม์
      </p>
    </div>
  );

  const labelH =
    state.type === 'line-distance'
      ? 'พิกัดจุด x₁'
      : state.type === 'parabola'
        ? 'พิกัดจุดยอด h'
        : 'จุดศูนย์กลาง h';
  const labelK =
    state.type === 'line-distance'
      ? 'พิกัดจุด y₁'
      : state.type === 'parabola'
        ? 'พิกัดจุดยอด k'
        : 'จุดศูนย์กลาง k';
  const labelA =
    state.type === 'circle'
      ? 'รัศมี r'
      : state.type === 'ellipse'
        ? 'ครึ่งแกนเอก a (a ≥ b)'
        : state.type === 'hyperbola'
          ? 'ครึ่งแกนตามขวาง a'
          : state.type === 'parabola'
            ? 'ระยะโฟกัส c (c ≠ 0)'
            : 'สัมประสิทธิ์เส้นตรง A';
  const labelB =
    state.type === 'ellipse'
      ? 'ครึ่งแกนโท b (b ≤ a)'
      : state.type === 'hyperbola'
        ? 'ครึ่งแกนสังยุค b'
        : 'สัมประสิทธิ์เส้นตรง B';

  const showSliderB =
    state.type === 'ellipse' || state.type === 'hyperbola' || state.type === 'line-distance';

  const aMin = state.type === 'parabola' ? -4 : state.type === 'line-distance' ? -6 : 0.5;
  const aMax = state.type === 'parabola' ? 4 : 6;
  const aVal = state.type === 'parabola' ? parabolaC : state.a;
  const bMin = state.type === 'line-distance' ? -6 : 0.5;

  const controls = (
    <div className="lab-controls-panel">
      <ControlsHeading className="lab-controls-panel__heading">พารามิเตอร์เรขาคณิต</ControlsHeading>

      {state.type === 'ellipse' && ellipseRes.isCircle ? (
        <div className="lab-alert lab-alert--info" role="status">
          <strong>วงรีกลายเป็นวงกลม (a = b):</strong> เมื่อครึ่งแกนเอกเท่ากับครึ่งแกนโทจะได้ c = 0 และความเยื้องศูนย์กลาง e = 0
        </div>
      ) : null}

      <div className="lab-controls-grid lab-controls-grid--responsive">
        <div className="lab-control-field">
          <div className="lab-control-field__top">
            <label htmlFor="conics-slider-h" className="lab-control-field__label">
              {labelH}
            </label>
            <span className="lab-control-field__value">{fmtNum(state.h, 2)}</span>
          </div>
          <input
            id="conics-slider-h"
            type="range"
            className="lab-slider"
            data-testid="lab-conics-slider-h"
            min={-centerBound}
            max={centerBound}
            step={0.5}
            value={state.h}
            aria-label={labelH}
            aria-valuemin={-centerBound}
            aria-valuemax={centerBound}
            aria-valuenow={clampRange(state.h, -centerBound, centerBound)}
            aria-valuetext={`${labelH} เท่ากับ ${fmtNum(state.h, 2)}`}
            onChange={(e) =>
              setState((prev) => ({
                ...prev,
                h: clampZero(Number(e.target.value)),
                activePresetId: null,
              }))
            }
          />
        </div>

        <div className="lab-control-field">
          <div className="lab-control-field__top">
            <label htmlFor="conics-slider-k" className="lab-control-field__label">
              {labelK}
            </label>
            <span className="lab-control-field__value">{fmtNum(state.k, 2)}</span>
          </div>
          <input
            id="conics-slider-k"
            type="range"
            className="lab-slider"
            data-testid="lab-conics-slider-k"
            min={-centerBound}
            max={centerBound}
            step={0.5}
            value={state.k}
            aria-label={labelK}
            aria-valuemin={-centerBound}
            aria-valuemax={centerBound}
            aria-valuenow={clampRange(state.k, -centerBound, centerBound)}
            aria-valuetext={`${labelK} เท่ากับ ${fmtNum(state.k, 2)}`}
            onChange={(e) =>
              setState((prev) => ({
                ...prev,
                k: clampZero(Number(e.target.value)),
                activePresetId: null,
              }))
            }
          />
        </div>

        <div className="lab-control-field">
          <div className="lab-control-field__top">
            <label htmlFor="conics-slider-a" className="lab-control-field__label">
              {labelA}
            </label>
            <span className="lab-control-field__value">{fmtNum(aVal, 2)}</span>
          </div>
          <input
            id="conics-slider-a"
            type="range"
            className="lab-slider"
            data-testid="lab-conics-slider-a"
            min={aMin}
            max={aMax}
            step={state.type === 'line-distance' ? 1 : 0.5}
            value={aVal}
            aria-label={labelA}
            aria-valuemin={aMin}
            aria-valuemax={aMax}
            aria-valuenow={clampRange(aVal, aMin, aMax)}
            aria-valuetext={`${labelA} เท่ากับ ${fmtNum(aVal, 2)}`}
            onChange={(e) => handleSliderA(Number(e.target.value))}
          />
        </div>

        {showSliderB ? (
          <div className="lab-control-field">
            <div className="lab-control-field__top">
              <label htmlFor="conics-slider-b" className="lab-control-field__label">
                {labelB}
              </label>
              <span className="lab-control-field__value">{fmtNum(state.b, 2)}</span>
            </div>
            <input
              id="conics-slider-b"
              type="range"
              className="lab-slider"
              data-testid="lab-conics-slider-b"
              min={bMin}
              max={6}
              step={state.type === 'line-distance' ? 1 : 0.5}
              value={state.b}
              aria-label={labelB}
              aria-valuemin={bMin}
              aria-valuemax={6}
              aria-valuenow={clampRange(state.b, bMin, 6)}
              aria-valuetext={`${labelB} เท่ากับ ${fmtNum(state.b, 2)}`}
              onChange={(e) => handleSliderB(Number(e.target.value))}
            />
          </div>
        ) : null}

        {state.type === 'line-distance' ? (
          <div className="lab-control-field">
            <div className="lab-control-field__top">
              <label htmlFor="conics-slider-c" className="lab-control-field__label">
                ค่าคงตัวเส้นตรง C
              </label>
              <span className="lab-control-field__value">{fmtNum(state.lineC, 0)}</span>
            </div>
            <input
              id="conics-slider-c"
              type="range"
              className="lab-slider"
              data-testid="lab-conics-slider-c"
              min={-20}
              max={20}
              step={1}
              value={state.lineC}
              aria-label="ค่าคงตัวเส้นตรง C"
              aria-valuemin={-20}
              aria-valuemax={20}
              aria-valuenow={clampRange(state.lineC, -20, 20)}
              aria-valuetext={`ค่าคงตัวเส้นตรง C เท่ากับ ${fmtNum(state.lineC, 0)}`}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  lineC: Math.round(Number(e.target.value)),
                  activePresetId: null,
                }))
              }
            />
          </div>
        ) : null}
      </div>
    </div>
  );

  const readouts = (
    <dl className="lab-readouts" aria-label="สมบัติของภาคตัดกรวยและเรขาคณิตวิเคราะห์">
      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">จุดโฟกัส (Foci)</dt>
        <dd className="lab-metric-item__value lab-metric-item__value--accent" data-testid="lab-conics-output-foci">
          {fociText}
        </dd>
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">จุดยอด (Vertices)</dt>
        <dd className="lab-metric-item__value" data-testid="lab-conics-output-vertices">
          {verticesText}
        </dd>
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">ความเยื้องศูนย์กลาง (e)</dt>
        <dd className="lab-metric-item__value" data-testid="lab-conics-output-eccentricity">
          {eccentricityText}
        </dd>
        {state.type === 'ellipse' && ellipseRes.isCircle ? (
          <dd className="lab-metric-item__sub">
            <Badge variant="cobalt" size="sm">
              วงกลม (e = 0)
            </Badge>
          </dd>
        ) : null}
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">เลตัสเรกตัม (Latus Rectum)</dt>
        <dd className="lab-metric-item__value" data-testid="lab-conics-output-latus-rectum">
          {latusRectumText}
        </dd>
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">สมบัติโฟกัส / ระยะทาง</dt>
        <dd
          className="lab-metric-item__value lab-metric-item__value--emerald"
          data-testid="lab-conics-output-focal-property"
        >
          {focalPropertyText}
        </dd>
      </div>

      <div className="lab-metric-item">
        <dt className="lab-metric-item__label">{extraLabel}</dt>
        <dd
          className="lab-metric-item__value"
          data-testid={
            state.type === 'hyperbola'
              ? 'lab-conics-output-asymptotes'
              : state.type === 'parabola'
                ? 'lab-conics-output-directrix'
                : 'lab-conics-output-distance'
          }
        >
          {extraText}
        </dd>
      </div>
    </dl>
  );

  const liveSummaryTh = `ภาคตัดกรวยประเภท ${state.type} โฟกัส ${fociText} จุดยอด ${verticesText} ความเยื้องศูนย์กลาง ${eccentricityText} สมบัติโฟกัส ${focalPropertyText}`;

  return (
    <InteractiveLabShell
      labId="lab-conics"
      titleTh="ห้องทดลองเรขาคณิตวิเคราะห์และภาคตัดกรวย"
      subtitleTh="สำรวจวงกลม วงรี ไฮเพอร์โบลา พาราโบลา (4c) และระยะจุดถึงเส้นตรงตามมาตรฐาน สสวท. 2560"
      gradeLabel="ม.4"
      trackLabel="A-Level คณิต 1"
      presets={LAB_PRESETS_BY_ID['lab-conics']}
      activePresetId={state.activePresetId}
      onSelectPreset={handleSelectPreset}
      onReset={handleReset}
      formulaLatex={formulaLatex}
      formulaSecondary={formulaSecondary}
      toolbar={toolbar}
      body={
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={`${tabIdPrefix}-tab-${state.type}`}
          className="editorial-stack"
        >
          <div className="lab-shell__workspace">
            <div className="lab-shell__canvas-col">{canvas}</div>
            <div className="lab-shell__controls-col">{controls}</div>
          </div>
          {readouts}
        </div>
      }
      footerNote={
        <Callout variant="curriculum-note" title="ข้อตกลงหลักสูตร สสวท. 2560">
          สำหรับวงรี ให้ <MathFormula latex="a \ge b > 0" /> เสมอ (แกนเอกยาว <MathFormula latex="2a" />) โดย <MathFormula latex="c^2 = a^2 - b^2" /> ·
          สำหรับไฮเพอร์โบลา <MathFormula latex="a" /> อยู่ใต้พจน์บวกเสมอ โดย <MathFormula latex="c^2 = a^2 + b^2" /> ·
          สำหรับพาราโบลาใช้รูปแบบ <MathFormula latex="4c" /> ที่มีระยะโฟกัส <MathFormula latex="|c|" />
        </Callout>
      }
      liveSummaryTh={liveSummaryTh}
      compact={compact}
    />
  );
}
