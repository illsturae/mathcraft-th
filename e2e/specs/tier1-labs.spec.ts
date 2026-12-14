import {
  ALL_LAB_IDS,
  assertZeroKatexErrors,
  expect,
  gotoRoute,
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
  parseFirstPair,
  readMathText,
  readNormalizedText,
  selectByValueOrLabel,
} from '../fixtures/labHelpers';

// ============================================================================
// Tier 1 — FA05: Shared Lab Shell, Labs Gallery, lab-quadratic & lab-trig (8 tests)
// ============================================================================

test.describe('Tier 1 — FA05: Shared Lab Shell, Labs Gallery, Quadratic & Trig Labs', () => {
  test('T1-FA05-01 Labs Gallery lists all 6 interactive labs and navigates cleanly to each', async ({
    page,
  }) => {
    await gotoRoute(page, '/labs');

    for (const labId of ALL_LAB_IDS) {
      const link = page.locator(`#main-content a[href*="${labId}"], #main-content [data-testid*="${labId}"]`).first();
      await expect(link, `Expected Labs Gallery card/link for ${labId}`).toBeVisible();
    }

    for (const labId of ALL_LAB_IDS) {
      const labRoot = await gotoLab(page, labId);
      await expect(labRoot.locator('svg').first()).toBeVisible();
      await assertSvgIntegrity(labRoot);
      await assertZeroKatexErrors(labRoot);
    }
  });

  test('T1-FA05-02 Shared Lab Shell presets and reset button update and restore parameters deterministically', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-quadratic');

    const sliderA = page.getByTestId('lab-quadratic-slider-a');
    const sliderB = page.getByTestId('lab-quadratic-slider-b');
    const sliderC = page.getByTestId('lab-quadratic-slider-c');
    const vertexOut = page.getByTestId('lab-quadratic-output-vertex');
    const discOut = page.getByTestId('lab-quadratic-output-discriminant');

    const initA = await sliderA.inputValue();
    const initB = await sliderB.inputValue();
    const initC = await sliderC.inputValue();
    const initVertex = await readNormalizedText(vertexOut);
    const initDisc = await readNormalizedText(discOut);

    const presets = page.locator('[data-testid^="lab-quadratic-preset-"]');
    const presetCount = await presets.count();
    expect(presetCount, 'Expected at least 3 preset chips on lab-quadratic').toBeGreaterThanOrEqual(3);

    // Click through presets to verify deterministic parameter update
    let presetChanged = false;
    for (let i = 0; i < presetCount; i += 1) {
      await presets.nth(i).click();
      const vNow = await readNormalizedText(vertexOut);
      const dNow = await readNormalizedText(discOut);
      if (vNow !== initVertex || dNow !== initDisc) {
        presetChanged = true;
        expect(vNow).not.toMatch(/\bNaN\b/);
        expect(dNow).not.toMatch(/\bNaN\b/);
        break;
      }
    }
    expect(presetChanged, 'Expected clicking a non-default preset chip to update lab readouts').toBe(true);

    // Manual override to known double-root parabola: -2x^2 + 4x - 2 => V=(1,0), Δ=0
    await page.getByTestId('lab-quadratic-mode-standard').click();
    await setRangeValue(sliderA, -2);
    await setRangeValue(sliderB, 4);
    await setRangeValue(sliderC, -2);

    expect(await readNormalizedText(vertexOut)).toMatch(/\(\s*1(?:\.0+)?\s*,\s*0(?:\.0+)?\s*\)/);
    await expectNumericClose(discOut, 0, 0.01);

    // Reset restores initial state cleanly
    await page.getByTestId('lab-quadratic-reset').click();
    expect(await sliderA.inputValue()).toBe(initA);
    expect(await sliderB.inputValue()).toBe(initB);
    expect(await sliderC.inputValue()).toBe(initC);
    expect(await readNormalizedText(vertexOut)).toBe(initVertex);
    expect(await readNormalizedText(discOut)).toBe(initDisc);
    await assertSvgIntegrity(labRoot);
  });

  test('T1-FA05-03 lab-quadratic Standard Form (a=1, b=-4, c=3) computes exact vertex, discriminant, roots, and range', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-quadratic');

    await page.getByTestId('lab-quadratic-mode-standard').click();
    await setRangeValue(page.getByTestId('lab-quadratic-slider-a'), 1);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-b'), -4);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-c'), 3);

    const vertexText = await readNormalizedText(page.getByTestId('lab-quadratic-output-vertex'));
    expect(vertexText).toMatch(/\(\s*2(?:\.0+)?\s*,\s*-1(?:\.0+)?\s*\)/);

    await expectNumericClose(page.getByTestId('lab-quadratic-output-discriminant'), 4, 0.01);

    const rootsText = await readMathText(page.getByTestId('lab-quadratic-output-roots'));
    expect(rootsText).not.toMatch(/ไม่มีรากจริง|\bi\b/);
    const rootNums = extractScalarNumbers(
      rootsText.replace(/\bx(?:_\{?\d+\}?|[₀-₉]+)?\b/gi, ' '),
    );
    expect(rootNums.some((n) => Math.abs(n - 1) <= 0.01)).toBe(true);
    expect(rootNums.some((n) => Math.abs(n - 3) <= 0.01)).toBe(true);

    const rangeText = await readNormalizedText(page.getByTestId('lab-quadratic-output-range'));
    expect(rangeText).toMatch(/\[\s*-1(?:\.0+)?\s*,\s*(?:∞|inf)\s*\)/i);

    await assertSvgIntegrity(labRoot);
  });

  test('T1-FA05-04 lab-quadratic syncs Standard and Vertex forms bi-directionally and updates coordinate probe', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-quadratic');

    await page.getByTestId('lab-quadratic-mode-vertex').click();
    await setRangeValue(page.getByTestId('lab-quadratic-slider-a'), 1);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-h'), -1);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-k'), -4);

    expect(await readNormalizedText(page.getByTestId('lab-quadratic-output-vertex'))).toMatch(
      /\(\s*-1(?:\.0+)?\s*,\s*-4(?:\.0+)?\s*\)/,
    );
    await expectNumericClose(page.getByTestId('lab-quadratic-output-discriminant'), 16, 0.01);

    const rootNums = extractScalarNumbers(
      (await readMathText(page.getByTestId('lab-quadratic-output-roots'))).replace(
        /\bx(?:_\{?\d+\}?|[₀-₉]+)?\b/gi,
        ' ',
      ),
    );
    expect(rootNums.some((n) => Math.abs(n - -3) <= 0.01)).toBe(true);
    expect(rootNums.some((n) => Math.abs(n - 1) <= 0.01)).toBe(true);

    expect(await readNormalizedText(page.getByTestId('lab-quadratic-output-range'))).toMatch(
      /\[\s*-4(?:\.0+)?\s*,\s*(?:∞|inf)\s*\)/i,
    );

    // Coordinate probe: f(2) = (2 + 1)^2 - 4 = 5
    const probeInput = page.getByTestId('lab-quadratic-probe-x');
    await setRangeValue(probeInput, 2);
    const labText = await readMathText(labRoot);
    expect(labText).toMatch(
      /\(\s*2(?:\.0+)?\s*,\s*5(?:\.0+)?\s*\)|f\(\s*2(?:\.0+)?\s*\)\s*=\s*5(?:\.0+)?/,
    );

    // Bi-directional sync back to Standard Form: (x+1)^2 - 4 = x^2 + 2x - 3
    await page.getByTestId('lab-quadratic-mode-standard').click();
    expect(Number(await page.getByTestId('lab-quadratic-slider-a').inputValue())).toBeCloseTo(1, 2);
    expect(Number(await page.getByTestId('lab-quadratic-slider-b').inputValue())).toBeCloseTo(2, 2);
    expect(Number(await page.getByTestId('lab-quadratic-slider-c').inputValue())).toBeCloseTo(-3, 2);
  });

  test('T1-FA05-05 lab-quadratic SVG draggable vertex handle updates vertex via keyboard nudging and pointer drag', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-quadratic');

    await page.getByTestId('lab-quadratic-mode-standard').click();
    await setRangeValue(page.getByTestId('lab-quadratic-slider-a'), 1);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-b'), -4);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-c'), 3);

    const handle = page.getByTestId('lab-quadratic-vertex-handle');
    await expect(handle).toBeVisible();
    await handle.focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowUp');

    const [h1, k1] = parseFirstPair(
      await readNormalizedText(page.getByTestId('lab-quadratic-output-vertex')),
    );
    expect(h1).toBeGreaterThan(2);
    expect(k1).toBeGreaterThan(-1);

    // Invariant: for a = 1, Δ = b^2 - 4ac = -4*a*k
    await expectNumericClose(
      page.getByTestId('lab-quadratic-output-discriminant'),
      -4 * 1 * k1,
      0.05,
    );

    // Pointer drag interaction on SVG handle
    const box = await handle.boundingBox();
    expect(box, 'Expected visible bounding box on vertex handle').toBeTruthy();
    const cx = box!.x + box!.width / 2;
    const cy = box!.y + box!.height / 2;

    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx - 45, cy + 35, { steps: 6 });
    await page.mouse.up();

    const [h2, k2] = parseFirstPair(
      await readNormalizedText(page.getByTestId('lab-quadratic-output-vertex')),
    );
    expect(Number.isFinite(h2) && Number.isFinite(k2)).toBe(true);
    expect(Math.abs(h2 - h1) > 0.01 || Math.abs(k2 - k1) > 0.01).toBe(true);
    await assertSvgIntegrity(labRoot);
  });

  test('T1-FA05-06 lab-trig special angle 30° computes exact sin/cos/tan, radian π/6, Q1 ASTC, unit and snap toggles', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-trig');

    const special30 = page.getByTestId('lab-trig-special-30');
    if ((await special30.count()) > 0 && (await special30.isVisible())) {
      await special30.click();
    } else {
      await setRangeValue(page.getByTestId('lab-trig-angle-slider'), 30);
    }

    await expectNumericClose(page.getByTestId('lab-trig-output-deg'), 30, 0.1);
    await assertTrigRatio(
      page.getByTestId('lab-trig-output-rad'),
      Math.PI / 6,
      /π\s*\/\s*6/,
      0.01,
      /\\[dt]?frac\{\s*\\pi\s*\}\{\s*6\s*\}/,
    );

    await assertTrigRatio(
      page.getByTestId('lab-trig-output-sin'),
      0.5,
      /1\s*\/\s*2|½/,
      0.002,
      /\\[dt]?frac\{\s*1\s*\}\{\s*2\s*\}/,
    );
    await assertTrigRatio(
      page.getByTestId('lab-trig-output-cos'),
      0.866,
      /√\s*3\s*\/\s*2/,
      0.003,
      /\\[dt]?frac\{\s*\\sqrt\{\s*3\s*\}\s*\}\{\s*2\s*\}/,
    );
    await assertTrigRatio(
      page.getByTestId('lab-trig-output-tan'),
      0.5774,
      /√\s*3\s*\/\s*3|1\s*\/\s*√\s*3/,
      0.003,
      /\\[dt]?frac\{\s*\\sqrt\{\s*3\s*\}\s*\}\{\s*3\s*\}|\\[dt]?frac\{\s*1\s*\}\{\s*\\sqrt\{\s*3\s*\}\s*\}/,
    );

    expect(await readNormalizedText(page.getByTestId('lab-trig-output-quadrant'))).toMatch(
      /Q1|จตุภาคที่\s*1|All/i,
    );

    // Pythagorean check when decimals are rendered
    const sinNums = extractScalarNumbers(
      extractRhsSegment(await readMathText(page.getByTestId('lab-trig-output-sin'))),
    );
    const cosNums = extractScalarNumbers(
      extractRhsSegment(await readMathText(page.getByTestId('lab-trig-output-cos'))),
    );
    const sinDec = sinNums.find((n) => Math.abs(n - 0.5) <= 0.01);
    const cosDec = cosNums.find((n) => Math.abs(n - 0.866) <= 0.01);
    if (sinDec !== undefined && cosDec !== undefined) {
      expect(Math.abs(sinDec * sinDec + cosDec * cosDec - 1)).toBeLessThan(0.003);
    }

    const getSemanticToggleState = async (loc: ReturnType<typeof page.getByTestId>) =>
      loc.evaluate((el) =>
        JSON.stringify({
          ariaPressed: el.getAttribute('aria-pressed'),
          ariaChecked: el.getAttribute('aria-checked'),
          dataState: el.getAttribute('data-state') ?? el.getAttribute('data-active'),
          checked: el instanceof HTMLInputElement ? el.checked : null,
          text: (el.textContent ?? '').trim(),
        }),
      );

    // Unit toggle must genuinely switch state/UI and round-trip restore
    const unitToggle = page.getByTestId('lab-trig-unit-toggle');
    await expect(unitToggle).toBeVisible();
    const unitStateBefore = await getSemanticToggleState(unitToggle);
    const labTextBeforeUnit = await readMathText(labRoot);
    await unitToggle.click();
    const unitStateAfter = await getSemanticToggleState(unitToggle);
    const labTextAfterUnit = await readMathText(labRoot);
    expect(
      unitStateAfter !== unitStateBefore || labTextAfterUnit !== labTextBeforeUnit,
      'lab-trig-unit-toggle click must change toggle semantic state or rendered unit display',
    ).toBe(true);
    await assertSvgIntegrity(labRoot);
    await unitToggle.click();
    expect(
      await getSemanticToggleState(unitToggle),
      'Second click on lab-trig-unit-toggle must restore initial toggle state',
    ).toBe(unitStateBefore);

    // Snap toggle must genuinely switch semantic state, affect or keep valid 32° behavior, and restore
    const snapToggle = page.getByTestId('lab-trig-snap-toggle');
    const slider = page.getByTestId('lab-trig-angle-slider');
    const degOut = page.getByTestId('lab-trig-output-deg');
    await expect(snapToggle).toBeVisible();
    const snapStateBefore = await getSemanticToggleState(snapToggle);

    await setRangeValueRaw(slider, 32);
    const degBeforeToggle = extractScalarNumbers(extractRhsSegment(await readMathText(degOut)))[0];
    expect(
      Number.isFinite(degBeforeToggle) &&
        (Math.abs(degBeforeToggle - 30) <= 0.1 || Math.abs(degBeforeToggle - 32) <= 0.1),
      `Expected 32° input to stay 32° or snap to 30°; got ${degBeforeToggle}`,
    ).toBe(true);

    await snapToggle.click();
    const snapStateAfter = await getSemanticToggleState(snapToggle);
    expect(
      snapStateAfter,
      'lab-trig-snap-toggle click must change semantic toggle state (aria-pressed/checked/text)',
    ).not.toBe(snapStateBefore);

    await setRangeValueRaw(slider, 32);
    const degAfterToggle = extractScalarNumbers(extractRhsSegment(await readMathText(degOut)))[0];
    expect(
      Number.isFinite(degAfterToggle) &&
        (Math.abs(degAfterToggle - 30) <= 0.1 || Math.abs(degAfterToggle - 32) <= 0.1),
      `Expected 32° input after snap toggle to be 30° or 32°; got ${degAfterToggle}`,
    ).toBe(true);
    if (Math.abs(degBeforeToggle - degAfterToggle) > 0.5) {
      const pair = [Math.round(degBeforeToggle), Math.round(degAfterToggle)].sort((a, b) => a - b);
      expect(pair).toEqual([30, 32]);
    }

    await snapToggle.click();
    expect(
      await getSemanticToggleState(snapToggle),
      'Second click on lab-trig-snap-toggle must restore initial toggle state',
    ).toBe(snapStateBefore);

    await assertSvgIntegrity(labRoot);
  });

  test('T1-FA05-07 lab-trig Quadrant Q2 (135°) computes signed ratios, ASTC label, and synchronized circle + wave SVGs', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-trig');

    const special135 = page.getByTestId('lab-trig-special-135');
    if ((await special135.count()) > 0 && (await special135.isVisible())) {
      await special135.click();
    } else {
      await setRangeValue(page.getByTestId('lab-trig-angle-slider'), 135);
    }

    await expectNumericClose(page.getByTestId('lab-trig-output-deg'), 135, 0.1);
    await assertTrigRatio(
      page.getByTestId('lab-trig-output-rad'),
      (3 * Math.PI) / 4,
      /3\s*π\s*\/\s*4/,
      0.01,
      /\\[dt]?frac\{\s*3\s*\\pi\s*\}\{\s*4\s*\}/,
    );

    await assertTrigRatio(
      page.getByTestId('lab-trig-output-sin'),
      0.7071,
      /√\s*2\s*\/\s*2/,
      0.003,
      /\\[dt]?frac\{\s*\\sqrt\{\s*2\s*\}\s*\}\{\s*2\s*\}/,
    );
    await assertTrigRatio(
      page.getByTestId('lab-trig-output-cos'),
      -0.7071,
      /-\s*√\s*2\s*\/\s*2/,
      0.003,
      /-\s*\\[dt]?frac\{\s*\\sqrt\{\s*2\s*\}\s*\}\{\s*2\s*\}|\\[dt]?frac\{\s*-\s*\\sqrt\{\s*2\s*\}\s*\}\{\s*2\s*\}/,
    );
    await expectNumericClose(page.getByTestId('lab-trig-output-tan'), -1, 0.005);

    expect(await readNormalizedText(page.getByTestId('lab-trig-output-quadrant'))).toMatch(
      /Q2|จตุภาคที่\s*2|sin/i,
    );

    await expect(page.getByTestId('lab-trig-point-handle')).toBeVisible();
    const wavePaths = labRoot.locator('svg path[d]');
    expect(await wavePaths.count()).toBeGreaterThanOrEqual(1);
    await assertSvgIntegrity(labRoot);
  });

  test('T1-FA05-08 lab-trig angle sweep across Q3/Q4 and reset restores default state', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-trig');
    const slider = page.getByTestId('lab-trig-angle-slider');
    const degOut = page.getByTestId('lab-trig-output-deg');
    const initialDeg = await readNormalizedText(degOut);

    // Q3: 210° => sin = -0.5, cos = -0.8660, tan = +0.5774
    await setRangeValue(slider, 210);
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

    // Q4: 300° => sin = -0.8660, cos = +0.5, tan = -1.7321
    await setRangeValue(slider, 300);
    await assertTrigRatio(
      page.getByTestId('lab-trig-output-sin'),
      -0.866,
      /-\s*√\s*3\s*\/\s*2/,
      0.003,
      /-\s*\\[dt]?frac\{\s*\\sqrt\{\s*3\s*\}\s*\}\{\s*2\s*\}|\\[dt]?frac\{\s*-\s*\\sqrt\{\s*3\s*\}\s*\}\{\s*2\s*\}/,
    );
    await assertTrigRatio(
      page.getByTestId('lab-trig-output-cos'),
      0.5,
      /1\s*\/\s*2|½/,
      0.003,
      /\\[dt]?frac\{\s*1\s*\}\{\s*2\s*\}/,
    );
    await assertTrigRatio(
      page.getByTestId('lab-trig-output-tan'),
      -1.7321,
      /-\s*√\s*3/,
      0.005,
      /-\s*\\sqrt\{\s*3\s*\}/,
    );
    expect(await readNormalizedText(page.getByTestId('lab-trig-output-quadrant'))).toMatch(
      /Q4|จตุภาคที่\s*4|cos/i,
    );

    await page.getByTestId('lab-trig-reset').click();
    expect(await readNormalizedText(degOut)).toBe(initialDeg);
    await assertSvgIntegrity(labRoot);
  });
});

