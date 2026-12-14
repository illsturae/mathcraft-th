import {
  ALL_MATH1_TOPICS,
  MATH2_EXCLUDED_TOPICS,
  MATH2_INCLUDED_TOPICS,
  assertSingleH1,
  assertZeroKatexErrors,
  expandTopicAndGetSubtopics,
  expect,
  getFormulaCardRootIds,
  getHashPath,
  getMcqConceptCheckRootIds,
  gotoRoute,
  openFirstSubtopicOfTopic,
  readProgress,
  setRangeValue,
  solveConceptCheck,
  test,
} from '../fixtures/app';
import {
  expectNumericClose,
  gotoLab,
  readNormalizedText,
} from '../fixtures/labHelpers';
import {
  activateFormulaTab,
  assertTrafficLightStatus,
  completeTargetTestSession,
  flipAndRateFlashcard,
  getActiveBookmarksPanel,
  getMockNavItem,
  getPracticeStepper,
  isTopicToggleChecked,
  readDownloadText,
  readFilterOptionLabels,
  setFilterControl,
  setTargetTestCount,
  solveCurrentMcq,
  startMockExam,
} from '../fixtures/practiceHelpers';

// ============================================================================
// Tier 3 — Cross-Feature Pairwise Interactions (16 tests, >= 12 required)
// ============================================================================

