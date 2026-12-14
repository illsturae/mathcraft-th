import type { LabId, LabPreset } from '../../../types';

/* ==========================================================================
   MathCraft TH — Pure Mathematical Kernels for All 6 Interactive SVG Labs
   Zero React imports, zero circular imports with `src/engine/`.
   ========================================================================== */

/* --------------------------------------------------------------------------
   0. Shared Presets Metadata (Single Source of Truth for Registry & Labs)
   -------------------------------------------------------------------------- */

export const LAB_PRESETS_BY_ID: Record<LabId, LabPreset[]> = {
  'lab-quadratic': [
    {
      id: 'two-roots',
      labelTh: 'รากจริง 2 ค่า',
      descriptionTh: 'f(x) = x² - 4x + 3 (Δ = 4 > 0, จุดยอด (2, -1))',
    },
    {
      id: 'double-root',
      labelTh: 'รากซ้ำ (Δ = 0)',
      descriptionTh: 'f(x) = -2x² + 4x - 2 (พาราโบลาคว่ำแตะแกน x ที่ x = 1)',
    },
    {
      id: 'no-real-roots',
      labelTh: 'ไม่มีรากจริง (Δ < 0)',
      descriptionTh: 'f(x) = x² + 2x + 5 (รากเชิงซ้อน -1 ± 2i)',
    },
    {
      id: 'linear-degenerate',
      labelTh: 'สมการเชิงเส้น (a = 0)',
      descriptionTh: 'f(x) = 2x - 4 (กรณีลดรูปเมื่อ a = 0)',
    },
  ],
  'lab-trig': [
    {
      id: 'q1-30',
      labelTh: 'มุม 30° (Q1)',
      descriptionTh: 'มุมพิเศษ π/6 ค่า sin = 1/2, cos = √3/2',
    },
    {
      id: 'asymptote-90',
      labelTh: 'มุม 90° (เส้นกำกับ tan)',
      descriptionTh: 'มุม π/2 ค่า cos = 0 และ tan ไม่นิยาม',
    },
    {
      id: 'q2-135',
      labelTh: 'มุม 135° (Q2)',
      descriptionTh: 'มุม 3π/4 ในจตุภาคที่ 2 (sin เป็นบวก, cos และ tan ติดลบ)',
    },
    {
      id: 'axis-180',
      labelTh: 'มุม 180° (บนแกน x)',
      descriptionTh: 'มุม π บนแกน -x (sin = 0, cos = -1, tan = 0)',
    },
  ],
  'lab-calculus': [
    {
      id: 'cubic-tangent',
      labelTh: 'เส้นสัมผัส x³ - 3x',
      descriptionTh: 'ความชันที่ x₀ = 2 มีค่า f′(2) = 9 และเส้นสัมผัส y = 9x - 16',
    },
    {
      id: 'critical-point',
      labelTh: 'จุดวิกฤต f′(x₀) = 0',
      descriptionTh: 'จุดต่ำสุดสัมพัทธ์ที่ x₀ = 1 เส้นสัมผัสขนานแกน x',
    },
    {
      id: 'quad-integral',
      labelTh: 'ปริพันธ์ x² บน [0, 3]',
      descriptionTh: 'เปรียบเทียบผลบวกรีมันน์กับปริพันธ์แม่นตรง = 9',
    },
    {
      id: 'signed-area',
      labelTh: 'พื้นที่ติดลบ [-1, 2]',
      descriptionTh: 'f(x) = x³ - 3x บน [-1, 2]: ปริพันธ์ -0.75 vs พื้นที่เรขาคณิต 3.75',
    },
  ],
  'lab-sets': [
    {
      id: 'tcas68-q29',
      labelTh: 'TCAS68 ข้อ 29: A - (B ∪ C)',
      descriptionTh: 'n(A)=40, n(A∩B)=27, n(A∩C)=21, n(A∩B∩C)=10 ⇒ n(A-(B∪C)) = 2',
    },
    {
      id: 'demorgan-union',
      labelTh: "เดอมอร์แกน (A ∪ B)'",
      descriptionTh: "คอมพลีเมนต์ของยูเนียน (A ∪ B)' เท่ากับ A' ∩ B'",
    },
    {
      id: 'demorgan-inter',
      labelTh: "เดอมอร์แกน A' ∩ B'",
      descriptionTh: "อินเตอร์เซกชันของคอมพลีเมนต์ A' ∩ B' ให้บิตมาสก์เดียวกับ (A ∪ B)'",
    },
    {
      id: 'sym-diff',
      labelTh: 'ผลต่างสมมาตร A △ B',
      descriptionTh: 'สมาชิกที่อยู่ใน A หรือ B แต่ไม่อยู่พร้อมกันทั้งสองเซต',
    },
    {
      id: 'triple-inter',
      labelTh: 'ส่วนร่วม 3 เซต A ∩ B ∩ C',
      descriptionTh: 'สมาชิกที่อยู่ร่วมกันทั้งเซต A, B และ C',
    },
  ],
  'lab-conics': [
    {
      id: 'ellipse-default',
      labelTh: 'วงรี (a=5, b=3)',
      descriptionTh: 'วงรีแกนเอกแนวนอน c=4, e=0.80, PF₁+PF₂ = 10 = 2a',
    },
    {
      id: 'ellipse-circle',
      labelTh: 'วงรี → วงกลม (a=b=4)',
      descriptionTh: 'เมื่อ a = b จะได้ c = 0, e = 0 และวงรีกลายเป็นวงกลม',
    },
    {
      id: 'hyperbola-345',
      labelTh: 'ไฮเพอร์โบลา (a=3, b=4)',
      descriptionTh: 'c=5, e=5/3, เส้นกำกับ y = ±(4/3)x และ |PF₁-PF₂| = 6',
    },
    {
      id: 'parabola-up',
      labelTh: 'พาราโบลา (4c, c=2)',
      descriptionTh: 'x² = 8y จุดโฟกัส (0, 2), ไดเรกตริกซ์ y = -2, เลตัสเรกตัม 8',
    },
    {
      id: 'line-dist-345',
      labelTh: 'ระยะจุดถึงเส้นตรง (d=4)',
      descriptionTh: 'ระยะจาก P(2, 6) ถึงเส้นตรง 3x + 4y - 10 = 0 เท่ากับ 4',
    },
  ],
  'lab-stats': [
    {
      id: 'with-outlier',
      labelTh: 'มีค่านอกเกณฑ์ (62)',
      descriptionTh: 'ชุดข้อมูล สสวท. 2560 ที่มีค่านอกเกณฑ์ 62 เหนือรั้วบน 45.375',
    },
    {
      id: 'balanced',
      labelTh: 'ข้อมูลสมมาตร',
      descriptionTh: 'ค่าเฉลี่ย มัธยฐาน และฐานนิยมเท่ากันที่ 20 ไม่มีค่านอกเกณฑ์',
    },
    {
      id: 'skewed-right',
      labelTh: 'ข้อมูลเบ้ขวา',
      descriptionTh: 'หางข้อมูลยาวไปทางขวา ค่าเฉลี่ยสูงกว่ามัธยฐาน',
    },
    {
      id: 'normal-95',
      labelTh: 'โค้งปกติ 95% (±1.96)',
      descriptionTh: 'พื้นที่ใต้โค้งปกติมาตรฐาน P(-1.96 ≤ Z ≤ 1.96) ≈ 0.9500',
    },
  ],
};

/* --------------------------------------------------------------------------
   1. Shared Formatting, Numeric Safety & SVG Coordinate Helpers
   -------------------------------------------------------------------------- */

export interface Point2D {
  x: number;
  y: number;
}

export interface PlotPadding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface PlotTransform {
  width: number;
  height: number;
  pad: PlotPadding;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  toSvgX: (x: number) => number;
  toSvgY: (y: number) => number;
  toMathX: (sx: number) => number;
  toMathY: (sy: number) => number;
}

export interface PolyTerm {
  coeff: number;
  /** Variable suffix without coefficient, e.g. 'x^2', 'x', 'y', or '' for constant term. */
  varPart: string;
}

/** Clamps non-finite values and near-zero magnitudes (eliminating IEEE-754 -0, NaN, Infinity). */
export function clampZero(n: number, eps = 1e-10): number {
  if (!Number.isFinite(n) || Math.abs(n) < eps) return 0;
  return n;
}

function sanitizeDecimals(decimals: number, fallback: number): number {
  if (!Number.isFinite(decimals)) return fallback;
  return Math.min(20, Math.max(0, Math.round(decimals)));
}

/** Clamps a value to [min, max]; normalizes bounds, rejects non-finite inputs, and eliminates -0. */
export function clampRange(n: number, min: number, max: number): number {
  const minSafe = Number.isFinite(min) ? min : 0;
  const maxSafe = Number.isFinite(max) ? max : 0;
  const lo = Math.min(minSafe, maxSafe);
  const hi = Math.max(minSafe, maxSafe);
  if (!Number.isFinite(n)) return clampZero(lo);
  return clampZero(Math.min(hi, Math.max(lo, n)));
}

/** Compact number formatting stripping trailing zeros; NEVER outputs '-0', 'NaN', 'Infinity', or throws. */
export function fmtNum(n: number, decimals = 2): string {
  const d = sanitizeDecimals(decimals, 2);
  const c = clampZero(n);
  if (c === 0) return '0';
  const rounded = Number(c.toFixed(d));
  if (!Number.isFinite(rounded) || Object.is(rounded, -0) || rounded === 0) return '0';
  return rounded.toString();
}

/** Formats non-zero magnitudes adaptively so tiny values like 0.001 never collapse to '0'. */
function fmtNonZero(n: number, baseDecimals = 2): string {
  if (!Number.isFinite(n) || n === 0) return '0';
  const dBase = sanitizeDecimals(baseDecimals, 2);
  const base = fmtNum(n, dBase);
  if (base !== '0') return base;
  for (let d = dBase + 1; d <= 6; d++) {
    const rounded = Number(n.toFixed(d));
    if (Number.isFinite(rounded) && rounded !== 0 && !Object.is(rounded, -0)) {
      return rounded.toString();
    }
  }
  const prec = Number(n.toPrecision(2));
  return Number.isFinite(prec) && prec !== 0 ? prec.toString() : '0';
}

/** Fixed-decimal formatting (e.g. '0.9750', '0.0000') with strict signed-zero guard. */
export function fmtFixed(n: number, decimals = 4): string {
  const d = sanitizeDecimals(decimals, 4);
  const c = clampZero(n);
  const s = c.toFixed(d);
  return Number(s) === 0 ? (0).toFixed(d) : s;
}

/**
 * Formats integer values cleanly ('0', '1', '8'), exact 2-decimal values with 2 decimals ('0.80', '3.60'),
 * and repeating/finer values with up to `maxDecimals` ('1.6667', '10.6667').
 */
export function fmtAdaptive(n: number, minDecimals = 2, maxDecimals = 4): string {
  const minD = sanitizeDecimals(minDecimals, 2);
  const maxD = Math.max(minD, sanitizeDecimals(maxDecimals, 4));
  const c = clampZero(n);
  if (c === 0) return '0';
  if (Math.abs(c - Math.round(c)) < 1e-9) {
    return String(Math.round(c));
  }
  const fixedMin = Number(c.toFixed(minD));
  if (Math.abs(c - fixedMin) < 1e-9) {
    return fmtFixed(c, minD);
  }
  return fmtFixed(c, maxD);
}

/** Greatest common divisor of two integers (always positive; safe on non-finite inputs). */
export function gcdInt(a: number, b: number): number {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 1;
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  if (!Number.isFinite(x) || !Number.isFinite(y)) return 1;
  while (y > 0 && Number.isFinite(y)) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

/** Formats (x - h) cleanly: shift=0 -> 'x', shift=2 -> '(x - 2)', shift=-2 -> '(x + 2)'. */
export function formatLinearShift(varName: string, shift: number, decimals = 2): string {
  const s = clampZero(shift);
  const absStr = fmtNum(Math.abs(s), decimals);
  if (absStr === '0') return varName;
  return s > 0 ? `(${varName} - ${absStr})` : `(${varName} + ${absStr})`;
}

/** Formats unparenthesized linear shift for equation LHS: 'y', 'y - 2', 'y + 2'. */
export function formatLinearShiftBare(varName: string, shift: number, decimals = 2): string {
  const s = clampZero(shift);
  const absStr = fmtNum(Math.abs(s), decimals);
  if (absStr === '0') return varName;
  return s > 0 ? `${varName} - ${absStr}` : `${varName} + ${absStr}`;
}

/**
 * Formats polynomial/linear expressions safely into KaTeX or clean math text.
 * Guarantees: zero '+ -', '- -', standalone '1x'/'-1x', '0x', '-0', 'NaN', 'Infinity'.
 * Returns '0' if all terms vanish at the requested decimal precision.
 */
export function formatPolynomialLatex(terms: PolyTerm[], decimals = 2): string {
  const parts: string[] = [];
  for (const { coeff, varPart } of terms) {
    const c = clampZero(coeff);
    if (c === 0) continue;
    const numStr = fmtNum(Math.abs(c), decimals);
    if (numStr === '0') continue;
    const isOne = numStr === '1';
    const body = varPart ? (isOne ? varPart : `${numStr}${varPart}`) : numStr;
    if (parts.length === 0) {
      parts.push(c < 0 ? `-${body}` : body);
    } else {
      parts.push(c < 0 ? `- ${body}` : `+ ${body}`);
    }
  }
  return parts.length === 0 ? '0' : parts.join(' ');
}

/** Formats y = mx + c cleanly (e.g. 'y = 9x - 16', 'y = 2', 'y = x', 'y = -x + 3', 'y = 0'). */
export function formatLineEquationLatex(m: number, c: number, decimals = 2): string {
  const rhs = formatPolynomialLatex(
    [
      { coeff: m, varPart: 'x' },
      { coeff: c, varPart: '' },
    ],
    decimals,
  );
  return `y = ${rhs}`;
}

/**
 * Formats positive ratio num/den as reduced KaTeX fraction when numerator & denominator are
 * clean multiples of 0.5 (e.g., 4/3 -> '\frac{4}{3}', 4/2 -> '2', 3/3 -> '1'), else decimal.
 */
export function formatPositiveRatioLatex(num: number, den: number, decimals = 2): string {
  const n = Math.abs(clampZero(num));
  const d = Math.abs(clampZero(den));
  if (d === 0) return '0';
  const scaledN = Math.round(n * 2);
  const scaledD = Math.round(d * 2);
  if (Math.abs(n * 2 - scaledN) < 1e-6 && Math.abs(d * 2 - scaledD) < 1e-6 && scaledD > 0) {
    const g = gcdInt(scaledN, scaledD);
    const rn = scaledN / g;
    const rd = scaledD / g;
    if (rd === 1) return String(rn);
    return `\\frac{${rn}}{${rd}}`;
  }
  return fmtNum(n / d, decimals);
}

/** Formats positive ratio num/den in plain text for readable `output-*` cells (e.g. '4/3', '2'). */
export function formatPositiveRatioPlain(num: number, den: number, decimals = 2): string {
  const n = Math.abs(clampZero(num));
  const d = Math.abs(clampZero(den));
  if (d === 0) return '0';
  const scaledN = Math.round(n * 2);
  const scaledD = Math.round(d * 2);
  if (Math.abs(n * 2 - scaledN) < 1e-6 && Math.abs(d * 2 - scaledD) < 1e-6 && scaledD > 0) {
    const g = gcdInt(scaledN, scaledD);
    const rn = scaledN / g;
    const rd = scaledD / g;
    if (rd === 1) return String(rn);
    return `(${rn}/${rd})`;
  }
  return fmtNum(n / d, decimals);
}

/** Creates an invertible linear math-coordinate ↔ SVG-coordinate plot transform. */
export function createPlotTransform(
  width: number,
  height: number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  pad: PlotPadding = { top: 24, right: 24, bottom: 32, left: 38 },
): PlotTransform {
  const safeW = Number.isFinite(width) && width > 0 ? width : 560;
  const safeH = Number.isFinite(height) && height > 0 ? height : 400;
  const safePad: PlotPadding = {
    top: Number.isFinite(pad.top) && pad.top >= 0 ? pad.top : 24,
    right: Number.isFinite(pad.right) && pad.right >= 0 ? pad.right : 24,
    bottom: Number.isFinite(pad.bottom) && pad.bottom >= 0 ? pad.bottom : 32,
    left: Number.isFinite(pad.left) && pad.left >= 0 ? pad.left : 38,
  };
  const safeXMin = Number.isFinite(xMin) ? xMin : -10;
  const safeXMax =
    Number.isFinite(xMax) && Math.abs(xMax - safeXMin) >= 1e-12 ? xMax : safeXMin + 20;
  const safeYMin = Number.isFinite(yMin) ? yMin : -10;
  const safeYMax =
    Number.isFinite(yMax) && Math.abs(yMax - safeYMin) >= 1e-12 ? yMax : safeYMin + 20;

  const innerW = Math.max(1, safeW - safePad.left - safePad.right);
  const innerH = Math.max(1, safeH - safePad.top - safePad.bottom);
  const spanX = safeXMax - safeXMin;
  const spanY = safeYMax - safeYMin;

  return {
    width: safeW,
    height: safeH,
    pad: safePad,
    xMin: safeXMin,
    xMax: safeXMax,
    yMin: safeYMin,
    yMax: safeYMax,
    toSvgX: (x: number) => clampZero(safePad.left + ((clampZero(x) - safeXMin) / spanX) * innerW),
    toSvgY: (y: number) => clampZero(safePad.top + ((safeYMax - clampZero(y)) / spanY) * innerH),
    toMathX: (sx: number) => clampZero(safeXMin + ((clampZero(sx) - safePad.left) / innerW) * spanX),
    toMathY: (sy: number) => clampZero(safeYMax - ((clampZero(sy) - safePad.top) / innerH) * spanY),
  };
}

/** Converts sampled math points into an SVG path string with finite-coordinate guarding. */
export function pointsToSvgPath(points: Point2D[], plot: PlotTransform): string {
  const cmds: string[] = [];
  for (const pt of points) {
    if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) continue;
    const sx = plot.toSvgX(pt.x);
    const sy = plot.toSvgY(pt.y);
    if (!Number.isFinite(sx) || !Number.isFinite(sy)) continue;
    cmds.push(`${cmds.length === 0 ? 'M' : 'L'} ${sx.toFixed(2)} ${sy.toFixed(2)}`);
  }
  return cmds.join(' ');
}

