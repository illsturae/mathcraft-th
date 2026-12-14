import {
  ALL_MATH1_TOPICS,
  assertNoNaN,
  assertZeroKatexErrors,
  expect,
  gotoRoute,
  readProgress,
  test,
} from '../fixtures/app';
import {
  assertFlashcardFlipped,
  assertFlashcardReturnedToFront,
  blurActiveElement,
  captureFlashcardSnapshot,
  clickOmrDigits,
  findQuestionMatching,
  flipAndRateFlashcard,
  getMockNavItem,
  getPracticeStepper,
  parseTimerSeconds,
  selectMockPreset,
  setFilterControl,
  setTargetTestCount,
  setTopicToggle,
  solveCurrentMcq,
  startMockExam,
} from '../fixtures/practiceHelpers';

// ============================================================================
// Tier 1 — FA08: Topic Practice Bank, 5-Choice MCQ, Hints & Mark Schemes (7 tests)
// ============================================================================

test.describe('Tier 1 — FA08: Topic Practice Bank, 5-Choice MCQ, Hints & Mark Schemes', () => {
  test('T1-FA08-01 Multi-facet topic, difficulty, and type filters narrow stepper count and Clear Filters restores full 60-question bank', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');

    const steppers = page.locator('[data-testid^="practice-stepper-"]');
    await expect(steppers).toHaveCount(60);

    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);
    await expect(steppers).toHaveCount(10);

    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);
    await expect(steppers).toHaveCount(8);

    await setFilterControl(page, 'practice-filter-difficulty', 'easy', /ง่าย/);
    const easyCount = await steppers.count();
    expect(easyCount).toBeGreaterThanOrEqual(1);
    expect(easyCount).toBeLessThan(8);

    await page.getByTestId('practice-clear-filters').click();
    await expect(steppers).toHaveCount(60);
  });

  test('T1-FA08-02 Horizontal question stepper navigates between items, updates active indicator, and renders clean KaTeX', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'calculus', /แคลคูลัส/);

    const card = page.getByTestId('practice-question-card');
    await expect(card).toBeVisible();

    const stem0 = (await card.innerText()).trim();
    expect(stem0.length).toBeGreaterThan(10);

    await getPracticeStepper(page, 1).click();
    const stem1 = (await card.innerText()).trim();
    expect(stem1).not.toBe(stem0);
    const active1 = await getPracticeStepper(page, 1).getAttribute('aria-current');
    expect(active1 === 'step' || active1 === 'true' || active1 === 'page').toBe(true);

    await getPracticeStepper(page, 2).click();
    const stem2 = (await card.innerText()).trim();
    expect(stem2).not.toBe(stem1);
    expect(stem2).not.toBe(stem0);

    await getPracticeStepper(page, 0).click();
    expect((await card.innerText()).trim()).toBe(stem0);
    await assertZeroKatexErrors(card);
  });

  test('T1-FA08-03 5-choice MCQ selection, submission, non-color-only feedback banner, and persisted attempt record', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    for (let i = 1; i <= 5; i += 1) {
      await expect(page.getByTestId(`practice-mcq-option-${i}`)).toBeVisible();
    }
    await assertZeroKatexErrors(page.getByTestId('practice-question-card'));

    await page.getByTestId('practice-mcq-option-1').click();
    await page.getByTestId('practice-submit-btn').click();

    const banner = page.getByTestId('practice-feedback-banner');
    await expect(banner).toBeVisible();
    const bannerText = await banner.innerText();
    expect(bannerText).toMatch(/ถูกต้อง|ยังไม่ถูกต้อง|ผิด|ไม่ถูก/);

    const store = await readProgress(page);
    const attempts = Object.values(store?.questionAttempts ?? {});
    expect(attempts).toHaveLength(1);
    expect(attempts[0].attempts).toBe(1);
    expect(attempts[0].lastAnswerRaw).toBe('1');
    expect(['correct', 'wrong']).toContain(attempts[0].lastStatus);
  });

  test('T1-FA08-04 Thai compound 3-statement (ก/ข/ค) MCQ renders properly and choice strike-out tool toggles visual elimination', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    const card = page.getByTestId('practice-question-card');
    await findQuestionMatching(
      page,
      async () => {
        const text = await card.innerText();
        return /ก[.)]/.test(text) && /ข[.)]/.test(text) && /ค[.)]/.test(text);
      },
      'Thai compound ก/ข/ค MCQ question',
    );
    await assertZeroKatexErrors(card);

    const strike1 = page.getByTestId('practice-strike-option-1');
    const strike2 = page.getByTestId('practice-strike-option-2');
    await expect(strike1).toBeVisible();

    await strike1.click();
    const struck1 =
      (await strike1.getAttribute('aria-pressed')) === 'true' ||
      (await strike1.getAttribute('data-struck')) === 'true';
    expect(struck1).toBe(true);

    await strike2.click();
    await strike1.click();
    const unstruck1 =
      (await strike1.getAttribute('aria-pressed')) === 'false' ||
      (await strike1.getAttribute('data-struck')) === 'false';
    expect(unstruck1).toBe(true);

    const store = await readProgress(page);
    expect(Object.keys(store?.questionAttempts ?? {})).toHaveLength(0);
  });

  test('T1-FA08-05 Progressive Hint Ladder reveals hints step-by-step without spoiling Mark Scheme and logs hintsUsedLast', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'functions-quadratic', /ฟังก์ชันกำลังสอง/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    const card = page.getByTestId('practice-question-card');
    const markScheme = page.getByTestId('practice-mark-scheme');
    await expect(markScheme).toHaveCount(0);

    const hintBtn = page.getByTestId('practice-hint-btn');
    await expect(hintBtn).toBeVisible();
    const beforeHintLen = (await card.innerText()).length;

    await hintBtn.click();
    await expect
      .poll(async () => (await card.innerText()).length)
      .toBeGreaterThan(beforeHintLen);
    await expect(markScheme).toHaveCount(0);

    if (await hintBtn.isEnabled()) {
      await hintBtn.click();
    }

    await page.getByTestId('practice-mcq-option-1').click();
    await page.getByTestId('practice-submit-btn').click();
    await expect(page.getByTestId('practice-feedback-banner')).toBeVisible();

    const store = await readProgress(page);
    const records = Object.values(store?.questionAttempts ?? {});
    expect(records).toHaveLength(1);
    expect(records[0].hintsUsedLast).toBeGreaterThanOrEqual(1);
  });

  test('T1-FA08-06 Mark Scheme reveal expands step-by-step Thai marking criteria and collapses cleanly', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'trig', /ตรีโกณ/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    await page.getByTestId('practice-mcq-option-1').click();
    await page.getByTestId('practice-submit-btn').click();
    await expect(page.getByTestId('practice-feedback-banner')).toBeVisible();

    const toggle = page.getByTestId('practice-solution-toggle');
    await expect(toggle).toBeVisible();
    await toggle.click();

    const scheme = page.getByTestId('practice-mark-scheme');
    await expect(scheme).toBeVisible();
    expect(await scheme.innerText()).toMatch(/คะแนน|ขั้น|เฉลย/);
    await assertZeroKatexErrors(scheme);

    await toggle.click();
    await expect(scheme).not.toBeVisible();
  });

  test('T1-FA08-07 3-level confidence self-check and question bookmark persist across page reload', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    const outcome = await solveCurrentMcq(page, 'correct');

    await page.getByTestId('practice-confidence-medium').click();
    await page.getByTestId('practice-bookmark-btn').click();
    await expect(page.getByTestId('practice-bookmark-btn')).toHaveAttribute('aria-pressed', 'true');

    let store = await readProgress(page);
    expect(store?.questionAttempts[outcome.questionId]?.confidence).toBe('medium');
    const bookmarkedBefore =
      Boolean(store?.questionAttempts[outcome.questionId]?.bookmarked) ||
      Boolean(store?.bookmarkedQuestions.includes(outcome.questionId));
    expect(bookmarkedBefore).toBe(true);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    await expect(page.getByTestId('practice-bookmark-btn')).toHaveAttribute('aria-pressed', 'true');
    store = await readProgress(page);
    expect(store?.questionAttempts[outcome.questionId]?.confidence).toBe('medium');
  });
});