// ============================================================================
// Tier 1 — FA06: Calculus Derivative/Integral Lab & Sets/Venn Lab (6 tests)
// ============================================================================

test.describe('Tier 1 — FA06: Calculus & Sets/Venn Interactive Labs', () => {
  test('T1-FA06-01 lab-calculus Derivative mode on cubic (x³-3x) at x₀=2, h=0.5 computes exact slope, secant slope, tangent equation, and monotone status', async ({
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
    await setRangeValue(page.getByTestId('lab-calculus-h-slider'), 0.5);

    await expectNumericClose(page.getByTestId('lab-calculus-output-slope-exact'), 9, 0.01);
    await expectNumericClose(page.getByTestId('lab-calculus-output-slope-secant'), 12.25, 0.01);

    const tangentText = await readMathText(
      page.getByTestId('lab-calculus-output-tangent-eq'),
    );
    expect(tangentText).toMatch(/9(?:\.0+)?\s*x\s*-\s*16(?:\.0+)?/);

    const labText = await labRoot.innerText();
    expect(labText).toMatch(/ฟังก์ชันเพิ่ม|increasing/i);
    await assertSvgIntegrity(labRoot);
  });

  test('T1-FA06-02 lab-calculus Secant-to-Tangent convergence shrinks |m_sec - m_tan| monotonically as h decreases', async ({
    page,
  }) => {
    await gotoLab(page, 'lab-calculus');

    await page.getByTestId('lab-calculus-tab-derivative').click();
    await selectByValueOrLabel(
      page.getByTestId('lab-calculus-fn-select'),
      'cubic',
      /x(?:\^?3|³)\s*[-−]\s*3x|cubic|กำลังสาม/i,
    );
    await setRangeValue(page.getByTestId('lab-calculus-x0-slider'), 2);

    const hSlider = page.getByTestId('lab-calculus-h-slider');
    const exactOut = page.getByTestId('lab-calculus-output-slope-exact');
    const secantOut = page.getByTestId('lab-calculus-output-slope-secant');

    await setRangeValue(hSlider, 0.5);
    await expectNumericClose(exactOut, 9, 0.01);
    const m1 = await expectNumericClose(secantOut, 12.25, 0.02);
    const err1 = Math.abs(m1 - 9);

    await setRangeValue(hSlider, 0.1);
    await expectNumericClose(exactOut, 9, 0.01);
    const m2 = await expectNumericClose(secantOut, 9.61, 0.02);
    const err2 = Math.abs(m2 - 9);

    const quickSmallBtn = page
      .getByTestId('lab-calculus')
      .locator('button')
      .filter({ hasText: /0\.01/ })
      .first();
    let used001 = false;
    if ((await quickSmallBtn.count()) > 0 && (await quickSmallBtn.isVisible())) {
      await quickSmallBtn.click();
      used001 = true;
    } else {
      const stepAttr = Number((await hSlider.getAttribute('step')) ?? '0.01');
      if (Number.isFinite(stepAttr) && stepAttr <= 0.01) {
        await setRangeValue(hSlider, 0.01, 0.005);
        used001 = true;
      } else {
        await setRangeValue(hSlider, 0.05, 0.02);
      }
    }

    await expectNumericClose(exactOut, 9, 0.01);
    const m3 = await expectNumericClose(secantOut, used001 ? 9.0601 : 9.3025, 0.03);
    const err3 = Math.abs(m3 - 9);

    expect(err1).toBeGreaterThan(err2);
    expect(err2).toBeGreaterThan(err3);
    expect(err3).toBeLessThan(used001 ? 0.08 : 0.35);
  });

  test('T1-FA06-03 lab-calculus Integral mode on quadratic (x²) over [0, 3] verifies all 4 Riemann rules and convergence as n increases', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-calculus');

    await page.getByTestId('lab-calculus-tab-integral').click();
    await selectByValueOrLabel(
      page.getByTestId('lab-calculus-fn-select'),
      'quadratic',
      /x\^?2|x²|quadratic|กำลังสอง/i,
    );
    await setRangeValue(page.getByTestId('lab-calculus-a-slider'), 0);
    await setRangeValue(page.getByTestId('lab-calculus-b-slider'), 3);
    await setRangeValue(page.getByTestId('lab-calculus-n-slider'), 4);

    const exactOut = page.getByTestId('lab-calculus-output-exact-integral');
    const riemannOut = page.getByTestId('lab-calculus-output-riemann');
    const errorOut = page.getByTestId('lab-calculus-output-error');
    const ruleSelect = page.getByTestId('lab-calculus-rule-select');

    await expectNumericClose(exactOut, 9, 0.01);

    const rules: Array<{
      value: string;
      pattern: RegExp;
      expectedR: number;
      expectedErr: number;
    }> = [
      { value: 'left', pattern: /ซ้าย|left/i, expectedR: 5.90625, expectedErr: 3.09375 },
      { value: 'right', pattern: /ขวา|right/i, expectedR: 12.65625, expectedErr: 3.65625 },
      { value: 'midpoint', pattern: /กึ่งกลาง|midpoint/i, expectedR: 8.859375, expectedErr: 0.140625 },
      { value: 'trapezoid', pattern: /คางหมู|trapezoid/i, expectedR: 9.28125, expectedErr: 0.28125 },
    ];

    for (const r of rules) {
      await selectByValueOrLabel(ruleSelect, r.value, r.pattern);
      await expectNumericClose(riemannOut, r.expectedR, 0.015);
      await expectNumericClose(errorOut, r.expectedErr, 0.02);
    }

    // Convergence on Left Riemann rule as n increases: 4 -> 50 -> 100
    await selectByValueOrLabel(ruleSelect, 'left', /ซ้าย|left/i);
    await setRangeValue(page.getByTestId('lab-calculus-n-slider'), 4);
    const errN4 = Math.abs((await expectNumericClose(riemannOut, 5.90625, 0.02)) - 9);

    await setRangeValue(page.getByTestId('lab-calculus-n-slider'), 50);
    const errN50 = Math.abs((await expectNumericClose(riemannOut, 8.7318, 0.02)) - 9);

    await setRangeValue(page.getByTestId('lab-calculus-n-slider'), 100);
    const errN100 = Math.abs((await expectNumericClose(riemannOut, 8.8655, 0.02)) - 9);

    expect(errN4).toBeGreaterThan(errN50);
    expect(errN50).toBeGreaterThan(errN100);
    await assertSvgIntegrity(labRoot);
  });

  test('T1-FA06-04 lab-sets 2-set mode clickable atomic SVG regions toggle bitmask, aria-pressed, and cardinality', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-sets');
    await page.getByTestId('lab-sets-mode-2').click();

    const regions = labRoot.locator('[data-testid^="lab-sets-region-"]');
    await expect(regions).toHaveCount(4);

    const region01 = page.getByTestId('lab-sets-region-01');
    const targetRegion = (await region01.count()) > 0 ? region01 : regions.nth(1);
    const bitmaskOut = page.getByTestId('lab-sets-output-bitmask');
    const cardOut = page.getByTestId('lab-sets-output-cardinality');

    const initPressed = await targetRegion.getAttribute('aria-pressed');
    const initMask = await readNormalizedText(bitmaskOut);
    const initCard = await readNormalizedText(cardOut);

    await targetRegion.click();
    const toggledPressed = await targetRegion.getAttribute('aria-pressed');
    expect(toggledPressed).not.toBe(initPressed);
    expect(await readNormalizedText(bitmaskOut)).not.toBe(initMask);

    await targetRegion.click();
    expect(await targetRegion.getAttribute('aria-pressed')).toBe(initPressed);
    expect(await readNormalizedText(bitmaskOut)).toBe(initMask);
    expect(await readNormalizedText(cardOut)).toBe(initCard);
    await assertSvgIntegrity(labRoot);
  });

  test("T1-FA06-05 lab-sets expression evaluator verifies De Morgan's Law ((A ∪ B)' ≡ A' ∩ B') in 2-set and 3-set modes", async ({
    page,
  }) => {
    await gotoLab(page, 'lab-sets');
    const exprInput = page.getByTestId('lab-sets-expr-input');
    const bitmaskOut = page.getByTestId('lab-sets-output-bitmask');
    const cardOut = page.getByTestId('lab-sets-output-cardinality');
    const errOut = page.getByTestId('lab-sets-error');

    // 2-set mode
    await page.getByTestId('lab-sets-mode-2').click();
    await exprInput.fill("(A ∪ B)'");
    await expect(page.getByTestId('lab-sets-region-00')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('lab-sets-region-01')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('lab-sets-region-10')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('lab-sets-region-11')).toHaveAttribute('aria-pressed', 'false');
    if ((await errOut.count()) > 0) {
      expect((await errOut.innerText()).trim()).toBe('');
    }
    const mask2Lhs = await readNormalizedText(bitmaskOut);
    const card2Lhs = await readNormalizedText(cardOut);

    await exprInput.fill("A' ∩ B'");
    expect(await readNormalizedText(bitmaskOut)).toBe(mask2Lhs);
    expect(await readNormalizedText(cardOut)).toBe(card2Lhs);
    await expect(page.getByTestId('lab-sets-region-00')).toHaveAttribute('aria-pressed', 'true');

    // 3-set mode
    await page.getByTestId('lab-sets-mode-3').click();
    await exprInput.fill("(A ∪ B)'");
    await expect(page.getByTestId('lab-sets-region-000')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('lab-sets-region-100')).toHaveAttribute('aria-pressed', 'true');
    const mask3Lhs = await readNormalizedText(bitmaskOut);
    const card3Lhs = await readNormalizedText(cardOut);

    await exprInput.fill("A' ∩ B'");
    expect(await readNormalizedText(bitmaskOut)).toBe(mask3Lhs);
    expect(await readNormalizedText(cardOut)).toBe(card3Lhs);
    await expect(page.getByTestId('lab-sets-region-000')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('lab-sets-region-100')).toHaveAttribute('aria-pressed', 'true');
  });

  test('T1-FA06-06 lab-sets 3-set mode computes TCAS68 Q29 Inclusion-Exclusion counts accurately', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-sets');
    await page.getByTestId('lab-sets-mode-3').click();
    await expect(labRoot.locator('[data-testid^="lab-sets-region-"]')).toHaveCount(8);

    const tcasCounts: Record<string, string> = {
      '000': '0',
      '001': '2',
      '010': '0',
      '011': '17',
      '100': '0',
      '101': '11',
      '110': '0',
      '111': '10',
    };

    for (const [bits, countVal] of Object.entries(tcasCounts)) {
      const input = page.getByTestId(`lab-sets-count-${bits}`);
      await expect(input).toBeVisible();
      await input.fill(countVal);
    }

    await page.getByTestId('lab-sets-expr-input').fill('A - (B ∪ C)');

    await expectNumericClose(page.getByTestId('lab-sets-output-cardinality'), 2, 0.01);
    await expect(page.getByTestId('lab-sets-region-001')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('lab-sets-region-111')).toHaveAttribute('aria-pressed', 'false');

    const incExText = await readNormalizedText(
      page.getByTestId('lab-sets-output-inclusion-exclusion'),
    );
    expect(incExText).toContain('40');
    expect(incExText).toContain('=');
    expect(incExText).not.toMatch(/\bNaN\b/);
    await assertSvgIntegrity(labRoot);
  });
});