/** Formats a 2D point as '(x, y)' with clamped signed zero. */
export function formatPoint(pt: Point2D, decimals = 2): string {
  return `(${fmtNum(pt.x, decimals)}, ${fmtNum(pt.y, decimals)})`;
}

/* --------------------------------------------------------------------------
   2. Lab 1 — Quadratic & Parabola Explorer (`lab-quadratic`)
   -------------------------------------------------------------------------- */

export type QuadraticKind = 'quadratic' | 'linear' | 'constant';
export type QuadraticRootKind =
  | 'two-real'
  | 'double'
  | 'complex'
  | 'linear-one'
  | 'none'
  | 'all-real';

export interface QuadraticAnalysis {
  kind: QuadraticKind;
  a: number;
  b: number;
  c: number;
  vertex: { h: number; k: number } | null;
  axisOfSymmetry: number | null;
  openingTh: string;
  discriminant: number | null;
  rootKind: QuadraticRootKind;
  realRoots: number[];
  complexRoots: { re: number; im: number } | null;
  yIntercept: { x: 0; y: number };
  domainText: string;
  rangeText: string;
  rangeLatex: string;
  standardLatex: string;
  vertexLatex: string | null;
  rootsTextTh: string;
  rootsLatex: string;
  probe: { x: number; y: number };
}

export function standardToVertex(
  a: number,
  b: number,
  c: number,
): { valid: true; h: number; k: number } | { valid: false } {
  const aClean = clampZero(a);
  if (aClean === 0) return { valid: false };
  const h = clampZero(-b / (2 * aClean));
  const k = clampZero(c - (b * b) / (4 * aClean));
  return { valid: true, h, k };
}

export function vertexToStandard(
  a: number,
  h: number,
  k: number,
): { a: number; b: number; c: number } {
  const aClean = clampZero(a);
  const hClean = clampZero(h);
  const kClean = clampZero(k);
  return {
    a: aClean,
    b: clampZero(-2 * aClean * hClean),
    c: clampZero(aClean * hClean * hClean + kClean),
  };
}

export function evaluateQuadratic(a: number, b: number, c: number, x: number): number {
  return clampZero(a * x * x + b * x + c);
}

export function formatVertexFormLatex(a: number, h: number, k: number, decimals = 2): string {
  const aClean = clampZero(a);
  const hClean = clampZero(h);
  const kClean = clampZero(k);
  const shift = formatLinearShift('x', hClean, decimals);
  const sqPart = `${shift}^2`;
  const aStr = aClean === 0 ? '0' : fmtNonZero(Math.abs(aClean), decimals);
  const coeffPrefix = aClean < 0 ? (aStr === '1' ? '-' : `-${aStr}`) : aStr === '1' ? '' : aStr;
  const kAbs = fmtNum(Math.abs(kClean), decimals);
  const kSuffix = kAbs === '0' ? '' : kClean > 0 ? ` + ${kAbs}` : ` - ${kAbs}`;
  return `f(x) = ${coeffPrefix}${sqPart}${kSuffix}`;
}

export function analyzeQuadratic(
  aRaw: number,
  bRaw: number,
  cRaw: number,
  probeXRaw = 0,
): QuadraticAnalysis {
  const a = clampZero(aRaw);
  const b = clampZero(bRaw);
  const c = clampZero(cRaw);
  const probeX = clampZero(probeXRaw);
  const probeY = evaluateQuadratic(a, b, c, probeX);

  // Preserve non-zero tiny leading coefficient `a` so f(x) never drops `x^2` for |a| in (1e-10, 0.005)
  const stdParts: string[] = [];
  if (a !== 0) {
    const aStr = fmtNonZero(Math.abs(a), 2);
    const body = aStr === '1' ? 'x^2' : `${aStr}x^2`;
    stdParts.push(a < 0 ? `-${body}` : body);
  }
  const tailPoly = formatPolynomialLatex([
    { coeff: b, varPart: 'x' },
    { coeff: c, varPart: '' },
  ]);
  if (stdParts.length === 0) {
    stdParts.push(tailPoly);
  } else if (tailPoly !== '0') {
    stdParts.push(tailPoly.startsWith('-') ? `- ${tailPoly.slice(1)}` : `+ ${tailPoly}`);
  }
  const standardLatex = `f(x) = ${stdParts.join(' ')}`;
  const yIntercept = { x: 0 as const, y: c };

  // Degenerate case: a === 0
  if (a === 0) {
    if (b !== 0) {
      const root = clampZero(-c / b);
      const rootStr = fmtNum(root, 2);
      return {
        kind: 'linear',
        a,
        b,
        c,
        vertex: null,
        axisOfSymmetry: null,
        openingTh: 'สมการเชิงเส้น (a = 0)',
        discriminant: null,
        rootKind: 'linear-one',
        realRoots: [root],
        complexRoots: null,
        yIntercept,
        domainText: 'ℝ',
        rangeText: '(-∞, ∞)',
        rangeLatex: '(-\\infty, \\infty)',
        standardLatex,
        vertexLatex: null,
        rootsTextTh: `x = ${rootStr}`,
        rootsLatex: `x = ${rootStr}`,
        probe: { x: probeX, y: probeY },
      };
    }

    const cStr = fmtNum(c, 2);
    if (c === 0) {
      return {
        kind: 'constant',
        a,
        b,
        c,
        vertex: null,
        axisOfSymmetry: null,
        openingTh: 'ฟังก์ชันศูนย์ (f(x) = 0)',
        discriminant: null,
        rootKind: 'all-real',
        realRoots: [],
        complexRoots: null,
        yIntercept,
        domainText: 'ℝ',
        rangeText: '{0}',
        rangeLatex: '\\{0\\}',
        standardLatex,
        vertexLatex: null,
        rootsTextTh: 'ทุกจำนวนจริง (x ∈ ℝ)',
        rootsLatex: 'x \\in \\mathbb{R}',
        probe: { x: probeX, y: probeY },
      };
    }

    return {
      kind: 'constant',
      a,
      b,
      c,
      vertex: null,
      axisOfSymmetry: null,
      openingTh: 'ฟังก์ชันคงตัว (a = 0, b = 0)',
      discriminant: null,
      rootKind: 'none',
      realRoots: [],
      complexRoots: null,
      yIntercept,
      domainText: 'ℝ',
      rangeText: `{${cStr}}`,
      rangeLatex: `\\{${cStr}\\}`,
      standardLatex,
      vertexLatex: null,
      rootsTextTh: 'ไม่มีรากจริง',
      rootsLatex: '\\text{ไม่มีรากจริง}',
      probe: { x: probeX, y: probeY },
    };
  }

  // True quadratic: a !== 0
  const h = clampZero(-b / (2 * a));
  const k = clampZero(c - (b * b) / (4 * a));
  const discriminant = clampZero(b * b - 4 * a * c);
  const kStr = fmtNum(k, 2);
  const openingTh = a > 0 ? 'หงายขึ้น (มีค่าต่ำสุด)' : 'คว่ำลง (มีค่าสูงสุด)';
  const rangeText = a > 0 ? `[${kStr}, ∞)` : `(-∞, ${kStr}]`;
  const rangeLatex = a > 0 ? `[${kStr}, \\infty)` : `(-\\infty, ${kStr}]`;
  const vertexLatex = formatVertexFormLatex(a, h, k);

  if (discriminant > 0) {
    const sqrtD = Math.sqrt(discriminant);
    let r1: number;
    let r2: number;
    if (b !== 0) {
      // Citardauq formula avoids catastrophic cancellation when b^2 >> 4ac (preserves Vieta x1*x2 = c/a)
      const q = -0.5 * (b + (b >= 0 ? sqrtD : -sqrtD));
      const raw1 = q / a;
      const raw2 = q !== 0 ? c / q : (-b + sqrtD) / (2 * a);
      r1 = !Number.isFinite(raw1) || Object.is(raw1, -0) || raw1 === 0 ? 0 : raw1;
      r2 = !Number.isFinite(raw2) || Object.is(raw2, -0) || raw2 === 0 ? 0 : raw2;
    } else {
      r1 = clampZero(-sqrtD / (2 * a));
      r2 = clampZero(sqrtD / (2 * a));
    }
    const realRoots = r1 <= r2 ? [r1, r2] : [r2, r1];
    const s1 = fmtNum(realRoots[0], 2);
    const s2 = fmtNum(realRoots[1], 2);
    return {
      kind: 'quadratic',
      a,
      b,
      c,
      vertex: { h, k },
      axisOfSymmetry: h,
      openingTh,
      discriminant,
      rootKind: 'two-real',
      realRoots,
      complexRoots: null,
      yIntercept,
      domainText: 'ℝ',
      rangeText,
      rangeLatex,
      standardLatex,
      vertexLatex,
      rootsTextTh: `x = ${s1}, ${s2}`,
      rootsLatex: `x = ${s1},\\; ${s2}`,
      probe: { x: probeX, y: probeY },
    };
  }

  if (discriminant === 0) {
    const hStr = fmtNum(h, 2);
    return {
      kind: 'quadratic',
      a,
      b,
      c,
      vertex: { h, k },
      axisOfSymmetry: h,
      openingTh,
      discriminant: 0,
      rootKind: 'double',
      realRoots: [h],
      complexRoots: null,
      yIntercept,
      domainText: 'ℝ',
      rangeText,
      rangeLatex,
      standardLatex,
      vertexLatex,
      rootsTextTh: `x = ${hStr} (รากซ้ำ)`,
      rootsLatex: `x = ${hStr} \\;(\\text{รากซ้ำ})`,
      probe: { x: probeX, y: probeY },
    };
  }

  // Complex conjugate roots (Δ < 0)
  const re = clampZero(-b / (2 * a));
  const rawIm = Math.sqrt(-discriminant) / (2 * Math.abs(a));
  const im = !Number.isFinite(rawIm) || rawIm === 0 ? 0 : rawIm;
  const imStr = fmtNonZero(im, 2);
  const imPart = imStr === '1' ? 'i' : `${imStr}i`;
  const complexPlain = re === 0 ? `±${imPart}` : `${fmtNum(re, 2)} ± ${imPart}`;
  const complexLatex = re === 0 ? `\\pm ${imPart}` : `${fmtNum(re, 2)} \\pm ${imPart}`;

  return {
    kind: 'quadratic',
    a,
    b,
    c,
    vertex: { h, k },
    axisOfSymmetry: h,
    openingTh,
    discriminant,
    rootKind: 'complex',
    realRoots: [],
    complexRoots: { re, im },
    yIntercept,
    domainText: 'ℝ',
    rangeText,
    rangeLatex,
    standardLatex,
    vertexLatex,
    rootsTextTh: `ไม่มีรากจริง (${complexPlain})`,
    rootsLatex: `x = ${complexLatex}`,
    probe: { x: probeX, y: probeY },
  };
}

/** Analytically clips parabola sampling to visible y-band to avoid extreme out-of-range SVG coords. */
export function sampleQuadraticCurve(
  aRaw: number,
  bRaw: number,
  cRaw: number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  samples = 160,
): Point2D[] {
  if (
    !Number.isFinite(xMin) ||
    !Number.isFinite(xMax) ||
    !Number.isFinite(yMin) ||
    !Number.isFinite(yMax) ||
    xMax <= xMin ||
    yMax <= yMin
  ) {
    return [];
  }
  const safeSamples = Math.round(clampRange(Number.isFinite(samples) ? samples : 160, 1, 2000));
  const a = clampZero(aRaw);
  const b = clampZero(bRaw);
  const c = clampZero(cRaw);

  if (a === 0) {
    const seg = clipLineToBox(b, -1, c, xMin, xMax, yMin, yMax);
    return seg ? [seg[0], seg[1]] : [];
  }

  const h = -b / (2 * a);
  const k = c - (b * b) / (4 * a);
  const margin = 1.5;
  const yTarget = a > 0 ? yMax + margin : yMin - margin;
  const diff = (yTarget - k) / a;
  if (!Number.isFinite(diff) || diff <= 0) return [];

  const span = Math.sqrt(diff);
  const lo = Math.max(xMin, h - span);
  const hi = Math.min(xMax, h + span);
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo) return [];

  const pts: Point2D[] = [];
  for (let i = 0; i <= safeSamples; i++) {
    const x = clampZero(lo + ((hi - lo) * i) / safeSamples);
    const y = a * x * x + b * x + c;
    if (Number.isFinite(y)) {
      pts.push({ x, y: clampZero(y) });
    }
  }
  return pts;
}