// ============================================================================
// Tier 1 — FA09: Safe Numeric/Exact/OMR Grading Engine & Procedural Drills (6 tests)
// ============================================================================

test.describe('Tier 1 — FA09: Safe Numeric/Exact/OMR Fill-In Grading & Procedural Drills', () => {
  test('T1-FA09-01 Numeric input live KaTeX preview renders fractions, radicals, and π cleanly', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-type', 'numeric_fill', /ระบายตัวเลข|เติมคำ/);

    const input = page.getByTestId('practice-numeric-input');
    const preview = page.getByTestId('practice-numeric-preview');
    await expect(input).toBeVisible();

    await input.fill('-3/4');
    await expect(preview.locator('.katex').first()).toBeVisible();
    await assertZeroKatexErrors(preview);
    const fracText = await preview.innerText();
    expect(fracText).toContain('3');
    expect(fracText).toContain('4');

    await input.fill('sqrt(3)/2');
    await expect(preview.locator('.katex').first()).toBeVisible();
    await assertZeroKatexErrors(preview);
    const radText = await preview.innerText();
    expect(radText).toContain('3');
    expect(radText).toContain('2');

    await input.fill('2pi/3');
    await expect(preview.locator('.katex').first()).toBeVisible();
    await assertZeroKatexErrors(preview);
    const piText = await preview.innerText();
    expect(piText).toContain('π');
    expect(piText).toContain('2');
    expect(piText).toContain('3');
  });

  test('T1-FA09-02 Quick Math Keypad buttons insert symbols into numeric input and update live KaTeX preview', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-type', 'numeric_fill', /ระบายตัวเลข|เติมคำ/);

    const card = page.getByTestId('practice-question-card');
    const input = page.getByTestId('practice-numeric-input');
    const preview = page.getByTestId('practice-numeric-preview');

    await input.fill('');

    // 1. Non-grouping keypad symbol (π) inserts cleanly and updates live KaTeX preview
    const piKey = card.locator('button').filter({ hasText: /^π$|^pi$/i }).first();
    await expect(piKey, 'Expected Quick Math Keypad π button').toBeVisible();
    await piKey.click();
    const afterPi = await input.inputValue();
    expect(afterPi, 'Clicking π keypad key must insert π or pi').toMatch(/π|pi/i);
    await expect(preview.locator('.katex').first()).toBeVisible();
    await assertZeroKatexErrors(preview);

    // 2. Grouping/radical keypad symbol (√ / sqrt) completed cleanly regardless of inserted form
    await input.fill('');
    const sqrtKey = card.locator('button').filter({ hasText: /^√|sqrt/i }).first();
    const divKey = card.locator('button').filter({ hasText: /^\/$|^÷$/ }).first();
    await expect(sqrtKey, 'Expected Quick Math Keypad √/sqrt button').toBeVisible();
    await sqrtKey.click();

    const afterSqrt = await input.inputValue();
    expect(afterSqrt, 'Clicking √/sqrt keypad key must insert √ or sqrt').toMatch(/√|sqrt/i);

    if (afterSqrt.endsWith('()')) {
      await input.fill(afterSqrt.replace(/\(\)$/, '(3)'));
    } else if (afterSqrt.endsWith('(')) {
      await input.fill(`${afterSqrt}3)`);
    } else {
      await input.fill(`${afterSqrt}(3)`);
    }

    const beforeDiv = await input.inputValue();
    await input.focus();
    await page.keyboard.press('End');
    if ((await divKey.count()) > 0 && (await divKey.isVisible())) {
      await divKey.click();
      const afterDiv = await input.inputValue();
      expect(afterDiv, 'Clicking division keypad key must insert / or ÷').toMatch(/[\/÷]/);
      expect(afterDiv.length).toBeGreaterThan(beforeDiv.length);
      await input.fill(`${afterDiv}2`);
    } else {
      await input.fill(`${beforeDiv}/2`);
    }

    const val = await input.inputValue();
    expect(val).toMatch(/√|sqrt/i);
    expect(val).toContain('3');
    expect(val).toContain('2');
    await expect(preview.locator('.katex').first()).toBeVisible();
    await assertZeroKatexErrors(preview);
  });

  test('T1-FA09-03 Interactive 6-column OMR bubble grid syncs bi-directionally with practice-omr-preview (0000.00) and text input', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-type', 'numeric_fill', /ระบายตัวเลข|เติมคำ/);

    await findQuestionMatching(
      page,
      async () => page.getByTestId('practice-omr-preview').isVisible(),
      'numeric question with 6-column OMR preview',
    );

    await clickOmrDigits(page, '004250');

    const omrPreview = page.getByTestId('practice-omr-preview');
    await expect(omrPreview).toContainText('0042.50');

    const inputVal = await page.getByTestId('practice-numeric-input').inputValue();
    expect(Number(inputVal.replace(/,/g, ''))).toBeCloseTo(42.5, 2);

    await page.getByTestId('practice-numeric-input').fill('7.5');
    await expect(omrPreview).toContainText('0007.50');
  });

  test('T1-FA09-04 Thai numeral normalization (๒๕ -> 25) renders normalized preview and grades cleanly without syntax error', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-type', 'numeric_fill', /ระบายตัวเลข|เติมคำ/);

    await findQuestionMatching(
      page,
      async () => page.getByTestId('practice-omr-preview').isVisible(),
      'OMR question for Thai numeral test',
    );

    const beforeCount = Object.keys((await readProgress(page))?.questionAttempts ?? {}).length;

    await page.getByTestId('practice-numeric-input').fill('๒๕');
    await expect(page.getByTestId('practice-omr-preview')).toContainText('0025.00');
    await assertZeroKatexErrors(page.getByTestId('practice-numeric-preview'));

    await page.getByTestId('practice-submit-btn').click();
    const banner = page.getByTestId('practice-feedback-banner');
    await expect(banner).toBeVisible();
    expect(await banner.innerText()).toMatch(/ถูกต้อง|ยังไม่ถูกต้อง|ผิด|ไม่ถูก/);

    await expect
      .poll(async () => Object.keys((await readProgress(page))?.questionAttempts ?? {}).length)
      .toBe(beforeCount + 1);
  });

  test('T1-FA09-05 Leading-zero OMR (0042.00), thousands comma (2,250), and Unicode minus (−3/4) normalize cleanly', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-type', 'numeric_fill', /ระบายตัวเลข|เติมคำ/);

    const firstIdx = await findQuestionMatching(
      page,
      async () => page.getByTestId('practice-omr-preview').isVisible(),
      'first OMR numeric question',
    );

    await page.getByTestId('practice-numeric-input').fill('0042.00');
    await expect(page.getByTestId('practice-omr-preview')).toContainText('0042.00');
    await page.getByTestId('practice-submit-btn').click();
    await expect(page.getByTestId('practice-feedback-banner')).toBeVisible();
    await expect
      .poll(async () => Object.keys((await readProgress(page))?.questionAttempts ?? {}).length)
      .toBe(1);

    // Move to a fresh second OMR numeric question
    const steppers = page.locator('[data-testid^="practice-stepper-"]');
    const total = await steppers.count();
    let secondFound = false;
    for (let i = 0; i < total; i += 1) {
      if (i === firstIdx) {
        continue;
      }
      await steppers.nth(i).click();
      if (await page.getByTestId('practice-omr-preview').isVisible()) {
        secondFound = true;
        break;
      }
    }
    expect(secondFound, 'Expected at least 2 OMR numeric questions in bank').toBe(true);

    // Verify Unicode minus live preview BEFORE submitting (safe even if input locks post-submit)
    const numInput = page.getByTestId('practice-numeric-input');
    const preview = page.getByTestId('practice-numeric-preview');
    await numInput.fill('−3/4');
    await expect(preview.locator('.katex').first()).toBeVisible();
    await assertZeroKatexErrors(preview);
    const minusPreviewText = await preview.innerText();
    expect(minusPreviewText).toContain('3');
    expect(minusPreviewText).toContain('4');

    // Thousands comma normalization & submission on the same fresh question
    await numInput.fill('2,250');
    await expect(page.getByTestId('practice-omr-preview')).toContainText('2250.00');
    await page.getByTestId('practice-submit-btn').click();
    await expect(page.getByTestId('practice-feedback-banner')).toBeVisible();
    await expect
      .poll(async () => Object.keys((await readProgress(page))?.questionAttempts ?? {}).length)
      .toBe(2);
  });

  test('T1-FA09-06 Procedural Practice Drill generator produces fresh problems across topics with step-by-step solutions', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);

    const genBtn = page.getByTestId('practice-procedural-generate-btn');
    await expect(genBtn).toBeVisible();
    await genBtn.click();

    const mainContent = page.locator('#main-content');
    await assertZeroKatexErrors(mainContent);
    const stem1 = (await mainContent.innerText()).trim();
    expect(stem1.length).toBeGreaterThan(20);

    // Regenerate up to 3 times to confirm a distinct procedural instance is produced
    let distinctGenerated = false;
    for (let i = 0; i < 3; i += 1) {
      await genBtn.click();
      const stemNext = (await mainContent.innerText()).trim();
      if (stemNext !== stem1) {
        distinctGenerated = true;
        break;
      }
    }
    expect(distinctGenerated, 'Procedural generator should produce fresh distinct problems').toBe(
      true,
    );

    // Unconditionally locate and open the procedural drill's step-by-step solution
    const procSection = genBtn.locator('xpath=ancestor::*[self::section or self::article][1]');
    const scopedToggle = procSection
      .getByTestId('practice-solution-toggle')
      .or(
        procSection
          .locator('button')
          .filter({ hasText: /เฉลย|วิธีทำ|ดูเฉลย|Mark Scheme/i }),
      )
      .first();
    const fallbackToggle = page
      .getByTestId('practice-solution-toggle')
      .or(
        mainContent
          .locator('button')
          .filter({ hasText: /เฉลย|วิธีทำ|ดูเฉลย|Mark Scheme/i }),
      )
      .last();

    const solToggle = (await scopedToggle.count()) > 0 ? scopedToggle : fallbackToggle;
    await expect(
      solToggle,
      'Procedural drill must expose a visible solution toggle button',
    ).toBeVisible();

    const textBeforeSolution = (await mainContent.innerText()).trim();
    await solToggle.click();

    await expect
      .poll(
        async () => {
          const schemeCount = await page
            .locator('[data-testid="practice-mark-scheme"]:visible')
            .count();
          const grew = (await mainContent.innerText()).trim().length > textBeforeSolution.length + 10;
          return schemeCount > 0 || grew;
        },
        { message: 'Clicking procedural solution toggle must reveal step-by-step solution content' },
      )
      .toBe(true);

    const visibleSchemes = page.locator('[data-testid="practice-mark-scheme"]:visible');
    if ((await visibleSchemes.count()) > 0) {
      const scheme = visibleSchemes.last();
      expect(await scheme.innerText()).toMatch(/ขั้น|วิธีทำ|เฉลย|คำตอบ|คะแนน/);
      await assertZeroKatexErrors(scheme);
    } else {
      const textAfter = (await mainContent.innerText()).trim();
      expect(textAfter.length).toBeGreaterThan(textBeforeSolution.length + 10);
      expect(textAfter).toMatch(/ขั้น|วิธีทำ|เฉลย|คำตอบ|คะแนน/);
      await assertZeroKatexErrors(mainContent);
    }

    // Switch topic to Calculus and generate a Calculus procedural drill
    await setFilterControl(page, 'practice-filter-topic', 'calculus', /แคลคูลัส/);
    await genBtn.click();
    await assertZeroKatexErrors(mainContent);
    expect((await mainContent.innerText()).trim().length).toBeGreaterThan(20);
  });
});

