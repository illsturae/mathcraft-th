import {
  ALL_MATH1_TOPICS,
  assertZeroKatexErrors,
  expect,
  expandTopicAndGetSubtopics,
  getFormulaCardRootIds,
  gotoRoute,
  openFirstSubtopicOfTopic,
  readProgress,
  test,
} from '../fixtures/app';
import {
  assertTrafficLightStatus,
  flipAndRateFlashcard,
  getActiveBookmarksPanel,
  getPracticeStepper,
  importProgressWithMode,
  readDownloadText,
  setFilterControl,
  solveCurrentMcq,
} from '../fixtures/practiceHelpers';

// ============================================================================
// Tier 1 — FA12: Strengths/Weaknesses Analytics, Mistake Notebook,
// Bookmarks Hub & JSON Data Portability (7 tests)
// ============================================================================

test.describe('Tier 1 — FA12: Analytics, Mistake Notebook, Bookmarks & Data Portability', () => {
  test('T1-FA12-01 Strengths & Weaknesses Traffic-Light Dashboard renders all 6 Math 1 topic rows and updates live from Practice', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    await expect(page.getByTestId('practice-question-card')).toBeVisible();
    for (let i = 0; i < 3; i += 1) {
      await getPracticeStepper(page, i).click();
      await solveCurrentMcq(page, 'correct');
    }

    await gotoRoute(page, '/progress');

    for (const topicId of ALL_MATH1_TOPICS) {
      await expect(page.getByTestId(`progress-topic-row-${topicId}`)).toBeVisible();
      await expect(page.getByTestId(`progress-traffic-light-${topicId}`)).toBeVisible();
    }

    await assertTrafficLightStatus(page.getByTestId('progress-traffic-light-sets'), 'green');
    await assertTrafficLightStatus(page.getByTestId('progress-traffic-light-calculus'), 'unrated');
  });

  test('T1-FA12-02 Mistake Notebook auto-populates missed Practice questions with wrong count and topic info', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'statistics', /สถิติ/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    const outcome = await solveCurrentMcq(page, 'wrong');

    await gotoRoute(page, '/mistakes');
    const list = page.getByTestId('mistakes-list');
    await expect(list).toBeVisible();
    await expect(page.getByTestId(`mistakes-retry-${outcome.questionId}`)).toBeVisible();
    await expect(page.getByTestId(`mistakes-resolve-${outcome.questionId}`)).toBeVisible();

    const store = await readProgress(page);
    const entry = store?.mistakeNotebook[outcome.questionId];
    expect(entry).toBeTruthy();
    expect(entry!.wrongCount).toBe(1);
    expect(entry!.resolved).toBe(false);
  });

  test('T1-FA12-03 Mistake Notebook inline retry & graduation (แก้ไขได้แล้ว) resolves mistake and persists', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);
    await expect(page.getByTestId('practice-question-card')).toBeVisible();

    // Seed 2 distinct mistakes so both automatic retry graduation and manual resolution are verified
    await getPracticeStepper(page, 0).click();
    const wrong1 = await solveCurrentMcq(page, 'wrong');
    await getPracticeStepper(page, 1).click();
    const wrong2 = await solveCurrentMcq(page, 'wrong');
    expect(wrong2.questionId).not.toBe(wrong1.questionId);

    // Path A: Inline/focused retry via mistakes-retry-<questionId> -> solve correctly -> auto-graduate
    await gotoRoute(page, '/mistakes');
    await expect(page.getByTestId('mistakes-list')).toBeVisible();
    const retryBtn1 = page.getByTestId(`mistakes-retry-${wrong1.questionId}`);
    await expect(retryBtn1).toBeVisible();
    await retryBtn1.click();

    await expect(
      page.getByTestId('practice-question-card').or(page.getByTestId('practice-mcq-option-1')).first(),
    ).toBeVisible();
    const retriedOutcome = await solveCurrentMcq(page, 'correct');
    expect(retriedOutcome.questionId).toBe(wrong1.questionId);

    await expect
      .poll(async () => (await readProgress(page))?.mistakeNotebook[wrong1.questionId]?.resolved)
      .toBe(true);
    expect((await readProgress(page))?.mistakeNotebook[wrong1.questionId]?.resolvedAt).toBeTruthy();

    // Path B: Manual resolution via mistakes-resolve-<questionId> on the second mistake
    await gotoRoute(page, '/mistakes');
    const resolveBtn2 = page.getByTestId(`mistakes-resolve-${wrong2.questionId}`);
    await expect(resolveBtn2).toBeVisible();
    await resolveBtn2.click();

    await expect
      .poll(async () => (await readProgress(page))?.mistakeNotebook[wrong2.questionId]?.resolved)
      .toBe(true);
    expect((await readProgress(page))?.mistakeNotebook[wrong2.questionId]?.resolvedAt).toBeTruthy();

    // Confirm both graduated mistakes persist across reload
    await page.reload({ waitUntil: 'domcontentloaded' });
    const storeAfterReload = await readProgress(page);
    expect(storeAfterReload?.mistakeNotebook[wrong1.questionId]?.resolved).toBe(true);
    expect(storeAfterReload?.mistakeNotebook[wrong2.questionId]?.resolved).toBe(true);
  });

  test('T1-FA12-04 Unified Bookmarks Hub displays bookmarked Notes, pinned Formulas, and bookmarked Questions across all 3 tabs', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subId = await openFirstSubtopicOfTopic(page, 'sets');
    await page.getByTestId('note-bookmark-btn').click();

    await gotoRoute(page, '/formulas');
    const formulaIds = await getFormulaCardRootIds(page);
    expect(formulaIds.length).toBeGreaterThanOrEqual(1);
    await page.getByTestId(`${formulaIds[0]}-pin`).click();

    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);
    await expect(page.getByTestId('practice-question-card')).toBeVisible();
    await page.getByTestId('practice-bookmark-btn').click();
    await expect
      .poll(async () => (await readProgress(page))?.bookmarkedQuestions.length ?? 0)
      .toBe(1);

    await gotoRoute(page, '/progress');

    // Tab 1: Bookmarked Notes (scoped to active bookmarks panel)
    await page.getByTestId('bookmarks-tab-notes').click();
    const notesPanel = await getActiveBookmarksPanel(page, 'bookmarks-tab-notes');
    await expect(notesPanel).toBeVisible();
    await expect(notesPanel.locator(`a[href*="${subId}"]`).first()).toBeVisible();
    await expect(notesPanel).not.toContainText(/ยังไม่มี|ว่าง|ไม่มีรายการ/);

    // Tab 2: Pinned Formulas (scoped to active bookmarks panel)
    await page.getByTestId('bookmarks-tab-formulas').click();
    const formulasPanel = await getActiveBookmarksPanel(page, 'bookmarks-tab-formulas');
    await expect(formulasPanel).toBeVisible();
    await expect(
      formulasPanel.getByTestId(formulaIds[0]).or(formulasPanel.locator('.katex')).first(),
    ).toBeVisible();
    await expect(formulasPanel).not.toContainText(/ยังไม่มี|ว่าง|ไม่มีรายการ/);
    await assertZeroKatexErrors(formulasPanel);

    // Tab 3: Bookmarked Questions (scoped to active bookmarks panel)
    await page.getByTestId('bookmarks-tab-questions').click();
    const questionsPanel = await getActiveBookmarksPanel(page, 'bookmarks-tab-questions');
    await expect(questionsPanel).toBeVisible();
    const store = await readProgress(page);
    expect(store?.bookmarkedQuestions).toHaveLength(1);
    const questionEntries = questionsPanel.locator(
      'a[href*="#/practice"], li, article, button:not([role="tab"]), [data-testid^="bookmark-question-"]',
    );
    await expect(questionEntries.first()).toBeVisible();
    await expect(questionsPanel).not.toContainText(/ยังไม่มี|ว่าง|ไม่มีรายการ/);
    await assertZeroKatexErrors(questionsPanel);
  });

  test('T1-FA12-05 JSON Export downloads a valid schemaVersion 1 backup file matching live store', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subId = await openFirstSubtopicOfTopic(page, 'sets');
    await page.getByTestId('note-complete-btn').click();

    await gotoRoute(page, '/practice');
    await page.getByTestId('practice-bookmark-btn').click();

    await gotoRoute(page, '/progress');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('progress-export-btn').click(),
    ]);

    expect(download.suggestedFilename()).toMatch(/\.json$/i);
    const jsonText = await readDownloadText(download);
    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    const liveStore = await readProgress(page);

    expect(parsed.schemaVersion).toBe(1);
    expect(parsed.completedSubtopics).toEqual([subId]);
    expect(parsed.completedSubtopics).toEqual(liveStore?.completedSubtopics);
    expect(parsed.bookmarkedQuestions).toEqual(liveStore?.bookmarkedQuestions);
  });

  test('T1-FA12-06 JSON Import supports both Replace and Merge modes cleanly', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subA = await openFirstSubtopicOfTopic(page, 'sets');
    await page.getByTestId('note-complete-btn').click();

    // Export JSON A containing Subtopic A
    await gotoRoute(page, '/progress');
    const [downloadA] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('progress-export-btn').click(),
    ]);
    const jsonAText = await readDownloadText(downloadA);

    // Reset progress and complete distinct Subtopic B
    await page.getByTestId('progress-reset-btn').click();
    await page.getByTestId('progress-reset-confirm-btn').click();
    await expect
      .poll(async () => (await readProgress(page))?.completedSubtopics.length ?? -1)
      .toBe(0);

    const calcSubs = await expandTopicAndGetSubtopics(page, 'calculus');
    await calcSubs.first().click();
    const noteRootB = page.locator('[data-testid^="note-subtopic-"]').first();
    await expect(noteRootB).toBeVisible();
    const subB = ((await noteRootB.getAttribute('data-testid')) ?? '').replace(
      /^note-subtopic-/,
      '',
    );
    expect(subB).not.toBe(subA);
    await page.getByTestId('note-complete-btn').click();

    await gotoRoute(page, '/progress');
    expect((await readProgress(page))?.completedSubtopics).toEqual([subB]);

    // Step 1: Merge mode MUST preserve existing subB AND add imported subA unconditionally
    await importProgressWithMode(
      page,
      jsonAText,
      'backup-a.json',
      'merge',
      (store) => Boolean(store?.completedSubtopics.includes(subA)),
    );

    await expect
      .poll(async () => {
        const s = await readProgress(page);
        return Boolean(
          s?.completedSubtopics.includes(subA) && s?.completedSubtopics.includes(subB),
        );
      })
      .toBe(true);

    const afterMerge = await readProgress(page);
    expect(afterMerge?.completedSubtopics).toContain(subA);
    expect(afterMerge?.completedSubtopics).toContain(subB);

    // Step 2: Replace mode MUST overwrite to ONLY [subA] (dropping subB) unconditionally
    await importProgressWithMode(
      page,
      jsonAText,
      'backup-a-replace.json',
      'replace',
      (store) =>
        Boolean(
          store?.completedSubtopics.includes(subA) && !store?.completedSubtopics.includes(subB),
        ),
    );

    await expect
      .poll(async () => (await readProgress(page))?.completedSubtopics)
      .toEqual([subA]);
    expect((await readProgress(page))?.completedSubtopics).not.toContain(subB);

    await page.reload({ waitUntil: 'domcontentloaded' });
    expect((await readProgress(page))?.completedSubtopics).toEqual([subA]);
  });

  test('T1-FA12-07 Reset Progress confirmation modal preserves state on Cancel and clears all progress on Confirm', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subId = await openFirstSubtopicOfTopic(page, 'sets');
    await page.getByTestId('note-complete-btn').click();

    await gotoRoute(page, '/practice');
    await page.getByTestId('practice-bookmark-btn').click();

    await gotoRoute(page, '/flashcards');
    await flipAndRateFlashcard(page, 'mastered', { advanceToNext: false });

    await gotoRoute(page, '/progress');

    // Open Reset modal and Cancel
    await page.getByTestId('progress-reset-btn').click();
    const cancelBtn = page
      .locator('[role="dialog"] button')
      .filter({ hasText: /ยกเลิก|Cancel/i })
      .first();
    if ((await cancelBtn.count()) > 0 && (await cancelBtn.isVisible())) {
      await cancelBtn.click();
    } else {
      await page.keyboard.press('Escape');
    }

    let store = await readProgress(page);
    expect(store?.completedSubtopics).toContain(subId);
    expect(store?.bookmarkedQuestions.length ?? 0).toBeGreaterThanOrEqual(1);
    expect(Object.keys(store?.flashcardProgress ?? {}).length).toBeGreaterThanOrEqual(1);

    // Open Reset modal and Confirm
    await page.getByTestId('progress-reset-btn').click();
    await page.getByTestId('progress-reset-confirm-btn').click();

    await expect
      .poll(async () => (await readProgress(page))?.completedSubtopics.length ?? -1)
      .toBe(0);

    await page.reload({ waitUntil: 'domcontentloaded' });
    store = await readProgress(page);
    expect(store?.schemaVersion).toBe(1);
    expect(store?.completedSubtopics).toEqual([]);
    expect(store?.bookmarkedQuestions).toEqual([]);
    expect(Object.keys(store?.flashcardProgress ?? {})).toEqual([]);
  });
});