/* --------------------------------------------------------------------------
   3. Lab 2 — Unit Circle & Synchronized Trig Wave Lab (`lab-trig`)
   -------------------------------------------------------------------------- */

export const TRIG_SPECIAL_ANGLES = [
  0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360,
] as const;

export interface TrigExactEntry {
  deg: number;
  radLatex: string;
  radPlain: string;
  sinLatex: string;
  sinPlain: string;
  cosLatex: string;
  cosPlain: string;
  tanLatex: string | null;
  tanPlain: string | null;
}

const TRIG_EXACT_BY_NORM_DEG: Record<number, TrigExactEntry> = {
  0: {
    deg: 0,
    radLatex: '0',
    radPlain: '0',
    sinLatex: '0',
    sinPlain: '0',
    cosLatex: '1',
    cosPlain: '1',
    tanLatex: '0',
    tanPlain: '0',
  },
  30: {
    deg: 30,
    radLatex: '\\frac{\\pi}{6}',
    radPlain: 'π/6',
    sinLatex: '\\frac{1}{2}',
    sinPlain: '1/2',
    cosLatex: '\\frac{\\sqrt{3}}{2}',
    cosPlain: '√3/2',
    tanLatex: '\\frac{\\sqrt{3}}{3}',
    tanPlain: '√3/3',
  },
  45: {
    deg: 45,
    radLatex: '\\frac{\\pi}{4}',
    radPlain: 'π/4',
    sinLatex: '\\frac{\\sqrt{2}}{2}',
    sinPlain: '√2/2',
    cosLatex: '\\frac{\\sqrt{2}}{2}',
    cosPlain: '√2/2',
    tanLatex: '1',
    tanPlain: '1',
  },
  60: {
    deg: 60,
    radLatex: '\\frac{\\pi}{3}',
    radPlain: 'π/3',
    sinLatex: '\\frac{\\sqrt{3}}{2}',
    sinPlain: '√3/2',
    cosLatex: '\\frac{1}{2}',
    cosPlain: '1/2',
    tanLatex: '\\sqrt{3}',
    tanPlain: '√3',
  },
  90: {
    deg: 90,
    radLatex: '\\frac{\\pi}{2}',
    radPlain: 'π/2',
    sinLatex: '1',
    sinPlain: '1',
    cosLatex: '0',
    cosPlain: '0',
    tanLatex: null,
    tanPlain: null,
  },
  120: {
    deg: 120,
    radLatex: '\\frac{2\\pi}{3}',
    radPlain: '2π/3',
    sinLatex: '\\frac{\\sqrt{3}}{2}',
    sinPlain: '√3/2',
    cosLatex: '-\\frac{1}{2}',
    cosPlain: '-1/2',
    tanLatex: '-\\sqrt{3}',
    tanPlain: '-√3',
  },
  135: {
    deg: 135,
    radLatex: '\\frac{3\\pi}{4}',
    radPlain: '3π/4',
    sinLatex: '\\frac{\\sqrt{2}}{2}',
    sinPlain: '√2/2',
    cosLatex: '-\\frac{\\sqrt{2}}{2}',
    cosPlain: '-√2/2',
    tanLatex: '-1',
    tanPlain: '-1',
  },
  150: {
    deg: 150,
    radLatex: '\\frac{5\\pi}{6}',
    radPlain: '5π/6',
    sinLatex: '\\frac{1}{2}',
    sinPlain: '1/2',
    cosLatex: '-\\frac{\\sqrt{3}}{2}',
    cosPlain: '-√3/2',
    tanLatex: '-\\frac{\\sqrt{3}}{3}',
    tanPlain: '-√3/3',
  },
  180: {
    deg: 180,
    radLatex: '\\pi',
    radPlain: 'π',
    sinLatex: '0',
    sinPlain: '0',
    cosLatex: '-1',
    cosPlain: '-1',
    tanLatex: '0',
    tanPlain: '0',
  },
  210: {
    deg: 210,
    radLatex: '\\frac{7\\pi}{6}',
    radPlain: '7π/6',
    sinLatex: '-\\frac{1}{2}',
    sinPlain: '-1/2',
    cosLatex: '-\\frac{\\sqrt{3}}{2}',
    cosPlain: '-√3/2',
    tanLatex: '\\frac{\\sqrt{3}}{3}',
    tanPlain: '√3/3',
  },
  225: {
    deg: 225,
    radLatex: '\\frac{5\\pi}{4}',
    radPlain: '5π/4',
    sinLatex: '-\\frac{\\sqrt{2}}{2}',
    sinPlain: '-√2/2',
    cosLatex: '-\\frac{\\sqrt{2}}{2}',
    cosPlain: '-√2/2',
    tanLatex: '1',
    tanPlain: '1',
  },
  240: {
    deg: 240,
    radLatex: '\\frac{4\\pi}{3}',
    radPlain: '4π/3',
    sinLatex: '-\\frac{\\sqrt{3}}{2}',
    sinPlain: '-√3/2',
    cosLatex: '-\\frac{1}{2}',
    cosPlain: '-1/2',
    tanLatex: '\\sqrt{3}',
    tanPlain: '√3',
  },
  270: {
    deg: 270,
    radLatex: '\\frac{3\\pi}{2}',
    radPlain: '3π/2',
    sinLatex: '-1',
    sinPlain: '-1',
    cosLatex: '0',
    cosPlain: '0',
    tanLatex: null,
    tanPlain: null,
  },
  300: {
    deg: 300,
    radLatex: '\\frac{5\\pi}{3}',
    radPlain: '5π/3',
    sinLatex: '-\\frac{\\sqrt{3}}{2}',
    sinPlain: '-√3/2',
    cosLatex: '\\frac{1}{2}',
    cosPlain: '1/2',
    tanLatex: '-\\sqrt{3}',
    tanPlain: '-√3',
  },
  315: {
    deg: 315,
    radLatex: '\\frac{7\\pi}{4}',
    radPlain: '7π/4',
    sinLatex: '-\\frac{\\sqrt{2}}{2}',
    sinPlain: '-√2/2',
    cosLatex: '\\frac{\\sqrt{2}}{2}',
    cosPlain: '√2/2',
    tanLatex: '-1',
    tanPlain: '-1',
  },
  330: {
    deg: 330,
    radLatex: '\\frac{11\\pi}{6}',
    radPlain: '11π/6',
    sinLatex: '-\\frac{1}{2}',
    sinPlain: '-1/2',
    cosLatex: '\\frac{\\sqrt{3}}{2}',
    cosPlain: '√3/2',
    tanLatex: '-\\frac{\\sqrt{3}}{3}',
    tanPlain: '-√3/3',
  },
};

export interface TrigEvaluation {
  deg: number;
  normDeg: number;
  rad: number;
  radLatex: string | null;
  radPlain: string | null;
  sin: number;
  cos: number;
  tan: number | null;
  tanUndefined: boolean;
  isSpecialAngle: boolean;
  sinLatex: string;
  cosLatex: string;
  tanLatex: string;
  sinPlain: string | null;
  cosPlain: string | null;
  tanPlain: string | null;
  quadrant: 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'axis';
  astcCode: 'A' | 'S' | 'T' | 'C' | 'Axis';
  quadrantLabelTh: string;
  identitySum: number;
}

export interface TanWaveGeometry {
  branches: Array<Array<{ deg: number; y: number }>>;
  asymptotesDeg: number[];
}

/** Normalizes any angle in degrees to [0, 360) with signed-zero and 360°-wrap safety. */
export function normalizeAngleDeg(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  const raw = ((deg % 360) + 360) % 360;
  if (Math.abs(raw - 360) < 1e-9 || Math.abs(raw) < 1e-9) return 0;
  return clampZero(raw);
}

/** Formats integer multiples of 15° into reduced exact KaTeX radian strings (e.g. -150° -> '-\frac{5\pi}{6}'). */
export function degToExactRadLatex(deg: number): string | null {
  if (!Number.isFinite(deg)) return null;
  const rounded = Math.round(deg);
  if (Math.abs(deg - rounded) > 1e-9) return null;
  if (rounded === 0) return '0';
  if (Math.abs(rounded) % 15 !== 0) return null;

  const sign = rounded < 0 ? '-' : '';
  const absDeg = Math.abs(rounded);
  const g = gcdInt(absDeg, 180);
  const num = absDeg / g;
  const den = 180 / g;
  if (den === 1) {
    return num === 1 ? `${sign}\\pi` : `${sign}${num}\\pi`;
  }
  const numPart = num === 1 ? '\\pi' : `${num}\\pi`;
  return `${sign}\\frac{${numPart}}{${den}}`;
}

/** Formats integer multiples of 15° into plain text radians (e.g. 'π/6', '-5π/6', '2π'). */
export function degToExactRadPlain(deg: number): string | null {
  if (!Number.isFinite(deg)) return null;
  const rounded = Math.round(deg);
  if (Math.abs(deg - rounded) > 1e-9) return null;
  if (rounded === 0) return '0';
  if (Math.abs(rounded) % 15 !== 0) return null;

  const sign = rounded < 0 ? '-' : '';
  const absDeg = Math.abs(rounded);
  const g = gcdInt(absDeg, 180);
  const num = absDeg / g;
  const den = 180 / g;
  if (den === 1) {
    return num === 1 ? `${sign}π` : `${sign}${num}π`;
  }
  const numPart = num === 1 ? 'π' : `${num}π`;
  return `${sign}${numPart}/${den}`;
}

/** Snaps angle to nearest IPST special angle (coterminal across any 360° period) within toleranceDeg. */
export function snapToSpecialAngle(deg: number, toleranceDeg = 4): number {
  if (!Number.isFinite(deg)) return 0;
  const basePeriod = Math.floor(deg / 360) * 360;
  let bestAngle = deg;
  let bestDist = Infinity;
  for (const sp of TRIG_SPECIAL_ANGLES) {
    const candidate = basePeriod + sp;
    const dist = Math.abs(deg - candidate);
    if (dist <= toleranceDeg && dist < bestDist) {
      bestDist = dist;
      bestAngle = candidate;
    }
  }
  return clampZero(bestAngle);
}

/** Evaluates exact & numeric trigonometric quantities for any angle in degrees. */
export function evaluateTrig(degRaw: number): TrigEvaluation {
  const deg = clampZero(degRaw);
  const normDeg = normalizeAngleDeg(deg);
  const rad = clampZero((deg * Math.PI) / 180);
  const sinVal = clampZero(Math.sin(rad));
  const cosVal = clampZero(Math.cos(rad));
  const tanUndefined = Math.abs(cosVal) < 1e-10;
  const tanVal = tanUndefined ? null : clampZero(sinVal / cosVal);

  const isIntDeg = Math.abs(deg - Math.round(deg)) < 1e-9;
  const normInt = Math.round(normDeg) % 360;
  const exactEntry =
    isIntDeg && Object.prototype.hasOwnProperty.call(TRIG_EXACT_BY_NORM_DEG, normInt)
      ? TRIG_EXACT_BY_NORM_DEG[normInt]
      : undefined;

  const radLatex = degToExactRadLatex(deg);
  const radPlain = degToExactRadPlain(deg);

  let quadrant: TrigEvaluation['quadrant'];
  let astcCode: TrigEvaluation['astcCode'];
  let quadrantLabelTh: string;

  // Unified classification directly from clamped (sinVal, cosVal) guarantees 100% consistency
  // between quadrant, sin, cos, and tanUndefined for every real angle.
  if (sinVal === 0 && cosVal > 0) {
    quadrant = 'axis';
    astcCode = 'Axis';
    quadrantLabelTh = 'อยู่บนแกนพิกัด (+x, 0°)';
  } else if (cosVal === 0 && sinVal > 0) {
    quadrant = 'axis';
    astcCode = 'Axis';
    quadrantLabelTh = 'อยู่บนแกนพิกัด (+y, 90°)';
  } else if (sinVal === 0 && cosVal < 0) {
    quadrant = 'axis';
    astcCode = 'Axis';
    quadrantLabelTh = 'อยู่บนแกนพิกัด (-x, 180°)';
  } else if (cosVal === 0 && sinVal < 0) {
    quadrant = 'axis';
    astcCode = 'Axis';
    quadrantLabelTh = 'อยู่บนแกนพิกัด (-y, 270°)';
  } else if (sinVal > 0 && cosVal > 0) {
    quadrant = 'Q1';
    astcCode = 'A';
    quadrantLabelTh = 'จตุภาคที่ 1 (Q1: All เป็นบวก)';
  } else if (sinVal > 0 && cosVal < 0) {
    quadrant = 'Q2';
    astcCode = 'S';
    quadrantLabelTh = 'จตุภาคที่ 2 (Q2: sin เป็นบวก)';
  } else if (sinVal < 0 && cosVal < 0) {
    quadrant = 'Q3';
    astcCode = 'T';
    quadrantLabelTh = 'จตุภาคที่ 3 (Q3: tan เป็นบวก)';
  } else {
    quadrant = 'Q4';
    astcCode = 'C';
    quadrantLabelTh = 'จตุภาคที่ 4 (Q4: cos เป็นบวก)';
  }

  return {
    deg,
    normDeg,
    rad,
    radLatex,
    radPlain,
    sin: sinVal,
    cos: cosVal,
    tan: tanVal,
    tanUndefined,
    isSpecialAngle: Boolean(exactEntry),
    sinLatex: exactEntry ? exactEntry.sinLatex : fmtFixed(sinVal, 4),
    cosLatex: exactEntry ? exactEntry.cosLatex : fmtFixed(cosVal, 4),
    tanLatex: tanUndefined
      ? '\\text{ไม่นิยาม}'
      : exactEntry && exactEntry.tanLatex !== null
        ? exactEntry.tanLatex
        : fmtFixed(tanVal ?? 0, 4),
    sinPlain: exactEntry ? exactEntry.sinPlain : null,
    cosPlain: exactEntry ? exactEntry.cosPlain : null,
    tanPlain: tanUndefined ? null : (exactEntry?.tanPlain ?? null),
    quadrant,
    astcCode,
    quadrantLabelTh,
    identitySum: clampZero(sinVal * sinVal + cosVal * cosVal),
  };
}

/**
 * Generates disjoint analytical branches for y = tan(deg) clipped cleanly to [-yClip, +yClip],
 * plus exact asymptote locations at 90° + 180°k. Zero vertical jump lines, bounded runtime!
 */