// ============================================================================
// Tier 1 — FA10: Target Test Custom Builder & Timed Mock Exam Simulator (7 tests)
// ============================================================================

test.describe('Tier 1 — FA10: Target Test Builder & Timed Mock Exam Simulator', () => {
  test('T1-FA10-01 Target Test multi-chapter custom builder assembles session and shows per-chapter breakdown on completion', async ({
    page,
  }) => {
    await gotoRoute(page, '/target-test');

    for (const topicId of ALL_MATH1_TOPICS) {
      await setTopicToggle(
        page,
        topicId,
        topicId === 'sets' || topicId === 'statistics',
      );
    }
    await setTargetTestCount(page, 10);
    await page.getByTestId('target-test-start-btn').click();

    await expect(page.getByTestId('practice-question-card')).toBeVisible();
    const steppers = page.locator('[data-testid^="practice-stepper-"]');
    await expect(steppers).toHaveCount(10);

    for (let i = 0; i < 10; i += 1) {
      await getPracticeStepper(page, i).click();
      await expect(page.getByTestId('practice-question-card')).toBeVisible();
      const mcqOpt1 = page.getByTestId('practice-mcq-option-1');
      if ((await mcqOpt1.count()) > 0 && (await mcqOpt1.isVisible())) {
        await mcqOpt1.click();
      } else {
        await page.getByTestId('practice-numeric-input').fill('1');
      }
      const submitBtn = page.getByTestId('practice-submit-btn');
      if (
        (await submitBtn.count()) > 0 &&
        (await submitBtn.isVisible()) &&
        (await submitBtn.isEnabled())
      ) {
        await submitBtn.click();
      }
    }

    const main = page.locator('#main-content');
    const summaryPattern = /สรุปผล|ผลคะแนน|คะแนนรวม|ความแม่นยำ|แยกตามบท|\d+\s*%/;
    const finishBtn = main
      .locator('button')
      .filter({ hasText: /ส่งชุดฝึก|สรุปผล|เสร็จสิ้น|จบชุดฝึก|ดูผลคะแนน|ส่งคำตอบ/ })
      .first();

    if ((await finishBtn.count()) > 0 && (await finishBtn.isVisible())) {
      await finishBtn.click();
      const confirmBtn = page
        .locator('[role="dialog"] button')
        .filter({ hasText: /ยืนยัน|ส่ง/ })
        .first();
      if ((await confirmBtn.count()) > 0 && (await confirmBtn.isVisible())) {
        await confirmBtn.click();
      }
    } else {
      await expect(
        main,
        'Target Test must either show a visible Finish button or auto-transition to completion summary',
      ).toContainText(summaryPattern);
    }

    await expect(main).toContainText(summaryPattern);
    const summaryText = await main.innerText();
    expect(summaryText).toMatch(/เซต/);
    expect(summaryText).toMatch(/สถิติ/);
    await assertNoNaN(main);

    await expect
      .poll(async () => Object.keys((await readProgress(page))?.questionAttempts ?? {}).length)
      .toBeGreaterThanOrEqual(10);
  });

  test('T1-FA10-02 Target Test sparse-filter gracefully adjusts requested count to available bank size', async ({
    page,
  }) => {
    await gotoRoute(page, '/target-test');

    for (const topicId of ALL_MATH1_TOPICS) {
      await setTopicToggle(page, topicId, topicId === 'calculus');
    }

    const countControl = page.getByTestId('target-test-count');
    const tagName = await countControl.evaluate((el) => el.tagName.toUpperCase());
    if (tagName === 'INPUT') {
      await countControl.fill('20');
      await countControl.dispatchEvent('change');
    } else if (tagName === 'SELECT') {
      const vals = await countControl
        .locator('option')
        .evaluateAll((opts) => opts.map((o) => (o as HTMLOptionElement).value));
      const maxVal = vals[vals.length - 1];
      await countControl.selectOption(maxVal);
    } else {
      const pills = countControl.locator('button, [role="radio"]');
      await pills.last().click();
    }

    await page.getByTestId('target-test-start-btn').click();
    await expect(page.getByTestId('practice-question-card')).toBeVisible();
    const steppers = page.locator('[data-testid^="practice-stepper-"]');
    const actualCount = await steppers.count();
    expect(actualCount).toBeGreaterThanOrEqual(1);
    expect(actualCount).toBeLessThanOrEqual(10);
  });

  test('T1-FA10-03 Mock Exam cover screen renders all 4 blueprint presets and ข้อ 0 exam-set selector', async ({
    page,
  }) => {
    await gotoRoute(page, '/mock');

    const presets = page.locator('[data-testid^="mock-preset-"]');
    expect(await presets.count()).toBeGreaterThanOrEqual(4);

    await selectMockPreset(page, /คณิต.*2|15\s*ข้อ/i);
    await selectMockPreset(page, /Mini-Mock|สอบย่อย|10\s*ข้อ/i);
    await selectMockPreset(page, /กำหนดเอง|Custom/i);
    await selectMockPreset(page, /คณิต.*1|30\s*ข้อ/i);

    const coverText = await page.locator('#main-content').innerText();
    expect(coverText).toMatch(/30\s*ข้อ/);
    expect(coverText).toMatch(/90\s*นาที/);
    expect(coverText).toMatch(/100\s*คะแนน/);

    const q0Choice1 = page.getByTestId('mock-q0-choice-1');
    const q0Choice2 = page.getByTestId('mock-q0-choice-2');
    await expect(q0Choice1).toBeVisible();
    await expect(q0Choice2).toBeVisible();

    await q0Choice1.click();
    await q0Choice2.click();
    await expect(page.getByTestId('mock-start-btn')).toBeEnabled();
  });

  test('T1-FA10-04 Starting A-Level Math 1 Full Mock initializes 30 unique navigator items and live 90-minute countdown timer', async ({
    page,
  }) => {
    await gotoRoute(page, '/mock');
    await startMockExam(page, /คณิต.*1|30\s*ข้อ/i, 1);

    const navItems = page.locator('[data-testid^="mock-nav-q-"]');
    await expect(navItems).toHaveCount(30);

    const timer = page.getByTestId('mock-timer');
    const t1Text = await timer.innerText();
    expect(t1Text).toMatch(/(90:00|89:5\d|01:30:00|01:29:5\d)/);
    const t1Sec = parseTimerSeconds(t1Text);

    await expect
      .poll(async () => parseTimerSeconds(await timer.innerText()), { timeout: 3500 })
      .toBeLessThan(t1Sec);

    const store = await readProgress(page);
    const qIds = store?.activeMockExam?.questionIds ?? [];
    expect(qIds).toHaveLength(30);
    expect(new Set(qIds).size).toBe(30);
  });

  test('T1-FA10-05 Mock Exam Pause obscures question content behind mock-pause-overlay and freezes timer until Resume', async ({
    page,
  }) => {
    await gotoRoute(page, '/mock');
    await startMockExam(page, /Mini-Mock|สอบย่อย|10\s*ข้อ/i, 1);

    const card = page.getByTestId('practice-question-card');
    await expect(card).toBeVisible();
    const stemBefore = await card.innerText();

    await page.getByTestId('mock-pause-btn').click();
    const overlay = page.getByTestId('mock-pause-overlay');
    await expect(overlay).toBeVisible();

    const storePaused = await readProgress(page);
    expect(storePaused?.activeMockExam?.paused).toBe(true);
    expect(storePaused?.activeMockExam?.remainingSecAtPause ?? 0).toBeGreaterThan(0);

    // Ensure question card is hidden or obscured while paused
    const cardVisibleWhilePaused = await card.isVisible();
    if (cardVisibleWhilePaused) {
      const overlayBox = await overlay.boundingBox();
      const cardBox = await card.boundingBox();
      expect(overlayBox && cardBox).toBeTruthy();
      expect(overlayBox!.width).toBeGreaterThanOrEqual(cardBox!.width * 0.8);
    }

    await page.getByTestId('mock-resume-btn').click();
    await expect(overlay).not.toBeVisible();
    await expect(card).toBeVisible();
    expect(await card.innerText()).toBe(stemBefore);

    const storeResumed = await readProgress(page);
    expect(storeResumed?.activeMockExam?.paused).toBe(false);
  });

  test('T1-FA10-06 Flagging and 4-state Navigator Grid distinguish Current, Answered, Flagged, and Unanswered items', async ({
    page,
  }) => {
    await gotoRoute(page, '/mock');
    await startMockExam(page, /Mini-Mock|สอบย่อย|10\s*ข้อ/i, 1);

    // Q1 (index 0): answer
    const q1Mcq = page.getByTestId('practice-mcq-option-1');
    if ((await q1Mcq.count()) > 0 && (await q1Mcq.isVisible())) {
      await q1Mcq.click();
    } else {
      await page.getByTestId('practice-numeric-input').fill('1');
    }

    // Q2 (index 1): flag without answering
    await getMockNavItem(page, 1).click();
    await page.getByTestId('mock-flag-btn').click();

    // Q3 (index 2): current unanswered
    await getMockNavItem(page, 2).click();

    const store = await readProgress(page);
    const active = store?.activeMockExam;
    expect(active).toBeTruthy();
    expect(Object.keys(active!.answers).length).toBeGreaterThanOrEqual(1);
    expect(active!.flaggedIds).toContain(active!.questionIds[1]);

    const getNavDescriptor = async (idx: number) => {
      const btn = getMockNavItem(page, idx);
      await expect(btn).toBeVisible();
      return btn.evaluate((el) => {
        const rawLabel = el.getAttribute('aria-label') ?? '';
        // Strip all numerals so question numbers ("ข้อ 1".."ข้อ 4") CANNOT fake 4 distinct states
        const normalizedLabel = rawLabel.replace(/\d+/g, '#').replace(/\s+/g, ' ').trim();
        const state = el.getAttribute('data-state') ?? '';
        const dataAnswered = el.getAttribute('data-answered') ?? '';
        const dataFlagged = el.getAttribute('data-flagged') ?? '';
        const dataCurrent = el.getAttribute('data-current') ?? '';
        const current = el.getAttribute('aria-current') ?? '';
        const cls = (typeof el.className === 'string' ? el.className : '')
          .split(/\s+/)
          .filter(Boolean)
          .sort()
          .join(' ');
        const svgCount = el.querySelectorAll('svg').length;
        const sig = JSON.stringify({
          state,
          dataAnswered,
          dataFlagged,
          dataCurrent,
          current,
          normalizedLabel,
          cls,
          svgCount,
        });
        return {
          sig,
          current,
          dataCurrent,
          combined: `${state} ${dataAnswered} ${dataFlagged} ${dataCurrent} ${current} ${normalizedLabel} ${cls}`,
        };
      });
    };

    const [d0, d1, d2, d3] = await Promise.all([
      getNavDescriptor(0),
      getNavDescriptor(1),
      getNavDescriptor(2),
      getNavDescriptor(3),
    ]);

    expect(
      new Set([d0.sig, d1.sig, d2.sig, d3.sig]).size,
      `4-state Navigator Grid must distinguish Answered, Flagged, Current, and Unanswered semantically:\nQ1=${d0.sig}\nQ2=${d1.sig}\nQ3=${d2.sig}\nQ4=${d3.sig}`,
    ).toBe(4);

    const q3IsCurrent =
      d2.current === 'step' ||
      d2.current === 'true' ||
      d2.current === 'page' ||
      d2.dataCurrent === 'true' ||
      /current|active|กำลังทำ|ปัจจุบัน/i.test(d2.combined);
    expect(q3IsCurrent, `Expected Q3 to reflect Current state, got: ${d2.combined}`).toBe(true);
    expect(d3.current, 'Unanswered Q4 must not carry aria-current').toBe('');
  });

  test('T1-FA10-07 Submit Confirmation modal displays summary counts and confirmation produces Post-Exam Diagnostic report', async ({
    page,
  }) => {
    await gotoRoute(page, '/mock');
    await startMockExam(page, /Mini-Mock|สอบย่อย|10\s*ข้อ/i, 1);

    const q1Mcq = page.getByTestId('practice-mcq-option-1');
    if ((await q1Mcq.count()) > 0 && (await q1Mcq.isVisible())) {
      await q1Mcq.click();
    } else {
      await page.getByTestId('practice-numeric-input').fill('1');
    }

    await getMockNavItem(page, 1).click();
    await page.getByTestId('mock-flag-btn').click();

    await page.getByTestId('mock-submit-btn').click();
    const dialog = page.locator('[role="dialog"]').first();
    await expect(dialog).toBeVisible();
    const dialogText = await dialog.innerText();
    expect(dialogText).toContain('1');
    expect(dialogText).toContain('9');

    await page.getByTestId('mock-confirm-submit-btn').click();
    await expect(page.getByTestId('mock-result-score')).toBeVisible();
    await expect(page.getByTestId('mock-result-topic-breakdown')).toBeVisible();
    await assertNoNaN(page.getByTestId('mock-result-score'));
    await assertNoNaN(page.getByTestId('mock-result-topic-breakdown'));

    const store = await readProgress(page);
    expect(store?.activeMockExam).toBeNull();
    expect(store?.mockExamHistory).toHaveLength(1);
  });
});

