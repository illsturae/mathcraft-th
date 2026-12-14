import {
  MATH2_EXCLUDED_TOPICS,
  MATH2_INCLUDED_TOPICS,
  assertNoHorizontalOverflow,
  assertNoNaN,
  assertSingleH1,
  assertZeroKatexErrors,
  enableStrictOffline,
  expandTopicAndGetSubtopics,
  expect,
  getFormulaCardRootIds,
  getHashPath,
  getMcqConceptCheckRootIds,
  getWorkedExampleRootIds,
  gotoRoute,
  openFirstSubtopicOfTopic,
  readCorruptBackup,
  readProgress,
  seedCorruptProgress,
  setRangeValue,
  solveConceptCheck,
  test,
} from '../fixtures/app';
import {
  assertSvgIntegrity,
  expectNumericClose,
  gotoLab,
  selectByValueOrLabel,
} from '../fixtures/labHelpers';
import {
  activateFormulaTab,
  assertTrafficLightStatus,
  blurActiveElement,
  completeTargetTestSession,
  findQuestionMatching,
  flipAndRateFlashcard,
  getMockNavItem,
  getPracticeStepper,
  isTopicToggleChecked,
  parseTimerSeconds,
  readDownloadText,
  setFilterControl,
  setTargetTestCount,
  solveCurrentMcq,
  startMockExam,
} from '../fixtures/practiceHelpers';

// ============================================================================
// Tier 4 — Real-World End-to-End Thai Student Workflows (6 Full Journeys)
// ============================================================================