export function generateTanBranches(
  minDeg: number,
  maxDeg: number,
  yClip = 4,
  samplesPerBranch = 48,
): TanWaveGeometry {
  if (!Number.isFinite(minDeg) || !Number.isFinite(maxDeg) || maxDeg <= minDeg) {
    return { branches: [], asymptotesDeg: [] };
  }
  const safeClip = Math.max(0.5, Number.isFinite(yClip) ? yClip : 4);
  const safeSamples = Math.round(
    clampRange(Number.isFinite(samplesPerBranch) ? samplesPerBranch : 48, 2, 500),
  );

  // Cap maximum periods generated so extreme spans (e.g. [-1e12, 1e12]) return immediately.
  const MAX_PERIODS = 200;
  const effMaxDeg =
    maxDeg - minDeg > MAX_PERIODS * 180 ? minDeg + MAX_PERIODS * 180 : maxDeg;

  const halfSpanDeg = (Math.atan(safeClip) * 180) / Math.PI;
  const branches: Array<Array<{ deg: number; y: number }>> = [];
  const kStart = Math.floor((minDeg - halfSpanDeg) / 180) - 1;
  const kEnd = Math.min(kStart + MAX_PERIODS + 4, Math.ceil((effMaxDeg + halfSpanDeg) / 180) + 1);

  for (let k = kStart; k <= kEnd; k++) {
    const lo = Math.max(minDeg, k * 180 - halfSpanDeg);
    const hi = Math.min(effMaxDeg, k * 180 + halfSpanDeg);
    if (hi <= lo + 1e-6) continue;
    const branch: Array<{ deg: number; y: number }> = [];
    for (let i = 0; i <= safeSamples; i++) {
      const deg = clampZero(lo + ((hi - lo) * i) / safeSamples);
      const rad = (deg * Math.PI) / 180;
      const y = clampZero(clampRange(clampZero(Math.tan(rad)), -safeClip, safeClip));
      branch.push({ deg, y });
    }
    branches.push(branch);
  }

  const asymptotesDeg: number[] = [];
  const aStart = Math.floor((minDeg - 90) / 180) - 1;
  const aEnd = Math.min(aStart + MAX_PERIODS + 4, Math.ceil((effMaxDeg - 90) / 180) + 1);
  for (let k = aStart; k <= aEnd; k++) {
    const aDeg = clampZero(90 + 180 * k);
    if (aDeg > minDeg + 1e-6 && aDeg < effMaxDeg - 1e-6) {
      asymptotesDeg.push(aDeg);
    }
  }

  return { branches, asymptotesDeg };
}

/** Samples sin or cos wave smoothly over [minDeg, maxDeg]. */
export function sampleTrigWave(
  fn: 'sin' | 'cos',
  minDeg: number,
  maxDeg: number,
  samples = 180,
): Array<{ deg: number; y: number }> {
  if (!Number.isFinite(minDeg) || !Number.isFinite(maxDeg) || maxDeg <= minDeg) {
    return [];
  }
  const safeSamples = Math.round(clampRange(Number.isFinite(samples) ? samples : 180, 1, 2000));
  const pts: Array<{ deg: number; y: number }> = [];
  for (let i = 0; i <= safeSamples; i++) {
    const deg = clampZero(minDeg + ((maxDeg - minDeg) * i) / safeSamples);
    const rad = (deg * Math.PI) / 180;
    const y = clampZero(fn === 'sin' ? Math.sin(rad) : Math.cos(rad));
    pts.push({ deg, y });
  }
  return pts;
}

/* --------------------------------------------------------------------------
   4. Lab 3 — Calculus Derivative & Definite Integral Lab (`lab-calculus`)
   -------------------------------------------------------------------------- */

export type CalculusFnId = 'cubic' | 'quadratic' | 'parabola-shift' | 'sine' | 'cubic-pos';
export type RiemannRule = 'left' | 'right' | 'midpoint' | 'trapezoid';

export interface CalculusFunctionDef {
  id: CalculusFnId;
  labelTh: string;
  fLatex: string;
  dfLatex: string;
  FLatex: string;
  defaultX0: number;
  defaultA: number;
  defaultB: number;
  yRange: [number, number];
  f: (x: number) => number;
  df: (x: number) => number;
  F: (x: number) => number;
  rootsIn: (lo: number, hi: number) => number[];
  /** Optional closed-form O(1) geometric area ∫_lo^hi |f(x)| dx for periodic functions. */
  geometricAreaIn?: (lo: number, hi: number) => number;
}

/** Exact unique real root of (1/3)x^3 - x^2 + 2 = 0 via Cardano's formula (residual < 1e-15). */
const CUBIC_POS_ROOT = 1 + Math.cbrt(-2 + Math.sqrt(3)) + Math.cbrt(-2 - Math.sqrt(3));

function filterStrictlyInside(candidates: number[], lo: number, hi: number): number[] {
  return candidates.filter((r) => r > lo + 1e-12 && r < hi - 1e-12).sort((u, v) => u - v);
}

export const CALCULUS_FUNCTIONS: Record<CalculusFnId, CalculusFunctionDef> = {
  cubic: {
    id: 'cubic',
    labelTh: 'f(x) = x³ - 3x',
    fLatex: 'x^3 - 3x',
    dfLatex: '3x^2 - 3',
    FLatex: '\\frac{1}{4}x^4 - \\frac{3}{2}x^2',
    defaultX0: 2,
    defaultA: -1,
    defaultB: 2,
    yRange: [-6, 6],
    f: (x) => x * x * x - 3 * x,
    df: (x) => 3 * x * x - 3,
    F: (x) => 0.25 * x * x * x * x - 1.5 * x * x,
    rootsIn: (lo, hi) => filterStrictlyInside([-Math.sqrt(3), 0, Math.sqrt(3)], lo, hi),
  },
  quadratic: {
    id: 'quadratic',
    labelTh: 'f(x) = x²',
    fLatex: 'x^2',
    dfLatex: '2x',
    FLatex: '\\frac{1}{3}x^3',
    defaultX0: 1.5,
    defaultA: 0,
    defaultB: 3,
    yRange: [-2, 10],
    f: (x) => x * x,
    df: (x) => 2 * x,
    F: (x) => (x * x * x) / 3,
    rootsIn: (lo, hi) => filterStrictlyInside([0], lo, hi),
  },
  'parabola-shift': {
    id: 'parabola-shift',
    labelTh: 'f(x) = -x² + 4x',
    fLatex: '-x^2 + 4x',
    dfLatex: '-2x + 4',
    FLatex: '-\\frac{1}{3}x^3 + 2x^2',
    defaultX0: 1,
    defaultA: 0,
    defaultB: 4,
    yRange: [-5, 6],
    f: (x) => -x * x + 4 * x,
    df: (x) => -2 * x + 4,
    F: (x) => -(x * x * x) / 3 + 2 * x * x,
    rootsIn: (lo, hi) => filterStrictlyInside([0, 4], lo, hi),
  },
  sine: {
    id: 'sine',
    labelTh: 'f(x) = 2 sin(x)',
    fLatex: '2\\sin(x)',
    dfLatex: '2\\cos(x)',
    FLatex: '-2\\cos(x)',
    defaultX0: 0,
    defaultA: 0,
    defaultB: 3,
    yRange: [-3.5, 3.5],
    f: (x) => 2 * Math.sin(x),
    df: (x) => 2 * Math.cos(x),
    F: (x) => -2 * Math.cos(x),
    rootsIn: (lo, hi) => {
      if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo) return [];
      const kMin = Math.floor(lo / Math.PI) - 1;
      const kMax = Math.ceil(hi / Math.PI) + 1;
      if (kMax - kMin > 10000) return [];
      const roots: number[] = [];
      for (let k = kMin; k <= kMax; k++) {
        const r = k * Math.PI;
        if (r > lo + 1e-12 && r < hi - 1e-12) {
          roots.push(r);
        }
      }
      return roots;
    },
    geometricAreaIn: (lo, hi) => {
      if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo) return 0;
      const kStart = Math.ceil(lo / Math.PI);
      const kEnd = Math.floor(hi / Math.PI);
      const fAtKPi = (k: number) => (Math.abs(k % 2) < 0.5 ? -2 : 2);
      if (kStart > kEnd) {
        return clampZero(Math.abs(-2 * Math.cos(hi) - -2 * Math.cos(lo)));
      }
      const lead = Math.abs(fAtKPi(kStart) - -2 * Math.cos(lo));
      const full = (kEnd - kStart) * 4;
      const trail = Math.abs(-2 * Math.cos(hi) - fAtKPi(kEnd));
      return clampZero(lead + full + trail);
    },
  },
  'cubic-pos': {
    id: 'cubic-pos',
    labelTh: 'f(x) = (1/3)x³ - x² + 2',
    fLatex: '\\frac{1}{3}x^3 - x^2 + 2',
    dfLatex: 'x^2 - 2x',
    FLatex: '\\frac{1}{12}x^4 - \\frac{1}{3}x^3 + 2x',
    defaultX0: 1,
    defaultA: -2,
    defaultB: 2,
    yRange: [-5, 6],
    f: (x) => (x * x * x) / 3 - x * x + 2,
    df: (x) => x * x - 2 * x,
    F: (x) => (x * x * x * x) / 12 - (x * x * x) / 3 + 2 * x,
    rootsIn: (lo, hi) => filterStrictlyInside([CUBIC_POS_ROOT], lo, hi),
  },
};

export interface DerivativeAnalysis {
  fnId: CalculusFnId;
  x0: number;
  y0: number;
  h: number;
  tangentSlope: number;
  tangentIntercept: number;
  tangentLatex: string;
  secantDefined: boolean;
  secantPoint: Point2D | null;
  secantSlope: number | null;
  slopeError: number;
  monotoneStatus: 'increasing' | 'decreasing' | 'critical';
  monotoneLabelTh: string;
}

export interface RiemannSlice {
  xLeft: number;
  xRight: number;
  yLeft: number;
  yRight: number;
  sampleX: number;
  sampleY: number;
  isPositive: boolean;
}

export interface IntegralAnalysis {
  fnId: CalculusFnId;
  a: number;
  b: number;
  n: number;
  rule: RiemannRule;
  reversedBounds: boolean;
  degenerateBounds: boolean;
  riemannSum: number;
  exactSigned: number;
  geometricArea: number;
  approximationError: number;
  slices: RiemannSlice[];
}

export function computeDerivativeAnalysis(
  fnId: CalculusFnId,
  x0Raw: number,
  hRaw: number,
): DerivativeAnalysis {
  const fn = CALCULUS_FUNCTIONS[fnId];
  const x0 = clampZero(x0Raw);
  const h = clampZero(hRaw);
  const y0 = clampZero(fn.f(x0));
  const tangentSlope = clampZero(fn.df(x0));
  const tangentIntercept = clampZero(y0 - tangentSlope * x0);
  const tangentLatex = formatLineEquationLatex(tangentSlope, tangentIntercept, 2);

  let secantDefined = false;
  let secantPoint: Point2D | null = null;
  let secantSlope: number | null = null;
  let slopeError = 0;

  if (Math.abs(h) >= 1e-6) {
    secantDefined = true;
    const x1 = clampZero(x0 + h);
    const y1 = clampZero(fn.f(x1));
    secantPoint = { x: x1, y: y1 };
    secantSlope = clampZero((y1 - y0) / h);
    slopeError = clampZero(Math.abs(secantSlope - tangentSlope));
  }

  let monotoneStatus: DerivativeAnalysis['monotoneStatus'];
  let monotoneLabelTh: string;
  if (tangentSlope > 1e-9) {
    monotoneStatus = 'increasing';
    monotoneLabelTh = 'ฟังก์ชันเพิ่ม (f′(x₀) > 0)';
  } else if (tangentSlope < -1e-9) {
    monotoneStatus = 'decreasing';
    monotoneLabelTh = 'ฟังก์ชันลด (f′(x₀) < 0)';
  } else {
    monotoneStatus = 'critical';
    monotoneLabelTh = 'จุดวิกฤต (f′(x₀) = 0)';
  }

  return {
    fnId,
    x0,
    y0,
    h,
    tangentSlope,
    tangentIntercept,
    tangentLatex,
    secantDefined,
    secantPoint,
    secantSlope,
    slopeError,
    monotoneStatus,
    monotoneLabelTh,
  };
}

export function computeIntegralAnalysis(
  fnId: CalculusFnId,
  aRaw: number,
  bRaw: number,
  nRaw: number,
  rule: RiemannRule,
): IntegralAnalysis {
  const fn = CALCULUS_FUNCTIONS[fnId];
  const a = clampZero(aRaw);
  const b = clampZero(bRaw);
  const n = Math.round(clampRange(nRaw, 1, 100));
  const reversedBounds = a > b + 1e-12;
  const degenerateBounds = Math.abs(b - a) < 1e-12;

  if (degenerateBounds) {
    return {
      fnId,
      a,
      b,
      n,
      rule,
      reversedBounds: false,
      degenerateBounds: true,
      riemannSum: 0,
      exactSigned: 0,
      geometricArea: 0,
      approximationError: 0,
      slices: [],
    };
  }

  const exactSigned = clampZero(fn.F(b) - fn.F(a));
  const dx = (b - a) / n;
  const slices: RiemannSlice[] = [];
  let sum = 0;

  for (let i = 0; i < n; i++) {
    const xStart = a + i * dx;
    const xEnd = a + (i + 1) * dx;
    const xLeft = Math.min(xStart, xEnd);
    const xRight = Math.max(xStart, xEnd);
    const yLeft = clampZero(fn.f(xLeft));
    const yRight = clampZero(fn.f(xRight));

    let sampleX: number;
    let sampleY: number;
    if (rule === 'left') {
      sampleX = xStart;
      sampleY = clampZero(fn.f(sampleX));
      sum += sampleY * dx;
    } else if (rule === 'right') {
      sampleX = xEnd;
      sampleY = clampZero(fn.f(sampleX));
      sum += sampleY * dx;
    } else if (rule === 'midpoint') {
      sampleX = (xStart + xEnd) / 2;
      sampleY = clampZero(fn.f(sampleX));
      sum += sampleY * dx;
    } else {
      sampleX = (xStart + xEnd) / 2;
      sampleY = clampZero((fn.f(xStart) + fn.f(xEnd)) / 2);
      sum += sampleY * dx;
    }

    slices.push({
      xLeft,
      xRight,
      yLeft,
      yRight,
      sampleX,
      sampleY,
      isPositive: sampleY >= 0,
    });
  }

  const riemannSum = clampZero(sum);

  // Machine-exact geometric area: O(1) closed-form when provided, else exact root partition
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  let geometricArea = 0;
  if (fn.geometricAreaIn) {
    geometricArea = fn.geometricAreaIn(lo, hi);
  } else {
    const partition = [lo, ...fn.rootsIn(lo, hi), hi];
    for (let j = 0; j < partition.length - 1; j++) {
      geometricArea += Math.abs(fn.F(partition[j + 1]) - fn.F(partition[j]));
    }
  }
  geometricArea = clampZero(geometricArea);
  const approximationError = clampZero(Math.abs(riemannSum - exactSigned));

  return {
    fnId,
    a,
    b,
    n,
    rule,
    reversedBounds,
    degenerateBounds: false,
    riemannSum,
    exactSigned,
    geometricArea,
    approximationError,
    slices,
  };
}

export function sampleCalculusCurve(
  fnId: CalculusFnId,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  samples = 180,
): Point2D[] {
  if (
    !Number.isFinite(xMin) ||
    !Number.isFinite(xMax) ||
    !Number.isFinite(yMin) ||
    !Number.isFinite(yMax) ||
    xMax <= xMin ||
    yMax <= yMin
  ) {
    return [];
  }
  const safeSamples = Math.round(clampRange(Number.isFinite(samples) ? samples : 180, 1, 2000));
  const fn = CALCULUS_FUNCTIONS[fnId];
  const pts: Point2D[] = [];
  const margin = (yMax - yMin) * 0.25;
  for (let i = 0; i <= safeSamples; i++) {
    const x = clampZero(xMin + ((xMax - xMin) * i) / safeSamples);
    const y = fn.f(x);
    if (Number.isFinite(y) && y >= yMin - margin && y <= yMax + margin) {
      pts.push({ x, y: clampZero(y) });
    }
  }
  return pts;
}