// ============================================================================
// Tier 1 — FA07: Analytic Geometry/Conics Lab & Statistics/Normal Lab (6 tests)
// ============================================================================

test.describe('Tier 1 — FA07: Conics & Statistics/Normal Z-Curve Labs', () => {
  test('T1-FA07-01 lab-conics Circle mode updates center and radius with e=0 and valid SVG circle', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-conics');
    await page.getByTestId('lab-conics-type-circle').click();

    await setRangeValue(page.getByTestId('lab-conics-slider-h'), 2);
    await setRangeValue(page.getByTestId('lab-conics-slider-k'), -1);

    const sliderA = page.getByTestId('lab-conics-slider-a');
    if ((await sliderA.count()) > 0 && (await sliderA.isVisible())) {
      await setRangeValue(sliderA, 3);
    } else {
      const radiusSlider = labRoot.locator('input[type="range"]').nth(2);
      await setRangeValue(radiusSlider, 3);
    }

    await expectNumericClose(page.getByTestId('lab-conics-output-eccentricity'), 0, 0.01);

    const labText = await readMathText(labRoot);
    expect(labText).toMatch(/\(\s*2(?:\.0+)?\s*,\s*-1(?:\.0+)?\s*\)/);

    expect(await labRoot.locator('.katex').count()).toBeGreaterThanOrEqual(1);
    await assertZeroKatexErrors(labRoot);
    await assertSvgIntegrity(labRoot);
  });

  test('T1-FA07-02 lab-conics Ellipse mode (h=1, k=-2, a=5, b=3, horizontal) computes exact foci, vertices, e, latus rectum, and focal sum 2a', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-conics');
    await page.getByTestId('lab-conics-type-ellipse').click();

    // Respect IPST a >= b clamp: set a=5 BEFORE setting b=3
    await setRangeValue(page.getByTestId('lab-conics-slider-h'), 1);
    await setRangeValue(page.getByTestId('lab-conics-slider-k'), -2);
    await setRangeValue(page.getByTestId('lab-conics-slider-a'), 5);
    await setRangeValue(page.getByTestId('lab-conics-slider-b'), 3);

    const fociOut = page.getByTestId('lab-conics-output-foci');
    let fociText = await readNormalizedText(fociOut);
    if (!/\(\s*-3(?:\.0+)?\s*,\s*-2(?:\.0+)?\s*\)/.test(fociText)) {
      await page.getByTestId('lab-conics-orientation-toggle').click();
      fociText = await readNormalizedText(fociOut);
    }

    expect(fociText).toMatch(/\(\s*-3(?:\.0+)?\s*,\s*-2(?:\.0+)?\s*\)/);
    expect(fociText).toMatch(/\(\s*5(?:\.0+)?\s*,\s*-2(?:\.0+)?\s*\)/);

    const verticesText = await readNormalizedText(
      page.getByTestId('lab-conics-output-vertices'),
    );
    expect(verticesText).toMatch(/\(\s*-4(?:\.0+)?\s*,\s*-2(?:\.0+)?\s*\)/);
    expect(verticesText).toMatch(/\(\s*6(?:\.0+)?\s*,\s*-2(?:\.0+)?\s*\)/);

    await expectNumericClose(page.getByTestId('lab-conics-output-eccentricity'), 0.8, 0.01);
    await expectNumericClose(page.getByTestId('lab-conics-output-latus-rectum'), 3.6, 0.02);
    await expectNumericClose(page.getByTestId('lab-conics-output-focal-property'), 10, 0.02);
    await assertSvgIntegrity(labRoot);
  });

  test('T1-FA07-03 lab-conics Hyperbola mode (h=0, k=0, a=3, b=4) computes foci, e=5/3, asymptotes, focal diff 2a, and flips orientation', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-conics');
    await page.getByTestId('lab-conics-type-hyperbola').click();

    await setRangeValue(page.getByTestId('lab-conics-slider-h'), 0);
    await setRangeValue(page.getByTestId('lab-conics-slider-k'), 0);
    await setRangeValue(page.getByTestId('lab-conics-slider-a'), 3);
    await setRangeValue(page.getByTestId('lab-conics-slider-b'), 4);

    const fociOut = page.getByTestId('lab-conics-output-foci');
    const verticesOut = page.getByTestId('lab-conics-output-vertices');
    let fociText = await readNormalizedText(fociOut);

    if (!/\(\s*(?:-5|±\s*5)(?:\.0+)?\s*,\s*0(?:\.0+)?\s*\)/.test(fociText)) {
      await page.getByTestId('lab-conics-orientation-toggle').click();
      fociText = await readNormalizedText(fociOut);
    }

    expect(fociText).toMatch(/\(\s*(?:-5|±\s*5)(?:\.0+)?\s*,\s*0(?:\.0+)?\s*\)/);
    expect(await readNormalizedText(verticesOut)).toMatch(
      /\(\s*(?:-3|±\s*3)(?:\.0+)?\s*,\s*0(?:\.0+)?\s*\)/,
    );
    await expectNumericClose(page.getByTestId('lab-conics-output-eccentricity'), 1.6667, 0.02);
    await expectNumericClose(page.getByTestId('lab-conics-output-latus-rectum'), 10.6667, 0.05);
    await expectNumericClose(page.getByTestId('lab-conics-output-focal-property'), 6, 0.02);

    const horizMathText = await readMathText(labRoot);
    expect(
      horizMathText,
      'Expected horizontal hyperbola (a=3, b=4) asymptote slope 4/3 or 1.33 in lab-conics',
    ).toMatch(/4\s*\/\s*3|1\.33/);

    // Flip to vertical orientation
    await page.getByTestId('lab-conics-orientation-toggle').click();
    expect(await readNormalizedText(fociOut)).toMatch(
      /\(\s*0(?:\.0+)?\s*,\s*(?:-5|±\s*5)(?:\.0+)?\s*\)/,
    );
    expect(await readNormalizedText(verticesOut)).toMatch(
      /\(\s*0(?:\.0+)?\s*,\s*(?:-3|±\s*3)(?:\.0+)?\s*\)/,
    );
    const vertMathText = await readMathText(labRoot);
    expect(
      vertMathText,
      'Expected vertical hyperbola (a=3, b=4) asymptote slope 3/4 or 0.75 in lab-conics',
    ).toMatch(/3\s*\/\s*4|0\.75/);
    await assertSvgIntegrity(labRoot);
  });

  test('T1-FA07-04 lab-conics Parabola (4c focus/directrix) and Point-to-Line Distance modes render exact properties', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-conics');

    // Parabola mode: vertex (h=1, k=-2), focal parameter c=2 => |4c| = 8, e = 1
    await page.getByTestId('lab-conics-type-parabola').click();
    await setRangeValue(page.getByTestId('lab-conics-slider-h'), 1);
    await setRangeValue(page.getByTestId('lab-conics-slider-k'), -2);
    const sliderA = page.getByTestId('lab-conics-slider-a');
    if ((await sliderA.count()) > 0 && (await sliderA.isVisible())) {
      await setRangeValue(sliderA, 2);
    } else {
      const cSlider = labRoot.locator('input[type="range"]').nth(2);
      await setRangeValue(cSlider, 2);
    }

    await expectNumericClose(page.getByTestId('lab-conics-output-eccentricity'), 1, 0.01);
    await expectNumericClose(page.getByTestId('lab-conics-output-latus-rectum'), 8, 0.02);

    const verticesText = await readMathText(page.getByTestId('lab-conics-output-vertices'));
    expect(verticesText).toMatch(/\(\s*1(?:\.0+)?\s*,\s*-2(?:\.0+)?\s*\)/);

    const fociText = await readMathText(page.getByTestId('lab-conics-output-foci'));
    const parabLabText = await readMathText(labRoot);
    const isVerticalFocus = /\(\s*1(?:\.0+)?\s*,\s*0(?:\.0+)?\s*\)/.test(fociText);
    const isHorizontalFocus = /\(\s*3(?:\.0+)?\s*,\s*-2(?:\.0+)?\s*\)/.test(fociText);
    expect(
      isVerticalFocus || isHorizontalFocus,
      `Expected parabola focus (1, 0) [vertical] or (3, -2) [horizontal] for (h=1, k=-2, c=2); got "${fociText}"`,
    ).toBe(true);
    expect(parabLabText).toMatch(/ไดเรกทริกซ์|directrix/i);
    if (isVerticalFocus) {
      expect(parabLabText).toMatch(/y\s*=\s*-4(?:\.0+)?\b/);
    } else {
      expect(parabLabText).toMatch(/x\s*=\s*-1(?:\.0+)?\b/);
    }
    await assertSvgIntegrity(labRoot);

    // Point-to-Line Distance mode: assert explicit distance readout `d = <val>` updates live on slider move
    await page.getByTestId('lab-conics-type-line-distance').click();

    const readDistanceReadout = async (): Promise<{ text: string; value: number }> => {
      const text = await readMathText(labRoot);
      expect(text).not.toMatch(/\bNaN\b|\bInfinity\b/i);
      const eqMatch = text.match(/(?:\bd\b|ระยะห่าง)\s*(?:=[^=\n]{0,120})*=\s*(\d+(?:\.\d+)?)/i);
      const labelMatch = eqMatch ?? text.match(/ระยะห่าง[^0-9\n-]{0,40}(\d+(?:\.\d+)?)/i);
      expect(
        labelMatch,
        `Expected explicit Point-to-Line distance readout (d = <val> or ระยะห่าง) in "${text}"`,
      ).toBeTruthy();
      const value = Number(labelMatch![1]);
      expect(Number.isFinite(value) && value >= 0).toBe(true);
      return { text, value };
    };

    const initialDist = await readDistanceReadout();
    expect(initialDist.text).toMatch(/ระยะห่าง|distance|Ax\s*\+\s*By/i);

    const visibleSliders = labRoot.locator('input[type="range"]:visible');
    const sliderCount = await visibleSliders.count();
    expect(
      sliderCount,
      'Expected >= 1 visible range slider in Point-to-Line Distance mode',
    ).toBeGreaterThanOrEqual(1);

    let observedDelta = false;
    for (let sIdx = 0; sIdx < Math.min(sliderCount, 2) && !observedDelta; sIdx += 1) {
      const s = visibleSliders.nth(sIdx);
      const min = Number((await s.getAttribute('min')) ?? '-5');
      const max = Number((await s.getAttribute('max')) ?? '5');
      const curr = Number(await s.inputValue());
      const candidates = [curr + 2, curr - 2, curr + 1, curr - 1].filter(
        (v) => Number.isFinite(v) && v >= min && v <= max && Math.abs(v - curr) > 0.01,
      );
      for (const nextVal of candidates) {
        await setRangeValue(s, nextVal, 0.2);
        const updated = await readDistanceReadout();
        if (Math.abs(updated.value - initialDist.value) > 0.01) {
          observedDelta = true;
          break;
        }
      }
    }
    expect(
      observedDelta,
      `Expected Point-to-Line distance readout (initial d=${initialDist.value}) to update live when moving sliders`,
    ).toBe(true);

    await assertZeroKatexErrors(labRoot);
    await assertSvgIntegrity(labRoot);
  });

  test('T1-FA07-05 lab-stats Descriptive Stats & Box Plot computes exact IPST 2560 metrics and flags outlier 62', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-stats');
    await page.getByTestId('lab-stats-tab-descriptive').click();

    await page
      .getByTestId('lab-stats-dataset-input')
      .fill('12, 15, 18, 20, 22, 24, 25, 28, 30, 62');

    await expectNumericClose(page.getByTestId('lab-stats-output-mean'), 25.6, 0.02);
    await expectNumericClose(page.getByTestId('lab-stats-output-median'), 23, 0.02);
    const modeText = await readNormalizedText(page.getByTestId('lab-stats-output-mode'));
    expect(modeText).toMatch(/ไม่มีฐานนิยม|none|(?:^|[:=]\s*)[-—]\s*$/i);
    await expectNumericClose(page.getByTestId('lab-stats-output-q1'), 17.25, 0.02);
    await expectNumericClose(page.getByTestId('lab-stats-output-q3'), 28.5, 0.02);
    await expectNumericClose(page.getByTestId('lab-stats-output-iqr'), 11.25, 0.02);
    await expectNumericClose(page.getByTestId('lab-stats-output-sd-pop'), 13.24, 0.03);
    await expectNumericClose(page.getByTestId('lab-stats-output-sd-sample'), 13.95, 0.03);

    const outlierText = await readMathText(page.getByTestId('lab-stats-output-outliers'));
    const outlierNums = extractScalarNumbers(extractRhsSegment(outlierText));
    expect(outlierNums).toContain(62);
    expect(outlierNums).not.toContain(12);
    expect(outlierNums).not.toContain(30);

    const svgBox = await labRoot.locator('svg').first().boundingBox();
    expect(svgBox && svgBox.width > 100 && svgBox.height > 40).toBe(true);
    await assertSvgIntegrity(labRoot);
  });

  test('T1-FA07-06 lab-stats Normal Z-Curve computes IPST 2560 Φ(z), legacy half-area, center z=0, and 95% interval [-1.96, 1.96]', async ({
    page,
  }) => {
    const labRoot = await gotoLab(page, 'lab-stats');
    await page.getByTestId('lab-stats-tab-normal').click();

    const zMode = page.getByTestId('lab-stats-z-mode');
    const z1 = page.getByTestId('lab-stats-z1-slider');
    const probOut = page.getByTestId('lab-stats-output-prob');
    const phiCumOut = page.getByTestId('lab-stats-output-phi-cum');
    const phiHalfOut = page.getByTestId('lab-stats-output-phi-half');

    // Left-tail at z = 1.96
    await selectByValueOrLabel(zMode, 'left', /น้อยกว่า|ซ้าย|left|Z\s*[<≤]|สะสม/i);
    await setRangeValue(z1, 1.96, 0.02);
    await expectNumericClose(probOut, 0.975, 0.002);
    await expectNumericClose(phiCumOut, 0.975, 0.002);
    await expectNumericClose(phiHalfOut, 0.475, 0.002);

    // Center z = 0
    await setRangeValue(z1, 0, 0.01);
    await expectNumericClose(probOut, 0.5, 0.002);
    await expectNumericClose(phiCumOut, 0.5, 0.002);
    await expectNumericClose(phiHalfOut, 0, 0.002);
    await assertNoSignedZero(phiHalfOut);

    // Between [-1.96, 1.96] => 0.9500
    await selectByValueOrLabel(zMode, 'between', /ระหว่าง|ช่วง|between/i);
    await setRangeValue(z1, -1.96, 0.02);
    await setRangeValue(page.getByTestId('lab-stats-z2-slider'), 1.96, 0.02);
    await expectNumericClose(probOut, 0.95, 0.003);

    await assertSvgIntegrity(labRoot);
  });
});
