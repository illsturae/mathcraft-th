import { describe, expect, it } from 'vitest';
import katex from 'katex';
import {
  CALCULUS_FUNCTIONS,
  DEFAULT_VENN_2_COUNTS,
  LAB_PRESETS_BY_ID,
  TCAS68_Q29_COUNTS,
  TRIG_SPECIAL_ANGLES,
  analyzeQuadratic,
  areSetExpressionsEquivalent,
  bitmaskToActiveBits,
  bitmaskToCanonicalExpr,
  clampRange,
  clampZero,
  clipLineToBox,
  computeCircle,
  computeDerivativeAnalysis,
  computeDescriptiveStats,
  computeEllipse,
  computeHyperbola,
  computeInclusionExclusion,
  computeIntegralAnalysis,
  computeIpstMode,
  computeNormalRegion,
  computeParabola,
  computePointToLineDistance,
  computeSetCardinality,
  createPlotTransform,
  degToExactRadLatex,
  erfAS,
  evaluateQuadratic,
  evaluateSetExpression,
  evaluateTrig,
  fmtAdaptive,
  fmtFixed,
  fmtNum,
  formatLineEquationLatex,
  formatLinearShift,
  formatPolynomialLatex,
  formatPositiveRatioLatex,
  generateTanBranches,
  gcdInt,
  getVennLayout,
  normalCdf,
  normalPdf,
  normalizeAngleDeg,
  parseDatasetInput,
  sampleCalculusCurve,
  sampleNormalCurve,
  sampleQuadraticCurve,
  sampleTrigWave,
  setExprToLatex,
  snapToSpecialAngle,
  standardToVertex,
  vertexToStandard,
} from '../../../src/features/interactives/labs/labMath';

function expectValidKatex(latex: string) {
  expect(latex.trim().length).toBeGreaterThan(0);
  expect(latex).not.toMatch(/NaN|Infinity|\+ -|- -/);
  expect(() =>
    katex.renderToString(latex, {
      displayMode: true,
      output: 'htmlAndMathml',
      throwOnError: true,
      trust: false,
      strict: 'ignore',
    }),
  ).not.toThrow();
}

describe('labMath — Shared Numeric Safety & Formatters', () => {
  it('eliminates IEEE-754 negative zero, near-zero, NaN, and Infinity', () => {
    expect(Object.is(clampZero(-0), 0)).toBe(true);
    expect(Object.is(clampZero(-1e-12), 0)).toBe(true);
    expect(Object.is(clampZero(1e-12), 0)).toBe(true);
    expect(clampZero(Number.NaN)).toBe(0);
    expect(clampZero(Number.POSITIVE_INFINITY)).toBe(0);
    expect(clampZero(Number.NEGATIVE_INFINITY)).toBe(0);

    expect(fmtNum(-0)).toBe('0');
    expect(fmtNum(-1e-13)).toBe('0');
    expect(fmtNum(Number.NaN)).toBe('0');
    expect(fmtFixed(-0, 4)).toBe('0.0000');
    expect(fmtFixed(-1e-12, 4)).toBe('0.0000');
    expect(clampRange(Number.NaN, -5, 5)).toBe(-5);
    expect(clampRange(12, -5, 5)).toBe(5);
  });

  it('formats polynomials, linear shifts, line equations, and ratios cleanly', () => {
    expect(
      formatPolynomialLatex([
        { coeff: 1, varPart: 'x^2' },
        { coeff: -4, varPart: 'x' },
        { coeff: 3, varPart: '' },
      ]),
    ).toBe('x^2 - 4x + 3');

    expect(
      formatPolynomialLatex([
        { coeff: -1, varPart: 'x^2' },
        { coeff: 1, varPart: 'x' },
        { coeff: -1, varPart: '' },
      ]),
    ).toBe('-x^2 + x - 1');

    expect(
      formatPolynomialLatex([
        { coeff: 0, varPart: 'x^2' },
        { coeff: 0, varPart: 'x' },
        { coeff: -0, varPart: '' },
      ]),
    ).toBe('0');

    expect(
      formatPolynomialLatex([
        { coeff: Number.NaN, varPart: 'x^2' },
        { coeff: Number.POSITIVE_INFINITY, varPart: 'x' },
        { coeff: 5, varPart: '' },
      ]),
    ).toBe('5');

    expect(formatLinearShift('x', 0)).toBe('x');
    expect(formatLinearShift('x', 2)).toBe('(x - 2)');
    expect(formatLinearShift('x', -3)).toBe('(x + 3)');
    expect(formatLineEquationLatex(9, -16)).toBe('y = 9x - 16');
    expect(formatLineEquationLatex(0, -0)).toBe('y = 0');
    expect(formatLineEquationLatex(-1, 3)).toBe('y = -x + 3');
    expect(formatPositiveRatioLatex(4, 3)).toBe('\\frac{4}{3}');
    expect(formatPositiveRatioLatex(4, 2)).toBe('2');
    expect(formatPositiveRatioLatex(3, 3)).toBe('1');
    expect(fmtAdaptive(0.8, 2, 4)).toBe('0.80');
    expect(fmtAdaptive(5 / 3, 2, 4)).toBe('1.6667');
    expect(fmtAdaptive(8, 2, 4)).toBe('8');
  });

  it('inverts plot coordinates accurately', () => {
    const plot = createPlotTransform(560, 400, -10, 10, -10, 10);
    const sx = plot.toSvgX(2.5);
    const sy = plot.toSvgY(-4.5);
    expect(plot.toMathX(sx)).toBeCloseTo(2.5, 10);
    expect(plot.toMathY(sy)).toBeCloseTo(-4.5, 10);
  });
});