/* --------------------------------------------------------------------------
   5. Lab 4 — Interactive Venn Diagram & Set Operations Lab (`lab-sets`)
   -------------------------------------------------------------------------- */

export type VennMode = 2 | 3;

export interface VennRegionGeometry {
  index: number;
  bits: string;
  pathD: string;
  labelX: number;
  labelY: number;
  ariaLabelTh: string;
}

export interface VennCircleGeometry {
  id: 'A' | 'B' | 'C';
  cx: number;
  cy: number;
  r: number;
  labelX: number;
  labelY: number;
}

export interface VennLayout {
  mode: VennMode;
  viewBox: '0 0 440 360';
  universeRect: { x: 12; y: 12; width: 416; height: 336 };
  circles: VennCircleGeometry[];
  universeLabel: { x: 34; y: 38 };
  regions: VennRegionGeometry[];
}

export type SetExprResult =
  | { ok: true; mask: number; activeBits: string[]; canonicalExpr: string }
  | { ok: false; errorTh: string };

export interface InclusionExclusionSummary {
  mode: VennMode;
  nU: number;
  nA: number;
  nB: number;
  nC?: number;
  nAB: number;
  nAC?: number;
  nBC?: number;
  nABC?: number;
  nUnion: number;
  formulaRhs: number;
  verified: boolean;
  formulaLatex: string;
  substitutedLatex: string;
  plainEquation: string;
}

export const DEFAULT_VENN_2_COUNTS: Record<string, number> = {
  '00': 6,
  '01': 8,
  '10': 6,
  '11': 4,
};

export const DEFAULT_VENN_3_COUNTS: Record<string, number> = {
  '000': 5,
  '001': 7,
  '010': 6,
  '011': 4,
  '100': 5,
  '101': 3,
  '110': 2,
  '111': 3,
};

/** Exact TCAS68 Q29 counts: n(A)=40, n(A∩B)=27, n(A∩C)=21, n(A∩B∩C)=10 ⇒ n(A-(B∪C))=2. */
export const TCAS68_Q29_COUNTS: Record<string, number> = {
  '000': 5,
  '001': 2,
  '010': 8,
  '011': 17,
  '100': 6,
  '101': 11,
  '110': 4,
  '111': 10,
};

const VENN_LAYOUT_2: VennLayout = {
  mode: 2,
  viewBox: '0 0 440 360',
  universeRect: { x: 12, y: 12, width: 416, height: 336 },
  universeLabel: { x: 34, y: 38 },
  circles: [
    { id: 'A', cx: 162, cy: 180, r: 105, labelX: 92, labelY: 66 },
    { id: 'B', cx: 278, cy: 180, r: 105, labelX: 348, labelY: 66 },
  ],
  regions: [
    {
      index: 0,
      bits: '00',
      pathD:
        'M 12.0000 12.0000 L 428.0000 12.0000 L 428.0000 348.0000 L 12.0000 348.0000 Z M 220.0000 92.4729 A 105.0000 105.0000 0 1 0 220.0000 267.5271 A 105.0000 105.0000 0 1 0 220.0000 92.4729 Z',
      labelX: 392,
      labelY: 322,
      ariaLabelTh: 'นอกเซต A และ B (U - (A ∪ B))',
    },
    {
      index: 1,
      bits: '01',
      pathD:
        'M 220.0000 92.4729 A 105.0000 105.0000 0 1 0 220.0000 267.5271 A 105.0000 105.0000 0 0 1 220.0000 92.4729 Z',
      labelX: 115,
      labelY: 180,
      ariaLabelTh: 'เฉพาะเซต A (A - B)',
    },
    {
      index: 2,
      bits: '10',
      pathD:
        'M 220.0000 92.4729 A 105.0000 105.0000 0 1 1 220.0000 267.5271 A 105.0000 105.0000 0 0 0 220.0000 92.4729 Z',
      labelX: 325,
      labelY: 180,
      ariaLabelTh: 'เฉพาะเซต B (B - A)',
    },
    {
      index: 3,
      bits: '11',
      pathD:
        'M 220.0000 92.4729 A 105.0000 105.0000 0 0 1 220.0000 267.5271 A 105.0000 105.0000 0 0 1 220.0000 92.4729 Z',
      labelX: 220,
      labelY: 180,
      ariaLabelTh: 'ส่วนร่วม A และ B (A ∩ B)',
    },
  ],
};

const VENN_LAYOUT_3: VennLayout = {
  mode: 3,
  viewBox: '0 0 440 360',
  universeRect: { x: 12, y: 12, width: 416, height: 336 },
  universeLabel: { x: 34, y: 38 },
  circles: [
    { id: 'A', cx: 168, cy: 134.966679, r: 95, labelX: 86, labelY: 54 },
    { id: 'B', cx: 272, cy: 134.966679, r: 95, labelX: 354, labelY: 54 },
    { id: 'C', cx: 220, cy: 225.033321, r: 95, labelX: 220, labelY: 336 },
  ],
  regions: [
    {
      index: 0,
      bits: '000',
      pathD:
        'M 12.0000 12.0000 L 428.0000 12.0000 L 428.0000 348.0000 L 12.0000 348.0000 Z M 220.0000 55.4620 A 95.0000 95.0000 0 1 0 125.1469 219.7524 A 95.0000 95.0000 0 1 0 314.8531 219.7524 A 95.0000 95.0000 0 1 0 220.0000 55.4620 Z',
      labelX: 392,
      labelY: 322,
      ariaLabelTh: 'นอกเซต A, B และ C (U - (A ∪ B ∪ C))',
    },
    {
      index: 1,
      bits: '001',
      pathD:
        'M 220.0000 55.4620 A 95.0000 95.0000 0 1 0 125.1469 219.7524 A 95.0000 95.0000 0 0 1 177.1469 140.2476 A 95.0000 95.0000 0 0 1 220.0000 55.4620 Z',
      labelX: 129,
      labelY: 112,
      ariaLabelTh: 'เฉพาะเซต A (A - (B ∪ C))',
    },
    {
      index: 2,
      bits: '010',
      pathD:
        'M 314.8531 219.7524 A 95.0000 95.0000 0 1 0 220.0000 55.4620 A 95.0000 95.0000 0 0 1 262.8531 140.2476 A 95.0000 95.0000 0 0 1 314.8531 219.7524 Z',
      labelX: 311,
      labelY: 112,
      ariaLabelTh: 'เฉพาะเซต B (B - (A ∪ C))',
    },
    {
      index: 3,
      bits: '011',
      pathD:
        'M 220.0000 55.4620 A 95.0000 95.0000 0 0 0 177.1469 140.2476 A 95.0000 95.0000 0 0 1 262.8531 140.2476 A 95.0000 95.0000 0 0 0 220.0000 55.4620 Z',
      labelX: 220,
      labelY: 98,
      ariaLabelTh: 'เฉพาะ A และ B ไม่รวม C ((A ∩ B) - C)',
    },
    {
      index: 4,
      bits: '100',
      pathD:
        'M 125.1469 219.7524 A 95.0000 95.0000 0 1 0 314.8531 219.7524 A 95.0000 95.0000 0 0 1 220.0000 214.4714 A 95.0000 95.0000 0 0 1 125.1469 219.7524 Z',
      labelX: 220,
      labelY: 270,
      ariaLabelTh: 'เฉพาะเซต C (C - (A ∪ B))',
    },
    {
      index: 5,
      bits: '101',
      pathD:
        'M 125.1469 219.7524 A 95.0000 95.0000 0 0 0 220.0000 214.4714 A 95.0000 95.0000 0 0 1 177.1469 140.2476 A 95.0000 95.0000 0 0 0 125.1469 219.7524 Z',
      labelX: 162,
      labelY: 198,
      ariaLabelTh: 'เฉพาะ A และ C ไม่รวม B ((A ∩ C) - B)',
    },
    {
      index: 6,
      bits: '110',
      pathD:
        'M 314.8531 219.7524 A 95.0000 95.0000 0 0 0 262.8531 140.2476 A 95.0000 95.0000 0 0 1 220.0000 214.4714 A 95.0000 95.0000 0 0 0 314.8531 219.7524 Z',
      labelX: 278,
      labelY: 198,
      ariaLabelTh: 'เฉพาะ B และ C ไม่รวม A ((B ∩ C) - A)',
    },
    {
      index: 7,
      bits: '111',
      pathD:
        'M 220.0000 214.4714 A 95.0000 95.0000 0 0 0 262.8531 140.2476 A 95.0000 95.0000 0 0 0 177.1469 140.2476 A 95.0000 95.0000 0 0 0 220.0000 214.4714 Z',
      labelX: 220,
      labelY: 165,
      ariaLabelTh: 'ส่วนร่วมทั้ง 3 เซต (A ∩ B ∩ C)',
    },
  ],
};

export function getVennLayout(mode: VennMode): VennLayout {
  return mode === 2 ? VENN_LAYOUT_2 : VENN_LAYOUT_3;
}

const CANONICAL_2SET: Record<number, string> = {
  0x00: '∅',
  0x01: "(A ∪ B)'",
  0x02: 'A - B',
  0x03: "B'",
  0x04: 'B - A',
  0x05: "A'",
  0x06: 'A △ B',
  0x07: "(A ∩ B)'",
  0x08: 'A ∩ B',
  0x09: "(A △ B)'",
  0x0a: 'A',
  0x0b: "A ∪ B'",
  0x0c: 'B',
  0x0d: "A' ∪ B",
  0x0e: 'A ∪ B',
  0x0f: 'U',
};

const CANONICAL_3SET: Record<number, string> = {
  0x00: '∅',
  0xff: 'U',
  0xaa: 'A',
  0xcc: 'B',
  0xf0: 'C',
  0x55: "A'",
  0x33: "B'",
  0x0f: "C'",
  0xee: 'A ∪ B',
  0xfa: 'A ∪ C',
  0xfc: 'B ∪ C',
  0xfe: 'A ∪ B ∪ C',
  0x01: "(A ∪ B ∪ C)'",
  0x11: "(A ∪ B)'",
  0x88: 'A ∩ B',
  0xa0: 'A ∩ C',
  0xc0: 'B ∩ C',
  0x80: 'A ∩ B ∩ C',
  0x7f: "(A ∩ B ∩ C)'",
  0x77: "(A ∩ B)'",
  0x02: 'A - (B ∪ C)',
  0x04: 'B - (A ∪ C)',
  0x10: 'C - (A ∪ B)',
  0x22: 'A - B',
  0x44: 'B - A',
  0x0a: 'A - C',
  0x0c: 'B - C',
  0x50: 'C - A',
  0x30: 'C - B',
  0x08: '(A ∩ B) - C',
  0x20: '(A ∩ C) - B',
  0x40: '(B ∩ C) - A',
  0x66: 'A △ B',
  0x96: 'A △ B △ C',
};

const MINTERM_LABELS_3: Record<number, string> = {
  0: "(A ∪ B ∪ C)'",
  1: 'A - (B ∪ C)',
  2: 'B - (A ∪ C)',
  3: '(A ∩ B) - C',
  4: 'C - (A ∪ B)',
  5: '(A ∩ C) - B',
  6: '(B ∩ C) - A',
  7: 'A ∩ B ∩ C',
};

export function bitmaskToActiveBits(mask: number, mode: VennMode): string[] {
  const total = mode === 2 ? 4 : 8;
  const active: string[] = [];
  for (let m = 0; m < total; m++) {
    if ((mask & (1 << m)) !== 0) {
      active.push(m.toString(2).padStart(mode, '0'));
    }
  }
  return active;
}

export function bitmaskToCanonicalExpr(maskRaw: number, mode: VennMode): string {
  const universe = mode === 2 ? 0x0f : 0xff;
  const mask = maskRaw & universe;
  if (mode === 2) {
    return CANONICAL_2SET[mask] ?? '∅';
  }
  if (Object.prototype.hasOwnProperty.call(CANONICAL_3SET, mask)) {
    return CANONICAL_3SET[mask];
  }
  const parts: string[] = [];
  for (let m = 0; m < 8; m++) {
    if ((mask & (1 << m)) !== 0) {
      parts.push(MINTERM_LABELS_3[m]);
    }
  }
  return parts.length === 0 ? '∅' : parts.join(' ∪ ');
}

export function formatBitmaskHex(maskRaw: number, mode: VennMode): string {
  const universe = mode === 2 ? 0x0f : 0xff;
  const mask = maskRaw & universe;
  return `0x${mask.toString(16).toUpperCase().padStart(2, '0')}`;
}

export function formatBitmaskSummary(maskRaw: number, mode: VennMode): string {
  const hex = formatBitmaskHex(maskRaw, mode);
  const bits = bitmaskToActiveBits(maskRaw, mode);
  return bits.length === 0 ? `${hex} (∅)` : `${hex} (${bits.join(', ')})`;
}

