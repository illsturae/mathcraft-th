import {
  ALL_LAB_IDS,
  assertNoHorizontalOverflow,
  assertNoNaN,
  assertZeroKatexErrors,
  expect,
  gotoRoute,
  readProgress,
  setRangeValue,
  setRangeValueRaw,
  test,
} from '../fixtures/app';
import {
  assertNoSignedZero,
  assertSvgIntegrity,
  assertTrigRatio,
  expectNumericClose,
  extractRhsSegment,
  extractScalarNumbers,
  gotoLab,
  readMathText,
  readNormalizedText,
  selectByValueOrLabel,
} from '../fixtures/labHelpers';
import {
  expectPracticeErrorFeedback,
  findQuestionMatching,
  setFilterControl,
} from '../fixtures/practiceHelpers';

// ============================================================================
// Tier 2 — FA05 Boundaries: Quadratic Degeneracies, Trig Singularities & 375px Labs (8 tests)
// ============================================================================

test.describe('Tier 2 — FA05: Quadratic & Trig Boundaries, Singularities & Mobile Containment', () => {
  test('T2-FA05-01 lab-quadratic degenerate linear case (a=0, b=2, c=-4) avoids NaN and computes linear root', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-quadratic');
    await page.getByTestId('lab-quadratic-mode-standard').click();

    await setRangeValue(page.getByTestId('lab-quadratic-slider-a'), 0);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-b'), 2);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-c'), -4);

    for (const tid of [
      'lab-quadratic-output-vertex',
      'lab-quadratic-output-discriminant',
      'lab-quadratic-output-roots',
      'lab-quadratic-output-range',
    ]) {
      const txt = await readNormalizedText(page.getByTestId(tid));
      expect(txt, `${tid} must not contain NaN or Infinity`).not.toMatch(/\bNaN\b|\bInfinity\b/i);
    }

    await expectNumericClose(page.getByTestId('lab-quadratic-output-roots'), 2, 0.01);
    expect(await readMathText(page.getByTestId('lab-quadratic-output-range'))).toMatch(
      /\(\s*-?∞\s*,\s*∞\s*\)|ℝ|จำนวนจริง/i,
    );
    expect(await labRoot.innerText()).toMatch(/เชิงเส้น|linear|a\s*=\s*0/i);
    await assertSvgIntegrity(labRoot);
  });

  test('T2-FA05-02 lab-quadratic degenerate constant case (a=0, b=0, c=5) handles zero slope with Range {5}', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-quadratic');
    await page.getByTestId('lab-quadratic-mode-standard').click();

    await setRangeValue(page.getByTestId('lab-quadratic-slider-a'), 0);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-b'), 0);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-c'), 5);

    const rootsText = await readMathText(page.getByTestId('lab-quadratic-output-roots'));
    expect(rootsText).not.toMatch(/\bNaN\b|\bInfinity\b/i);
    expect(rootsText).toMatch(/ไม่มี|none|∅/i);

    const rangeText = await readMathText(page.getByTestId('lab-quadratic-output-range'));
    expect(rangeText).toMatch(/\{\s*5(?:\.0+)?\s*\}/);

    expect(await labRoot.innerText()).toMatch(/คงตัว|คงที่|constant/i);
    await assertSvgIntegrity(labRoot);
  });

  test('T2-FA05-03 lab-quadratic double root boundary (Δ=0: a=-2, b=4, c=-2) renders tangent vertex and downward range', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-quadratic');
    await page.getByTestId('lab-quadratic-mode-standard').click();

    await setRangeValue(page.getByTestId('lab-quadratic-slider-a'), -2);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-b'), 4);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-c'), -2);

    const vertexOut = page.getByTestId('lab-quadratic-output-vertex');
    expect(await readNormalizedText(vertexOut)).toMatch(/\(\s*1(?:\.0+)?\s*,\s*0(?:\.0+)?\s*\)/);
    await assertNoSignedZero(vertexOut);

    await expectNumericClose(page.getByTestId('lab-quadratic-output-discriminant'), 0, 0.01);

    const rootsText = await readMathText(page.getByTestId('lab-quadratic-output-roots'));
    expect(rootsText).not.toMatch(/ไม่มีรากจริง|เชิงซ้อน|\bi\b|NaN|Infinity/i);
    const cleanedRoots = rootsText
      .replace(/\([^)]*(?:รากซ้ำ|ซ้ำ|double|repeated|เท่า|ค่า)[^)]*\)/gi, ' ')
      .replace(/รากซ้ำ\s*\d+\s*(?:เท่า|ค่า)/gi, ' ')
      .replace(/\bx(?:_\{?\d+\}?|[₀-₉]+)?\b/gi, ' ');
    const rootNums = extractScalarNumbers(cleanedRoots);
    const uniqueRoots = new Set(rootNums.map((n) => Number(n.toFixed(2))));
    expect(
      uniqueRoots.has(1),
      `Expected double root x = 1 in "${rootsText}"; extracted [${rootNums.join(', ')}]`,
    ).toBe(true);
    expect(
      uniqueRoots.size,
      `Expected a single unique real root (1) for Δ=0 in "${rootsText}"; extracted [${rootNums.join(', ')}]`,
    ).toBe(1);

    expect(await readMathText(page.getByTestId('lab-quadratic-output-range'))).toMatch(
      /\(\s*-∞\s*,\s*0(?:\.0+)?\s*\]/,
    );
    await assertSvgIntegrity(labRoot);
  });

  test('T2-FA05-04 lab-quadratic negative discriminant (Δ=-16: a=1, b=2, c=5) displays no real roots and complex conjugates', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-quadratic');
    await page.getByTestId('lab-quadratic-mode-standard').click();

    await setRangeValue(page.getByTestId('lab-quadratic-slider-a'), 1);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-b'), 2);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-c'), 5);

    expect(await readNormalizedText(page.getByTestId('lab-quadratic-output-vertex'))).toMatch(
      /\(\s*-1(?:\.0+)?\s*,\s*4(?:\.0+)?\s*\)/,
    );
    await expectNumericClose(page.getByTestId('lab-quadratic-output-discriminant'), -16, 0.01);

    const rootsText = await readMathText(page.getByTestId('lab-quadratic-output-roots'));
    expect(rootsText).toMatch(/ไม่มีรากจริง|เชิงซ้อน|complex/i);
    expect(rootsText).toMatch(/-1(?:\.0+)?\s*(?:±|\+\/-)\s*2(?:\.0+)?\s*i/);

    expect(await readMathText(page.getByTestId('lab-quadratic-output-range'))).toMatch(
      /\[\s*4(?:\.0+)?\s*,\s*∞\s*\)/,
    );
    await assertSvgIntegrity(labRoot);
  });

  test('T2-FA05-05 lab-trig tangent singularities at 90° and 270° clamp cos to 0 and display Undefined without blowup', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-trig');
    const slider = page.getByTestId('lab-trig-angle-slider');

    // 90°
    const special90 = page.getByTestId('lab-trig-special-90');
    if ((await special90.count()) > 0 && (await special90.isVisible())) {
      await special90.click();
    } else {
      await setRangeValue(slider, 90);
    }

    await expectNumericClose(page.getByTestId('lab-trig-output-sin'), 1, 0.002);
    await expectNumericClose(page.getByTestId('lab-trig-output-cos'), 0, 0.002);
    await assertNoSignedZero(page.getByTestId('lab-trig-output-cos'));

    const tan90 = await readNormalizedText(page.getByTestId('lab-trig-output-tan'));
    expect(tan90).toMatch(/ไม่นิยาม|Undefined/i);
    expect(tan90).not.toMatch(/1\.63|e\+|Infinity|NaN/i);
    expect(await readNormalizedText(page.getByTestId('lab-trig-output-quadrant'))).toMatch(
      /แกน|Axis/i,
    );

    // 270°
    const special270 = page.getByTestId('lab-trig-special-270');
    if ((await special270.count()) > 0 && (await special270.isVisible())) {
      await special270.click();
    } else {
      await setRangeValue(slider, 270);
    }

    await expectNumericClose(page.getByTestId('lab-trig-output-sin'), -1, 0.002);
    await expectNumericClose(page.getByTestId('lab-trig-output-cos'), 0, 0.002);
    await assertNoSignedZero(page.getByTestId('lab-trig-output-cos'));

    const tan270 = await readNormalizedText(page.getByTestId('lab-trig-output-tan'));
    expect(tan270).toMatch(/ไม่นิยาม|Undefined/i);
    expect(tan270).not.toMatch(/Infinity|NaN|e\+/i);

    await assertSvgIntegrity(labRoot);
  });

  test('T2-FA05-06 lab-trig signed-zero clamping at 180° and 360° eliminates -0.00 artifacts', async ({
    page,
  }) => {
    await gotoLab(page, 'lab-trig');
    const slider = page.getByTestId('lab-trig-angle-slider');

    await setRangeValue(slider, 180);
    await expectNumericClose(page.getByTestId('lab-trig-output-cos'), -1, 0.002);
    await expectNumericClose(page.getByTestId('lab-trig-output-sin'), 0, 0.002);
    await expectNumericClose(page.getByTestId('lab-trig-output-tan'), 0, 0.002);
    await assertNoSignedZero(page.getByTestId('lab-trig-output-sin'));
    await assertNoSignedZero(page.getByTestId('lab-trig-output-tan'));

    await setRangeValue(slider, 360);
    await expectNumericClose(page.getByTestId('lab-trig-output-cos'), 1, 0.002);
    await expectNumericClose(page.getByTestId('lab-trig-output-sin'), 0, 0.002);
    await expectNumericClose(page.getByTestId('lab-trig-output-tan'), 0, 0.002);
    await assertNoSignedZero(page.getByTestId('lab-trig-output-sin'));
    await assertNoSignedZero(page.getByTestId('lab-trig-output-tan'));
  });

  test('T2-FA05-07 lab-trig normalizes negative (-150°) and extreme slider bound angles without NaN', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-trig');
    const slider = page.getByTestId('lab-trig-angle-slider');

    // Negative angle -150° (coterminal 210°, Q3)
    await setRangeValue(slider, -150);
    await expectNumericClose(page.getByTestId('lab-trig-output-deg'), -150, 0.1);
    await assertTrigRatio(
      page.getByTestId('lab-trig-output-sin'),
      -0.5,
      /-\s*1\s*\/\s*2/,
      0.003,
      /-\s*\\[dt]?frac\{\s*1\s*\}\{\s*2\s*\}|\\[dt]?frac\{\s*-1\s*\}\{\s*2\s*\}/,
    );
    await assertTrigRatio(
      page.getByTestId('lab-trig-output-cos'),
      -0.866,
      /-\s*√\s*3\s*\/\s*2/,
      0.003,
      /-\s*\\[dt]?frac\{\s*\\sqrt\{\s*3\s*\}\s*\}\{\s*2\s*\}|\\[dt]?frac\{\s*-\s*\\sqrt\{\s*3\s*\}\s*\}\{\s*2\s*\}/,
    );
    await assertTrigRatio(
      page.getByTestId('lab-trig-output-tan'),
      0.5774,
      /√\s*3\s*\/\s*3|1\s*\/\s*√\s*3/,
      0.003,
      /\\[dt]?frac\{\s*\\sqrt\{\s*3\s*\}\s*\}\{\s*3\s*\}|\\[dt]?frac\{\s*1\s*\}\{\s*\\sqrt\{\s*3\s*\}\s*\}/,
    );
    expect(await readNormalizedText(page.getByTestId('lab-trig-output-quadrant'))).toMatch(
      /Q3|จตุภาคที่\s*3|tan/i,
    );

    const minAttr = Number((await slider.getAttribute('min')) ?? '-360');
    const maxAttr = Number((await slider.getAttribute('max')) ?? '360');

    for (const bound of [minAttr, maxAttr]) {
      await setRangeValue(slider, bound);
      for (const tid of [
        'lab-trig-output-deg',
        'lab-trig-output-sin',
        'lab-trig-output-cos',
        'lab-trig-output-tan',
      ]) {
        const txt = await readNormalizedText(page.getByTestId(tid));
        expect(txt).not.toMatch(/\bNaN\b|\bInfinity\b/i);
      }
      await assertNoSignedZero(page.getByTestId('lab-trig-output-sin'));
      await assertNoSignedZero(page.getByTestId('lab-trig-output-tan'));
    }

    await assertSvgIntegrity(labRoot);
  });

  test.describe('Mobile 375px Labs Layout Containment', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test('T2-FA05-08 Mobile 375px viewport renders Labs Gallery and all 6 labs with zero horizontal overflow and valid SVG viewBox', async ({
      page,
    }) => {
      await gotoRoute(page, '/labs');
      await assertNoHorizontalOverflow(page, 1);

      for (const labId of ALL_LAB_IDS) {
        const labRoot = await gotoLab(page, labId);
        await assertNoHorizontalOverflow(page, 1);

        const primarySvg = labRoot.locator('svg[viewBox][role]').first();
        await expect(primarySvg).toBeVisible();
        const viewBox = (await primarySvg.getAttribute('viewBox')) ?? '';
        expect(viewBox.trim().split(/\s+/)).toHaveLength(4);

        const box = await primarySvg.boundingBox();
        expect(box, `Expected visible SVG box in ${labId} at 375px`).toBeTruthy();
        expect(box!.width).toBeGreaterThan(120);
        expect(box!.width).toBeLessThanOrEqual(375);
        expect(box!.height).toBeGreaterThan(80);
      }
    });
  });
});