describe('labMath — Lab 1: Quadratic & Parabola Explorer', () => {
  it('matches all Survey 2 verified test vectors', () => {
    // 1. two-roots: (1, -4, 3)
    const q1 = analyzeQuadratic(1, -4, 3, 0);
    expect(q1.kind).toBe('quadratic');
    expect(q1.vertex).toEqual({ h: 2, k: -1 });
    expect(q1.discriminant).toBe(4);
    expect(q1.rootKind).toBe('two-real');
    expect(q1.realRoots).toEqual([1, 3]);
    expect(q1.rangeText).toBe('[-1, ∞)');
    expect(q1.vertexLatex).toBe('f(x) = (x - 2)^2 - 1');
    expectValidKatex(q1.standardLatex);
    expectValidKatex(q1.vertexLatex!);

    // 2. double-root: (-2, 4, -2)
    const q2 = analyzeQuadratic(-2, 4, -2);
    expect(q2.vertex).toEqual({ h: 1, k: 0 });
    expect(q2.discriminant).toBe(0);
    expect(q2.rootKind).toBe('double');
    expect(q2.realRoots).toEqual([1]);
    expect(q2.rangeText).toBe('(-∞, 0]');
    expectValidKatex(q2.vertexLatex!);

    // 3. no-real-roots: (1, 2, 5)
    const q3 = analyzeQuadratic(1, 2, 5);
    expect(q3.vertex).toEqual({ h: -1, k: 4 });
    expect(q3.discriminant).toBe(-16);
    expect(q3.rootKind).toBe('complex');
    expect(q3.complexRoots).toEqual({ re: -1, im: 2 });
    expect(q3.rootsTextTh).toContain('-1 ± 2i');
    expect(q3.rangeText).toBe('[4, ∞)');
    expectValidKatex(q3.rootsLatex);

    // 4. linear-degenerate: (0, 2, -4)
    const q4 = analyzeQuadratic(0, 2, -4);
    expect(q4.kind).toBe('linear');
    expect(q4.vertex).toBeNull();
    expect(q4.discriminant).toBeNull();
    expect(q4.rootKind).toBe('linear-one');
    expect(q4.realRoots).toEqual([2]);
    expect(q4.rangeText).toBe('(-∞, ∞)');
  });

  it('handles constant, zero function, negative-a root sorting, and vertex round-trip', () => {
    const cConst = analyzeQuadratic(0, 0, 5);
    expect(cConst.kind).toBe('constant');
    expect(cConst.rootKind).toBe('none');
    expect(cConst.rangeText).toBe('{5}');

    const cZero = analyzeQuadratic(0, 0, 0);
    expect(cZero.kind).toBe('constant');
    expect(cZero.rootKind).toBe('all-real');
    expect(cZero.rangeText).toBe('{0}');

    const negA = analyzeQuadratic(-1, 0, 4);
    expect(negA.realRoots).toEqual([-2, 2]); // strictly ascending even when a < 0
    expect(negA.rangeText).toBe('(-∞, 4]');

    expect(standardToVertex(0, 2, -4)).toEqual({ valid: false });
    const std = vertexToStandard(-1.5, 2.5, -3.5);
    const back = standardToVertex(std.a, std.b, std.c);
    expect(back.valid).toBe(true);
    if (back.valid) {
      expect(back.h).toBeCloseTo(2.5, 9);
      expect(back.k).toBeCloseTo(-3.5, 9);
    }

    const pts = sampleQuadraticCurve(5, 0, 0, -10, 10, -10, 10, 80);
    expect(pts.length).toBeGreaterThan(10);
    for (const p of pts) {
      expect(Number.isFinite(p.x)).toBe(true);
      expect(Number.isFinite(p.y)).toBe(true);
      expect(evaluateQuadratic(5, 0, 0, p.x)).toBeCloseTo(p.y, 9);
    }
  });
});