test.describe('Tier 4 — Real-World Thai Student End-to-End Scenarios', () => {
  test('T4-S01 DEK70 Full Calculus Mastery Loop (A-Level Math 1)', async ({ page }) => {
    // 1. Track & Topic Tree -> Calculus Revision Notes
    await gotoRoute(page, '/');
    await page.getByTestId('track-picker-math1').click();
    const calcSubs = await expandTopicAndGetSubtopics(page, 'calculus');
    const calcSubCount = await calcSubs.count();
    expect(calcSubCount, 'Expected >= 3 Calculus subtopics in sidebar').toBeGreaterThanOrEqual(3);

    await calcSubs.first().click();
    const firstNoteRoot = page.locator('[data-testid^="note-subtopic-"]').first();
    await expect(firstNoteRoot).toBeVisible();
    const calcSubId = ((await firstNoteRoot.getAttribute('data-testid')) ?? '').replace(
      /^note-subtopic-/,
      '',
    );
    expect(calcSubId).toBeTruthy();

    // 2. Revision Note pedagogy: single <h1>, HashRouter-safe ToC, Worked Example, Concept Check (UNCONDITIONAL)
    await assertSingleH1(page);
    await assertZeroKatexErrors(page);

    const tocButtons = page.locator('[data-testid^="note-toc-btn-"]');
    expect(
      await tocButtons.count(),
      'Calculus revision note must render >= 1 button-based ToC jump control',
    ).toBeGreaterThanOrEqual(1);
    const hashBeforeToc = await getHashPath(page);
    await tocButtons.first().click();
    expect(await getHashPath(page)).toBe(hashBeforeToc);

    let completedWorkedExample = false;
    let completedConceptCheck = false;
    for (let i = 0; i < calcSubCount; i += 1) {
      if (i > 0) {
        await calcSubs.nth(i).click();
        await expect(page.locator('[data-testid^="note-subtopic-"]').first()).toBeVisible();
      }
      if (!completedWorkedExample) {
        const exIds = await getWorkedExampleRootIds(page);
        if (exIds.length > 0) {
          const exRoot = page.getByTestId(exIds[0]);
          await expect(exRoot).toBeVisible();
          await page.getByTestId(`${exIds[0]}-next`).click();
          await page.getByTestId(`${exIds[0]}-reveal-all`).click();
          await assertZeroKatexErrors(exRoot);
          completedWorkedExample = true;
        }
      }
      if (!completedConceptCheck) {
        const mcqCheckIds = await getMcqConceptCheckRootIds(page);
        if (mcqCheckIds.length > 0) {
          await solveConceptCheck(page, mcqCheckIds[0]);
          completedConceptCheck = true;
        }
      }
      if (completedWorkedExample && completedConceptCheck) {
        break;
      }
    }
    expect(completedWorkedExample, 'Must complete >= 1 Worked Example in Calculus notes').toBe(
      true,
    );
    expect(
      completedConceptCheck,
      'Must complete >= 1 Inline Concept Check in Calculus notes',
    ).toBe(true);

    // 3. Interactive Calculus Lab: Derivative convergence & Integral Riemann accuracy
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
    await expectNumericClose(page.getByTestId('lab-calculus-output-slope-secant'), 12.25, 0.02);

    const hSlider = page.getByTestId('lab-calculus-h-slider');
    const quick001 = labRoot.locator('button').filter({ hasText: /0\.01/ }).first();
    if ((await quick001.count()) > 0 && (await quick001.isVisible())) {
      await quick001.click();
      await expectNumericClose(page.getByTestId('lab-calculus-output-slope-secant'), 9.0601, 0.02);
    } else {
      await setRangeValue(hSlider, 0.05, 0.02);
      const secVal = await expectNumericClose(
        page.getByTestId('lab-calculus-output-slope-secant'),
        9.3025,
        0.3,
      );
      expect(Math.abs(secVal - 9)).toBeLessThan(0.5);
    }

    await page.getByTestId('lab-calculus-tab-integral').click();
    await selectByValueOrLabel(
      page.getByTestId('lab-calculus-fn-select'),
      'quadratic',
      /x\^?2|x²|quadratic|กำลังสอง/i,
    );
    await setRangeValue(page.getByTestId('lab-calculus-a-slider'), 0);
    await setRangeValue(page.getByTestId('lab-calculus-b-slider'), 3);
    await setRangeValue(page.getByTestId('lab-calculus-n-slider'), 50);
    await selectByValueOrLabel(
      page.getByTestId('lab-calculus-rule-select'),
      'midpoint',
      /กึ่งกลาง|midpoint/i,
    );
    await expectNumericClose(page.getByTestId('lab-calculus-output-exact-integral'), 9, 0.01);
    await expectNumericClose(page.getByTestId('lab-calculus-output-riemann'), 9, 0.02);
    await assertSvgIntegrity(labRoot);

    // 4. Mark Calculus Note Complete & Practice Calculus (3 MCQ + Numeric OMR preview)
    await gotoRoute(page, `/notes/calculus/${calcSubId}`);
    await page.getByTestId('note-complete-btn').click();
    await expect(page.getByTestId('note-complete-btn')).toHaveAttribute('aria-pressed', 'true');

    await gotoRoute(page, '/practice?topic=calculus');
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);
    await expect(page.getByTestId('practice-question-card')).toBeVisible();
    for (let i = 0; i < 3; i += 1) {
      await getPracticeStepper(page, i).click();
      await solveCurrentMcq(page, 'correct');
    }

    await setFilterControl(page, 'practice-filter-type', 'numeric_fill', /ระบายตัวเลข|เติมคำ/);
    await expect(page.getByTestId('practice-question-card')).toBeVisible();
    await findQuestionMatching(
      page,
      async () => {
        const omr = page.getByTestId('practice-omr-preview');
        return (await omr.count()) > 0 && (await omr.isVisible());
      },
      'Calculus numeric question with 6-column OMR preview',
    );
    await page.getByTestId('practice-numeric-input').fill('0025.00');
    const numPreview = page.getByTestId('practice-numeric-preview');
    await expect(numPreview).toBeVisible();
    await assertZeroKatexErrors(numPreview);
    await expect(page.getByTestId('practice-omr-preview')).toContainText('0025.00');

    // 5. Analytics Verification Across Reload
    await gotoRoute(page, '/progress');
    await assertTrafficLightStatus(page.getByTestId('progress-traffic-light-calculus'), 'green');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await assertTrafficLightStatus(page.getByTestId('progress-traffic-light-calculus'), 'green');
    expect((await readProgress(page))?.completedSubtopics).toContain(calcSubId);
  });

  test('T4-S02 A-Level Math 2 Core Student Study & Track Scoping Journey', async ({ page }) => {
    // 1. Switch to A-Level Math 2 (62)
    await gotoRoute(page, '/');
    await page.getByTestId('track-picker-math2').click();

    // 2. Strict Math 2 chapter scoping
    await gotoRoute(page, '/notes');
    for (const id of MATH2_INCLUDED_TOPICS) {
      await expect(page.getByTestId(`sidebar-topic-${id}`)).toBeVisible();
    }
    for (const id of MATH2_EXCLUDED_TOPICS) {
      await expect(page.getByTestId(`sidebar-topic-${id}`)).toHaveCount(0);
    }

    // 3. Venn Lab TCAS68 Q29 Inclusion-Exclusion verification
    const setsLab = await gotoLab(page, 'lab-sets');
    await page.getByTestId('lab-sets-mode-3').click();
    const counts: Record<string, string> = {
      '000': '0',
      '001': '2',
      '010': '0',
      '011': '17',
      '100': '0',
      '101': '11',
      '110': '0',
      '111': '10',
    };
    for (const [bits, val] of Object.entries(counts)) {
      await page.getByTestId(`lab-sets-count-${bits}`).fill(val);
    }
    await page.getByTestId('lab-sets-expr-input').fill('A - (B ∪ C)');
    await expectNumericClose(page.getByTestId('lab-sets-output-cardinality'), 2, 0.01);
    await assertNoNaN(page.getByTestId('lab-sets-output-inclusion-exclusion'));
    await assertSvgIntegrity(setsLab);

    // 4. Sets Revision Note + Formula Pin + Sets Flashcards
    const setsSubId = await openFirstSubtopicOfTopic(page, 'sets');
    await page.getByTestId('note-complete-btn').click();
    const noteFormulas = await getFormulaCardRootIds(page);
    if (noteFormulas.length > 0) {
      await page.getByTestId(`${noteFormulas[0]}-pin`).click();
    } else {
      await gotoRoute(page, '/formulas');
      const allFormulas = await getFormulaCardRootIds(page);
      await page.getByTestId(`${allFormulas[0]}-pin`).click();
    }

    await gotoRoute(page, '/flashcards?topic=sets');
    await flipAndRateFlashcard(page, 'mastered');
    await flipAndRateFlashcard(page, 'unsure');
    await flipAndRateFlashcard(page, 'review', { advanceToNext: false });

    // 5. Math 2 Mock Exam (15Q / 45m) & Reload Persistence
    await gotoRoute(page, '/mock');
    await startMockExam(page, /คณิต.*2|15\s*ข้อ/i, 2);
    await expect(page.locator('[data-testid^="mock-nav-q-"]')).toHaveCount(15);

    for (let i = 0; i < 3; i += 1) {
      await getMockNavItem(page, i).click();
      const mcq1 = page.getByTestId('practice-mcq-option-1');
      if ((await mcq1.count()) > 0 && (await mcq1.isVisible())) {
        await mcq1.click();
      } else {
        await page.getByTestId('practice-numeric-input').fill('2');
      }
    }

    await page.getByTestId('mock-submit-btn').click();
    await page.getByTestId('mock-confirm-submit-btn').click();
    await expect(page.getByTestId('mock-result-score')).toBeVisible();
    await expect(page.getByTestId('mock-result-topic-breakdown')).toBeVisible();

    await page.reload({ waitUntil: 'domcontentloaded' });
    const store = await readProgress(page);
    expect(store?.activeTrack).toBe('a-level-math2');
    expect(store?.completedSubtopics).toContain(setsSubId);
    expect(store?.pinnedFormulaIds.length ?? 0).toBeGreaterThanOrEqual(1);
    expect(Object.keys(store?.flashcardProgress ?? {})).toHaveLength(3);
    expect(store?.mockExamHistory).toHaveLength(1);
  });

  test('T4-S03 Weak-Topic Diagnosis -> Mistake Notebook Graduation -> Target Test Remediation', async ({
    page,
  }) => {
    // 1. Trigger weak Statistics state (3 wrong MCQs)
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'statistics', /สถิติ/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    await expect(page.getByTestId('practice-question-card')).toBeVisible();
    const wrongQIds: string[] = [];
    for (let i = 0; i < 3; i += 1) {
      await getPracticeStepper(page, i).click();
      const outcome = await solveCurrentMcq(page, 'wrong');
      wrongQIds.push(outcome.questionId);
    }

    // 2. Verify Red Diagnosis on Analytics
    await gotoRoute(page, '/progress');
    await assertTrafficLightStatus(page.getByTestId('progress-traffic-light-statistics'), 'red');

    // 3. Mistake Notebook Inline/Focused Retry & Automatic Graduation (leaves 1/3 = 33.3% red)
    await gotoRoute(page, '/mistakes');
    await expect(page.locator('[data-testid^="mistakes-retry-"]')).toHaveCount(3);
    await page.getByTestId(`mistakes-retry-${wrongQIds[0]}`).click();

    await expect(
      page.getByTestId('practice-question-card').or(page.getByTestId('practice-mcq-option-1')).first(),
    ).toBeVisible();
    const retried = await solveCurrentMcq(page, 'correct');
    expect(retried.questionId).toBe(wrongQIds[0]);

    await expect
      .poll(async () => {
        const mb = (await readProgress(page))?.mistakeNotebook ?? {};
        return Object.values(mb).filter((m) => !m.resolved).length;
      })
      .toBe(2);
    expect((await readProgress(page))?.mistakeNotebook[wrongQIds[0]]?.resolved).toBe(true);

    const beforeTargetStore = await readProgress(page);
    const beforeAttemptSum = Object.values(beforeTargetStore?.questionAttempts ?? {}).reduce(
      (sum, rec) => sum + rec.attempts,
      0,
    );

    // 4. 1-Click Weak-Topic Target Test Remediation (supports both instant & deferred marking)
    await gotoRoute(page, '/target-test');
    await page.getByTestId('target-test-weak-btn').click();
    expect(await isTopicToggleChecked(page, 'statistics')).toBe(true);

    await setTargetTestCount(page, 5);
    await page.getByTestId('target-test-start-btn').click();

    const session = await completeTargetTestSession(page, 5, {
      targetMcq: 'correct',
      numericFill: '1',
    });

    await gotoRoute(page, '/progress');
    const afterStore = await readProgress(page);
    const allAttempts = Object.values(afterStore?.questionAttempts ?? {});
    const afterAttemptSum = allAttempts.reduce((sum, rec) => sum + rec.attempts, 0);
    expect(afterAttemptSum).toBeGreaterThanOrEqual(beforeAttemptSum + 5);
    expect(allAttempts.length).toBeGreaterThanOrEqual(5);

    if (session.mode === 'instant') {
      const correctAttempts = allAttempts.filter((a) => a.lastStatus === 'correct');
      expect(correctAttempts.length).toBeGreaterThanOrEqual(3);
    }
    await expect(page.getByTestId('progress-topic-row-statistics')).toBeVisible();
  });

  test('T4-S04 Full Timed Mock Exam Experience (ข้อ 0, Pause, Flagging, Reload Resume & Diagnostics)', async ({
    page,
  }) => {
    // 1. Cover setup: Mini-Mock + ข้อ 0 choice 1
    await gotoRoute(page, '/mock');
    await startMockExam(page, /Mini-Mock|สอบย่อย|10\s*ข้อ/i, 1);

    // 2. Strict exam integrity + MCQ answer + Flag Q2 + Numeric OMR answer
    await expect(page.getByTestId('practice-hint-btn')).toHaveCount(0);
    await expect(page.getByTestId('practice-solution-toggle')).toHaveCount(0);

    const navItems = page.locator('[data-testid^="mock-nav-q-"]');
    await expect(navItems).toHaveCount(10);

    // Answer Q1 (index 0)
    if ((await page.getByTestId('practice-mcq-option-1').count()) > 0) {
      await page.getByTestId('practice-mcq-option-1').click();
    } else {
      await page.getByTestId('practice-numeric-input').fill('9997.99');
    }

    // Flag Q2 (index 1) using index-base-agnostic helper
    await getMockNavItem(page, 1).click();
    await page.getByTestId('mock-flag-btn').click();

    // Scan starting at i = 1 (never overwriting Q0!) for a Numeric item and enter guaranteed-wrong 9998.99
    let foundNumeric = false;
    for (let i = 1; i < 10; i += 1) {
      await getMockNavItem(page, i).click();
      const numInput = page.getByTestId('practice-numeric-input');
      if ((await numInput.count()) > 0 && (await numInput.isVisible())) {
        await numInput.fill('9998.99');
        const omrPrev = page.getByTestId('practice-omr-preview');
        await expect(omrPrev).toBeVisible();
        await expect(omrPrev).toContainText('9998.99');
        foundNumeric = true;
        break;
      }
    }
    expect(
      foundNumeric,
      'Mini-Mock (8 MCQ + 2 Numeric) must contain >= 1 numeric item in positions 1..9',
    ).toBe(true);

    // 3. Pause & Resume Obscurity
    await page.getByTestId('mock-pause-btn').click();
    await expect(page.getByTestId('mock-pause-overlay')).toBeVisible();
    expect((await readProgress(page))?.activeMockExam?.paused).toBe(true);

    await page.getByTestId('mock-resume-btn').click();
    await expect(page.getByTestId('mock-pause-overlay')).not.toBeVisible();

    const secBeforeReload = parseTimerSeconds(await page.getByTestId('mock-timer').innerText());

    // 4. Mid-Exam Browser Reload Resume
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('mock-timer')).toBeVisible();
    expect(parseTimerSeconds(await page.getByTestId('mock-timer').innerText())).toBeLessThanOrEqual(
      secBeforeReload,
    );
    const activeAfterReload = (await readProgress(page))?.activeMockExam;
    expect(activeAfterReload?.flaggedIds).toHaveLength(1);
    expect(Object.keys(activeAfterReload?.answers ?? {}).length).toBeGreaterThanOrEqual(2);

    // 5. Submit Confirmation, Diagnostics & Mistake Sync (UNCONDITIONAL)
    await page.getByTestId('mock-submit-btn').click();
    const confirmDialog = page.locator('[role="dialog"]').first();
    await expect(confirmDialog).toBeVisible();
    await page.getByTestId('mock-confirm-submit-btn').click();

    await expect(page.getByTestId('mock-result-score')).toBeVisible();
    await expect(page.getByTestId('mock-result-topic-breakdown')).toBeVisible();
    await assertNoNaN(page.getByTestId('mock-result-score'));

    const postStore = await readProgress(page);
    expect(postStore?.activeMockExam).toBeNull();
    expect(postStore?.mockExamHistory).toHaveLength(1);

    const missedItems =
      postStore?.mockExamHistory[0]?.items.filter(
        (item) => !item.isCorrect && Boolean(item.userAnswerRaw),
      ) ?? [];
    expect(
      missedItems.length,
      'Guaranteed-wrong numeric answer (9998.99) must produce >= 1 missed item in mock history',
    ).toBeGreaterThanOrEqual(1);

    await gotoRoute(page, '/mistakes');
    await expect(page.getByTestId('mistakes-list')).toBeVisible();
    expect(
      await page.locator('[data-testid^="mistakes-retry-"]').count(),
      'Missed Mini-Mock item must auto-populate Mistake Notebook',
    ).toBeGreaterThanOrEqual(1);
  });

  test('T4-S05 No-Formula-Sheet Pre-Exam Cram Session (Search + Formula Sheet + Flashcards + Procedural Drills)', async ({
    page,
  }) => {
    // 1. Bilingual Instant Search
    await gotoRoute(page, '/');
    await page.keyboard.press('Control+k');
    const searchInput = page.getByTestId('global-search-input');
    const searchResults = page.getByTestId('global-search-results');

    await searchInput.fill('ดิฟ');
    await expect(searchResults).toContainText(/อนุพันธ์|แคลคูลัส/);

    await searchInput.fill('asymptote');
    await expect(searchResults).toContainText(/เส้นกำกับ|ไฮเพอร์โบลา|ภาคตัดกรวย/);

    await searchInput.fill('ค่ามาตรฐาน');
    await expect(searchResults).toContainText(/ค่ามาตรฐาน|ปกติมาตรฐาน|Z|สถิติ/i);
    await searchResults.locator('a, button').first().click();
    await expect
      .poll(async () => getHashPath(page))
      .toMatch(/^#\/(?:notes|labs|formulas|practice|flashcards)\b/);
    await assertSingleH1(page);

    // 2. Pin 2 formulas & verify on #/formulas Pinned view
    await gotoRoute(page, '/formulas');
    const fIds = await getFormulaCardRootIds(page);
    expect(fIds.length).toBeGreaterThanOrEqual(2);
    await page.getByTestId(`${fIds[0]}-pin`).click();
    await page.getByTestId(`${fIds[1]}-pin`).click();

    await activateFormulaTab(page, /ที่ปักหมุด|ปักหมุด/);
    await expect(page.getByTestId(fIds[0])).toBeVisible();
    await expect(page.getByTestId(fIds[1])).toBeVisible();
    await assertZeroKatexErrors(page);

    // 3. Keyboard-driven Flashcard Cram + Weak-Card Re-Study
    await gotoRoute(page, '/flashcards');
    await setFilterControl(page, 'flashcard-filter-topic', 'statistics', /สถิติ/);
    await blurActiveElement(page);

    await flipAndRateFlashcard(page, 'mastered', { useKeyboard: true });
    await flipAndRateFlashcard(page, 'review', { useKeyboard: true });
    await flipAndRateFlashcard(page, 'review', { useKeyboard: true });

    const restudyBtn = page.getByTestId('flashcard-restudy-weak-btn');
    await expect(restudyBtn).toBeVisible();
    await restudyBtn.click();
    await expect(page.locator('#main-content')).toContainText(
      /\b1\s*\/\s*2\b|\b2\s*(?:ใบ|การ์ด|ข้อ)/,
    );

    // 4. Non-Calculator Procedural Drills
    await gotoRoute(page, '/practice');
    const genBtn = page.getByTestId('practice-procedural-generate-btn');
    await genBtn.click();
    const drill1 = (await page.locator('#main-content').innerText()).trim();
    await assertZeroKatexErrors(page);

    let regenerated = false;
    for (let i = 0; i < 3; i += 1) {
      await genBtn.click();
      if ((await page.locator('#main-content').innerText()).trim() !== drill1) {
        regenerated = true;
        break;
      }
    }
    expect(regenerated).toBe(true);
  });

  test.describe('Cross-Device Backup, Corrupt Recovery & Mobile Offline Commute', () => {
    // Scoped strictly to T4-S06 because Step 3 intentionally injects corrupt JSON to verify recovery.
    // Steps 1-2, Step 3 post-recovery re-import, and Step 4 mobile commute strictly enforce zero consoleErrors below.
    test.use({ allowConsoleErrors: true });

    test('T4-S06 Cross-Device Study Backup, Corrupt Storage Recovery & Mobile 375px Commute Session', async ({
      page,
      runtimeErrors,
    }) => {
      // 1. Build Multi-Feature Study State (Desktop 1280x800)
      await gotoRoute(page, '/');
      const subId = await openFirstSubtopicOfTopic(page, 'sets');
      await page.getByTestId('note-complete-btn').click();

      await gotoRoute(page, '/formulas');
      const fIds = await getFormulaCardRootIds(page);
      await page.getByTestId(`${fIds[0]}-pin`).click();
      const pinnedSlug = fIds[0].replace(/^formula-card-/, '');

      await gotoRoute(page, '/practice');
      await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);
      await expect(page.getByTestId('practice-question-card')).toBeVisible();
      await page.getByTestId('practice-bookmark-btn').click();
      await page.getByTestId('practice-mcq-option-1').click();
      await page.getByTestId('practice-submit-btn').click();
      await expect(page.getByTestId('practice-feedback-banner')).toBeVisible();

      await gotoRoute(page, '/flashcards');
      await flipAndRateFlashcard(page, 'mastered', { advanceToNext: false });

      // 2. Export -> Reset -> Import Verification
      await gotoRoute(page, '/progress');
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByTestId('progress-export-btn').click(),
      ]);
      const backupJson = await readDownloadText(download);
      expect((JSON.parse(backupJson) as { schemaVersion: number }).schemaVersion).toBe(1);

      await page.getByTestId('progress-reset-btn').click();
      await page.getByTestId('progress-reset-confirm-btn').click();
      await expect
        .poll(async () => (await readProgress(page))?.completedSubtopics.length ?? -1)
        .toBe(0);

      await page.getByTestId('progress-import-input').setInputFiles({
        name: 'commute-backup.json',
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
        const confirmBtn = importDialog
          .locator('button')
          .filter({ hasText: /แทนที่|นำเข้า|ยืนยัน|Replace|Import/i })
          .first();
        await expect(confirmBtn).toBeVisible();
        await confirmBtn.click();
      }

      await expect
        .poll(async () => (await readProgress(page))?.completedSubtopics.includes(subId))
        .toBe(true);
      expect((await readProgress(page))?.pinnedFormulaIds).toContain(pinnedSlug);

      // Enforce zero console.error across Steps 1–2 happy paths BEFORE fault injection
      expect(
        runtimeErrors.consoleErrors,
        'No console.error allowed during T4-S06 Steps 1–2 happy paths',
      ).toEqual([]);

      // 3. Corrupt Storage Recovery -> Re-import valid backup
      await seedCorruptProgress(page, '<<CORRUPT>>');
      await page.reload({ waitUntil: 'domcontentloaded' });
      await expect(page.getByTestId('storage-warning-banner')).toBeVisible();
      expect(await readCorruptBackup(page)).toBe('<<CORRUPT>>');

      // Clear console errors strictly scoped to deliberate corrupt-JSON reload recovery
      runtimeErrors.consoleErrors.length = 0;

      await page.getByTestId('progress-import-input').setInputFiles({
        name: 'restore-after-corrupt.json',
        mimeType: 'application/json',
        buffer: Buffer.from(backupJson, 'utf8'),
      });
      await expect
        .poll(async () => {
          if (await importDialog.isVisible()) return 'dialog';
          if ((await readProgress(page))?.completedSubtopics.includes(subId)) return 'applied';
          return 'pending';
        })
        .not.toBe('pending');
      if (await importDialog.isVisible()) {
        const confirmBtn = importDialog
          .locator('button')
          .filter({ hasText: /แทนที่|นำเข้า|ยืนยัน|Replace|Import/i })
          .first();
        await expect(confirmBtn).toBeVisible();
        await confirmBtn.click();
      }
      await expect
        .poll(async () => (await readProgress(page))?.completedSubtopics.includes(subId))
        .toBe(true);

      // 4. Mobile 375x812 Offline Commute Session
      const offline = await enableStrictOffline(page);
      await page.setViewportSize({ width: 375, height: 812 });

      // Navigate via mobile drawer to Conics Lab
      await page.getByTestId('nav-drawer-toggle').click();
      await page.getByTestId('nav-link-labs').click();
      await expect(page.getByTestId('nav-drawer-toggle')).toHaveAttribute('aria-expanded', 'false');

      const conicsLab = await gotoLab(page, 'lab-conics');
      await page.getByTestId('lab-conics-type-ellipse').click();
      await setRangeValue(page.getByTestId('lab-conics-slider-a'), 5);
      await setRangeValue(page.getByTestId('lab-conics-slider-b'), 3);
      await expectNumericClose(page.getByTestId('lab-conics-output-eccentricity'), 0.8, 0.01);
      await expectNumericClose(page.getByTestId('lab-conics-output-latus-rectum'), 3.6, 0.02);
      await assertSvgIntegrity(conicsLab);
      await assertNoHorizontalOverflow(page, 1);

      // Navigate to Stats Normal Lab on 375px mobile
      const statsLab = await gotoLab(page, 'lab-stats');
      await page.getByTestId('lab-stats-tab-normal').click();
      await selectByValueOrLabel(
        page.getByTestId('lab-stats-z-mode'),
        'left',
        /น้อยกว่า|ซ้าย|left|Z\s*[<≤]|สะสม/i,
      );
      await setRangeValue(page.getByTestId('lab-stats-z1-slider'), 1.96, 0.02);
      await expectNumericClose(page.getByTestId('lab-stats-output-phi-cum'), 0.975, 0.002);
      await expectNumericClose(page.getByTestId('lab-stats-output-phi-half'), 0.475, 0.002);
      await assertSvgIntegrity(statsLab);
      await assertNoHorizontalOverflow(page, 1);

      // Open mobile drawer -> Formula Cheat Sheet
      await page.getByTestId('nav-drawer-toggle').click();
      await page.getByTestId('nav-link-formulas').click();
      await assertZeroKatexErrors(page);
      await assertNoHorizontalOverflow(page, 1);

      offline.assertZeroExternalRequests();

      // Confirm Sets topic subtopics remain reachable under restored state
      await page.setViewportSize({ width: 1280, height: 800 });
      const setsSubs = await expandTopicAndGetSubtopics(page, 'sets');
      expect(await setsSubs.count()).toBeGreaterThanOrEqual(3);

      // Enforce zero console.error across Step 3 re-import and Step 4 mobile commute
      expect(
        runtimeErrors.consoleErrors,
        'No console.error allowed during T4-S06 Step 3 re-import and Step 4 mobile commute',
      ).toEqual([]);
    });
  });
});