// ============================================================================
// Tier 2 — FA06 Boundaries: Calculus Limits/Signs & Sets Syntax/Extremes (6 tests)
// ============================================================================

test.describe('Tier 2 — FA06: Calculus & Sets/Venn Boundary & Singularity Tests', () => {
  test('T2-FA06-01 lab-calculus handles h=0 limit case cleanly without 0/0 NaN or Infinity', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-calculus');
    await page.getByTestId('lab-calculus-tab-derivative').click();
    await selectByValueOrLabel(
      page.getByTestId('lab-calculus-fn-select'),
      'cubic',
      /x(?:\^?3|³)\s*[-−]\s*3x|cubic|กำลังสาม/i,
    );
    await setRangeValue(page.getByTestId('lab-calculus-x0-slider'), 2);
    await setRangeValue(page.getByTestId('lab-calculus-h-slider'), 0);

    await expectNumericClose(page.getByTestId('lab-calculus-output-slope-exact'), 9, 0.01);
    const secantText = await readNormalizedText(
      page.getByTestId('lab-calculus-output-slope-secant'),
    );
    expect(secantText).not.toMatch(/\bNaN\b|\bInfinity\b/i);
    await assertSvgIntegrity(labRoot);
  });

  test('T2-FA06-02 lab-calculus handles reversed bounds (a>b) with negative signed integral and zero-width interval (a=b)', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-calculus');
    await page.getByTestId('lab-calculus-tab-integral').click();
    await selectByValueOrLabel(
      page.getByTestId('lab-calculus-fn-select'),
      'quadratic',
      /x\^?2|x²|quadratic|กำลังสอง/i,
    );
    await setRangeValue(page.getByTestId('lab-calculus-n-slider'), 4);

    // Reversed bounds: [3, 0] => exact = -9, riemann < 0, geometric >= 0
    await setRangeValue(page.getByTestId('lab-calculus-a-slider'), 3);
    await setRangeValue(page.getByTestId('lab-calculus-b-slider'), 0);

    await expectNumericClose(page.getByTestId('lab-calculus-output-exact-integral'), -9, 0.02);
    const riemannRev = extractScalarNumbers(
      extractRhsSegment(await readMathText(page.getByTestId('lab-calculus-output-riemann'))),
    );
    expect(riemannRev.length).toBeGreaterThan(0);
    expect(riemannRev.some((n) => n < 0)).toBe(true);
    await expectNumericClose(page.getByTestId('lab-calculus-output-geometric-area'), 9, 0.05);

    // Zero-width bounds: [2, 2] => exact = 0, riemann = 0, geometric = 0
    await setRangeValue(page.getByTestId('lab-calculus-a-slider'), 2);
    await setRangeValue(page.getByTestId('lab-calculus-b-slider'), 2);

    await expectNumericClose(page.getByTestId('lab-calculus-output-exact-integral'), 0, 0.01);
    await expectNumericClose(page.getByTestId('lab-calculus-output-riemann'), 0, 0.01);
    await expectNumericClose(page.getByTestId('lab-calculus-output-geometric-area'), 0, 0.01);
    await assertNoSignedZero(page.getByTestId('lab-calculus-output-exact-integral'));
    await assertNoSignedZero(page.getByTestId('lab-calculus-output-riemann'));
    await assertSvgIntegrity(labRoot);
  });

  test('T2-FA06-03 lab-calculus sign-changing curve (x³-3x on [-1, 2]) distinguishes Signed Integral from Total Geometric Area', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-calculus');
    await page.getByTestId('lab-calculus-tab-integral').click();
    await selectByValueOrLabel(
      page.getByTestId('lab-calculus-fn-select'),
      'cubic',
      /x(?:\^?3|³)\s*[-−]\s*3x|cubic|กำลังสาม/i,
    );
    await setRangeValue(page.getByTestId('lab-calculus-a-slider'), -1);
    await setRangeValue(page.getByTestId('lab-calculus-b-slider'), 2);

    const signed = await expectNumericClose(
      page.getByTestId('lab-calculus-output-exact-integral'),
      -0.75,
      0.02,
    );
    const geometric = await expectNumericClose(
      page.getByTestId('lab-calculus-output-geometric-area'),
      3.75,
      0.06,
    );

    expect(geometric).toBeGreaterThan(Math.abs(signed));
    await assertSvgIntegrity(labRoot);
  });

  test('T2-FA06-04 lab-calculus detects stationary critical points (x₀=1 and x₀=-1 on x³-3x) with zero exact slope', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-calculus');
    await page.getByTestId('lab-calculus-tab-derivative').click();
    await selectByValueOrLabel(
      page.getByTestId('lab-calculus-fn-select'),
      'cubic',
      /x(?:\^?3|³)\s*[-−]\s*3x|cubic|กำลังสาม/i,
    );

    // Local minimum at x0 = 1: f(1) = -2, f'(1) = 0
    await setRangeValue(page.getByTestId('lab-calculus-x0-slider'), 1);
    await expectNumericClose(page.getByTestId('lab-calculus-output-slope-exact'), 0, 0.01);
    await assertNoSignedZero(page.getByTestId('lab-calculus-output-slope-exact'));
    expect(await readMathText(labRoot)).toMatch(/วิกฤต|critical|f'\(x(?:₀|_?0)\)\s*=\s*0/i);
    expect(
      extractRhsSegment(await readMathText(page.getByTestId('lab-calculus-output-tangent-eq'))),
    ).toMatch(/-2(?:\.0+)?\b/);

    // Local maximum at x0 = -1: f(-1) = 2, f'(-1) = 0
    await setRangeValue(page.getByTestId('lab-calculus-x0-slider'), -1);
    await expectNumericClose(page.getByTestId('lab-calculus-output-slope-exact'), 0, 0.01);
    await assertNoSignedZero(page.getByTestId('lab-calculus-output-slope-exact'));
    expect(await readMathText(labRoot)).toMatch(/วิกฤต|critical|f'\(x(?:₀|_?0)\)\s*=\s*0/i);
    expect(
      extractRhsSegment(await readMathText(page.getByTestId('lab-calculus-output-tangent-eq'))),
    ).toMatch(/(?<!-)\b2(?:\.0+)?\b/);
  });

  test('T2-FA06-05 lab-sets rejects malformed set expressions with inline error while preserving valid state', async ({
    page,
  }) => {
    await gotoLab(page, 'lab-sets');
    await page.getByTestId('lab-sets-mode-2').click();

    const exprInput = page.getByTestId('lab-sets-expr-input');
    const maskOut = page.getByTestId('lab-sets-output-bitmask');
    const errorOut = page.getByTestId('lab-sets-error');

    await exprInput.fill('A ∩ B');
    const validMask = await readNormalizedText(maskOut);
    expect(validMask.length).toBeGreaterThan(0);

    // Consecutive binary operators
    await exprInput.fill('A ∪ ∩ B');
    await expect(errorOut).toBeVisible();
    expect((await errorOut.innerText()).trim().length).toBeGreaterThan(0);
    expect(await readNormalizedText(maskOut)).toBe(validMask);

    // Unclosed parenthesis
    await exprInput.fill('(A ∪ B');
    await expect(errorOut).toBeVisible();
    expect((await errorOut.innerText()).trim().length).toBeGreaterThan(0);
    expect(await readNormalizedText(maskOut)).toBe(validMask);

    // Clean recovery on valid expression
    await exprInput.fill('A ∪ B');
    if ((await errorOut.count()) > 0) {
      expect((await errorOut.innerText()).trim()).toBe('');
    }
    expect(await readNormalizedText(maskOut)).not.toBe(validMask);
  });

  test("T2-FA06-06 lab-sets handles empty set (A ∩ A') and universal set (A ∪ A') accurately", async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-sets');
    await page.getByTestId('lab-sets-mode-2').click();

    const exprInput = page.getByTestId('lab-sets-expr-input');
    const cardOut = page.getByTestId('lab-sets-output-cardinality');
    const maskOut = page.getByTestId('lab-sets-output-bitmask');
    const errorOut = page.getByTestId('lab-sets-error');

    // Empty set
    await exprInput.fill("A ∩ A'");
    if ((await errorOut.count()) > 0) {
      expect((await errorOut.innerText()).trim()).toBe('');
    }
    await expectNumericClose(cardOut, 0, 0.01);
    await expect(
      labRoot.locator('[data-testid^="lab-sets-region-"][aria-pressed="true"]'),
    ).toHaveCount(0);
    expect(await readNormalizedText(maskOut)).toMatch(/0x0+|0000|\b0\b/i);

    // Universal set
    await exprInput.fill("A ∪ A'");
    await expect(
      labRoot.locator('[data-testid^="lab-sets-region-"][aria-pressed="true"]'),
    ).toHaveCount(4);
    const totalNums = extractScalarNumbers(extractRhsSegment(await readMathText(cardOut)));
    expect(totalNums.some((n) => n > 0)).toBe(true);

    // Symmetric difference A △ B => regions '01' (A-only) and '10' (B-only) active; '00' and '11' inactive
    await exprInput.fill('A △ B');
    if ((await errorOut.count()) > 0) {
      expect((await errorOut.innerText()).trim()).toBe('');
    }
    await expect(page.getByTestId('lab-sets-region-01')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('lab-sets-region-10')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('lab-sets-region-00')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('lab-sets-region-11')).toHaveAttribute('aria-pressed', 'false');
  });
});