describe('labMath — Lab 2: Unit Circle & Trig Wave', () => {
  it('evaluates all 17 IPST special angles with exact KaTeX and signed-zero safety', () => {
    expect(TRIG_SPECIAL_ANGLES).toHaveLength(17);

    for (const deg of TRIG_SPECIAL_ANGLES) {
      const ev = evaluateTrig(deg);
      expect(ev.isSpecialAngle).toBe(true);
      expect(ev.identitySum).toBeCloseTo(1, 12);
      expect(Object.is(ev.sin, -0)).toBe(false);
      expect(Object.is(ev.cos, -0)).toBe(false);
      expectValidKatex(ev.sinLatex);
      expectValidKatex(ev.cosLatex);
      expectValidKatex(ev.tanLatex);
      if (ev.radLatex) expectValidKatex(ev.radLatex);
    }

    const e30 = evaluateTrig(30);
    expect(e30.sin).toBeCloseTo(0.5, 12);
    expect(e30.cos).toBeCloseTo(Math.sqrt(3) / 2, 12);
    expect(e30.tan).toBeCloseTo(Math.sqrt(3) / 3, 12);
    expect(e30.sinLatex).toBe('\\frac{1}{2}');
    expect(e30.cosLatex).toBe('\\frac{\\sqrt{3}}{2}');
    expect(e30.quadrant).toBe('Q1');

    const e90 = evaluateTrig(90);
    expect(e90.sin).toBe(1);
    expect(e90.cos).toBe(0);
    expect(e90.tanUndefined).toBe(true);
    expect(e90.tan).toBeNull();
    expect(e90.quadrant).toBe('axis');

    const e135 = evaluateTrig(135);
    expect(e135.sin).toBeCloseTo(Math.SQRT1_2, 12);
    expect(e135.cos).toBeCloseTo(-Math.SQRT1_2, 12);
    expect(e135.tan).toBeCloseTo(-1, 12);
    expect(e135.quadrant).toBe('Q2');

    const e180 = evaluateTrig(180);
    expect(e180.sin).toBe(0);
    expect(e180.cos).toBe(-1);
    expect(e180.tan).toBe(0);
    expect(Object.is(e180.tan, -0)).toBe(false);

    const e360 = evaluateTrig(360);
    expect(e360.sin).toBe(0);
    expect(e360.cos).toBe(1);
    expect(e360.radLatex).toBe('2\\pi');
  });

  it('handles negative/coterminal angles, snapping, and analytical disjoint tan branches', () => {
    expect(normalizeAngleDeg(-150)).toBe(210);
    expect(normalizeAngleDeg(450)).toBe(90);
    expect(degToExactRadLatex(-150)).toBe('-\\frac{5\\pi}{6}');
    expect(degToExactRadLatex(420)).toBe('\\frac{7\\pi}{3}');
    expect(evaluateTrig(-90).tanUndefined).toBe(true);
    expect(evaluateTrig(270).tanUndefined).toBe(true);
    expect(evaluateTrig(450).tanUndefined).toBe(true);
    expect(evaluateTrig(-150).quadrant).toBe('Q3');
    expect(evaluateTrig(315).quadrant).toBe('Q4');

    expect(snapToSpecialAngle(32, 4)).toBe(30);
    expect(snapToSpecialAngle(88, 4)).toBe(90);
    expect(snapToSpecialAngle(37, 4)).toBe(37);

    const tanGeom = generateTanBranches(-360, 360, 4, 40);
    expect(tanGeom.branches).toHaveLength(5);
    expect(tanGeom.asymptotesDeg).toEqual([-270, -90, 90, 270]);
    for (const branch of tanGeom.branches) {
      expect(branch.length).toBeGreaterThan(2);
      for (const pt of branch) {
        expect(Math.abs(pt.y)).toBeLessThanOrEqual(4 + 1e-9);
      }
    }
  });
});

describe('labMath — Lab 3: Calculus Derivative & Definite Integral', () => {
  it('matches all 5 functions derivative & antiderivative consistency checks', () => {
    const eps = 1e-6;
    for (const fn of Object.values(CALCULUS_FUNCTIONS)) {
      expectValidKatex(fn.fLatex);
      expectValidKatex(fn.dfLatex);
      expectValidKatex(fn.FLatex);
      for (const x of [-1.2, 0.3, 1.7]) {
        const numDf = (fn.f(x + eps) - fn.f(x - eps)) / (2 * eps);
        const numF = (fn.F(x + eps) - fn.F(x - eps)) / (2 * eps);
        expect(fn.df(x)).toBeCloseTo(numDf, 5);
        expect(fn.f(x)).toBeCloseTo(numF, 5);
      }
    }
  });

  it('matches Survey 2 derivative & h=0 test vectors', () => {
    const d1 = computeDerivativeAnalysis('cubic', 2, 0.5);
    expect(d1.y0).toBe(2);
    expect(d1.tangentSlope).toBe(9);
    expect(d1.tangentLatex).toBe('y = 9x - 16');
    expect(d1.secantSlope).toBeCloseTo(12.25, 10);
    expect(d1.slopeError).toBeCloseTo(3.25, 10);
    expect(d1.monotoneStatus).toBe('increasing');
    expectValidKatex(d1.tangentLatex);

    const d2 = computeDerivativeAnalysis('cubic', 2, 0.01);
    expect(d2.secantSlope).toBeCloseTo(9.0601, 6);
    expect(d2.slopeError).toBeCloseTo(0.0601, 6);

    const dZero = computeDerivativeAnalysis('cubic', 1, 0);
    expect(dZero.tangentSlope).toBe(0);
    expect(dZero.secantDefined).toBe(false);
    expect(dZero.secantSlope).toBeNull();
    expect(dZero.slopeError).toBe(0);
    expect(dZero.monotoneStatus).toBe('critical');
  });

  it('matches Survey 2 Riemann sums, sign-changing Cardano geometric area, a>b reversal, and a=b zero', () => {
    const left4 = computeIntegralAnalysis('quadratic', 0, 3, 4, 'left');
    const right4 = computeIntegralAnalysis('quadratic', 0, 3, 4, 'right');
    const mid4 = computeIntegralAnalysis('quadratic', 0, 3, 4, 'midpoint');
    const trap4 = computeIntegralAnalysis('quadratic', 0, 3, 4, 'trapezoid');
    expect(left4.exactSigned).toBe(9);
    expect(left4.geometricArea).toBe(9);
    expect(left4.riemannSum).toBeCloseTo(5.90625, 10);
    expect(right4.riemannSum).toBeCloseTo(12.65625, 10);
    expect(mid4.riemannSum).toBeCloseTo(8.859375, 10);
    expect(trap4.riemannSum).toBeCloseTo(9.28125, 10);

    const mid50 = computeIntegralAnalysis('quadratic', 0, 3, 50, 'midpoint');
    expect(mid50.riemannSum).toBeCloseTo(8.9991, 6);
    expect(mid50.approximationError).toBeLessThan(mid4.approximationError);

    // Sign-changing geometric area
    const cubicSign = computeIntegralAnalysis('cubic', -1, 2, 20, 'midpoint');
    expect(cubicSign.exactSigned).toBeCloseTo(-0.75, 10);
    expect(cubicSign.geometricArea).toBeCloseTo(3.75, 10);

    const sineFull = computeIntegralAnalysis('sine', 0, 2 * Math.PI, 40, 'midpoint');
    expect(sineFull.exactSigned).toBeCloseTo(0, 10);
    expect(sineFull.geometricArea).toBeCloseTo(8, 10);

    const cubicPos = computeIntegralAnalysis('cubic-pos', -2, 2, 40, 'midpoint');
    expect(cubicPos.exactSigned).toBeCloseTo(8 / 3, 6);
    expect(cubicPos.geometricArea).toBeCloseTo(5.969133, 5);

    // Reversed bounds a > b
    const rev = computeIntegralAnalysis('cubic', 3, 0, 10, 'midpoint');
    expect(rev.reversedBounds).toBe(true);
    expect(rev.exactSigned).toBeCloseTo(-6.75, 10);
    expect(rev.geometricArea).toBeCloseTo(11.25, 10);

    // Degenerate bounds a === b
    const zero = computeIntegralAnalysis('cubic', 1.5, 1.5, 10, 'left');
    expect(zero.degenerateBounds).toBe(true);
    expect(zero.riemannSum).toBe(0);
    expect(zero.exactSigned).toBe(0);
    expect(zero.geometricArea).toBe(0);
  });
});