test.describe('Tier 3 — Cross-Feature Pairwise Interactions', () => {
  test('T3-01 Notes <-> Interactive Labs: embedded lab-quadratic works live and matches standalone lab math', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subtopics = await expandTopicAndGetSubtopics(page, 'functions-quadratic');
    const count = await subtopics.count();

    let verifiedEmbedded = false;
    for (let i = 0; i < count; i += 1) {
      await subtopics.nth(i).click();
      await expect(page.locator('[data-testid^="note-subtopic-"]').first()).toBeVisible();

      const embedded = page.locator('[data-testid="lab-quadratic"][data-lab-ready="true"]');
      if ((await embedded.count()) > 0 && (await embedded.isVisible())) {
        const vertexOut = embedded.getByTestId('lab-quadratic-output-vertex');
        const beforeVertex = await readNormalizedText(vertexOut);
        expect(beforeVertex.length).toBeGreaterThan(0);

        await embedded.getByTestId('lab-quadratic-mode-standard').click();
        const isAlreadyDefault = /\(\s*2(?:\.0+)?\s*,\s*-1(?:\.0+)?\s*\)/.test(beforeVertex);
        if (isAlreadyDefault) {
          await setRangeValue(embedded.getByTestId('lab-quadratic-slider-a'), 1);
          await setRangeValue(embedded.getByTestId('lab-quadratic-slider-b'), 2);
          await setRangeValue(embedded.getByTestId('lab-quadratic-slider-c'), 5);
        } else {
          await setRangeValue(embedded.getByTestId('lab-quadratic-slider-a'), 1);
          await setRangeValue(embedded.getByTestId('lab-quadratic-slider-b'), -4);
          await setRangeValue(embedded.getByTestId('lab-quadratic-slider-c'), 3);
        }

        const afterVertex = await readNormalizedText(vertexOut);
        expect(afterVertex.length).toBeGreaterThan(0);
        expect(afterVertex).not.toMatch(/\bNaN\b/);
        expect(afterVertex).not.toBe(beforeVertex);
        await assertZeroKatexErrors(embedded);
        verifiedEmbedded = true;
        break;
      }
    }
    expect(
      verifiedEmbedded,
      'Expected embedded lab-quadratic ([data-lab-ready="true"]) inside functions-quadratic revision notes',
    ).toBe(true);

    // Standalone lab verification
    const labRoot = await gotoLab(page, 'lab-quadratic');
    await page.getByTestId('lab-quadratic-mode-standard').click();
    await setRangeValue(page.getByTestId('lab-quadratic-slider-a'), 1);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-b'), -4);
    await setRangeValue(page.getByTestId('lab-quadratic-slider-c'), 3);

    expect(await readNormalizedText(page.getByTestId('lab-quadratic-output-vertex'))).toMatch(
      /\(\s*2(?:\.0+)?\s*,\s*-1(?:\.0+)?\s*\)/,
    );
    await expectNumericClose(page.getByTestId('lab-quadratic-output-discriminant'), 4, 0.01);
    await assertZeroKatexErrors(labRoot);
  });

  test('T3-02 Notes <-> Topic Practice: clicking topic practice CTA from Trig note opens filtered 10-question Trig bank', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    await openFirstSubtopicOfTopic(page, 'trig');

    const practiceCta = page
      .locator('#main-content a[href*="#/practice"], #main-content button')
      .filter({ hasText: /ฝึกทำโจทย์|คลังโจทย์|ทำโจทย์บทนี้/ })
      .first();
    await expect(practiceCta).toBeVisible();
    await practiceCta.click();

    await expect.poll(async () => getHashPath(page)).toMatch(/^#\/practice\?.*topic=trig/);
    await expect(page.getByTestId('practice-question-card')).toBeVisible();
    const landedHash = await getHashPath(page);
    const stepperCount = await page.locator('[data-testid^="practice-stepper-"]').count();
    if (/subtopic=/.test(landedHash)) {
      expect(stepperCount).toBeGreaterThanOrEqual(1);
      expect(stepperCount).toBeLessThanOrEqual(10);
    } else {
      expect(stepperCount).toBe(10);
    }
  });

  test('T3-03 Practice <-> Mistake Notebook: wrong answer auto-populates mistakes and graduates on resolution', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    const wrongOutcome = await solveCurrentMcq(page, 'wrong');

    await gotoRoute(page, '/mistakes');
    await expect(page.getByTestId('mistakes-list')).toBeVisible();
    const retryBtn = page.getByTestId(`mistakes-retry-${wrongOutcome.questionId}`);
    await expect(retryBtn).toBeVisible();
    await retryBtn.click();

    await expect(
      page.getByTestId('practice-question-card').or(page.getByTestId('practice-mcq-option-1')).first(),
    ).toBeVisible();
    const retried = await solveCurrentMcq(page, 'correct');
    expect(retried.questionId).toBe(wrongOutcome.questionId);

    await expect
      .poll(
        async () => (await readProgress(page))?.mistakeNotebook[wrongOutcome.questionId]?.resolved,
      )
      .toBe(true);

    // Verify status=wrong filter in Practice also reflects the resolved retry
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);
    await setFilterControl(page, 'practice-filter-status', 'wrong', /ทำผิด|ผิด/);
    await expect(page.locator('[data-testid^="practice-stepper-"]')).toHaveCount(0);
  });

  test('T3-04 Practice <-> Strengths & Weaknesses Analytics: 3 correct Calculus MCQs flip topic to green mastery', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'calculus', /แคลคูลัส/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);
    await expect(page.getByTestId('practice-question-card')).toBeVisible();

    for (let i = 0; i < 3; i += 1) {
      await getPracticeStepper(page, i).click();
      await solveCurrentMcq(page, 'correct');
    }

    await gotoRoute(page, '/progress');
    const calcRow = page.getByTestId('progress-topic-row-calculus');
    await expect(calcRow).toBeVisible();
    expect(await calcRow.innerText()).toMatch(/100%|3/);
    await assertTrafficLightStatus(page.getByTestId('progress-traffic-light-calculus'), 'green');
  });

  test('T3-05 Mock Exam <-> Mistake Notebook: missed Mini-Mock items automatically populate Mistake Notebook', async ({
    page,
  }) => {
    await gotoRoute(page, '/mock');
    await startMockExam(page, /Mini-Mock|สอบย่อย|10\s*ข้อ/i, 1);

    const navItems = page.locator('[data-testid^="mock-nav-q-"]');
    const count = await navItems.count();
    for (let i = 0; i < count; i += 1) {
      await navItems.nth(i).click();
      const mcq1 = page.getByTestId('practice-mcq-option-1');
      if ((await mcq1.count()) > 0 && (await mcq1.isVisible())) {
        await mcq1.click();
      } else {
        await page.getByTestId('practice-numeric-input').fill('9998.99');
      }
    }

    await page.getByTestId('mock-submit-btn').click();
    await page.getByTestId('mock-confirm-submit-btn').click();
    await expect(page.getByTestId('mock-result-score')).toBeVisible();

    const store = await readProgress(page);
    const wrongItems =
      store?.mockExamHistory[0]?.items.filter((item) => !item.isCorrect) ?? [];
    expect(wrongItems.length).toBeGreaterThanOrEqual(1);

    await gotoRoute(page, '/mistakes');
    await expect(page.getByTestId('mistakes-list')).toBeVisible();
    expect(await page.locator('[data-testid^="mistakes-retry-"]').count()).toBeGreaterThanOrEqual(
      1,
    );
    expect(Object.keys(store?.mistakeNotebook ?? {}).length).toBeGreaterThanOrEqual(1);
  });

  test('T3-06 Mock Exam <-> Analytics & History: completed Mini-Mock score persists on #/progress across reload', async ({
    page,
  }) => {
    await gotoRoute(page, '/mock');
    await startMockExam(page, /Mini-Mock|สอบย่อย|10\s*ข้อ/i, 1);

    for (let i = 0; i < 3; i += 1) {
      await getMockNavItem(page, i).click();
      const mcq1 = page.getByTestId('practice-mcq-option-1');
      if ((await mcq1.count()) > 0 && (await mcq1.isVisible())) {
        await mcq1.click();
      } else {
        await page.getByTestId('practice-numeric-input').fill('1');
      }
    }

    await page.getByTestId('mock-submit-btn').click();
    await page.getByTestId('mock-confirm-submit-btn').click();
    await expect(page.getByTestId('mock-result-score')).toBeVisible();

    const expectedScore = (await readProgress(page))?.mockExamHistory[0]?.score ?? -1;
    expect(expectedScore).toBeGreaterThanOrEqual(0);

    await gotoRoute(page, '/progress');
    expect(await page.locator('#main-content').innerText()).toContain(String(expectedScore));

    await page.reload({ waitUntil: 'domcontentloaded' });
    expect((await readProgress(page))?.mockExamHistory).toHaveLength(1);
    expect(await page.locator('#main-content').innerText()).toContain(String(expectedScore));
  });

  test('T3-07 Notes <-> Formula Sheet <-> Bookmarks Hub: formula pin/unpin stays synchronized across all 3 views', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subtopics = await expandTopicAndGetSubtopics(page, 'functions-quadratic');
    const subCount = await subtopics.count();

    let pinnedCardId = '';
    let pinnedTitle = '';
    for (let i = 0; i < subCount; i += 1) {
      await subtopics.nth(i).click();
      await expect(page.locator('[data-testid^="note-subtopic-"]').first()).toBeVisible();
      const fIds = await getFormulaCardRootIds(page);
      if (fIds.length > 0) {
        pinnedCardId = fIds[0];
        const card = page.getByTestId(pinnedCardId);
        const heading = card.locator('h3, h4, strong').first();
        if ((await heading.count()) > 0) {
          pinnedTitle = (await heading.innerText()).trim();
        }
        await page.getByTestId(`${pinnedCardId}-pin`).click();
        break;
      }
    }
    expect(pinnedCardId, 'Expected at least 1 formula card in functions-quadratic notes').toBeTruthy();

    // Verify in #/formulas Pinned view
    await gotoRoute(page, '/formulas');
    await activateFormulaTab(page, /ที่ปักหมุด|ปักหมุด/);
    await expect(page.getByTestId(pinnedCardId)).toBeVisible();

    // Verify specific pinned formula inside scoped #/progress Bookmarks Hub Formulas tab
    await gotoRoute(page, '/progress');
    await page.getByTestId('bookmarks-tab-formulas').click();
    const formulasPanel = await getActiveBookmarksPanel(page, 'bookmarks-tab-formulas');
    await expect(formulasPanel).toBeVisible();
    await expect(
      formulasPanel.getByTestId(pinnedCardId).or(formulasPanel.locator('.katex')).first(),
    ).toBeVisible();
    if (pinnedTitle.length >= 4) {
      await expect(formulasPanel).toContainText(pinnedTitle);
    }

    // Unpin on #/formulas and verify complete removal in #/progress Bookmarks Hub
    await gotoRoute(page, '/formulas');
    await activateFormulaTab(page, /ที่ปักหมุด|ปักหมุด/);
    await page.getByTestId(`${pinnedCardId}-pin`).click();
    await expect
      .poll(async () => (await readProgress(page))?.pinnedFormulaIds.length ?? -1)
      .toBe(0);

    await gotoRoute(page, '/progress');
    await page.getByTestId('bookmarks-tab-formulas').click();
    const formulasPanelAfter = await getActiveBookmarksPanel(page, 'bookmarks-tab-formulas');
    await expect(formulasPanelAfter.getByTestId(pinnedCardId)).toHaveCount(0);
    await expect(formulasPanelAfter.locator('.katex')).toHaveCount(0);
    if (pinnedTitle.length >= 4) {
      await expect(formulasPanelAfter).not.toContainText(pinnedTitle);
    }
    await expect(formulasPanelAfter).toContainText(/ยังไม่มี|ว่าง|ไม่พบ|ไม่มีรายการ/);
  });

  test('T3-08 Track Picker <-> Notes / Practice / Flashcards / Mock: Math 2 globally scopes all workspaces', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    await page.getByTestId('track-picker-math2').click();

    await gotoRoute(page, '/notes');
    for (const id of MATH2_INCLUDED_TOPICS) {
      await expect(page.getByTestId(`sidebar-topic-${id}`)).toBeVisible();
    }
    for (const id of MATH2_EXCLUDED_TOPICS) {
      await expect(page.getByTestId(`sidebar-topic-${id}`)).toHaveCount(0);
    }

    await gotoRoute(page, '/practice');
    const practiceTopicText = await readFilterOptionLabels(page, 'practice-filter-topic');
    expect(practiceTopicText).toMatch(/เซต/);
    expect(practiceTopicText).not.toMatch(/แคลคูลัส|ตรีโกณ|ภาคตัดกรวย/);

    await gotoRoute(page, '/flashcards');
    const flashTopicText = await readFilterOptionLabels(page, 'flashcard-filter-topic');
    expect(flashTopicText).toMatch(/เซต/);
    expect(flashTopicText).not.toMatch(/แคลคูลัส|ตรีโกณ|ภาคตัดกรวย/);

    // Verify /mock under Math 2 keeps sidebar scoped and surfaces the Math 2 (15Q / 45m) preset
    await gotoRoute(page, '/mock');
    for (const id of MATH2_EXCLUDED_TOPICS) {
      await expect(page.getByTestId(`sidebar-topic-${id}`)).toHaveCount(0);
    }
    const math2Preset = page
      .locator('[data-testid^="mock-preset-"]')
      .filter({ hasText: /คณิต.*2|15\s*ข้อ/i })
      .first();
    await expect(math2Preset).toBeVisible();

    await page.getByTestId('track-picker-math1').click();
    for (const id of ALL_MATH1_TOPICS) {
      await expect(page.getByTestId(`sidebar-topic-${id}`)).toBeVisible();
    }
  });

  test('T3-09 Global Search (Ctrl+K) <-> Notes & Interactive Labs: bilingual synonyms deep-link cleanly', async ({
    page,
  }) => {
    await gotoRoute(page, '/');

    await page.keyboard.press('Control+k');
    await page.getByTestId('global-search-input').fill('ดิฟ');
    const results = page.getByTestId('global-search-results');
    await expect(results).toContainText(/อนุพันธ์|แคลคูลัส/);
    await results.locator('a, button').first().click();

    await expect.poll(async () => getHashPath(page)).toMatch(/calculus|labs|formulas|practice/);
    await assertSingleH1(page);

    await page.getByTestId('global-search-trigger').click();
    await page.getByTestId('global-search-input').fill('asymptote');
    await expect(results).toContainText(/เส้นกำกับ|ไฮเพอร์โบลา|ภาคตัดกรวย/);
    await results.locator('a, button').first().click();

    await expect.poll(async () => getHashPath(page)).toMatch(/conics|labs|formulas|practice/);
    await assertSingleH1(page);
  });

  test('T3-10 Global Search <-> Formula / Practice / Lab Deep-Link: query ค่ามาตรฐาน jumps cleanly with valid KaTeX', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    await page.getByTestId('global-search-trigger').click();

    await page.getByTestId('global-search-input').fill('ค่ามาตรฐาน');
    const results = page.getByTestId('global-search-results');
    await expect(results).toContainText(/ค่ามาตรฐาน|ปกติมาตรฐาน|Z|สถิติ/i);
    await results.locator('a, button').first().click();

    await expect(page.locator('[role="dialog"][aria-modal="true"]')).toHaveCount(0);
    await expect
      .poll(async () => getHashPath(page))
      .toMatch(/^#\/(?:notes|labs|formulas|practice|flashcards)\b/);
    await expect(page.locator('#main-content')).toContainText(/ค่ามาตรฐาน|ปกติมาตรฐาน|Z|สถิติ/i);
    await assertSingleH1(page);
    await assertZeroKatexErrors(page);
  });

  test('T3-11 Flashcards <-> Persistence & Topic Deep-Link (#/flashcards?topic=sets): ratings survive reload', async ({
    page,
  }) => {
    await gotoRoute(page, '/flashcards?topic=sets');
    await expect(page.locator('#main-content')).toContainText(
      /\b1\s*\/\s*9\b|\b9\s*(?:ใบ|การ์ด|ข้อ)/,
    );

    await flipAndRateFlashcard(page, 'mastered');
    await flipAndRateFlashcard(page, 'review', { advanceToNext: false });

    await gotoRoute(page, '/progress');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await gotoRoute(page, '/flashcards?topic=sets');

    const store = await readProgress(page);
    const records = Object.values(store?.flashcardProgress ?? {});
    expect(records.length).toBeGreaterThanOrEqual(2);
    const ratings = records.map((r) => r.rating);
    expect(ratings).toContain('mastered');
    expect(ratings).toContain('review');
  });

  test('T3-12 Target Test Weak-Topics Shortcut <-> Analytics: weak red topic is auto-selected and remediated', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    // 3 wrong statistics -> red
    await setFilterControl(page, 'practice-filter-topic', 'statistics', /สถิติ/);
    await expect(page.getByTestId('practice-question-card')).toBeVisible();
    for (let i = 0; i < 3; i += 1) {
      await getPracticeStepper(page, i).click();
      await solveCurrentMcq(page, 'wrong');
    }

    // 3 right sets -> green (track Sets IDs to isolate Statistics remediation assertions)
    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);
    await expect(page.getByTestId('practice-question-card')).toBeVisible();
    const setsQIds = new Set<string>();
    for (let i = 0; i < 3; i += 1) {
      await getPracticeStepper(page, i).click();
      const res = await solveCurrentMcq(page, 'correct');
      setsQIds.add(res.questionId);
    }

    const beforeTargetStore = await readProgress(page);
    const beforeStatAttemptSum = Object.entries(beforeTargetStore?.questionAttempts ?? {})
      .filter(([qid]) => !setsQIds.has(qid))
      .reduce((sum, [, rec]) => sum + rec.attempts, 0);

    await gotoRoute(page, '/target-test');
    await page.getByTestId('target-test-weak-btn').click();

    expect(await isTopicToggleChecked(page, 'statistics')).toBe(true);
    expect(await isTopicToggleChecked(page, 'sets')).toBe(false);

    await setTargetTestCount(page, 5);
    await page.getByTestId('target-test-start-btn').click();

    const session = await completeTargetTestSession(page, 5, {
      targetMcq: 'correct',
      numericFill: '1',
    });

    await gotoRoute(page, '/progress');
    const afterStore = await readProgress(page);
    const afterStatAttempts = Object.entries(afterStore?.questionAttempts ?? {})
      .filter(([qid]) => !setsQIds.has(qid))
      .map(([, rec]) => rec);
    const afterStatAttemptSum = afterStatAttempts.reduce((sum, rec) => sum + rec.attempts, 0);
    const afterStatCorrectCount = afterStatAttempts.filter(
      (rec) => rec.lastStatus === 'correct',
    ).length;

    expect(
      afterStatAttemptSum,
      'Target Test must persist all 5 Statistics attempts into questionAttempts',
    ).toBeGreaterThanOrEqual(beforeStatAttemptSum + 5);
    expect(afterStatAttempts.length).toBeGreaterThanOrEqual(5);

    if (session.mode === 'instant') {
      expect(session.solvedMcqCount).toBeGreaterThanOrEqual(3);
      expect(
        afterStatCorrectCount,
        'Instant Target Test remediation must record >= 3 newly correct Statistics questions',
      ).toBeGreaterThanOrEqual(3);
    }

    await expect(page.getByTestId('progress-topic-row-statistics')).toBeVisible();
    await expect(page.getByTestId('progress-traffic-light-statistics')).toBeVisible();
  });

  test('T3-13 JSON Export/Import <-> Full Multi-Feature State: 5-feature state round-trips 100% faithfully', async ({
    page,
  }) => {
    // 1. Complete subtopic
    await gotoRoute(page, '/');
    const subId = await openFirstSubtopicOfTopic(page, 'sets');
    await page.getByTestId('note-complete-btn').click();

    // 2. Pin formula
    await gotoRoute(page, '/formulas');
    const fIds = await getFormulaCardRootIds(page);
    await page.getByTestId(`${fIds[0]}-pin`).click();
    const pinnedSlug = fIds[0].replace(/^formula-card-/, '');

    // 3 & 4. Bookmark & answer practice question wrong (creating Mistake entry)
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);
    await page.getByTestId('practice-bookmark-btn').click();
    const wrongOutcome = await solveCurrentMcq(page, 'wrong');
    expect((await readProgress(page))?.bookmarkedQuestions.length ?? 0).toBeGreaterThanOrEqual(1);

    // 5. Rate flashcard
    await gotoRoute(page, '/flashcards');
    await flipAndRateFlashcard(page, 'mastered', { advanceToNext: false });

    const snapshotBefore = await readProgress(page);

    // Export JSON
    await gotoRoute(page, '/progress');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('progress-export-btn').click(),
    ]);
    const backupJson = await readDownloadText(download);

    // Reset all progress
    await page.getByTestId('progress-reset-btn').click();
    await page.getByTestId('progress-reset-confirm-btn').click();
    await expect
      .poll(async () => (await readProgress(page))?.completedSubtopics.length ?? -1)
      .toBe(0);

    // Re-import JSON backup (race-free dialog / direct apply poll)
    await page.getByTestId('progress-import-input').setInputFiles({
      name: 'full-state-backup.json',
      mimeType: 'application/json',
      buffer: Buffer.from(backupJson, 'utf8'),
    });

    const importDialog = page.locator('[role="dialog"]').first();
    await expect
      .poll(async () => {
        if (await importDialog.isVisible()) return 'dialog';
        if ((await readProgress(page))?.completedSubtopics.includes(subId)) return 'applied';
        return 'pending';
      })
      .not.toBe('pending');

    if (await importDialog.isVisible()) {
      const confirmImport = importDialog
        .locator('button')
        .filter({ hasText: /แทนที่|นำเข้า|ยืนยัน|Replace|Import/i })
        .first();
      await expect(confirmImport).toBeVisible();
      await confirmImport.click();
    }

    await expect
      .poll(async () => (await readProgress(page))?.completedSubtopics.includes(subId))
      .toBe(true);

    const restored = await readProgress(page);
    expect(restored?.completedSubtopics).toContain(subId);
    expect(restored?.pinnedFormulaIds).toContain(pinnedSlug);
    expect(restored?.bookmarkedQuestions).toEqual(snapshotBefore?.bookmarkedQuestions);
    expect(restored?.mistakeNotebook[wrongOutcome.questionId]).toBeTruthy();
    expect(Object.keys(restored?.flashcardProgress ?? {})).toEqual(
      Object.keys(snapshotBefore?.flashcardProgress ?? {}),
    );
    expect(Object.keys(restored?.questionAttempts ?? {})).toEqual(
      Object.keys(snapshotBefore?.questionAttempts ?? {}),
    );
  });

  test('T3-14 Practice Bookmarking <-> Status Filter & Bookmarks Hub stay synchronized on add and remove', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await expect(page.getByTestId('practice-question-card')).toBeVisible();

    await getPracticeStepper(page, 0).click();
    await page.getByTestId('practice-bookmark-btn').click();

    await getPracticeStepper(page, 1).click();
    await page.getByTestId('practice-bookmark-btn').click();

    await setFilterControl(page, 'practice-filter-status', 'bookmarked', /บุ๊กมาร์ก|บันทึก/);
    await expect(page.locator('[data-testid^="practice-stepper-"]')).toHaveCount(2);

    await gotoRoute(page, '/progress');
    await page.getByTestId('bookmarks-tab-questions').click();
    const questionsPanel = await getActiveBookmarksPanel(page, 'bookmarks-tab-questions');
    await expect(questionsPanel).toBeVisible();
    expect((await readProgress(page))?.bookmarkedQuestions).toHaveLength(2);
    const renderedQuestionLinks = questionsPanel.locator(
      'a[href*="#/practice"], li, article, button:not([role="tab"]), [data-testid^="bookmark-question-"]',
    );
    expect(await renderedQuestionLinks.count()).toBeGreaterThanOrEqual(2);
    await expect(questionsPanel).not.toContainText(/ยังไม่มี|ว่าง|ไม่มีรายการ/);

    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-status', 'bookmarked', /บุ๊กมาร์ก|บันทึก/);
    await getPracticeStepper(page, 0).click();
    await page.getByTestId('practice-bookmark-btn').click();

    await expect(page.locator('[data-testid^="practice-stepper-"]')).toHaveCount(1);
    expect((await readProgress(page))?.bookmarkedQuestions).toHaveLength(1);
  });

  test('T3-15 Note Completion & Inline Concept Check <-> Sidebar & Analytics persist together', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subtopics = await expandTopicAndGetSubtopics(page, 'sets');
    const count = await subtopics.count();

    let subId = '';
    let checkRootId = '';
    for (let i = 0; i < count; i += 1) {
      await subtopics.nth(i).click();
      const noteRoot = page.locator('[data-testid^="note-subtopic-"]').first();
      await expect(noteRoot).toBeVisible();
      const mcqChecks = await getMcqConceptCheckRootIds(page);
      if (mcqChecks.length > 0) {
        subId = ((await noteRoot.getAttribute('data-testid')) ?? '').replace(
          /^note-subtopic-/,
          '',
        );
        checkRootId = mcqChecks[0];
        break;
      }
    }
    expect(checkRootId).toBeTruthy();

    const solvedId = await solveConceptCheck(page, checkRootId);
    await page.getByTestId('note-complete-btn').click();

    await gotoRoute(page, '/progress');
    await page.reload({ waitUntil: 'domcontentloaded' });

    const store = await readProgress(page);
    expect(store?.completedSubtopics).toContain(subId);
    expect(store?.conceptCheckSolved).toContain(solvedId);
    await expect(page.getByTestId('progress-topic-row-sets')).toBeVisible();
  });

  test('T3-16 Mistake Notebook -> Revision Note Remediation -> Resolve Loop preserves both records cleanly', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'conics', /ภาคตัดกรวย/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);
    const wrongOutcome = await solveCurrentMcq(page, 'wrong');

    await gotoRoute(page, '/mistakes');
    await expect(page.getByTestId(`mistakes-retry-${wrongOutcome.questionId}`)).toBeVisible();

    const conicsSubId = await openFirstSubtopicOfTopic(page, 'conics');
    await page.getByTestId('note-complete-btn').click();

    await gotoRoute(page, '/mistakes');
    await page.getByTestId(`mistakes-resolve-${wrongOutcome.questionId}`).click();

    await page.reload({ waitUntil: 'domcontentloaded' });
    const store = await readProgress(page);
    expect(store?.completedSubtopics).toContain(conicsSubId);
    expect(store?.mistakeNotebook[wrongOutcome.questionId]?.resolved).toBe(true);
  });
});