/** Converts a clean set expression string into safe KaTeX. */
export function setExprToLatex(expr: string): string {
  return expr
    .replace(/∪/g, ' \\cup ')
    .replace(/∩/g, ' \\cap ')
    .replace(/△|Δ/g, ' \\triangle ')
    .replace(/∅|Ø/g, '\\emptyset')
    .replace(/′|’/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

type SetTokenType = 'ATOM' | 'UNION' | 'INTER' | 'DIFF' | 'SYMDIFF' | 'COMP' | 'LPAREN' | 'RPAREN';
interface SetToken {
  type: SetTokenType;
  value: string;
}

function tokenizeSetExpr(
  raw: string,
  mode: VennMode,
): { ok: true; tokens: SetToken[] } | { ok: false; errorTh: string } {
  const tokens: SetToken[] = [];
  let i = 0;

  while (i < raw.length) {
    const ch = raw[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Keyword 'empty' (case-insensitive, word boundary)
    if (raw.slice(i, i + 5).toLowerCase() === 'empty') {
      const nextCh = raw[i + 5] ?? '';
      if (!/[a-zA-Z0-9_]/.test(nextCh)) {
        tokens.push({ type: 'ATOM', value: '∅' });
        i += 5;
        continue;
      }
    }

    const upper = ch.toUpperCase();
    if (upper === 'A' || upper === 'B' || upper === 'U') {
      tokens.push({ type: 'ATOM', value: upper });
      i++;
      continue;
    }
    if (upper === 'C') {
      if (mode === 2) {
        return {
          ok: false,
          errorTh: 'โหมด 2 เซตใช้ได้เฉพาะ A และ B (เปลี่ยนเป็นโหมด 3 เซตเพื่อใช้ C)',
        };
      }
      tokens.push({ type: 'ATOM', value: 'C' });
      i++;
      continue;
    }
    if (ch === '∅' || ch === 'Ø') {
      tokens.push({ type: 'ATOM', value: '∅' });
      i++;
      continue;
    }
    if (ch === '∪' || ch === '|' || ch === '+') {
      tokens.push({ type: 'UNION', value: '∪' });
      i++;
      continue;
    }
    if (ch === '∩' || ch === '&') {
      tokens.push({ type: 'INTER', value: '∩' });
      i++;
      continue;
    }
    if (ch === '-' || ch === '−' || ch === '\\') {
      tokens.push({ type: 'DIFF', value: '-' });
      i++;
      continue;
    }
    if (ch === '△' || ch === 'Δ' || ch === '^') {
      tokens.push({ type: 'SYMDIFF', value: '△' });
      i++;
      continue;
    }
    if (ch === "'" || ch === '′' || ch === '’') {
      tokens.push({ type: 'COMP', value: "'" });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'LPAREN', value: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'RPAREN', value: ')' });
      i++;
      continue;
    }

    return { ok: false, errorTh: `ไม่รู้จักสัญลักษณ์ "${ch}" ในนิพจน์เซต` };
  }

  return { ok: true, tokens };
}

/**
 * Safe recursive-descent set expression evaluator (zero eval).
 * Precedence: ' (postfix) > ∩, - (left-assoc) > ∪, △ (left-assoc).
 */
export function evaluateSetExpression(expr: string, mode: VennMode): SetExprResult {
  const trimmed = expr.trim();
  if (!trimmed) {
    return { ok: false, errorTh: 'กรุณาใส่นิพจน์เซต เช่น A ∪ B' };
  }
  if (trimmed.length > 200) {
    return { ok: false, errorTh: 'นิพจน์เซตยาวเกินไป (สูงสุด 200 ตัวอักษร)' };
  }

  const lexed = tokenizeSetExpr(trimmed, mode);
  if (!lexed.ok) return lexed;

  const { tokens } = lexed;
  if (tokens.length === 0) {
    return { ok: false, errorTh: 'กรุณาใส่นิพจน์เซต เช่น A ∪ B' };
  }

  const universe = mode === 2 ? 0x0f : 0xff;
  const maskA = mode === 2 ? 0x0a : 0xaa;
  const maskB = mode === 2 ? 0x0c : 0xcc;
  const maskC = 0xf0;

  let pos = 0;
  let depth = 0;
  const MAX_DEPTH = 32;

  const peek = (): SetToken | undefined => tokens[pos];
  const consume = (): SetToken => tokens[pos++];

  function parseExpr(): { ok: true; mask: number } | { ok: false; errorTh: string } {
    const first = parseInter();
    if (!first.ok) return first;
    let acc = first.mask;

    while (pos < tokens.length) {
      const tok = peek();
      if (!tok || (tok.type !== 'UNION' && tok.type !== 'SYMDIFF')) break;
      consume();
      const rhs = parseInter();
      if (!rhs.ok) return rhs;
      acc = tok.type === 'UNION' ? (acc | rhs.mask) & universe : (acc ^ rhs.mask) & universe;
    }
    return { ok: true, mask: acc };
  }

  function parseInter(): { ok: true; mask: number } | { ok: false; errorTh: string } {
    const first = parsePostfix();
    if (!first.ok) return first;
    let acc = first.mask;

    while (pos < tokens.length) {
      const tok = peek();
      if (!tok || (tok.type !== 'INTER' && tok.type !== 'DIFF')) break;
      consume();
      const rhs = parsePostfix();
      if (!rhs.ok) return rhs;
      acc = tok.type === 'INTER' ? (acc & rhs.mask) & universe : (acc & ~rhs.mask) & universe;
    }
    return { ok: true, mask: acc };
  }

  function parsePostfix(): { ok: true; mask: number } | { ok: false; errorTh: string } {
    const base = parsePrimary();
    if (!base.ok) return base;
    let acc = base.mask;
    while (peek()?.type === 'COMP') {
      consume();
      acc = ~acc & universe;
    }
    return { ok: true, mask: acc };
  }

  function parsePrimary(): { ok: true; mask: number } | { ok: false; errorTh: string } {
    const tok = peek();
    if (!tok) {
      return { ok: false, errorTh: 'นิพจน์ไม่สมบูรณ์: ขาดตัวถูกดำเนินการ' };
    }
    if (tok.type === 'ATOM') {
      consume();
      switch (tok.value) {
        case 'A':
          return { ok: true, mask: maskA };
        case 'B':
          return { ok: true, mask: maskB };
        case 'C':
          return { ok: true, mask: maskC };
        case 'U':
          return { ok: true, mask: universe };
        default:
          return { ok: true, mask: 0 };
      }
    }
    if (tok.type === 'LPAREN') {
      consume();
      depth++;
      if (depth > MAX_DEPTH) {
        return { ok: false, errorTh: 'วงเล็บซ้อนกันลึกเกินไป' };
      }
      if (peek()?.type === 'RPAREN') {
        return { ok: false, errorTh: 'วงเล็บว่างเปล่า () กรุณาระบุเซตภายในวงเล็บ' };
      }
      const inner = parseExpr();
      if (!inner.ok) return inner;
      if (peek()?.type !== 'RPAREN') {
        return { ok: false, errorTh: 'วงเล็บเปิดไม่ปิด กรุณาเพิ่ม )' };
      }
      consume();
      depth--;
      return inner;
    }
    if (tok.type === 'RPAREN') {
      return { ok: false, errorTh: 'พบวงเล็บปิด ) เกินโดยไม่มีวงเล็บเปิด' };
    }
    return { ok: false, errorTh: `ตัวดำเนินการซ้อนกันหรือวางผิดตำแหน่งใกล้ "${tok.value}"` };
  }

  const parsed = parseExpr();
  if (!parsed.ok) return parsed;

  if (pos < tokens.length) {
    const extra = tokens[pos];
    if (extra.type === 'RPAREN') {
      return { ok: false, errorTh: 'พบวงเล็บปิด ) เกินโดยไม่มีวงเล็บเปิด' };
    }
    return { ok: false, errorTh: `ขาดตัวดำเนินการก่อน "${extra.value}"` };
  }

  const mask = parsed.mask & universe;
  return {
    ok: true,
    mask,
    activeBits: bitmaskToActiveBits(mask, mode),
    canonicalExpr: bitmaskToCanonicalExpr(mask, mode),
  };
}

export function areSetExpressionsEquivalent(
  expr1: string,
  expr2: string,
  mode: VennMode,
): { equivalent: boolean; mask1?: number; mask2?: number; errorTh?: string } {
  const r1 = evaluateSetExpression(expr1, mode);
  if (!r1.ok) return { equivalent: false, errorTh: r1.errorTh };
  const r2 = evaluateSetExpression(expr2, mode);
  if (!r2.ok) return { equivalent: false, errorTh: r2.errorTh };
  return {
    equivalent: r1.mask === r2.mask,
    mask1: r1.mask,
    mask2: r2.mask,
  };
}

function readNonNegativeCount(counts: Record<string, number>, bits: string): number {
  const val = counts[bits];
  if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) return 0;
  return Math.round(val);
}

export function computeSetCardinality(
  mask: number,
  counts: Record<string, number>,
  mode: VennMode,
): number {
  const totalRegions = mode === 2 ? 4 : 8;
  let sum = 0;
  for (let m = 0; m < totalRegions; m++) {
    if ((mask & (1 << m)) !== 0) {
      const bits = m.toString(2).padStart(mode, '0');
      sum += readNonNegativeCount(counts, bits);
    }
  }
  return sum;
}

export function computeInclusionExclusion(
  counts: Record<string, number>,
  mode: VennMode,
): InclusionExclusionSummary {
  if (mode === 2) {
    const c00 = readNonNegativeCount(counts, '00');
    const c01 = readNonNegativeCount(counts, '01');
    const c10 = readNonNegativeCount(counts, '10');
    const c11 = readNonNegativeCount(counts, '11');
    const nU = c00 + c01 + c10 + c11;
    const nA = c01 + c11;
    const nB = c10 + c11;
    const nAB = c11;
    const nUnion = c01 + c10 + c11;
    const formulaRhs = nA + nB - nAB;
    return {
      mode: 2,
      nU,
      nA,
      nB,
      nAB,
      nUnion,
      formulaRhs,
      verified: nUnion === formulaRhs,
      formulaLatex: 'n(A \\cup B) = n(A) + n(B) - n(A \\cap B)',
      substitutedLatex: `n(A \\cup B) = ${nA} + ${nB} - ${nAB} = ${formulaRhs}`,
      plainEquation: `n(A ∪ B) = ${nA} + ${nB} - ${nAB} = ${formulaRhs}`,
    };
  }

  const c000 = readNonNegativeCount(counts, '000');
  const c001 = readNonNegativeCount(counts, '001');
  const c010 = readNonNegativeCount(counts, '010');
  const c011 = readNonNegativeCount(counts, '011');
  const c100 = readNonNegativeCount(counts, '100');
  const c101 = readNonNegativeCount(counts, '101');
  const c110 = readNonNegativeCount(counts, '110');
  const c111 = readNonNegativeCount(counts, '111');

  const nU = c000 + c001 + c010 + c011 + c100 + c101 + c110 + c111;
  const nA = c001 + c011 + c101 + c111;
  const nB = c010 + c011 + c110 + c111;
  const nC = c100 + c101 + c110 + c111;
  const nAB = c011 + c111;
  const nAC = c101 + c111;
  const nBC = c110 + c111;
  const nABC = c111;
  const nUnion = c001 + c010 + c011 + c100 + c101 + c110 + c111;
  const formulaRhs = nA + nB + nC - nAB - nAC - nBC + nABC;

  return {
    mode: 3,
    nU,
    nA,
    nB,
    nC,
    nAB,
    nAC,
    nBC,
    nABC,
    nUnion,
    formulaRhs,
    verified: nUnion === formulaRhs,
    formulaLatex:
      'n(A \\cup B \\cup C) = n(A) + n(B) + n(C) - n(A \\cap B) - n(A \\cap C) - n(B \\cap C) + n(A \\cap B \\cap C)',
    substitutedLatex: `n(A \\cup B \\cup C) = ${nA} + ${nB} + ${nC} - ${nAB} - ${nAC} - ${nBC} + ${nABC} = ${formulaRhs}`,
    plainEquation: `n(A ∪ B ∪ C) = ${nA} + ${nB} + ${nC} - ${nAB} - ${nAC} - ${nBC} + ${nABC} = ${formulaRhs}`,
  };
}

/* --------------------------------------------------------------------------
   6. Lab 5 — Analytic Geometry & Conic Sections Lab (`lab-conics`)
   -------------------------------------------------------------------------- */

export type ConicType = 'circle' | 'ellipse' | 'hyperbola' | 'parabola' | 'line-distance';
export type ConicOrientation = 'horizontal' | 'vertical';

export interface ViewportBounds {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

const DEFAULT_CONIC_BOUNDS: ViewportBounds = { xMin: -10, xMax: 10, yMin: -10, yMax: 10 };

export interface CircleResult {
  h: number;
  k: number;
  r: number;
  center: Point2D;
  vertices: [Point2D, Point2D, Point2D, Point2D];
  eccentricity: 0;
  latusRectum: null;
  diameter: number;
  standardLatex: string;
  generalLatex: string;
  probe: { point: Point2D; distance: number };
}

export interface EllipseResult {
  h: number;
  k: number;
  a: number;
  b: number;
  c: number;
  orientation: ConicOrientation;
  axesNormalized: boolean;
  isCircle: boolean;
  foci: [Point2D, Point2D];
  vertices: [Point2D, Point2D];
  coVertices: [Point2D, Point2D];
  eccentricity: number;
  latusRectum: number;
  standardLatex: string;
  probe: { point: Point2D; pf1: number; pf2: number; sum: number; expectedTwoA: number };
}

export interface HyperbolaResult {
  h: number;
  k: number;
  a: number;
  b: number;
  c: number;
  orientation: ConicOrientation;
  foci: [Point2D, Point2D];
  vertices: [Point2D, Point2D];
  eccentricity: number;
  latusRectum: number;
  asymptoteSlopes: [number, number];
  asymptotesLatex: string;
  asymptotesPlain: string;
  standardLatex: string;
  branches: [Point2D[], Point2D[]];
  probe: { point: Point2D; pf1: number; pf2: number; diff: number; expectedTwoA: number };
}

export type ParabolaResult =
  | { valid: false; errorTh: string }
  | {
      valid: true;
      h: number;
      k: number;
      c: number;
      orientation: ConicOrientation;
      vertex: Point2D;
      focus: Point2D;
      directrixAxis: 'x' | 'y';
      directrixValue: number;
      directrixLatex: string;
      directrixPlain: string;
      latusRectum: number;
      eccentricity: 1;
      openingTh: string;
      standardLatex: string;
      points: Point2D[];
      probe: { point: Point2D; pf: number; pd: number; directrixFoot: Point2D };
    };

export type LineDistanceResult =
  | { valid: false; errorTh: string }
  | {
      valid: true;
      A: number;
      B: number;
      C: number;
      point: Point2D;
      foot: Point2D;
      distance: number;
      lineLatex: string;
      formulaLatex: string;
      clippedSegment: [Point2D, Point2D] | null;
    };

function dist2D(p1: Point2D, p2: Point2D): number {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y);
}

export function computeCircle(
  hRaw: number,
  kRaw: number,
  rRaw: number,
  probeAngleRad = Math.PI / 4,
): CircleResult {
  const h = clampZero(hRaw);
  const k = clampZero(kRaw);
  const r = Math.max(0.5, clampZero(rRaw));
  const sx = formatLinearShift('x', h);
  const sy = formatLinearShift('y', k);
  const standardLatex = `${sx}^2 + ${sy}^2 = ${fmtNum(r * r, 2)}`;

  const D = clampZero(-2 * h);
  const E = clampZero(-2 * k);
  const F = clampZero(h * h + k * k - r * r);
  const generalPoly = formatPolynomialLatex([
    { coeff: 1, varPart: 'x^2' },
    { coeff: 1, varPart: 'y^2' },
    { coeff: D, varPart: 'x' },
    { coeff: E, varPart: 'y' },
    { coeff: F, varPart: '' },
  ]);
  const generalLatex = `${generalPoly} = 0`;

  const probePt: Point2D = {
    x: clampZero(h + r * Math.cos(probeAngleRad)),
    y: clampZero(k + r * Math.sin(probeAngleRad)),
  };

  return {
    h,
    k,
    r,
    center: { x: h, y: k },
    vertices: [
      { x: clampZero(h - r), y: k },
      { x: clampZero(h + r), y: k },
      { x: h, y: clampZero(k - r) },
      { x: h, y: clampZero(k + r) },
    ],
    eccentricity: 0,
    latusRectum: null,
    diameter: clampZero(2 * r),
    standardLatex,
    generalLatex,
    probe: { point: probePt, distance: clampZero(dist2D({ x: h, y: k }, probePt)) },
  };
}