describe('labMath — Lab 4: Sets & Venn Diagram', () => {
  it('evaluates all 16 2-set canonical expressions, precedence, ASCII aliases, and De Morgan laws', () => {
    for (let mask = 0; mask <= 0x0f; mask++) {
      const expr = bitmaskToCanonicalExpr(mask, 2);
      const parsed = evaluateSetExpression(expr, 2);
      expect(parsed.ok).toBe(true);
      if (parsed.ok) {
        expect(parsed.mask).toBe(mask);
      }
      expectValidKatex(setExprToLatex(expr));
    }

    // De Morgan equivalence in 2-set and 3-set
    expect(areSetExpressionsEquivalent("(A ∪ B)'", "A' ∩ B'", 2).equivalent).toBe(true);
    expect(areSetExpressionsEquivalent("(A ∩ B)'", "A' ∪ B'", 2).equivalent).toBe(true);
    expect(areSetExpressionsEquivalent("(A ∪ B)'", "A' ∩ B'", 3).equivalent).toBe(true);
    expect(areSetExpressionsEquivalent("(A ∪ B ∪ C)'", "A' ∩ B' ∩ C'", 3).equivalent).toBe(true);

    // Precedence: ∩ binds tighter than ∪
    const r1 = evaluateSetExpression('A ∪ B ∩ C', 3);
    const r2 = evaluateSetExpression('A ∪ (B ∩ C)', 3);
    const r3 = evaluateSetExpression('(A ∪ B) ∩ C', 3);
    expect(r1.ok && r2.ok && r3.ok).toBe(true);
    if (r1.ok && r2.ok && r3.ok) {
      expect(r1.mask).toBe(r2.mask);
      expect(r1.mask).not.toBe(r3.mask);
    }

    // Double complement & left-associative difference
    expect(areSetExpressionsEquivalent("A''", 'A', 2).equivalent).toBe(true);
    expect(areSetExpressionsEquivalent('A - B - C', 'A - (B ∪ C)', 3).equivalent).toBe(true);
    // ASCII aliases
    expect(areSetExpressionsEquivalent('a | b', 'A ∪ B', 2).equivalent).toBe(true);
    expect(areSetExpressionsEquivalent('a & b', 'A ∩ B', 2).equivalent).toBe(true);
    expect(areSetExpressionsEquivalent('a \\ b', 'A - B', 2).equivalent).toBe(true);
    expect(areSetExpressionsEquivalent('a ^ b', 'A △ B', 2).equivalent).toBe(true);
  });

  it('rejects malformed set expressions with clear Thai errors', () => {
    const cases: Array<[string, 2 | 3]> = [
      ['', 2],
      ['A ∪ C', 2],
      ['A @ B', 2],
      ['(A ∪ B', 2],
      ['A ∪ B)', 2],
      ['()', 2],
      ['A ∪ ∩ B', 2],
      ['A ∪', 2],
      ['A B', 2],
      ["'A", 2],
    ];
    for (const [expr, mode] of cases) {
      const res = evaluateSetExpression(expr, mode);
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.errorTh.length).toBeGreaterThan(5);
      }
    }
  });

  it('verifies TCAS68 Q29 cardinality, Inclusion-Exclusion, and SVG Venn geometry centroids', () => {
    const q29 = evaluateSetExpression('A - (B ∪ C)', 3);
    expect(q29.ok).toBe(true);
    if (q29.ok) {
      expect(q29.mask).toBe(0x02);
      expect(bitmaskToActiveBits(q29.mask, 3)).toEqual(['001']);
      expect(computeSetCardinality(q29.mask, TCAS68_Q29_COUNTS, 3)).toBe(2);
    }

    const ie3 = computeInclusionExclusion(TCAS68_Q29_COUNTS, 3);
    expect(ie3.nA).toBe(40);
    expect(ie3.nAB).toBe(27);
    expect(ie3.nAC).toBe(21);
    expect(ie3.nABC).toBe(10);
    expect(ie3.verified).toBe(true);
    expectValidKatex(ie3.formulaLatex);
    expectValidKatex(ie3.substitutedLatex);

    const ie2 = computeInclusionExclusion(DEFAULT_VENN_2_COUNTS, 2);
    expect(ie2.nA).toBe(12);
    expect(ie2.nB).toBe(10);
    expect(ie2.nAB).toBe(4);
    expect(ie2.nUnion).toBe(18);
    expect(ie2.verified).toBe(true);

    // Verify every Venn centroid strictly belongs to its exact target circle-membership bitmask!
    for (const mode of [2, 3] as const) {
      const layout = getVennLayout(mode);
      expect(layout.regions).toHaveLength(mode === 2 ? 4 : 8);
      for (const region of layout.regions) {
        expect(region.pathD.length).toBeGreaterThan(20);
        let membershipMask = 0;
        layout.circles.forEach((c, idx) => {
          const d = Math.hypot(region.labelX - c.cx, region.labelY - c.cy);
          if (d < c.r) membershipMask |= 1 << idx;
        });
        expect(membershipMask).toBe(region.index);
      }
    }
  });
});