// ============================================================================
// Tier 1 — FA11: Spaced-Confidence KaTeX Formula Flashcards (6 tests)
// ============================================================================

test.describe('Tier 1 — FA11: Spaced-Confidence KaTeX Formula Flashcards', () => {
  test('T1-FA11-01 Flashcard flip renders Thai prompt & KaTeX on both front and back faces', async ({
    page,
  }) => {
    await gotoRoute(page, '/flashcards');

    const card = page.getByTestId('flashcard-card');
    await expect(card).toBeVisible();
    const frontSnap = await captureFlashcardSnapshot(page);
    expect(frontSnap.visibleFaceText.length).toBeGreaterThan(3);
    await assertZeroKatexErrors(card);

    await page.getByTestId('flashcard-flip-btn').click();
    const backSnap = await assertFlashcardFlipped(page, frontSnap);
    expect(await card.locator('.katex').count()).toBeGreaterThanOrEqual(1);
    await assertZeroKatexErrors(card);

    await page.getByTestId('flashcard-flip-btn').click();
    await assertFlashcardReturnedToFront(page, frontSnap, backSnap);
  });

  test('T1-FA11-02 3-tier confidence rating persists rating and reviewCount across reload', async ({
    page,
  }) => {
    await gotoRoute(page, '/flashcards');

    await flipAndRateFlashcard(page, 'mastered');
    await flipAndRateFlashcard(page, 'unsure');
    await flipAndRateFlashcard(page, 'review', { advanceToNext: false });

    let store = await readProgress(page);
    const records = Object.values(store?.flashcardProgress ?? {});
    expect(records).toHaveLength(3);
    expect(records.map((r) => r.rating).sort()).toEqual(['mastered', 'review', 'unsure']);
    for (const r of records) {
      expect(r.reviewCount).toBeGreaterThanOrEqual(1);
      expect(r.lastReviewedAt.length).toBeGreaterThan(10);
    }

    await page.reload({ waitUntil: 'domcontentloaded' });
    store = await readProgress(page);
    expect(Object.values(store?.flashcardProgress ?? {})).toHaveLength(3);
  });

  test('T1-FA11-03 Topic filter and Rating filter accurately scope the flashcard deck', async ({
    page,
  }) => {
    await gotoRoute(page, '/flashcards');

    await setFilterControl(page, 'flashcard-filter-topic', 'trig', /ตรีโกณ/);
    await expect(page.locator('#main-content')).toContainText(
      /\b1\s*\/\s*9\b|\b9\s*(?:ใบ|การ์ด|ข้อ)/,
    );

    // Rate 2 cards review, 1 card mastered
    await flipAndRateFlashcard(page, 'review');
    await flipAndRateFlashcard(page, 'review');
    await flipAndRateFlashcard(page, 'mastered', { advanceToNext: false });

    await setFilterControl(page, 'flashcard-filter-rating', 'review', /ต้องทบทวน/);
    await expect(page.locator('#main-content')).toContainText(
      /\b1\s*\/\s*2\b|\b2\s*(?:ใบ|การ์ด|ข้อ)/,
    );
  });

  test('T1-FA11-04 Shuffle button reorders deck while preserving exact card count and zero errors', async ({
    page,
  }) => {
    await gotoRoute(page, '/flashcards');
    await setFilterControl(page, 'flashcard-filter-topic', 'sets', /เซต/);
    await expect(page.locator('#main-content')).toContainText(
      /\b1\s*\/\s*9\b|\b9\s*(?:ใบ|การ์ด|ข้อ)/,
    );

    await blurActiveElement(page);

    const card = page.getByTestId('flashcard-card');
    const captureFirstFour = async (): Promise<string[]> => {
      const seq: string[] = [];
      for (let i = 0; i < 4; i += 1) {
        seq.push((await card.innerText()).trim());
        await page.keyboard.press('ArrowRight');
      }
      return seq;
    };

    const beforeSeq = await captureFirstFour();
    expect(
      new Set(beforeSeq).size,
      'ArrowRight must navigate across 4 distinct cards before testing Shuffle',
    ).toBe(4);

    let changed = false;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      await page.getByTestId('flashcard-shuffle-btn').click();
      await blurActiveElement(page);
      const afterSeq = await captureFirstFour();
      expect(new Set(afterSeq).size).toBe(4);
      if (JSON.stringify(afterSeq) !== JSON.stringify(beforeSeq)) {
        changed = true;
        break;
      }
    }

    expect(changed, 'Shuffling 9 cards should reorder sequence within 3 attempts').toBe(true);
    await expect(page.locator('#main-content')).toContainText(
      /\b[1-9]\s*\/\s*9\b|\b9\s*(?:ใบ|การ์ด|ข้อ)/,
    );
    await assertZeroKatexErrors(card);
  });

  test('T1-FA11-05 Full keyboard shortcuts (Space, 1, 2, 3, ArrowLeft, ArrowRight) drive flashcard session', async ({
    page,
  }) => {
    await gotoRoute(page, '/flashcards');
    await setFilterControl(page, 'flashcard-filter-topic', 'calculus', /แคลคูลัส/);

    const card = page.getByTestId('flashcard-card');
    await blurActiveElement(page);

    await flipAndRateFlashcard(page, 'mastered', { useKeyboard: true });
    await flipAndRateFlashcard(page, 'unsure', { useKeyboard: true });
    await flipAndRateFlashcard(page, 'review', { useKeyboard: true });

    const store = await readProgress(page);
    const ratings = Object.values(store?.flashcardProgress ?? {}).map((r) => r.rating);
    expect(ratings).toContain('mastered');
    expect(ratings).toContain('unsure');
    expect(ratings).toContain('review');

    const currentFront = (await card.innerText()).trim();
    await page.keyboard.press('ArrowLeft');
    await expect
      .poll(async () => (await card.innerText()).trim())
      .not.toBe(currentFront);

    await page.keyboard.press('ArrowRight');
    await expect
      .poll(async () => (await card.innerText()).trim())
      .toBe(currentFront);
  });

  test('T1-FA11-06 Weak-card re-study loop (flashcard-restudy-weak-btn) isolates only review/unsure cards', async ({
    page,
  }) => {
    await gotoRoute(page, '/flashcards');
    await setFilterControl(page, 'flashcard-filter-topic', 'sets', /เซต/);

    for (let i = 0; i < 7; i += 1) {
      await flipAndRateFlashcard(page, 'mastered');
    }
    await flipAndRateFlashcard(page, 'unsure');
    await flipAndRateFlashcard(page, 'review', { advanceToNext: false });

    const restudyBtn = page.getByTestId('flashcard-restudy-weak-btn');
    await expect(restudyBtn).toBeVisible();
    await expect(restudyBtn).toBeEnabled();
    await restudyBtn.click();

    await expect(page.locator('#main-content')).toContainText(
      /\b1\s*\/\s*2\b|\b2\s*(?:ใบ|การ์ด|ข้อ)/,
    );
    await expect(page.getByTestId('flashcard-card')).toBeVisible();
  });
});