export function computeEllipse(
  hRaw: number,
  kRaw: number,
  aRaw: number,
  bRaw: number,
  orientation: ConicOrientation,
  probeAngleRad = Math.PI / 4,
): EllipseResult {
  const h = clampZero(hRaw);
  const k = clampZero(kRaw);
  const aSafe = Math.max(0.5, clampZero(aRaw));
  const bSafe = Math.max(0.5, clampZero(bRaw));
  const axesNormalized = aSafe < bSafe;
  const a = Math.max(aSafe, bSafe);
  const b = Math.min(aSafe, bSafe);

  const c = clampZero(Math.sqrt(Math.max(0, a * a - b * b)));
  const eccentricity = clampZero(c / a);
  const latusRectum = clampZero((2 * b * b) / a);
  const isCircle = Math.abs(a - b) < 1e-9;

  const sx = formatLinearShift('x', h);
  const sy = formatLinearShift('y', k);
  const aSq = fmtNum(a * a, 2);
  const bSq = fmtNum(b * b, 2);

  let foci: [Point2D, Point2D];
  let vertices: [Point2D, Point2D];
  let coVertices: [Point2D, Point2D];
  let standardLatex: string;
  let probePt: Point2D;

  if (orientation === 'horizontal') {
    foci = [
      { x: clampZero(h - c), y: k },
      { x: clampZero(h + c), y: k },
    ];
    vertices = [
      { x: clampZero(h - a), y: k },
      { x: clampZero(h + a), y: k },
    ];
    coVertices = [
      { x: h, y: clampZero(k - b) },
      { x: h, y: clampZero(k + b) },
    ];
    standardLatex = `\\frac{${sx}^2}{${aSq}} + \\frac{${sy}^2}{${bSq}} = 1`;
    probePt = {
      x: clampZero(h + a * Math.cos(probeAngleRad)),
      y: clampZero(k + b * Math.sin(probeAngleRad)),
    };
  } else {
    foci = [
      { x: h, y: clampZero(k - c) },
      { x: h, y: clampZero(k + c) },
    ];
    vertices = [
      { x: h, y: clampZero(k - a) },
      { x: h, y: clampZero(k + a) },
    ];
    coVertices = [
      { x: clampZero(h - b), y: k },
      { x: clampZero(h + b), y: k },
    ];
    standardLatex = `\\frac{${sy}^2}{${aSq}} + \\frac{${sx}^2}{${bSq}} = 1`;
    probePt = {
      x: clampZero(h + b * Math.cos(probeAngleRad)),
      y: clampZero(k + a * Math.sin(probeAngleRad)),
    };
  }

  const pf1 = clampZero(dist2D(probePt, foci[0]));
  const pf2 = clampZero(dist2D(probePt, foci[1]));

  return {
    h,
    k,
    a,
    b,
    c,
    orientation,
    axesNormalized,
    isCircle,
    foci,
    vertices,
    coVertices,
    eccentricity,
    latusRectum,
    standardLatex,
    probe: {
      point: probePt,
      pf1,
      pf2,
      sum: clampZero(pf1 + pf2),
      expectedTwoA: clampZero(2 * a),
    },
  };
}

export function computeHyperbola(
  hRaw: number,
  kRaw: number,
  aRaw: number,
  bRaw: number,
  orientation: ConicOrientation,
  bounds: ViewportBounds = DEFAULT_CONIC_BOUNDS,
  probeT = 0.7,
): HyperbolaResult {
  const h = clampZero(hRaw);
  const k = clampZero(kRaw);
  const a = Math.max(0.5, clampZero(aRaw));
  const b = Math.max(0.5, clampZero(bRaw));
  const c = clampZero(Math.sqrt(a * a + b * b));
  const eccentricity = clampZero(c / a);
  const latusRectum = clampZero((2 * b * b) / a);

  const sx = formatLinearShift('x', h);
  const sy = formatLinearShift('y', k);
  const syBare = formatLinearShiftBare('y', k);
  const aSq = fmtNum(a * a, 2);
  const bSq = fmtNum(b * b, 2);

  const samples = 80;
  const branchNeg: Point2D[] = [];
  const branchPos: Point2D[] = [];

  let foci: [Point2D, Point2D];
  let vertices: [Point2D, Point2D];
  let slope: number;
  let asymptotesLatex: string;
  let asymptotesPlain: string;
  let standardLatex: string;
  let probePt: Point2D;

  const tSafe = clampRange(probeT, -1.25, 1.25);

  if (orientation === 'horizontal') {
    foci = [
      { x: clampZero(h - c), y: k },
      { x: clampZero(h + c), y: k },
    ];
    vertices = [
      { x: clampZero(h - a), y: k },
      { x: clampZero(h + a), y: k },
    ];
    slope = clampZero(b / a);
    const ratioLatex = formatPositiveRatioLatex(b, a);
    const ratioPlain = formatPositiveRatioPlain(b, a);
    asymptotesLatex = `${syBare} = \\pm ${ratioLatex === '1' ? '' : ratioLatex}${sx}`;
    asymptotesPlain = `${syBare} = ±${ratioPlain === '1' ? '' : ratioPlain}${sx}`;
    standardLatex = `\\frac{${sx}^2}{${aSq}} - \\frac{${sy}^2}{${bSq}} = 1`;

    const tYLo = Math.asinh((bounds.yMin - k) / b);
    const tYHi = Math.asinh((bounds.yMax - k) / b);

    for (const sign of [-1, 1] as const) {
      const target = sign === -1 ? branchNeg : branchPos;
      const maxCosh = sign > 0 ? (bounds.xMax - h) / a : (h - bounds.xMin) / a;
      if (!Number.isFinite(maxCosh) || maxCosh < 1) continue;
      const tXMax = Math.acosh(maxCosh);
      const tLo = Math.max(tYLo, -tXMax);
      const tHi = Math.min(tYHi, tXMax);
      if (!Number.isFinite(tLo) || !Number.isFinite(tHi) || tHi <= tLo + 1e-6) continue;
      for (let i = 0; i <= samples; i++) {
        const t = tLo + ((tHi - tLo) * i) / samples;
        target.push({ x: clampZero(h + sign * a * Math.cosh(t)), y: clampZero(k + b * Math.sinh(t)) });
      }
    }

    probePt = { x: clampZero(h + a * Math.cosh(tSafe)), y: clampZero(k + b * Math.sinh(tSafe)) };
  } else {
    foci = [
      { x: h, y: clampZero(k - c) },
      { x: h, y: clampZero(k + c) },
    ];
    vertices = [
      { x: h, y: clampZero(k - a) },
      { x: h, y: clampZero(k + a) },
    ];
    slope = clampZero(a / b);
    const ratioLatex = formatPositiveRatioLatex(a, b);
    const ratioPlain = formatPositiveRatioPlain(a, b);
    asymptotesLatex = `${syBare} = \\pm ${ratioLatex === '1' ? '' : ratioLatex}${sx}`;
    asymptotesPlain = `${syBare} = ±${ratioPlain === '1' ? '' : ratioPlain}${sx}`;
    standardLatex = `\\frac{${sy}^2}{${aSq}} - \\frac{${sx}^2}{${bSq}} = 1`;

    const tXLo = Math.asinh((bounds.xMin - h) / b);
    const tXHi = Math.asinh((bounds.xMax - h) / b);

    for (const sign of [-1, 1] as const) {
      const target = sign === -1 ? branchNeg : branchPos;
      const maxCosh = sign > 0 ? (bounds.yMax - k) / a : (k - bounds.yMin) / a;
      if (!Number.isFinite(maxCosh) || maxCosh < 1) continue;
      const tYMax = Math.acosh(maxCosh);
      const tLo = Math.max(tXLo, -tYMax);
      const tHi = Math.min(tXHi, tYMax);
      if (!Number.isFinite(tLo) || !Number.isFinite(tHi) || tHi <= tLo + 1e-6) continue;
      for (let i = 0; i <= samples; i++) {
        const t = tLo + ((tHi - tLo) * i) / samples;
        target.push({ x: clampZero(h + b * Math.sinh(t)), y: clampZero(k + sign * a * Math.cosh(t)) });
      }
    }

    probePt = { x: clampZero(h + b * Math.sinh(tSafe)), y: clampZero(k + a * Math.cosh(tSafe)) };
  }

  const pf1 = clampZero(dist2D(probePt, foci[0]));
  const pf2 = clampZero(dist2D(probePt, foci[1]));

  return {
    h,
    k,
    a,
    b,
    c,
    orientation,
    foci,
    vertices,
    eccentricity,
    latusRectum,
    asymptoteSlopes: [clampZero(-slope), clampZero(slope)],
    asymptotesLatex,
    asymptotesPlain,
    standardLatex,
    branches: [branchNeg, branchPos],
    probe: {
      point: probePt,
      pf1,
      pf2,
      diff: clampZero(Math.abs(pf1 - pf2)),
      expectedTwoA: clampZero(2 * a),
    },
  };
}

export function computeParabola(
  hRaw: number,
  kRaw: number,
  cRaw: number,
  orientation: ConicOrientation,
  bounds: ViewportBounds = DEFAULT_CONIC_BOUNDS,
  probeOffset = 2,
): ParabolaResult {
  const c = clampZero(cRaw);
  if (c === 0) {
    return { valid: false, errorTh: 'ค่า c ของพาราโบลาต้องไม่เท่ากับ 0' };
  }

  const h = clampZero(hRaw);
  const k = clampZero(kRaw);
  const fourC = clampZero(4 * c);
  const fourCStr = fmtNum(Math.abs(fourC), 2);
  const fourCPrefix =
    fourC < 0 ? (fourCStr === '1' ? '-' : `-${fourCStr}`) : fourCStr === '1' ? '' : fourCStr;
  const sx = formatLinearShift('x', h);
  const sy = formatLinearShift('y', k);
  const latusRectum = clampZero(Math.abs(fourC));
  const samples = 140;
  const points: Point2D[] = [];
  const hasValidBounds =
    Number.isFinite(bounds.xMin) &&
    Number.isFinite(bounds.xMax) &&
    Number.isFinite(bounds.yMin) &&
    Number.isFinite(bounds.yMax) &&
    bounds.xMax > bounds.xMin &&
    bounds.yMax > bounds.yMin;
  const safeProbeBounds = hasValidBounds ? bounds : DEFAULT_CONIC_BOUNDS;

  if (orientation === 'vertical') {
    const focus: Point2D = { x: h, y: clampZero(k + c) };
    const directrixValue = clampZero(k - c);
    if (hasValidBounds) {
      const yEdge = c > 0 ? bounds.yMax : bounds.yMin;
      const spanSq = fourC * (yEdge - k);
      if (Number.isFinite(spanSq) && spanSq > 0) {
        const span = Math.sqrt(spanSq);
        const xLo = Math.max(bounds.xMin, h - span);
        const xHi = Math.min(bounds.xMax, h + span);
        if (Number.isFinite(xLo) && Number.isFinite(xHi) && xHi > xLo + 1e-6) {
          for (let i = 0; i <= samples; i++) {
            const x = xLo + ((xHi - xLo) * i) / samples;
            const y = k + ((x - h) * (x - h)) / fourC;
            points.push({ x: clampZero(x), y: clampZero(y) });
          }
        }
      }
    }

    const px = clampRange(h + clampZero(probeOffset), safeProbeBounds.xMin + 0.5, safeProbeBounds.xMax - 0.5);
    const py = clampZero(k + ((px - h) * (px - h)) / fourC);
    const probePoint: Point2D = { x: clampZero(px), y: py };
    const directrixFoot: Point2D = { x: probePoint.x, y: directrixValue };

    return {
      valid: true,
      h,
      k,
      c,
      orientation,
      vertex: { x: h, y: k },
      focus,
      directrixAxis: 'y',
      directrixValue,
      directrixLatex: `y = ${fmtNum(directrixValue, 2)}`,
      directrixPlain: `y = ${fmtNum(directrixValue, 2)}`,
      latusRectum,
      eccentricity: 1,
      openingTh: c > 0 ? 'เปิดขึ้น (c > 0)' : 'เปิดลง (c < 0)',
      standardLatex: `${sx}^2 = ${fourCPrefix}${sy}`,
      points,
      probe: {
        point: probePoint,
        pf: clampZero(dist2D(probePoint, focus)),
        pd: clampZero(Math.abs(probePoint.y - directrixValue)),
        directrixFoot,
      },
    };
  }

  // Horizontal parabola: (y - k)^2 = 4c(x - h)
  const focus: Point2D = { x: clampZero(h + c), y: k };
  const directrixValue = clampZero(h - c);
  if (hasValidBounds) {
    const xEdge = c > 0 ? bounds.xMax : bounds.xMin;
    const spanSq = fourC * (xEdge - h);
    if (Number.isFinite(spanSq) && spanSq > 0) {
      const span = Math.sqrt(spanSq);
      const yLo = Math.max(bounds.yMin, k - span);
      const yHi = Math.min(bounds.yMax, k + span);
      if (Number.isFinite(yLo) && Number.isFinite(yHi) && yHi > yLo + 1e-6) {
        for (let i = 0; i <= samples; i++) {
          const y = yLo + ((yHi - yLo) * i) / samples;
          const x = h + ((y - k) * (y - k)) / fourC;
          points.push({ x: clampZero(x), y: clampZero(y) });
        }
      }
    }
  }

  const py = clampRange(k + clampZero(probeOffset), safeProbeBounds.yMin + 0.5, safeProbeBounds.yMax - 0.5);
  const px = clampZero(h + ((py - k) * (py - k)) / fourC);
  const probePoint: Point2D = { x: px, y: clampZero(py) };
  const directrixFoot: Point2D = { x: directrixValue, y: probePoint.y };

  return {
    valid: true,
    h,
    k,
    c,
    orientation,
    vertex: { x: h, y: k },
    focus,
    directrixAxis: 'x',
    directrixValue,
    directrixLatex: `x = ${fmtNum(directrixValue, 2)}`,
    directrixPlain: `x = ${fmtNum(directrixValue, 2)}`,
    latusRectum,
    eccentricity: 1,
    openingTh: c > 0 ? 'เปิดขวา (c > 0)' : 'เปิดซ้าย (c < 0)',
    standardLatex: `${sy}^2 = ${fourCPrefix}${sx}`,
    points,
    probe: {
      point: probePoint,
      pf: clampZero(dist2D(probePoint, focus)),
      pd: clampZero(Math.abs(probePoint.x - directrixValue)),
      directrixFoot,
    },
  };
}

/** Clips line Ax + By + C = 0 cleanly to the bounding box [xMin, xMax] × [yMin, yMax]. */
export function clipLineToBox(
  A: number,
  B: number,
  C: number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
): [Point2D, Point2D] | null {
  if (
    !Number.isFinite(A) ||
    !Number.isFinite(B) ||
    !Number.isFinite(C) ||
    !Number.isFinite(xMin) ||
    !Number.isFinite(xMax) ||
    !Number.isFinite(yMin) ||
    !Number.isFinite(yMax) ||
    xMax <= xMin ||
    yMax <= yMin
  ) {
    return null;
  }
  if (A * A + B * B < 1e-12) return null;
  const eps = 1e-9;
  const candidates: Point2D[] = [];

  if (Math.abs(B) > 1e-12) {
    const yAtMin = (-A * xMin - C) / B;
    if (yAtMin >= yMin - eps && yAtMin <= yMax + eps) {
      candidates.push({ x: xMin, y: clampRange(yAtMin, yMin, yMax) });
    }
    const yAtMax = (-A * xMax - C) / B;
    if (yAtMax >= yMin - eps && yAtMax <= yMax + eps) {
      candidates.push({ x: xMax, y: clampRange(yAtMax, yMin, yMax) });
    }
  }
  if (Math.abs(A) > 1e-12) {
    const xAtMin = (-B * yMin - C) / A;
    if (xAtMin >= xMin - eps && xAtMin <= xMax + eps) {
      candidates.push({ x: clampRange(xAtMin, xMin, xMax), y: yMin });
    }
    const xAtMax = (-B * yMax - C) / A;
    if (xAtMax >= xMin - eps && xAtMax <= xMax + eps) {
      candidates.push({ x: clampRange(xAtMax, xMin, xMax), y: yMax });
    }
  }

  // Deduplicate corners
  const unique: Point2D[] = [];
  for (const pt of candidates) {
    if (!unique.some((u) => Math.hypot(u.x - pt.x, u.y - pt.y) < 1e-6)) {
      unique.push({ x: clampZero(pt.x), y: clampZero(pt.y) });
    }
  }

  if (unique.length < 2) return null;
  return [unique[0], unique[unique.length - 1]];
}