describe('labMath — Lab 5: Analytic Geometry & Conic Sections', () => {
  it('matches all Survey 2 Circle, Ellipse, Hyperbola, Parabola, and Point-to-Line vectors', () => {
    // Circle
    const circ = computeCircle(2, -3, 4);
    expect(circ.eccentricity).toBe(0);
    expect(circ.diameter).toBe(8);
    expect(circ.probe.distance).toBeCloseTo(4, 10);
    expectValidKatex(circ.standardLatex);
    expectValidKatex(circ.generalLatex);

    // Ellipse (Survey 2: h=1, k=-2, a=5, b=3, horizontal)
    const ell = computeEllipse(1, -2, 5, 3, 'horizontal', 1.1);
    expect(ell.c).toBe(4);
    expect(ell.eccentricity).toBeCloseTo(0.8, 10);
    expect(ell.latusRectum).toBeCloseTo(3.6, 10);
    expect(ell.foci).toEqual([
      { x: -3, y: -2 },
      { x: 5, y: -2 },
    ]);
    expect(ell.vertices).toEqual([
      { x: -4, y: -2 },
      { x: 6, y: -2 },
    ]);
    expect(ell.probe.sum).toBeCloseTo(10, 10);
    expectValidKatex(ell.standardLatex);

    // Ellipse a < b normalization + a = b circle guard
    const swappedEll = computeEllipse(0, 0, 2, 5, 'horizontal');
    expect(swappedEll.axesNormalized).toBe(true);
    expect(swappedEll.a).toBe(5);
    expect(swappedEll.b).toBe(2);

    const circleEll = computeEllipse(0, 0, 4, 4, 'horizontal');
    expect(circleEll.isCircle).toBe(true);
    expect(circleEll.c).toBe(0);
    expect(circleEll.eccentricity).toBe(0);

    // Hyperbola horizontal & vertical (Survey 2: a=3, b=4)
    const hypH = computeHyperbola(0, 0, 3, 4, 'horizontal');
    expect(hypH.c).toBe(5);
    expect(hypH.eccentricity).toBeCloseTo(5 / 3, 10);
    expect(hypH.foci).toEqual([
      { x: -5, y: 0 },
      { x: 5, y: 0 },
    ]);
    expect(hypH.probe.diff).toBeCloseTo(6, 9);
    expect(hypH.branches[0].length).toBeGreaterThan(10);
    expect(hypH.branches[1].length).toBeGreaterThan(10);
    // Branches strictly separated by transverse gap [-a, +a]
    expect(Math.max(...hypH.branches[0].map((p) => p.x))).toBeLessThanOrEqual(-3 + 1e-9);
    expect(Math.min(...hypH.branches[1].map((p) => p.x))).toBeGreaterThanOrEqual(3 - 1e-9);
    expectValidKatex(hypH.standardLatex);
    expectValidKatex(hypH.asymptotesLatex);

    const hypV = computeHyperbola(0, 0, 3, 4, 'vertical');
    expect(hypV.foci).toEqual([
      { x: 0, y: -5 },
      { x: 0, y: 5 },
    ]);
    expect(hypV.probe.diff).toBeCloseTo(6, 9);
    expectValidKatex(hypV.asymptotesLatex);

    // Parabola IPST 4c & c=0 guard
    const para = computeParabola(1, -2, 2, 'vertical');
    expect(para.valid).toBe(true);
    if (para.valid) {
      expect(para.focus).toEqual({ x: 1, y: 0 });
      expect(para.directrixAxis).toBe('y');
      expect(para.directrixValue).toBe(-4);
      expect(para.latusRectum).toBe(8);
      expect(para.probe.pf).toBeCloseTo(para.probe.pd, 9);
      expectValidKatex(para.standardLatex);
      expectValidKatex(para.directrixLatex);
    }
    expect(computeParabola(0, 0, 0, 'vertical').valid).toBe(false);

    // Point-to-Line Distance (Survey 2: 3x + 4y - 10 = 0, P(2, 6) => d=4, foot=(-0.4, 2.8))
    const line = computePointToLineDistance(3, 4, -10, 2, 6);
    expect(line.valid).toBe(true);
    if (line.valid) {
      expect(line.distance).toBeCloseTo(4, 10);
      expect(line.foot.x).toBeCloseTo(-0.4, 10);
      expect(line.foot.y).toBeCloseTo(2.8, 10);
      expect(line.clippedSegment).not.toBeNull();
      expectValidKatex(line.lineLatex);
      expectValidKatex(line.formulaLatex);
    }
    expect(computePointToLineDistance(0, 0, 5, 1, 2).valid).toBe(false);
    expect(clipLineToBox(0, 0, 5, -10, 10, -10, 10)).toBeNull();
  });
});