// ============================================================================
// Tier 2 — FA07 Boundaries: Conics Degeneracies/Branches & Stats Edge Cases (6 tests)
// ============================================================================

test.describe('Tier 2 — FA07: Conics & Statistics/Normal Boundary Tests', () => {
  test('T2-FA07-01 lab-conics Ellipse degenerate circle boundary (a=b=4) yields e=0, c=0, and circle notice', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-conics');
    await page.getByTestId('lab-conics-type-ellipse').click();

    await setRangeValue(page.getByTestId('lab-conics-slider-h'), 0);
    await setRangeValue(page.getByTestId('lab-conics-slider-k'), 0);
    await setRangeValue(page.getByTestId('lab-conics-slider-a'), 4);
    await setRangeValue(page.getByTestId('lab-conics-slider-b'), 4);

    const eccOut = page.getByTestId('lab-conics-output-eccentricity');
    await expectNumericClose(eccOut, 0, 0.01);
    await assertNoSignedZero(eccOut);
    await expectNumericClose(page.getByTestId('lab-conics-output-latus-rectum'), 8, 0.02);

    const fociText = await readNormalizedText(page.getByTestId('lab-conics-output-foci'));
    expect(fociText).toMatch(/\(\s*0(?:\.0+)?\s*,\s*0(?:\.0+)?\s*\)/);

    expect(await labRoot.innerText()).toMatch(/วงกลม|circle|a\s*=\s*b/i);
    await assertSvgIntegrity(labRoot);
  });

  test('T2-FA07-02 lab-conics Hyperbola renders two disconnected SVG branch paths without bogus connecting chord across the gap', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-conics');
    await page.getByTestId('lab-conics-type-hyperbola').click();

    await setRangeValue(page.getByTestId('lab-conics-slider-h'), 0);
    await setRangeValue(page.getByTestId('lab-conics-slider-k'), 0);
    await setRangeValue(page.getByTestId('lab-conics-slider-a'), 3);
    await setRangeValue(page.getByTestId('lab-conics-slider-b'), 4);

    const inspectBranches = async (): Promise<void> => {
      await assertSvgIntegrity(labRoot);
      const branchStats = await labRoot.evaluate((root) => {
        let curveSubpathCount = 0;
        let maxSingleLineSpanRatio = 0;

        const inspectPoints = (nums: number[], vbMax: number, allowStepCheck: boolean): void => {
          // A sampled hyperbola branch has >= 6 coordinate pairs (nums.length >= 12).
          // 2-point straight grid lines, axes, and asymptotes (nums.length <= 4) are skipped.
          if (nums.length < 12) {
            return;
          }
          curveSubpathCount += 1;
          if (!allowStepCheck) {
            return;
          }
          for (let i = 2; i + 1 < nums.length; i += 2) {
            const dx = Math.abs(nums[i] - nums[i - 2]);
            const dy = Math.abs(nums[i + 1] - nums[i - 1]);
            const stepRatio = Math.hypot(dx, dy) / vbMax;
            if (stepRatio > maxSingleLineSpanRatio) {
              maxSingleLineSpanRatio = stepRatio;
            }
          }
        };

        const getVbMax = (el: Element): number => {
          const svg = el.closest('svg');
          const vb = (svg?.getAttribute('viewBox') ?? '0 0 400 400')
            .trim()
            .split(/[\s,]+/)
            .map(Number);
          return Math.max(vb[2] || 400, vb[3] || 400);
        };

        for (const p of Array.from(root.querySelectorAll('svg path[d]'))) {
          const d = p.getAttribute('d') ?? '';
          const vbMax = getVbMax(p);
          const subpaths = d.split(/(?=[Mm])/).filter((s) => s.trim().length > 0);
          for (const sub of subpaths) {
            const nums = (sub.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
            const isAbsPolyline = !/[mlhvcsqtaA]/.test(sub);
            inspectPoints(nums, vbMax, isAbsPolyline);
          }
        }

        for (const poly of Array.from(root.querySelectorAll('svg polyline[points]'))) {
          const pts = poly.getAttribute('points') ?? '';
          const nums = (pts.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
          inspectPoints(nums, getVbMax(poly), true);
        }

        return { curveSubpathCount, maxSingleLineSpanRatio };
      });

      expect(
        branchStats.curveSubpathCount,
        `Expected >= 2 disconnected hyperbola curve subpaths (>= 6 pts each), got ${JSON.stringify(branchStats)}`,
      ).toBeGreaterThanOrEqual(2);
      expect(
        branchStats.maxSingleLineSpanRatio,
        `Detected suspicious chord jumping across hyperbola gap (ratio=${branchStats.maxSingleLineSpanRatio})`,
      ).toBeLessThan(0.5);
    };

    await inspectBranches();
    await page.getByTestId('lab-conics-orientation-toggle').click();
    await inspectBranches();
  });

  test('T2-FA07-03 lab-stats single-element dataset (42) avoids NaN sample SD and shows <4 box plot notice', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-stats');
    await page.getByTestId('lab-stats-tab-descriptive').click();

    await page.getByTestId('lab-stats-dataset-input').fill('42');

    await expectNumericClose(page.getByTestId('lab-stats-output-mean'), 42, 0.01);
    await expectNumericClose(page.getByTestId('lab-stats-output-median'), 42, 0.01);
    await expectNumericClose(page.getByTestId('lab-stats-output-sd-pop'), 0, 0.01);

    const sdSampleText = await readNormalizedText(page.getByTestId('lab-stats-output-sd-sample'));
    expect(sdSampleText).not.toMatch(/\bNaN\b|\bInfinity\b/i);
    expect(sdSampleText).toMatch(/ไม่นิยาม|อย่างน้อย\s*2|≥\s*2|N\/A|(?:^|[:=]\s*)[-—]\s*$/i);

    expect(await labRoot.innerText()).toMatch(/อย่างน้อย\s*4|ต้องมีข้อมูล/);
    await assertSvgIntegrity(labRoot);
  });

  test('T2-FA07-04 lab-stats all-identical dataset (10,10,10,10,10) computes zero spread and renders zero-span box plot without NaN', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-stats');
    await page.getByTestId('lab-stats-tab-descriptive').click();

    await page.getByTestId('lab-stats-dataset-input').fill('10, 10, 10, 10, 10');

    await expectNumericClose(page.getByTestId('lab-stats-output-mean'), 10, 0.01);
    await expectNumericClose(page.getByTestId('lab-stats-output-median'), 10, 0.01);
    await expectNumericClose(page.getByTestId('lab-stats-output-q1'), 10, 0.01);
    await expectNumericClose(page.getByTestId('lab-stats-output-q3'), 10, 0.01);
    await expectNumericClose(page.getByTestId('lab-stats-output-iqr'), 0, 0.01);
    await expectNumericClose(page.getByTestId('lab-stats-output-sd-pop'), 0, 0.01);
    await expectNumericClose(page.getByTestId('lab-stats-output-sd-sample'), 0, 0.01);

    await assertSvgIntegrity(labRoot);
  });

  test('T2-FA07-05 lab-stats handles non-numeric tokens (10, abc, 20 and abc, xyz) gracefully without crashing or NaN', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-stats');
    await page.getByTestId('lab-stats-tab-descriptive').click();

    const datasetInput = page.getByTestId('lab-stats-dataset-input');

    // Mixed valid + invalid tokens ('10, abc, 20')
    await datasetInput.fill('10, abc, 20');
    const mixedLabText = await readNormalizedText(labRoot);
    expect(mixedLabText).not.toMatch(/\bNaN\b|\bInfinity\b/i);

    const meanMixedText = await readMathText(page.getByTestId('lab-stats-output-mean'));
    const hasParsedMean15 = extractScalarNumbers(extractRhsSegment(meanMixedText)).some(
      (n) => Math.abs(n - 15) <= 0.01,
    );
    const explicitAlert = labRoot
      .locator('[role="alert"], [aria-live="assertive"], [data-error="true"]')
      .first();
    const hasExplicitAlert =
      (await explicitAlert.count()) > 0 &&
      (await explicitAlert.isVisible()) &&
      /ไม่ถูกต้อง|ข้าม|ไม่ใช่ตัวเลข|ไม่สามารถแปลง|invalid/i.test(await explicitAlert.innerText());
    const hasNonStaticWarning = /ไม่ถูกต้อง|ไม่ใช่ตัวเลข|ข้ามค่า|ไม่สามารถแปลง|invalid/i.test(
      mixedLabText,
    );
    expect(
      hasParsedMean15 || hasExplicitAlert || hasNonStaticWarning,
      `Expected '10, abc, 20' to either compute mean=15 (skipping 'abc') or display a non-static Thai validation warning; mean="${meanMixedText}"`,
    ).toBe(true);

    // Pure invalid tokens ('abc, xyz')
    await datasetInput.fill('abc, xyz');
    const invalidLabText = await readNormalizedText(labRoot);
    expect(invalidLabText).not.toMatch(/\bNaN\b|\bInfinity\b/i);

    const invalidMeanText = await readMathText(page.getByTestId('lab-stats-output-mean'));
    expect(
      extractScalarNumbers(extractRhsSegment(invalidMeanText)),
      `Pure non-numeric dataset 'abc, xyz' must not render a numeric mean; got "${invalidMeanText}"`,
    ).toHaveLength(0);
    expect(invalidMeanText).toMatch(/ไม่มีข้อมูล|ไม่พบ|ไม่นิยาม|N\/A|(?:^|[:=]\s*)[-—]\s*$/i);
    expect(
      invalidLabText,
      'Expected genuine non-static empty/invalid data message for pure non-numeric input',
    ).toMatch(
      /ไม่พบข้อมูล|ไม่มีข้อมูล|ไม่ถูกต้อง|ไม่ใช่ตัวเลข|อย่างน้อย\s*[12]\s*(?:ค่า|จำนวน)|invalid/i,
    );
  });

  test('T2-FA07-06 lab-stats Normal Z-curve extreme bounds (±3.5) and swapped between bounds (z1>z2) stay clamped in [0, 1]', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-stats');
    await page.getByTestId('lab-stats-tab-normal').click();

    const zMode = page.getByTestId('lab-stats-z-mode');
    const z1 = page.getByTestId('lab-stats-z1-slider');
    const probOut = page.getByTestId('lab-stats-output-prob');
    const phiCumOut = page.getByTestId('lab-stats-output-phi-cum');
    const phiHalfOut = page.getByTestId('lab-stats-output-phi-half');

    // z = +3.5
    await selectByValueOrLabel(zMode, 'left', /น้อยกว่า|ซ้าย|left|Z\s*[<≤]|สะสม/i);
    await setRangeValue(z1, 3.5, 0.05);
    const pPos = await expectNumericClose(probOut, 0.9998, 0.0005);
    expect(pPos).toBeGreaterThanOrEqual(0.9995);
    expect(pPos).toBeLessThanOrEqual(1);
    await expectNumericClose(phiCumOut, 0.9998, 0.0005);
    await expectNumericClose(phiHalfOut, 0.4998, 0.0005);

    // z = -3.5
    await setRangeValue(z1, -3.5, 0.05);
    const pNeg = await expectNumericClose(probOut, 0.0002, 0.0005);
    expect(pNeg).toBeGreaterThanOrEqual(0);
    expect(pNeg).toBeLessThanOrEqual(0.0005);
    await assertNoSignedZero(probOut);
    await assertNoSignedZero(phiCumOut);

    // Swapped between bounds: z1 = 2, z2 = -1 => P(-1 <= Z <= 2) ≈ 0.8186
    await selectByValueOrLabel(zMode, 'between', /ระหว่าง|ช่วง|between/i);
    await setRangeValue(z1, 2, 0.05);
    await setRangeValue(page.getByTestId('lab-stats-z2-slider'), -1, 0.05);
    const pBetween = await expectNumericClose(probOut, 0.8186, 0.005);
    expect(pBetween).toBeGreaterThan(0);
    expect(pBetween).toBeLessThanOrEqual(1);

    await assertSvgIntegrity(labRoot);
  });

  test('T2-FA07-07 lab-conics Ellipse enforces IPST a >= b invariant when attempting b > a or a < b with zero NaN', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-conics');
    await page.getByTestId('lab-conics-type-ellipse').click();

    const sliderA = page.getByTestId('lab-conics-slider-a');
    const sliderB = page.getByTestId('lab-conics-slider-b');
    const eccOut = page.getByTestId('lab-conics-output-eccentricity');

    // Start valid: a = 3, b = 2
    await setRangeValue(page.getByTestId('lab-conics-slider-h'), 0);
    await setRangeValue(page.getByTestId('lab-conics-slider-k'), 0);
    await setRangeValue(sliderA, 3);
    await setRangeValue(sliderB, 2);

    // Push b = 5 > a = 3 via raw native setter (allows clamping b <= a OR auto-syncing a >= b)
    await setRangeValueRaw(sliderB, 5);
    const aAfterB = Number(await sliderA.inputValue());
    const bAfterB = Number(await sliderB.inputValue());
    expect(Number.isFinite(aAfterB) && aAfterB > 0).toBe(true);
    expect(Number.isFinite(bAfterB) && bAfterB > 0).toBe(true);
    expect(
      aAfterB,
      `IPST Ellipse convention requires a >= b after pushing b=5; got a=${aAfterB}, b=${bAfterB}`,
    ).toBeGreaterThanOrEqual(bAfterB);

    const expectedEcc1 = Math.sqrt(Math.max(0, aAfterB * aAfterB - bAfterB * bAfterB)) / aAfterB;
    await expectNumericClose(eccOut, expectedEcc1, 0.02);
    for (const tid of [
      'lab-conics-output-foci',
      'lab-conics-output-vertices',
      'lab-conics-output-eccentricity',
      'lab-conics-output-latus-rectum',
      'lab-conics-output-focal-property',
    ]) {
      expect(await readMathText(page.getByTestId(tid))).not.toMatch(/\bNaN\b|\bInfinity\b/i);
    }
    await assertSvgIntegrity(labRoot);

    // Opposite direction: start valid (a = 5, b = 4), push a = 2 < b = 4
    await setRangeValue(sliderA, 5);
    await setRangeValue(sliderB, 4);
    await setRangeValueRaw(sliderA, 2);

    const aAfterA = Number(await sliderA.inputValue());
    const bAfterA = Number(await sliderB.inputValue());
    expect(Number.isFinite(aAfterA) && aAfterA > 0).toBe(true);
    expect(Number.isFinite(bAfterA) && bAfterA > 0).toBe(true);
    expect(
      aAfterA,
      `IPST Ellipse convention requires a >= b after pushing a=2; got a=${aAfterA}, b=${bAfterA}`,
    ).toBeGreaterThanOrEqual(bAfterA);

    const expectedEcc2 = Math.sqrt(Math.max(0, aAfterA * aAfterA - bAfterA * bAfterA)) / aAfterA;
    await expectNumericClose(eccOut, expectedEcc2, 0.02);
    await assertZeroKatexErrors(labRoot);
    await assertSvgIntegrity(labRoot);
  });
});