export function computePointToLineDistance(
  ARaw: number,
  BRaw: number,
  CRaw: number,
  x1Raw: number,
  y1Raw: number,
  bounds: ViewportBounds = DEFAULT_CONIC_BOUNDS,
): LineDistanceResult {
  const A = clampZero(ARaw);
  const B = clampZero(BRaw);
  const C = clampZero(CRaw);
  const denomSq = A * A + B * B;
  if (denomSq < 1e-12) {
    return { valid: false, errorTh: 'สมการเส้นตรงต้องมีค่า A หรือ B ไม่เป็น 0' };
  }

  const x1 = clampZero(x1Raw);
  const y1 = clampZero(y1Raw);
  const numerator = A * x1 + B * y1 + C;
  const distance = clampZero(Math.abs(numerator) / Math.sqrt(denomSq));
  const t = numerator / denomSq;
  const foot: Point2D = {
    x: clampZero(x1 - A * t),
    y: clampZero(y1 - B * t),
  };

  const linePoly = formatPolynomialLatex([
    { coeff: A, varPart: 'x' },
    { coeff: B, varPart: 'y' },
    { coeff: C, varPart: '' },
  ]);
  const lineLatex = `${linePoly} = 0`;
  const bTerm =
    B < 0 ? `- ${fmtNum(Math.abs(B))}(${fmtNum(y1)})` : `+ ${fmtNum(B)}(${fmtNum(y1)})`;
  const cTerm = C === 0 ? '' : C > 0 ? ` + ${fmtNum(C)}` : ` - ${fmtNum(Math.abs(C))}`;
  const aSqTerm = A < 0 ? `(${fmtNum(A)})^2` : `${fmtNum(A)}^2`;
  const bSqTerm = B < 0 ? `(${fmtNum(B)})^2` : `${fmtNum(B)}^2`;
  const formulaLatex = `d = \\frac{|${fmtNum(A)}(${fmtNum(x1)}) ${bTerm}${cTerm}|}{\\sqrt{${aSqTerm} + ${bSqTerm}}} = ${fmtNum(distance, 4)}`;

  return {
    valid: true,
    A,
    B,
    C,
    point: { x: x1, y: y1 },
    foot,
    distance,
    lineLatex,
    formulaLatex,
    clippedSegment: clipLineToBox(A, B, C, bounds.xMin, bounds.xMax, bounds.yMin, bounds.yMax),
  };
}

/* --------------------------------------------------------------------------
   7. Lab 6 — IPST 2560 Statistics / Box Plot & Normal Z-Curve (`lab-stats`)
   -------------------------------------------------------------------------- */

export type NormalRegionMode = 'left' | 'right' | 'between' | 'center';

export interface ParsedDataset {
  values: number[];
  invalidTokens: string[];
}

export interface IpstModeResult {
  kind: 'unimodal' | 'bimodal' | 'none' | 'none-too-many';
  values: number[];
  rawTiedValues: number[];
  maxFreq: number;
  labelTh: string;
}

export interface DescriptiveStatsResult {
  valid: boolean;
  errorTh?: string;
  n: number;
  sorted: number[];
  min: number;
  max: number;
  mean: number;
  median: number;
  mode: IpstModeResult;
  variancePop: number;
  sdPop: number;
  varianceSample: number | null;
  sdSample: number | null;
  q1: number;
  q2: number;
  q3: number;
  iqr: number;
  lowerFence: number;
  upperFence: number;
  outliers: number[];
  whiskerMin: number;
  whiskerMax: number;
  canPlotBoxPlot: boolean;
  isZeroSpan: boolean;
  plotDomain: [number, number];
}

export interface NormalRegionResult {
  mode: NormalRegionMode;
  mu: number;
  sigma: number;
  z1: number;
  z2: number;
  zLo: number;
  zHi: number;
  swapped: boolean;
  x1: number;
  x2: number;
  probability: number;
  percent: number;
  phiCum: number;
  phiCumZ2: number;
  phiHalf: number;
  phiHalfZ2: number;
  shadeRange: [number, number];
  formulaLatex: string;
}

const THAI_DIGIT_MAP: Record<string, string> = {
  '๐': '0',
  '๑': '1',
  '๒': '2',
  '๓': '3',
  '๔': '4',
  '๕': '5',
  '๖': '6',
  '๗': '7',
  '๘': '8',
  '๙': '9',
};

/** Parses raw comma/space/newline numeric datasets supporting Thai digits (๐-๙) & Unicode minus. */
export function parseDatasetInput(raw: string): ParsedDataset {
  const normalized = raw
    .replace(/[๐-๙]/g, (ch) => THAI_DIGIT_MAP[ch] ?? ch)
    .replace(/[−–—]/g, '-');

  const tokens = normalized.split(/[\s,;]+/).filter((t) => t.length > 0);
  const values: number[] = [];
  const invalidTokens: string[] = [];

  for (const tok of tokens) {
    if (values.length >= 500) break;
    if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(tok)) {
      const n = Number(tok);
      if (Number.isFinite(n)) {
        values.push(clampZero(n));
        continue;
      }
    }
    invalidTokens.push(tok);
  }

  return { values, invalidTokens };
}

/** IPST 2560 Mode Rule: unimodal, bimodal, or 'none' if all equal freq or >= 3 tied maxima. */
export function computeIpstMode(sorted: number[]): IpstModeResult {
  if (sorted.length === 0) {
    return {
      kind: 'none',
      values: [],
      rawTiedValues: [],
      maxFreq: 0,
      labelTh: 'ไม่มีฐานนิยม',
    };
  }

  const freq = new Map<number, number>();
  for (const x of sorted) {
    const key = clampZero(x);
    freq.set(key, (freq.get(key) ?? 0) + 1);
  }

  let maxFreq = 0;
  let minFreq = Infinity;
  for (const count of freq.values()) {
    if (count > maxFreq) maxFreq = count;
    if (count < minFreq) minFreq = count;
  }

  const tiedMax = Array.from(freq.entries())
    .filter(([, count]) => count === maxFreq)
    .map(([val]) => val)
    .sort((u, v) => u - v);

  if (maxFreq === 1 || maxFreq === minFreq) {
    return {
      kind: 'none',
      values: [],
      rawTiedValues: tiedMax,
      maxFreq,
      labelTh: 'ไม่มีฐานนิยม (ทุกค่ามีความถี่เท่ากัน)',
    };
  }

  if (tiedMax.length === 1) {
    return {
      kind: 'unimodal',
      values: tiedMax,
      rawTiedValues: tiedMax,
      maxFreq,
      labelTh: fmtNum(tiedMax[0], 2),
    };
  }

  if (tiedMax.length === 2) {
    return {
      kind: 'bimodal',
      values: tiedMax,
      rawTiedValues: tiedMax,
      maxFreq,
      labelTh: tiedMax.map((v) => fmtNum(v, 2)).join(', '),
    };
  }

  return {
    kind: 'none-too-many',
    values: [],
    rawTiedValues: tiedMax,
    maxFreq,
    labelTh: 'ไม่มีฐานนิยม (มีค่าซ้ำสูงสุดตั้งแต่ 3 ค่าขึ้นไป)',
  };
}

/** IPST 2560 Quartile interpolation at 1-based position p_r = r(n + 1)/4. */
function ipstQuartile(sorted: number[], r: 1 | 2 | 3): number {
  const n = sorted.length;
  if (n === 0) return 0;
  if (n === 1) return sorted[0];
  const pos = (r * (n + 1)) / 4;
  if (pos <= 1) return sorted[0];
  if (pos >= n) return sorted[n - 1];
  const loIdx = Math.floor(pos) - 1;
  const hiIdx = Math.ceil(pos) - 1;
  const frac = pos - Math.floor(pos);
  return clampZero(sorted[loIdx] + frac * (sorted[hiIdx] - sorted[loIdx]));
}

export function computeDescriptiveStats(rawValues: number[]): DescriptiveStatsResult {
  const finite = rawValues.filter((v) => Number.isFinite(v)).map((v) => clampZero(v));
  const n = finite.length;

  if (n === 0) {
    return {
      valid: false,
      errorTh: 'กรุณากรอกข้อมูลตัวเลขอย่างน้อย 1 ค่า',
      n: 0,
      sorted: [],
      min: 0,
      max: 0,
      mean: 0,
      median: 0,
      mode: computeIpstMode([]),
      variancePop: 0,
      sdPop: 0,
      varianceSample: null,
      sdSample: null,
      q1: 0,
      q2: 0,
      q3: 0,
      iqr: 0,
      lowerFence: 0,
      upperFence: 0,
      outliers: [],
      whiskerMin: 0,
      whiskerMax: 0,
      canPlotBoxPlot: false,
      isZeroSpan: true,
      plotDomain: [-1, 1],
    };
  }

  const sorted = [...finite].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[n - 1];
  const mean = clampZero(sorted.reduce((acc, v) => acc + v, 0) / n);
  const sumSqDev = sorted.reduce((acc, v) => acc + (v - mean) * (v - mean), 0);
  const variancePop = clampZero(sumSqDev / n);
  const sdPop = clampZero(Math.sqrt(variancePop));
  const varianceSample = n >= 2 ? clampZero(sumSqDev / (n - 1)) : null;
  const sdSample = varianceSample !== null ? clampZero(Math.sqrt(varianceSample)) : null;

  const q1 = ipstQuartile(sorted, 1);
  const q2 = ipstQuartile(sorted, 2);
  const q3 = ipstQuartile(sorted, 3);
  const iqr = clampZero(q3 - q1);
  const lowerFence = clampZero(q1 - 1.5 * iqr);
  const upperFence = clampZero(q3 + 1.5 * iqr);

  const outliers = sorted.filter((x) => x < lowerFence - 1e-12 || x > upperFence + 1e-12);
  const nonOutliers = sorted.filter((x) => x >= lowerFence - 1e-12 && x <= upperFence + 1e-12);
  const whiskerMin = nonOutliers.length > 0 ? nonOutliers[0] : min;
  const whiskerMax = nonOutliers.length > 0 ? nonOutliers[nonOutliers.length - 1] : max;

  const isZeroSpan = Math.abs(max - min) < 1e-12;
  const pad = isZeroSpan ? 1 : (max - min) * 0.08;
  const plotDomain: [number, number] = isZeroSpan ? [min - 1, max + 1] : [min - pad, max + pad];

  return {
    valid: true,
    n,
    sorted,
    min,
    max,
    mean,
    median: q2,
    mode: computeIpstMode(sorted),
    variancePop,
    sdPop,
    varianceSample,
    sdSample,
    q1,
    q2,
    q3,
    iqr,
    lowerFence,
    upperFence,
    outliers,
    whiskerMin,
    whiskerMax,
    canPlotBoxPlot: n >= 4,
    isZeroSpan,
    plotDomain,
  };
}

/** Abramowitz & Stegun 7.1.26 error function approximation (max absolute error < 1.5e-7). */
export function erfAS(x: number): number {
  if (!Number.isFinite(x)) return x > 0 ? 1 : x < 0 ? -1 : 0;
  if (Math.abs(x) < 1e-15) return 0;
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const p = 0.3275911;
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const t = 1 / (1 + p * ax);
  const poly = ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t;
  return sign * (1 - poly * Math.exp(-ax * ax));
}

export function normalPdf(z: number): number {
  if (!Number.isFinite(z)) return 0;
  return (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * z * z);
}

/** Standard normal cumulative distribution Φ(z) = P(Z ≤ z), max error < 7e-8. */
export function normalCdf(z: number): number {
  if (!Number.isFinite(z)) return z > 0 ? 1 : 0;
  const raw = 0.5 * (1 + erfAS(z / Math.SQRT2));
  const clamped = Math.min(1, Math.max(0, raw));
  return clamped === 0 ? 0 : clamped;
}

export function computeNormalRegion(
  mode: NormalRegionMode,
  z1Raw: number,
  z2Raw = 1.96,
  muRaw = 0,
  sigmaRaw = 1,
): NormalRegionResult {
  const mu = clampZero(muRaw);
  const sigma = Math.max(0.1, clampZero(sigmaRaw));
  const z1 = clampZero(z1Raw);
  const z2 = clampZero(z2Raw);
  const phiCum = normalCdf(z1);
  const phiCumZ2 = normalCdf(z2);
  const phiHalf = clampZero(Math.abs(phiCum - 0.5));
  const phiHalfZ2 = clampZero(Math.abs(phiCumZ2 - 0.5));

  const x1 = clampZero(mu + z1 * sigma);
  const x2 = clampZero(mu + z2 * sigma);

  let zLo = z1;
  let zHi = z1;
  let swapped = false;
  let probability = 0;
  let shadeRange: [number, number] = [-4, 4];
  let formulaLatex = '';

  if (mode === 'left') {
    probability = phiCum;
    shadeRange = [-4, clampRange(z1, -4, 4)];
    formulaLatex = `P(Z \\le ${fmtNum(z1, 2)}) = \\Phi(${fmtNum(z1, 2)}) = ${fmtFixed(probability, 4)}`;
  } else if (mode === 'right') {
    probability = clampRange(1 - phiCum, 0, 1);
    shadeRange = [clampRange(z1, -4, 4), 4];
    formulaLatex = `P(Z \\ge ${fmtNum(z1, 2)}) = 1 - \\Phi(${fmtNum(z1, 2)}) = ${fmtFixed(probability, 4)}`;
  } else if (mode === 'between') {
    swapped = z1 > z2;
    zLo = Math.min(z1, z2);
    zHi = Math.max(z1, z2);
    probability = clampRange(normalCdf(zHi) - normalCdf(zLo), 0, 1);
    shadeRange = [clampRange(zLo, -4, 4), clampRange(zHi, -4, 4)];
    formulaLatex = `P(${fmtNum(zLo, 2)} \\le Z \\le ${fmtNum(zHi, 2)}) = \\Phi(${fmtNum(zHi, 2)}) - \\Phi(${fmtNum(zLo, 2)}) = ${fmtFixed(probability, 4)}`;
  } else {
    // Legacy Thai 2551 center-to-z region: P(0 <= Z <= |z1|)
    zLo = Math.min(0, z1);
    zHi = Math.max(0, z1);
    probability = phiHalf;
    shadeRange = [clampRange(zLo, -4, 4), clampRange(zHi, -4, 4)];
    formulaLatex = `P(0 \\le Z \\le |${fmtNum(z1, 2)}|) = |\\Phi(${fmtNum(z1, 2)}) - 0.5| = ${fmtFixed(probability, 4)}`;
  }

  return {
    mode,
    mu,
    sigma,
    z1,
    z2,
    zLo,
    zHi,
    swapped,
    x1,
    x2,
    probability,
    percent: clampZero(probability * 100),
    phiCum,
    phiCumZ2,
    phiHalf,
    phiHalfZ2,
    shadeRange,
    formulaLatex,
  };
}

export function sampleNormalCurve(
  zMin = -4,
  zMax = 4,
  samples = 160,
): Array<{ z: number; y: number }> {
  if (!Number.isFinite(zMin) || !Number.isFinite(zMax) || zMax <= zMin) {
    return [];
  }
  const safeSamples = Math.round(clampRange(Number.isFinite(samples) ? samples : 160, 1, 2000));
  const pts: Array<{ z: number; y: number }> = [];
  for (let i = 0; i <= safeSamples; i++) {
    const z = clampZero(zMin + ((zMax - zMin) * i) / safeSamples);
    pts.push({ z, y: clampZero(normalPdf(z)) });
  }
  return pts;
}