describe('labMath — Lab 6: IPST 2560 Statistics & Normal Z-Curve', () => {
  it('parses Thai numerals, Unicode minus, and separates invalid tokens safely', () => {
    const parsed = parseDatasetInput('๑๒, −๕.๕; 20 abc ๓๐');
    expect(parsed.values).toEqual([12, -5.5, 20, 30]);
    expect(parsed.invalidTokens).toEqual(['abc']);
  });

  it('matches Survey 2 IPST 2560 outlier dataset and all edge cases', () => {
    const s = computeDescriptiveStats([12, 15, 18, 20, 22, 24, 25, 28, 30, 62]);
    expect(s.valid).toBe(true);
    expect(s.n).toBe(10);
    expect(s.mean).toBeCloseTo(25.6, 10);
    expect(s.median).toBe(23);
    expect(s.sdPop).toBeCloseTo(13.2378246, 5);
    expect(s.sdSample).toBeCloseTo(13.9538923, 5);
    expect(s.q1).toBe(17.25);
    expect(s.q3).toBe(28.5);
    expect(s.iqr).toBe(11.25);
    expect(s.lowerFence).toBeCloseTo(0.375, 10);
    expect(s.upperFence).toBeCloseTo(45.375, 10);
    expect(s.outliers).toEqual([62]);
    expect(s.whiskerMin).toBe(12);
    expect(s.whiskerMax).toBe(30);
    expect(s.canPlotBoxPlot).toBe(true);
    expect(s.mode.kind).toBe('none');

    // n = 1 guard
    const s1 = computeDescriptiveStats([42]);
    expect(s1.valid).toBe(true);
    expect(s1.sdPop).toBe(0);
    expect(s1.sdSample).toBeNull();
    expect(s1.canPlotBoxPlot).toBe(false);
    expect(s1.isZeroSpan).toBe(true);

    // Zero-span all identical
    const sEq = computeDescriptiveStats([10, 10, 10, 10, 10]);
    expect(sEq.isZeroSpan).toBe(true);
    expect(sEq.plotDomain).toEqual([9, 11]);
    expect(sEq.mode.kind).toBe('none');

    // IPST Mode rules: unimodal, bimodal, >= 3 tied maxima
    expect(computeIpstMode([1, 2, 2, 3]).kind).toBe('unimodal');
    expect(computeIpstMode([1, 2, 2, 3, 3, 4]).kind).toBe('bimodal');
    expect(computeIpstMode([1, 1, 2, 2, 3, 3, 4]).kind).toBe('none-too-many');
    expect(computeDescriptiveStats([]).valid).toBe(false);
  });

  it('computes Abramowitz & Stegun 7.1.26 Normal CDF accurately (< 1e-7) and handles all 4 modes', () => {
    expect(erfAS(0)).toBe(0);
    expect(normalCdf(0)).toBe(0.5);
    expect(normalPdf(0)).toBeCloseTo(0.39894228, 7);

    // High-precision reference checkpoints
    expect(normalCdf(1)).toBeCloseTo(0.84134475, 7);
    expect(normalCdf(1.96)).toBeCloseTo(0.9750021, 6);
    expect(normalCdf(-1.96)).toBeCloseTo(0.0249979, 6);
    expect(normalCdf(2.58)).toBeCloseTo(0.99505998, 6);
    expect(normalCdf(-5)).toBeGreaterThanOrEqual(0);
    expect(normalCdf(5)).toBeLessThanOrEqual(1);

    const left = computeNormalRegion('left', 1.96);
    expect(left.probability).toBeCloseTo(0.9750021, 6);
    expect(left.phiCum).toBeCloseTo(0.9750021, 6);
    expect(left.phiHalf).toBeCloseTo(0.4750021, 6);
    expectValidKatex(left.formulaLatex);

    const between = computeNormalRegion('between', -1.96, 1.96);
    expect(between.probability).toBeCloseTo(0.9500042, 6);
    expect(between.swapped).toBe(false);
    expectValidKatex(between.formulaLatex);

    // Reversed bounds z1 > z2 auto-swapped (never negative!)
    const reversed = computeNormalRegion('between', 1.96, -1.96);
    expect(reversed.swapped).toBe(true);
    expect(reversed.probability).toBeCloseTo(0.9500042, 6);

    const center = computeNormalRegion('center', -1.96);
    expect(center.probability).toBeCloseTo(0.4750021, 6);
    expectValidKatex(center.formulaLatex);

    // Sigma guard prevents divide-by-zero / negative sigma
    const sigmaGuard = computeNormalRegion('right', 1, 1, 50, -5);
    expect(sigmaGuard.sigma).toBe(0.1);
    expect(sigmaGuard.probability).toBeCloseTo(1 - normalCdf(1), 7);
  });

  it('exports presets for all 6 frozen labs', () => {
    expect(Object.keys(LAB_PRESETS_BY_ID)).toHaveLength(6);
    for (const presets of Object.values(LAB_PRESETS_BY_ID)) {
      expect(presets.length).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('labMath — Iteration 2 Adversarial & Numerical Regression Suite (D1–D10)', () => {
  it('D1 / Rev1-F1: formats Point-to-Line Distance cleanly with negative A, B, C (parenthesized squares, zero "+ -")', () => {
    const cases: Array<[number, number, number, number, number]> = [
      [-3, -4, -10, 2, 6],
      [3, -4, -10, 2, -6],
      [-3, 4, 10, -2, 6],
      [0, -4, 8, 2, 6],
      [-3, 0, 6, 2, 6],
      [3, 4, 0, 2, 6],
      [-5, -12, 0, -1, -2],
    ];
    for (const [A, B, C, x1, y1] of cases) {
      const res = computePointToLineDistance(A, B, C, x1, y1);
      expect(res.valid).toBe(true);
      if (res.valid) {
        expectValidKatex(res.lineLatex);
        expectValidKatex(res.formulaLatex);
        expect(res.formulaLatex).not.toContain('+ -');
        if (A < 0) expect(res.formulaLatex).toContain(`(${fmtNum(A)})^2`);
        if (B < 0) expect(res.formulaLatex).toContain(`(${fmtNum(B)})^2`);
      }
    }

    const negBoth = computePointToLineDistance(-3, -4, -10, 2, 6);
    expect(negBoth.valid).toBe(true);
    if (negBoth.valid) {
      expect(negBoth.distance).toBeCloseTo(8, 10);
      expect(negBoth.formulaLatex).toBe(
        'd = \\frac{|-3(2) - 4(6) - 10|}{\\sqrt{(-3)^2 + (-4)^2}} = 8',
      );
    }
  });

  it('D2: gcdInt never hangs on NaN or ±Infinity and returns positive integers', () => {
    expect(gcdInt(Number.NaN, 5)).toBe(1);
    expect(gcdInt(5, Number.NaN)).toBe(1);
    expect(gcdInt(Number.POSITIVE_INFINITY, 5)).toBe(1);
    expect(gcdInt(5, Number.POSITIVE_INFINITY)).toBe(1);
    expect(gcdInt(Number.NEGATIVE_INFINITY, 5)).toBe(1);
    expect(gcdInt(0, 0)).toBe(1);
    expect(gcdInt(-18, 24)).toBe(6);
  });

  it('D3: computeIntegralAnalysis("sine") computes geometric area in O(1) without OOM on huge intervals', () => {
    const huge = computeIntegralAnalysis('sine', -1e12, 1e12, 10, 'left');
    expect(Number.isFinite(huge.geometricArea)).toBe(true);
    expect(Number.isFinite(huge.exactSigned)).toBe(true);
    const expectedHuge = (4 / Math.PI) * 2e12;
    expect(Math.abs(huge.geometricArea - expectedHuge) / expectedHuge).toBeLessThan(1e-9);

    const large = computeIntegralAnalysis('sine', 0, 1e8, 10, 'midpoint');
    expect(Number.isFinite(large.geometricArea)).toBe(true);
    expect(Math.abs(large.geometricArea - (4 / Math.PI) * 1e8) / ((4 / Math.PI) * 1e8)).toBeLessThan(1e-6);

    // Exact partial segments & single-sign segment
    const singleSeg = computeIntegralAnalysis('sine', 0.5, 2.5, 10, 'midpoint');
    expect(singleSeg.geometricArea).toBeCloseTo(Math.abs(-2 * Math.cos(2.5) + 2 * Math.cos(0.5)), 12);
    const crossZero = computeIntegralAnalysis('sine', -1, 2, 10, 'midpoint');
    expect(crossZero.geometricArea).toBeCloseTo(2 * (1 - Math.cos(1)) + 2 * (1 - Math.cos(2)), 12);

    // Direct rootsIn guard on huge span & non-finite inputs
    expect(CALCULUS_FUNCTIONS.sine.rootsIn(-1e12, 1e12)).toEqual([]);
    const nonFinite = computeIntegralAnalysis('sine', Number.NaN, Number.POSITIVE_INFINITY, Number.NaN, 'left');
    expect(Number.isFinite(nonFinite.riemannSum)).toBe(true);
    expect(Number.isFinite(nonFinite.geometricArea)).toBe(true);
  });

  it('D4: generateTanBranches resists DoS spans, non-finite bounds, zero yClip (-0), and zero samplesPerBranch', () => {
    const huge = generateTanBranches(-1e12, 1e12);
    expect(huge.branches.length).toBeLessThanOrEqual(205);
    expect(huge.branches.length).toBeGreaterThan(0);

    expect(generateTanBranches(Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY)).toEqual({
      branches: [],
      asymptotesDeg: [],
    });
    expect(generateTanBranches(Number.NaN, 180)).toEqual({ branches: [], asymptotesDeg: [] });
    expect(generateTanBranches(180, -180)).toEqual({ branches: [], asymptotesDeg: [] });

    const zeroClip = generateTanBranches(-180, 180, 0, 10);
    for (const branch of zeroClip.branches) {
      for (const pt of branch) {
        expect(Number.isFinite(pt.deg) && Number.isFinite(pt.y)).toBe(true);
        expect(Object.is(pt.y, -0)).toBe(false);
      }
    }

    const zeroSamples = generateTanBranches(-90, 90, 4, 0);
    expect(zeroSamples.branches.length).toBeGreaterThan(0);
    for (const pt of zeroSamples.branches[0]) {
      expect(Number.isFinite(pt.deg) && Number.isFinite(pt.y)).toBe(true);
    }
  });

  it('D5 & D6: curve samplers, steep linear clip, and conics bounds reject NaN/Infinity and eliminate -0', () => {
    expect(sampleQuadraticCurve(1, 0, 0, Number.NaN, 10, -10, 10, 2)).toEqual([]);
    const q0 = sampleQuadraticCurve(1, 0, 0, -10, 10, -10, 10, 0);
    expect(q0.length).toBe(2);
    for (const pt of q0) {
      expect(Number.isFinite(pt.x) && Number.isFinite(pt.y)).toBe(true);
    }

    // Steep linear degenerate reaches exact viewport edges via clipLineToBox
    const steepLin = sampleQuadraticCurve(0, 10, 0, -10, 10, -10, 10);
    expect(steepLin).toHaveLength(2);
    expect(Math.abs(steepLin[0].y)).toBeCloseTo(10, 9);
    expect(Math.abs(steepLin[1].y)).toBeCloseTo(10, 9);

    expect(sampleTrigWave('sin', Number.NaN, 360, 10)).toEqual([]);
    const trig0 = sampleTrigWave('sin', 0, 360, 0);
    expect(trig0).toHaveLength(2);
    expect(trig0.every((p) => Number.isFinite(p.deg) && Number.isFinite(p.y))).toBe(true);
    const trigInf = sampleTrigWave('cos', 0, 360, Number.POSITIVE_INFINITY);
    expect(trigInf.length).toBeLessThanOrEqual(2001);

    expect(sampleCalculusCurve('cubic', -4, 4, Number.NaN, 6, 10)).toEqual([]);
    expect(sampleNormalCurve(Number.NaN, 4, 10)).toEqual([]);
    const norm0 = sampleNormalCurve(-4, 4, 0);
    expect(norm0).toHaveLength(2);
    expect(norm0.every((p) => Number.isFinite(p.z) && Number.isFinite(p.y))).toBe(true);

    // Hyperbola non-finite bounds never emit bogus (0,0) points & asymptoteSlopes never leak -0
    const hypNaN = computeHyperbola(0, 0, 3, 4, 'horizontal', {
      xMin: Number.NaN,
      xMax: 10,
      yMin: -10,
      yMax: 10,
    });
    expect(hypNaN.branches[0]).toEqual([]);
    const hypHuge = computeHyperbola(1e12, 1e12, 1e12, 3, 'horizontal');
    expect(Object.is(hypHuge.asymptoteSlopes[0], -0)).toBe(false);
    expect(Object.is(hypHuge.asymptoteSlopes[1], -0)).toBe(false);

    // Parabola non-finite bounds
    const paraNaN = computeParabola(0, 0, 2, 'vertical', {
      xMin: Number.NaN,
      xMax: 10,
      yMin: -10,
      yMax: 10,
    });
    expect(paraNaN.valid).toBe(true);
    if (paraNaN.valid) {
      expect(paraNaN.points).toEqual([]);
      expect(Number.isFinite(paraNaN.probe.point.x)).toBe(true);
    }
  });

  it('D7: fmtNum/fmtFixed/fmtAdaptive never throw RangeError; clampRange & createPlotTransform sanitize poison inputs', () => {
    expect(() => fmtNum(1.23, -1)).not.toThrow();
    expect(() => fmtNum(1.23, Number.POSITIVE_INFINITY)).not.toThrow();
    expect(() => fmtNum(1.23, 200)).not.toThrow();
    expect(() => fmtFixed(1.23, -5)).not.toThrow();
    expect(() => fmtFixed(1.23, Number.NaN)).not.toThrow();
    expect(() => fmtAdaptive(1.23, -2, 500)).not.toThrow();

    expect(clampRange(5, Number.NaN, 10)).toBe(5);
    expect(clampRange(5, 10, 0)).toBe(5);
    expect(Object.is(clampRange(0, -0, 0), -0)).toBe(false);

    const badPlot = createPlotTransform(600, 400, Number.NaN, 10, -10, 10);
    expect(Number.isFinite(badPlot.toSvgX(0))).toBe(true);
    expect(Number.isFinite(badPlot.toSvgY(Number.POSITIVE_INFINITY))).toBe(true);
    expect(Number.isFinite(badPlot.toMathX(Number.NaN))).toBe(true);
    expect(Number.isFinite(badPlot.toMathY(Number.POSITIVE_INFINITY))).toBe(true);
  });

  it('D8: evaluateTrig maintains strict consistency between quadrant, sin, cos, and tanUndefined near axes', () => {
    for (const deg of [89.999999995, 90.000000005, 179.999999995, 269.999999995, 359.999999995]) {
      const ev = evaluateTrig(deg);
      if (ev.sin === 0 || ev.cos === 0 || ev.tanUndefined) {
        expect(ev.quadrant).toBe('axis');
        expect(ev.astcCode).toBe('Axis');
      }
    }
  });

  it('D9 & D10: Citardauq quadratic root stability, tiny a/im adaptive formatting, and parabola 4c = ±1', () => {
    const qBig = analyzeQuadratic(1, 1e12, 1);
    expect(qBig.realRoots).toHaveLength(2);
    expect(qBig.realRoots[0]).toBeCloseTo(-1e12, 0);
    expect(qBig.realRoots[0] * qBig.realRoots[1]).toBeCloseTo(1, 9);

    const qBigNeg = analyzeQuadratic(1, -1e12, 1);
    expect(qBigNeg.realRoots[0] * qBigNeg.realRoots[1]).toBeCloseTo(1, 9);

    const tinyA = analyzeQuadratic(0.001, 2, 3);
    expect(tinyA.vertexLatex).toContain('0.001');
    expect(tinyA.vertexLatex).not.toMatch(/=\s*0\(/);
    expect(tinyA.standardLatex).toContain('0.001x^2');
    expectValidKatex(tinyA.standardLatex);
    expectValidKatex(tinyA.vertexLatex!);

    const tinyIm = analyzeQuadratic(1, 2, 1.000001);
    expect(tinyIm.rootsLatex).toContain('0.001i');
    expect(tinyIm.rootsLatex).not.toContain('0i');
    expect(tinyIm.rootsTextTh).toContain('0.001i');
    expectValidKatex(tinyIm.rootsLatex);

    const pOneV = computeParabola(0, 0, 0.25, 'vertical');
    expect(pOneV.valid).toBe(true);
    if (pOneV.valid) {
      expect(pOneV.standardLatex).toBe('x^2 = y');
      expectValidKatex(pOneV.standardLatex);
    }
    const pNegOneH = computeParabola(0, 0, -0.25, 'horizontal');
    expect(pNegOneH.valid).toBe(true);
    if (pNegOneH.valid) {
      expect(pNegOneH.standardLatex).toBe('y^2 = -x');
      expectValidKatex(pNegOneH.standardLatex);
    }
  });
});