// ============================================================================
// Tier 2 — FA09 Boundaries: Safe Zero-Eval Math Parser, Anti-Calculator & OMR Guards (9 tests)
// ============================================================================

test.describe('Tier 2 — FA09: Zero-Eval Parser, Anti-Calculator AST & OMR Rejection Guards', () => {
  const openNumericPractice = async (
    page: import('@playwright/test').Page,
    requireOmr = false,
  ): Promise<void> => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-type', 'numeric_fill', /ระบายตัวเลข|เติมคำ/);
    if (requireOmr) {
      await findQuestionMatching(
        page,
        async () => page.getByTestId('practice-omr-preview').isVisible(),
        'numeric question with omr_numeric preview',
      );
    }
    await expect(page.getByTestId('practice-numeric-input')).toBeVisible();
  };

  test('T2-FA09-01 Anti-Calculator AST rejects unsolved arithmetic (40-27-21+10 and 12*5) without penalizing attempt', async ({
    page,
  }) => {
    await openNumericPractice(page, false);

    for (const expr of ['40-27-21+10', '12*5']) {
      await page.getByTestId('practice-numeric-input').fill(expr);
      await page.getByTestId('practice-submit-btn').click();

      await expectPracticeErrorFeedback(
        page,
        /อย่างง่าย|คำนวณ|ผลลัพธ์|นิพจน์|สำเร็จรูป|simplify/i,
        `T2-FA09-01 unsolved arithmetic "${expr}"`,
      );

      const store = await readProgress(page);
      expect(Object.keys(store?.questionAttempts ?? {})).toHaveLength(0);
      expect(Object.keys(store?.mistakeNotebook ?? {})).toHaveLength(0);
    }
  });

  test('T2-FA09-02 Division by zero (1/0 and 5/(2-2)) rejected cleanly with Thai error', async ({
    page,
  }) => {
    await openNumericPractice(page, false);

    for (const expr of ['1/0', '5/(2-2)']) {
      await page.getByTestId('practice-numeric-input').fill(expr);
      await page.getByTestId('practice-submit-btn').click();

      await expectPracticeErrorFeedback(
        page,
        /หารด้วย\s*(?:ศูนย์|0)|ตัวส่วน.*(?:ศูนย์|0)|ส่วนเป็น\s*(?:ศูนย์|0)|ศูนย์|ไม่นิยาม|อย่างง่าย|ไม่ถูกต้อง|divide.*zero/i,
        `T2-FA09-02 division by zero "${expr}"`,
      );
      await assertNoNaN(page.getByTestId('practice-question-card'));

      const store = await readProgress(page);
      expect(Object.keys(store?.questionAttempts ?? {})).toHaveLength(0);
      expect(Object.keys(store?.mistakeNotebook ?? {})).toHaveLength(0);
    }
  });

  test('T2-FA09-03 Negative square-root domain error (sqrt(-1) and sqrt(-4)) rejected cleanly', async ({
    page,
  }) => {
    await openNumericPractice(page, false);

    for (const expr of ['sqrt(-1)', 'sqrt(-4)']) {
      await page.getByTestId('practice-numeric-input').fill(expr);
      await page.getByTestId('practice-submit-btn').click();

      await expectPracticeErrorFeedback(
        page,
        /ราก|สแควรูท|ติดลบ|จำนวนจริง|นิยาม|โดเมน|ไม่ถูกต้อง|domain|sqrt/i,
        `T2-FA09-03 negative sqrt "${expr}"`,
      );
      await assertNoNaN(page.getByTestId('practice-question-card'));

      const store = await readProgress(page);
      expect(Object.keys(store?.questionAttempts ?? {})).toHaveLength(0);
      expect(Object.keys(store?.mistakeNotebook ?? {})).toHaveLength(0);
    }
  });

  test('T2-FA09-04 Script/XSS injection payloads (window.alert(1), <img onerror>) blocked with zero eval() execution', async ({
    page,
  }) => {
    let dialogFired = false;
    page.on('dialog', (dialog) => {
      dialogFired = true;
      void dialog.dismiss();
    });

    await openNumericPractice(page, false);

    for (const payload of ['window.alert(1)', '<img src=x onerror=alert(1)>']) {
      await page.getByTestId('practice-numeric-input').fill(payload);
      await page.getByTestId('practice-submit-btn').click();

      const card = page.getByTestId('practice-question-card');
      await expect(card.locator('img[src="x"]')).toHaveCount(0);
      await expectPracticeErrorFeedback(
        page,
        /รูปแบบ|ไม่ถูกต้อง|ตัวอักษร|นิพจน์|สัญลักษณ์|ไม่รองรับ|invalid|syntax/i,
        `T2-FA09-04 XSS/script payload "${payload}"`,
      );
      expect(dialogFired, 'XSS payload must NEVER execute JS dialogs').toBe(false);

      const store = await readProgress(page);
      expect(Object.keys(store?.questionAttempts ?? {})).toHaveLength(0);
      expect(Object.keys(store?.mistakeNotebook ?? {})).toHaveLength(0);
    }
  });

  test('T2-FA09-05 Negative OMR value (-5) rejected on omr_numeric question without penalizing attempt', async ({
    page,
  }) => {
    await openNumericPractice(page, true);

    await page.getByTestId('practice-numeric-input').fill('-5');
    await page.getByTestId('practice-submit-btn').click();

    await expectPracticeErrorFeedback(
      page,
      /ไม่ติดลบ|ติดลบ|ค่าลบ|เป็นบวก|ตั้งแต่\s*0|ช่วง|≥\s*0|negative/i,
      'T2-FA09-05 negative OMR value -5',
    );

    const store = await readProgress(page);
    expect(Object.keys(store?.questionAttempts ?? {})).toHaveLength(0);
    expect(Object.keys(store?.mistakeNotebook ?? {})).toHaveLength(0);
  });

  test('T2-FA09-06 Out-of-range OMR values (10000 and 99999) rejected on omr_numeric question', async ({
    page,
  }) => {
    await openNumericPractice(page, true);

    for (const outVal of ['10000', '99999']) {
      await page.getByTestId('practice-numeric-input').fill(outVal);
      await page.getByTestId('practice-submit-btn').click();

      await expectPracticeErrorFeedback(
        page,
        /เกิน|ช่วง|ขอบเขต|ระหว่าง|ตั้งแต่|รองรับเฉพาะ|มากเกิน|ไม่เกิน|out of range/i,
        `T2-FA09-06 out-of-range OMR value "${outVal}"`,
      );

      const store = await readProgress(page);
      expect(Object.keys(store?.questionAttempts ?? {})).toHaveLength(0);
      expect(Object.keys(store?.mistakeNotebook ?? {})).toHaveLength(0);
    }
  });

  test('T2-FA09-07 Over-precision OMR input (3.1416, >2 decimal places) is never graded correct and renders clear Thai OMR/validation feedback', async ({
    page,
  }) => {
    // Filter to `sets` OMR items (integer cardinalities) so 3.1416 can never match expectedValue within ±0.005
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);
    await setFilterControl(page, 'practice-filter-type', 'numeric_fill', /ระบายตัวเลข|เติมคำ/);
    await findQuestionMatching(
      page,
      async () => page.getByTestId('practice-omr-preview').isVisible(),
      'sets OMR numeric question for 3.1416 over-precision check',
    );

    await page.getByTestId('practice-numeric-input').fill('3.1416');
    await page.getByTestId('practice-submit-btn').click();

    const feedbackEl = page
      .locator(
        '#main-content [data-testid="practice-feedback-banner"]:visible, [data-testid="practice-question-card"] [role="alert"]:visible',
      )
      .first();
    await expect(
      feedbackEl,
      'Submitting 3.1416 must display visible practice-feedback-banner or card [role="alert"]',
    ).toBeVisible();
    const feedbackText = (await feedbackEl.innerText()).trim();
    expect(feedbackText).not.toMatch(/\bNaN\b|\bInfinity\b/);
    await assertNoNaN(page.getByTestId('practice-question-card'));
    await assertZeroKatexErrors(page.getByTestId('practice-question-card'));

    await page.evaluate(
      () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())),
    );

    const store = await readProgress(page);
    const attempts = Object.values(store?.questionAttempts ?? {});
    expect(attempts.length).toBeLessThanOrEqual(1);

    if (attempts.length === 0) {
      expect(feedbackText).toMatch(/ทศนิยม.*2|2\s*ตำแหน่ง|ไม่เกิน\s*2|รูปแบบ|ไม่ถูกต้อง|decimal/i);
      expect(Object.keys(store?.mistakeNotebook ?? {})).toHaveLength(0);
    } else {
      expect(attempts[0].lastStatus).toBe('wrong');
      expect(attempts[0].lastStatus).not.toBe('correct');
      expect(feedbackText).toMatch(/ยังไม่ถูกต้อง|ผิด|ไม่ถูก|ทศนิยม|OMR|incorrect|wrong/i);
      expect(feedbackText).not.toMatch(/คำตอบถูกต้อง|ถูกต้องแล้ว|เยี่ยมมาก/);
    }
  });

  test('T2-FA09-08 Oversized expression (>64 characters) rejected by length guard without UI freeze', async ({
    page,
  }) => {
    await openNumericPractice(page, false);

    const input = page.getByTestId('practice-numeric-input');
    const oversized = '9'.repeat(70);
    await input.fill(oversized);

    const actualVal = await input.inputValue();
    expect(
      actualVal.length,
      'Numeric input must retain digits when filling 70-character string (broken empty input must fail)',
    ).toBeGreaterThan(0);
    expect(actualVal, 'Retained characters must be digits from the 70-char input').toMatch(/^9+$/);

    if (actualVal.length <= 64) {
      expect(actualVal.length).toBeLessThan(oversized.length);
      expect(actualVal.length).toBeLessThanOrEqual(64);
    } else {
      await page.getByTestId('practice-submit-btn').click();
      await expectPracticeErrorFeedback(
        page,
        /ยาวเกิน|64|อักขระ|มากเกิน|เกิน|ช่วง|ขอบเขต|ไม่ถูกต้อง|overflow|too long/i,
        'T2-FA09-08 oversized 70-char input',
      );
    }

    await assertNoNaN(page.getByTestId('practice-question-card'));
    const store = await readProgress(page);
    expect(Object.keys(store?.questionAttempts ?? {})).toHaveLength(0);
    expect(Object.keys(store?.mistakeNotebook ?? {})).toHaveLength(0);
  });

  test('T2-FA09-09 Empty and whitespace-only numeric submissions ("", "   ") blocked cleanly', async ({
    page,
  }) => {
    await openNumericPractice(page, false);

    const input = page.getByTestId('practice-numeric-input');
    const submitBtn = page.getByTestId('practice-submit-btn');

    for (const blankVal of ['', '   ']) {
      await input.fill(blankVal);
      if (await submitBtn.isEnabled()) {
        await submitBtn.click();
        await expectPracticeErrorFeedback(
          page,
          /กรุณากรอก|กรุณาใส่|กรุณาป้อน|ยังไม่ได้กรอก|ว่าง|empty/i,
          `T2-FA09-09 blank input "${blankVal}"`,
        );
      } else {
        await expect(submitBtn).toBeDisabled();
      }
      const store = await readProgress(page);
      expect(Object.keys(store?.questionAttempts ?? {})).toHaveLength(0);
    }
    await assertZeroKatexErrors(page.getByTestId('practice-question-card'));
  });
});
