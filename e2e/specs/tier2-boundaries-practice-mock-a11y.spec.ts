import {
  ALL_MATH1_TOPICS,
  assertNoHorizontalOverflow,
  assertNoNaN,
  assertSingleH1,
  assertZeroKatexErrors,
  createDefaultProgressSeed,
  enableStrictOffline,
  expandTopicAndGetSubtopics,
  expect,
  getConceptCheckRootIds,
  getFormulaCardRootIds,
  getHashPath,
  getWorkedExampleRootIds,
  gotoRoute,
  openFirstSubtopicOfTopic,
  patchProgress,
  readCorruptBackup,
  readProgress,
  seedCorruptProgress,
  seedRawProgress,
  test,
} from '../fixtures/app';
import {
  activateFormulaTab,
  assertFlashcardFlipped,
  assertTrafficLightStatus,
  blurActiveElement,
  captureFlashcardSnapshot,
  expectPracticeErrorFeedback,
  getActiveBookmarksPanel,
  getMockNavItem,
  getPracticeStepper,
  parseTimerSeconds,
  setFilterControl,
  setTopicToggle,
  solveCurrentMcq,
  startMockExam,
} from '../fixtures/practiceHelpers';

// ============================================================================
// Tier 2 — FA01: Mobile A11y, Focus Trap, Reduced Motion, 404 & Offline (7 tests; 6 @m1-smoke)
// ============================================================================

test.describe('Tier 2 — FA01: Mobile Layout, Focus Trap, Reduced Motion, 404 & Offline', () => {
  test.describe('Mobile 375x812 Shell Boundaries', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test('T2-FA01-01 @m1-smoke Mobile 375x812 zero horizontal overflow across core workspace routes', async ({
      page,
    }) => {
      const routes = [
        '/',
        '/notes',
        '/labs',
        '/practice',
        '/formulas',
        '/mock',
        '/flashcards',
        '/progress',
      ];

      for (const route of routes) {
        await gotoRoute(page, route);
        await assertSingleH1(page);
        await assertNoHorizontalOverflow(page, 1);
      }
    });

    test('T2-FA01-02 @m1-smoke Mobile drawer keyboard focus trap (Tab/Shift+Tab), Escape close & focus restoration', async ({
      page,
    }) => {
      await gotoRoute(page, '/');

      const toggle = page.getByTestId('nav-drawer-toggle');
      await toggle.focus();
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');

      const isFocusInsideSidebar = async (): Promise<boolean> =>
        page.evaluate(() => {
          const active = document.activeElement;
          return Boolean(active && active.closest('#curriculum-sidebar'));
        });

      await expect.poll(isFocusInsideSidebar).toBe(true);

      await page.keyboard.press('Shift+Tab');
      expect(await isFocusInsideSidebar(), 'Shift+Tab escaped mobile drawer focus trap').toBe(true);

      for (let i = 0; i < 12; i += 1) {
        await page.keyboard.press('Tab');
        expect(
          await isFocusInsideSidebar(),
          `Tab #${i + 1} escaped mobile drawer focus trap`,
        ).toBe(true);
      }

      await page.keyboard.press('Escape');
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(toggle).toBeFocused();
    });

    test('T2-FA01-03 @m1-smoke prefers-reduced-motion: reduce mobile drawer open, focus handoff & close stability', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await gotoRoute(page, '/');

      const toggle = page.getByTestId('nav-drawer-toggle');
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');

      await expect
        .poll(async () =>
          page.evaluate(() =>
            Boolean(document.activeElement?.closest('#curriculum-sidebar')),
          ),
        )
        .toBe(true);

      await page.keyboard.press('Escape');
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(toggle).toBeFocused();
    });

    test('T2-FA01-04 @m1-smoke Viewport resize from mobile 375x812 to desktop 1280x800 auto-closes open mobile drawer & unlocks body scroll', async ({
      page,
    }) => {
      await gotoRoute(page, '/');

      const toggle = page.getByTestId('nav-drawer-toggle');
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');

      await page.setViewportSize({ width: 1280, height: 800 });

      await expect(page.getByTestId('curriculum-sidebar')).toBeVisible();
      await expect(toggle).toBeHidden();

      const bodyOverflow = await page.evaluate(
        () => window.getComputedStyle(document.body).overflow,
      );
      expect(bodyOverflow).not.toBe('hidden');
      await assertNoHorizontalOverflow(page, 1);
    });

    test('T2-FA01-07 Long display KaTeX equations stay contained inside horizontal scroll wrapper on 375px mobile', async ({
      page,
    }) => {
      await gotoRoute(page, '/formulas');
      expect(await page.locator('.katex').count()).toBeGreaterThanOrEqual(3);
      await assertZeroKatexErrors(page);
      await assertNoHorizontalOverflow(page, 1);

      await page.getByTestId('nav-drawer-toggle').click();
      await openFirstSubtopicOfTopic(page, 'conics');
      await assertZeroKatexErrors(page);
      await assertNoHorizontalOverflow(page, 1);
    });
  });

  test('T2-FA01-05 @m1-smoke Unknown, deeply nested & prototype-key malformed hash routes render 404 recovery safely', async ({
    page,
  }) => {
    const badRoutes = [
      '/definitely-not-a-real-route',
      '/notes/unknown/bad/extra/segments',
      '/__proto__',
    ];

    for (const badRoute of badRoutes) {
      await gotoRoute(page, badRoute);
      await assertSingleH1(page);
      await assertZeroKatexErrors(page);
    }

    const recoveryLink = page
      .locator('#main-content a[href="#/"], #main-content button')
      .filter({ hasText: /หน้าหลัก|กลับหน้าแรก|Home/i })
      .first();
    if ((await recoveryLink.count()) > 0 && (await recoveryLink.isVisible())) {
      await recoveryLink.click();
    } else {
      await page.getByTestId('nav-link-home').click();
    }

    await expect.poll(async () => getHashPath(page)).toBe('#/');
    await assertSingleH1(page);
  });

  test('T2-FA01-06 @m1-smoke Strict offline guard verifies zero external requests, loaded fonts & zero broken images across shell navigation', async ({
    page,
  }) => {
    const offline = await enableStrictOffline(page);

    for (const route of ['/', '/notes', '/labs', '/formulas', '/practice']) {
      await gotoRoute(page, route);
      await assertZeroKatexErrors(page);

      const brokenImages = await page.evaluate(() =>
        Array.from(document.querySelectorAll('img'))
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.src),
      );
      expect(brokenImages, `Broken images found on ${route}`).toEqual([]);
    }

    await page.evaluate(() => document.fonts.ready);
    const fontStatus = await page.evaluate(() => document.fonts.status);
    expect(fontStatus).toBe('loaded');
    offline.assertZeroExternalRequests();
  });
});

// ============================================================================
// Tier 2 — FA02: Track Picker & IPST Topic Tree Boundaries (5 tests)
// ============================================================================

test.describe('Tier 2 — FA02: Track Picker & 3-Level Topic Tree Boundaries', () => {
  test('T2-FA02-01 Switching from Math 1 to Math 2 while viewing a Math-1-only (calculus) subtopic gracefully scopes without broken state', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    await openFirstSubtopicOfTopic(page, 'calculus');

    await page.getByTestId('track-picker-math2').click();

    await expect(page.getByTestId('sidebar-topic-calculus')).toHaveCount(0);
    await expect(page.locator('#main-content')).toBeVisible();
    await assertSingleH1(page);

    const hashAfter = await getHashPath(page);
    const redirectedOutOfCalculus = !hashAfter.includes('/calculus/');
    const showsMismatchNotice = /คณิตศาสตร์ประยุกต์\s*1|คณิต\s*1|ไม่อยู่ในหลักสูตร|เปลี่ยนสาย/i.test(
      await page.locator('#main-content').innerText(),
    );
    expect(redirectedOutOfCalculus || showsMismatchNotice).toBe(true);
  });

  test('T2-FA02-02 Rapid track toggle storm (Math 1 <-> Math 2 x 7 clicks) leaves exact chapter count and consistent persisted track', async ({
    page,
  }) => {
    await gotoRoute(page, '/');

    const math1 = page.getByTestId('track-picker-math1');
    const math2 = page.getByTestId('track-picker-math2');

    for (let i = 0; i < 7; i += 1) {
      if (i % 2 === 0) {
        await math2.click();
      } else {
        await math1.click();
      }
    }
    await math1.click();

    await expect(page.locator('[data-testid^="sidebar-topic-"]')).toHaveCount(6);
    await expect
      .poll(async () => (await readProgress(page))?.activeTrack)
      .toBe('a-level-math1');
  });

  test('T2-FA02-03 Full 3-level subtopic inventory counts match IPST taxonomy (18 in Math 1, 9 in Math 2) & keyboard toggle works', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const hashStart = await getHashPath(page);

    for (const topicId of ALL_MATH1_TOPICS) {
      const node = page.getByTestId(`sidebar-topic-${topicId}`);
      await expect(node).toBeVisible();
      if ((await node.getAttribute('aria-expanded')) === 'false') {
        await node.focus();
        await page.keyboard.press('Enter');
      }
    }

    expect(await getHashPath(page)).toBe(hashStart);
    await expect(page.locator('[data-testid^="sidebar-subtopic-"]')).toHaveCount(18);

    await page.getByTestId('track-picker-math2').click();
    for (const topicId of ['sets', 'functions-quadratic', 'statistics'] as const) {
      const node = page.getByTestId(`sidebar-topic-${topicId}`);
      if ((await node.getAttribute('aria-expanded')) === 'false') {
        await node.focus();
        await page.keyboard.press('Space');
      }
    }
    await expect(page.locator('[data-testid^="sidebar-subtopic-"]')).toHaveCount(9);
  });

  test.describe('Mobile 375px Track Switching Inside Drawer', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test('T2-FA02-04 Mobile 375x812 track switching & subtopic selection inside slide-over drawer', async ({
      page,
    }) => {
      await gotoRoute(page, '/');

      const toggle = page.getByTestId('nav-drawer-toggle');
      await toggle.click();
      await page.getByTestId('track-picker-math2').click();
      await expect(page.getByTestId('sidebar-topic-trig')).toHaveCount(0);

      const setsSubs = await expandTopicAndGetSubtopics(page, 'sets');
      await setsSubs.first().click();

      await expect.poll(async () => getHashPath(page)).toMatch(/^#\/notes\/sets\//);
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(page.locator('[data-testid^="note-subtopic-"]').first()).toBeVisible();
      await assertNoHorizontalOverflow(page, 1);
    });
  });

  test.describe('Corrupted activeTrack Fallback', () => {
    test.use({ allowConsoleErrors: true });

    test('T2-FA02-05 Invalid/corrupted activeTrack value in pre-seeded localStorage falls back cleanly to flagship a-level-math1', async ({
      page,
    }) => {
      await seedRawProgress(page, {
        ...createDefaultProgressSeed(),
        activeTrack: 'invalid-track-99',
      });
      await gotoRoute(page, '/');

      await assertSingleH1(page);
      for (const topicId of ALL_MATH1_TOPICS) {
        await expect(page.getByTestId(`sidebar-topic-${topicId}`)).toBeVisible();
      }
    });
  });
});

// ============================================================================
// Tier 2 — FA03: Revision Notes, Worked Examples & Concept Checks Boundaries (5 tests)
// ============================================================================

test.describe('Tier 2 — FA03: Revision Notes, Worked Examples & Concept Check Boundaries', () => {
  test('T2-FA03-01 Worked Example stepper boundary disable states at step 0 and final step N', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subtopics = await expandTopicAndGetSubtopics(page, 'sets');
    const count = await subtopics.count();

    let exId = '';
    for (let i = 0; i < count; i += 1) {
      await subtopics.nth(i).click();
      await expect(page.locator('[data-testid^="note-subtopic-"]').first()).toBeVisible();
      const ids = await getWorkedExampleRootIds(page);
      if (ids.length > 0) {
        exId = ids[0];
        break;
      }
    }
    expect(exId).toBeTruthy();

    const nextBtn = page.getByTestId(`${exId}-next`);
    const revealAllBtn = page.getByTestId(`${exId}-reveal-all`);
    const resetBtn = page.getByTestId(`${exId}-reset`);

    // Step 0: reset is disabled or safe no-op
    if (await resetBtn.isEnabled()) {
      await resetBtn.click();
    }
    await expect(nextBtn).toBeEnabled();

    let steps = 0;
    while ((await nextBtn.isEnabled()) && steps < 15) {
      await nextBtn.click();
      steps += 1;
    }

    expect(steps).toBeGreaterThanOrEqual(1);
    expect(steps).toBeLessThanOrEqual(15);
    await expect(nextBtn).toBeDisabled();
    await expect(revealAllBtn).toBeDisabled();

    await resetBtn.click();
    await expect(nextBtn).toBeEnabled();
  });

  test('T2-FA03-02 Inline Concept Check blocks or rejects empty submission without marking check solved', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subtopics = await expandTopicAndGetSubtopics(page, 'sets');
    const count = await subtopics.count();

    let checkRootId = '';
    for (let i = 0; i < count; i += 1) {
      await subtopics.nth(i).click();
      await expect(page.locator('[data-testid^="note-subtopic-"]').first()).toBeVisible();
      const ids = await getConceptCheckRootIds(page);
      if (ids.length > 0) {
        checkRootId = ids[0];
        break;
      }
    }
    expect(checkRootId).toBeTruthy();

    const checkRoot = page.getByTestId(checkRootId);
    const submitBtn = page.getByTestId(`${checkRootId}-submit`);
    const feedbackOrAlert = page
      .getByTestId(`${checkRootId}-feedback`)
      .or(checkRoot.locator('[role="alert"]'))
      .first();

    if (await submitBtn.isEnabled()) {
      await submitBtn.click();
      await expect(
        feedbackOrAlert,
        'Empty concept check submission must render visible validation feedback or [role="alert"]',
      ).toBeVisible();
      await expect(feedbackOrAlert).toContainText(/กรุณา|เลือก|กรอก|ยังไม่ได้|ก่อนตรวจ/);
    } else {
      await expect(submitBtn).toBeDisabled();
    }

    const store = await readProgress(page);
    expect(store?.conceptCheckSolved ?? []).toEqual([]);
  });

  test('T2-FA03-03 Formula cards maintain strictly isolated pin state per formula-card-<id>', async ({
    page,
  }) => {
    await gotoRoute(page, '/formulas');

    const cardIds = await getFormulaCardRootIds(page);
    expect(cardIds.length).toBeGreaterThanOrEqual(2);
    const [card1, card2] = cardIds;
    const slug1 = card1.replace(/^formula-card-/, '');

    await page.getByTestId(`${card1}-pin`).click();
    await expect(page.getByTestId(`${card1}-pin`)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId(`${card2}-pin`)).toHaveAttribute('aria-pressed', 'false');

    const store = await readProgress(page);
    expect(store?.pinnedFormulaIds).toEqual([slug1]);
  });

  test('T2-FA03-04 Missing subtopic slug & unknown topic slug render Thai 404 recovery with working return CTA', async ({
    page,
  }) => {
    for (const badNoteRoute of [
      '/notes/sets/nonexistent-subtopic-xyz',
      '/notes/bogus-topic/bogus-sub',
    ]) {
      await gotoRoute(page, badNoteRoute);
      await assertSingleH1(page);
      expect(await page.locator('#main-content').innerText()).toMatch(
        /ไม่พบ|404|เนื้อหา|กลับ/,
      );
    }

    const returnCta = page
      .locator('#main-content a[href*="#/notes"], #main-content button')
      .filter({ hasText: /บทเรียน|สรุปเนื้อหา|กลับ/ })
      .first();
    if ((await returnCta.count()) > 0 && (await returnCta.isVisible())) {
      await returnCta.click();
    } else {
      await page.getByTestId('nav-link-notes').click();
    }

    await expect.poll(async () => getHashPath(page)).toMatch(/^#\/notes/);
    await assertSingleH1(page);
  });

  test('T2-FA03-05 Rapid bookmark & complete toggles produce zero duplicate IDs in localStorage', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subId = await openFirstSubtopicOfTopic(page, 'statistics');

    const completeBtn = page.getByTestId('note-complete-btn');
    const bookmarkBtn = page.getByTestId('note-bookmark-btn');

    for (let i = 0; i < 5; i += 1) {
      await completeBtn.click();
    }
    for (let i = 0; i < 4; i += 1) {
      await bookmarkBtn.click();
    }

    await expect(completeBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(bookmarkBtn).toHaveAttribute('aria-pressed', 'false');

    const store = await readProgress(page);
    expect(store?.completedSubtopics.filter((id) => id === subId)).toHaveLength(1);
    expect(store?.bookmarkedSubtopics).not.toContain(subId);
  });
});

// ============================================================================
// Tier 2 — FA04: Global Search & Formula Cheat Sheet Boundaries (5 tests)
// ============================================================================

test.describe('Tier 2 — FA04: Global Search Security/A11y & Formula Sheet Boundaries', () => {
  test('T2-FA04-01 Global Search handles whitespace-only, zero-match, regex metacharacters & XSS payload strings safely', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    await page.keyboard.press('Control+k');

    const input = page.getByTestId('global-search-input');
    const results = page.getByTestId('global-search-results');

    await input.fill('   ');
    await expect(results).toBeVisible();

    await input.fill('zzzzqqqq9999ไม่พบแน่นอน');
    await expect(results.locator('a, button')).toHaveCount(0);
    expect(await results.innerText()).toMatch(/ไม่พบ|ไม่มี|ลองค้นหา/);

    await input.fill('[a-z](.*+?)\\');
    await expect(results).toBeVisible();

    await input.fill('<img src=x onerror=alert(1)>');
    await expect(results.locator('img')).toHaveCount(0);
  });

  test('T2-FA04-02 Global Search modal closes via Escape and backdrop/close button, restoring trigger focus and scroll lock', async ({
    page,
  }) => {
    await gotoRoute(page, '/');

    const trigger = page.getByTestId('global-search-trigger');
    await trigger.focus();
    await trigger.click();

    const dialog = page.locator('[role="dialog"][aria-modal="true"]').first();
    await expect(dialog).toBeVisible();
    await page.getByTestId('global-search-input').fill('เวนน์');

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();

    await trigger.click();
    await expect(dialog).toBeVisible();

    const closeBtn = dialog
      .locator('button[aria-label*="ปิด" i], button[aria-label*="close" i]')
      .or(dialog.locator('button').filter({ hasText: /ปิด|×|✕|Close/i }))
      .first();
    if ((await closeBtn.count()) > 0 && (await closeBtn.isVisible())) {
      await closeBtn.click();
    } else {
      await page.mouse.click(5, 5);
    }

    await expect(dialog).toHaveCount(0);
    const overflow = await page.evaluate(() => window.getComputedStyle(document.body).overflow);
    expect(overflow).not.toBe('hidden');
  });

  test('T2-FA04-03 Repeated Ctrl+K shortcut never stacks duplicate search modals', async ({
    page,
  }) => {
    await gotoRoute(page, '/');

    await page.keyboard.press('Control+k');
    await expect(page.locator('[role="dialog"][aria-modal="true"]')).toHaveCount(1);

    await page.keyboard.press('Control+k');
    expect(await page.locator('[role="dialog"][aria-modal="true"]').count()).toBeLessThanOrEqual(1);

    await page.keyboard.press('Escape');
    await expect(page.locator('[role="dialog"][aria-modal="true"]')).toHaveCount(0);
  });

  test('T2-FA04-04 Formula Cheat Sheet Pinned tab renders graceful Thai empty state when zero formulas are pinned', async ({
    page,
  }) => {
    await gotoRoute(page, '/formulas');
    await activateFormulaTab(page, /ที่ปักหมุด|ปักหมุด/);

    expect(await getFormulaCardRootIds(page)).toHaveLength(0);
    expect(await page.locator('#main-content').innerText()).toMatch(/ยังไม่มี|ปักหมุด|สูตร/);
  });

  test.describe('Formula Sheet Mobile 375px & Print Media', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test('T2-FA04-05 Formula Cheat Sheet mobile 375x812 containment & @media print clean layout', async ({
      page,
    }) => {
      await gotoRoute(page, '/formulas');
      await assertNoHorizontalOverflow(page, 1);

      await page.emulateMedia({ media: 'print' });
      const cardIds = await getFormulaCardRootIds(page);
      expect(cardIds.length).toBeGreaterThanOrEqual(1);
      await expect(page.getByTestId(cardIds[0])).toBeVisible();
      await expect(page.getByTestId('nav-drawer-toggle')).toBeHidden();

      await page.emulateMedia({ media: 'screen' });
    });
  });
});

// ============================================================================
// Tier 2 — FA08: Practice Bank Boundaries & Honesty Guards (6 tests)
// ============================================================================

test.describe('Tier 2 — FA08: Topic Practice Bank Boundaries & Guards', () => {
  test('T2-FA08-01 Empty MCQ submission guard prevents unchosen grading', async ({ page }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    const submitBtn = page.getByTestId('practice-submit-btn');
    if (await submitBtn.isEnabled()) {
      await submitBtn.click();
      await expectPracticeErrorFeedback(
        page,
        /กรุณาเลือก|เลือกตัวเลือก|เลือกคำตอบ|ยังไม่ได้เลือก/i,
        'T2-FA08-01 empty MCQ submit',
      );
    } else {
      await expect(submitBtn).toBeDisabled();
    }

    const store = await readProgress(page);
    expect(Object.keys(store?.questionAttempts ?? {})).toHaveLength(0);
  });

  test('T2-FA08-02 Viewing Mark Scheme before answering records revealed_only honesty state', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'conics', /ภาคตัดกรวย/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    await page.getByTestId('practice-solution-toggle').click();
    await expect(page.getByTestId('practice-mark-scheme')).toBeVisible();

    await expect
      .poll(async () => Object.values((await readProgress(page))?.questionAttempts ?? {}).length)
      .toBe(1);

    const record = Object.values((await readProgress(page))?.questionAttempts ?? {})[0];
    expect(record.lastStatus).toBe('revealed_only');
    expect(record.lastStatus).not.toBe('correct');
  });

  test('T2-FA08-03 Zero-match status filter displays helpful empty state and 1-click Clear Filters recovers', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');

    await setFilterControl(page, 'practice-filter-status', 'bookmarked', /บุ๊กมาร์ก|บันทึก/);
    await expect(page.locator('[data-testid^="practice-stepper-"]')).toHaveCount(0);
    expect(await page.locator('#main-content').innerText()).toMatch(/ไม่พบ|ไม่มี|บุ๊กมาร์ก|ล้างตัวกรอง/);

    await page.getByTestId('practice-clear-filters').click();
    await expect(page.locator('[data-testid^="practice-stepper-"]')).toHaveCount(60);
    await expect(page.getByTestId('practice-question-card')).toBeVisible();
  });

  test('T2-FA08-04 Changing selected MCQ choice before submit and changing confidence after submit overwrites cleanly', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    await page.getByTestId('practice-mcq-option-1').click();
    await page.getByTestId('practice-mcq-option-2').click();
    await page.getByTestId('practice-submit-btn').click();
    await expect(page.getByTestId('practice-feedback-banner')).toBeVisible();

    let records = Object.values((await readProgress(page))?.questionAttempts ?? {});
    expect(records).toHaveLength(1);
    expect(records[0].lastAnswerRaw).toBe('2');
    expect(records[0].attempts).toBe(1);

    await page.getByTestId('practice-confidence-low').click();
    expect(Object.values((await readProgress(page))?.questionAttempts ?? {})[0].confidence).toBe(
      'low',
    );

    await page.getByTestId('practice-confidence-high').click();
    records = Object.values((await readProgress(page))?.questionAttempts ?? {});
    expect(records).toHaveLength(1);
    expect(records[0].confidence).toBe('high');
    expect(records[0].attempts).toBe(1);
  });

  test('T2-FA08-05 Choice strike-out state does not leak across stepper navigation and never blocks selecting remaining choices', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    await page.getByTestId('practice-strike-option-1').click();
    await page.getByTestId('practice-strike-option-2').click();

    await getPracticeStepper(page, 1).click();
    expect(await page.getByTestId('practice-strike-option-1').getAttribute('aria-pressed')).not.toBe(
      'true',
    );
    expect(await page.getByTestId('practice-strike-option-2').getAttribute('aria-pressed')).not.toBe(
      'true',
    );

    await page.getByTestId('practice-mcq-option-3').click();
    await page.getByTestId('practice-submit-btn').click();
    await expect(page.getByTestId('practice-feedback-banner')).toBeVisible();
  });

  test('T2-FA08-06 Deep-link URL query parameters initialize filters and invalid query params recover safely', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice?topic=calculus&type=mcq5');
    await expect(page.locator('[data-testid^="practice-stepper-"]')).toHaveCount(8);

    await gotoRoute(page, '/practice?topic=unknown_xyz&difficulty=ultra');
    await assertSingleH1(page);
    const clearBtn = page.getByTestId('practice-clear-filters');
    if ((await clearBtn.count()) > 0 && (await clearBtn.isVisible())) {
      await clearBtn.click();
    }
    expect(await page.locator('[data-testid^="practice-stepper-"]').count()).toBeGreaterThan(0);
  });
});

// ============================================================================
// Tier 2 — FA10: Target Test & Timed Mock Exam Edge Cases (7 tests)
// ============================================================================

test.describe('Tier 2 — FA10: Target Test & Timed Mock Exam Boundary Tests', () => {
  test('T2-FA10-01 Target Test prevents launching when 0 chapters are selected', async ({
    page,
  }) => {
    await gotoRoute(page, '/target-test');

    for (const topicId of ALL_MATH1_TOPICS) {
      await setTopicToggle(page, topicId, false);
    }

    const startBtn = page.getByTestId('target-test-start-btn');
    if (await startBtn.isEnabled()) {
      await startBtn.click();
      expect(await page.locator('#main-content').innerText()).toMatch(/อย่างน้อย\s*1|เลือกบท/);
      await expect(page.getByTestId('target-test-start-btn')).toBeVisible();
    } else {
      await expect(startBtn).toBeDisabled();
    }
  });

  test('T2-FA10-02 Browser reload mid-exam restores answers, flags, current index, and wall-clock remaining time', async ({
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

    const secBefore = parseTimerSeconds(await page.getByTestId('mock-timer').innerText());

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('mock-timer')).toBeVisible();

    const secAfter = parseTimerSeconds(await page.getByTestId('mock-timer').innerText());
    expect(secAfter).toBeLessThanOrEqual(secBefore);

    const store = await readProgress(page);
    expect(store?.activeMockExam).toBeTruthy();
    expect(Object.keys(store!.activeMockExam!.answers).length).toBeGreaterThanOrEqual(1);
    expect(store!.activeMockExam!.flaggedIds).toHaveLength(1);
  });

  test('T2-FA10-03 Mock Exam timer reaching 00:00 auto-submits cleanly without confirmation modal', async ({
    page,
  }) => {
    await page.clock.install();
    await gotoRoute(page, '/mock');
    await startMockExam(page, /Mini-Mock|สอบย่อย|10\s*ข้อ/i, 1);

    const q1Mcq = page.getByTestId('practice-mcq-option-1');
    if ((await q1Mcq.count()) > 0 && (await q1Mcq.isVisible())) {
      await q1Mcq.click();
    } else {
      await page.getByTestId('practice-numeric-input').fill('1');
    }

    await page.clock.fastForward('30:05');

    await expect(page.getByTestId('mock-result-score')).toBeVisible();
    const store = await readProgress(page);
    expect(store?.activeMockExam).toBeNull();
    expect(store?.mockExamHistory).toHaveLength(1);
    expect(
      store!.mockExamHistory[0].items.some((item) => item.userAnswerRaw.trim().length > 0),
    ).toBe(true);
  });

  test('T2-FA10-04 Submitting Mock Exam with 0 answered items yields 0 score with zero divide-by-zero', async ({
    page,
  }) => {
    await gotoRoute(page, '/mock');
    await startMockExam(page, /Mini-Mock|สอบย่อย|10\s*ข้อ/i, 1);

    await page.getByTestId('mock-submit-btn').click();
    await page.getByTestId('mock-confirm-submit-btn').click();

    const scoreEl = page.getByTestId('mock-result-score');
    const breakdownEl = page.getByTestId('mock-result-topic-breakdown');
    await expect(scoreEl).toBeVisible();
    await expect(breakdownEl).toBeVisible();
    expect(await scoreEl.innerText()).toMatch(/\b0\b/);
    await assertNoNaN(scoreEl);
    await assertNoNaN(breakdownEl);

    const store = await readProgress(page);
    expect(store?.mockExamHistory[0]?.score).toBe(0);
  });

  test('T2-FA10-05 Double-clicking mock-confirm-submit-btn is strictly idempotent', async ({
    page,
  }) => {
    await gotoRoute(page, '/mock');
    await startMockExam(page, /Mini-Mock|สอบย่อย|10\s*ข้อ/i, 1);

    await page.getByTestId('mock-submit-btn').click();
    await page.getByTestId('mock-confirm-submit-btn').dblclick();

    await expect(page.getByTestId('mock-result-score')).toBeVisible();
    const store = await readProgress(page);
    expect(store?.mockExamHistory).toHaveLength(1);
  });

  test('T2-FA10-06 Hints and Mark Scheme solutions remain strictly unavailable during active Mock Exam', async ({
    page,
  }) => {
    await gotoRoute(page, '/mock');
    await startMockExam(page, /Mini-Mock|สอบย่อย|10\s*ข้อ/i, 1);

    await expect(page.getByTestId('practice-hint-btn')).toHaveCount(0);
    await expect(page.getByTestId('practice-solution-toggle')).toHaveCount(0);
    await expect(page.getByTestId('practice-mark-scheme')).toHaveCount(0);

    // Scan Mini-Mock (8 MCQ + 2 Numeric) to verify numeric items also hide hints & solutions
    const navItems = page.locator('[data-testid^="mock-nav-q-"]');
    await expect(navItems.first()).toBeVisible();
    const navCount = await navItems.count();
    expect(navCount).toBe(10);
    let foundNumeric = false;
    for (let i = 0; i < navCount; i += 1) {
      await getMockNavItem(page, i).click();
      if ((await page.getByTestId('practice-numeric-input').count()) > 0) {
        foundNumeric = true;
        await expect(page.getByTestId('practice-hint-btn')).toHaveCount(0);
        await expect(page.getByTestId('practice-solution-toggle')).toHaveCount(0);
        await expect(page.getByTestId('practice-mark-scheme')).toHaveCount(0);
        break;
      }
    }
    expect(
      foundNumeric,
      'Mini-Mock (8 MCQ + 2 Numeric) must contain at least one numeric fill-in item',
    ).toBe(true);

    await page.getByTestId('mock-submit-btn').click();
    await page.getByTestId('mock-confirm-submit-btn').click();
    await expect(page.getByTestId('mock-result-score')).toBeVisible();

    const reviewText = await page.locator('#main-content').innerText();
    expect(reviewText).toMatch(/เฉลย|วิเคราะห์|บท|คะแนน/);
  });

  test('T2-FA10-07 Reloading browser after wall-clock targetEndMs expired while closed auto-submits cleanly', async ({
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

    await patchProgress(page, (store) => ({
      ...store,
      activeMockExam: store.activeMockExam
        ? { ...store.activeMockExam, targetEndMs: Date.now() - 10_000 }
        : null,
    }));

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('mock-result-score')).toBeVisible();

    const store = await readProgress(page);
    expect(store?.activeMockExam).toBeNull();
    expect(store?.mockExamHistory).toHaveLength(1);
  });
});

// ============================================================================
// Tier 2 — FA11: Flashcards Keyboard Guard, Empty Pile, Reduced Motion (5 tests)
// ============================================================================

test.describe('Tier 2 — FA11: Flashcards Boundaries, Shortcuts Guard & Reduced Motion', () => {
  test('T2-FA11-01 Keyboard shortcuts ignored when focus is inside <select> or <input>', async ({
    page,
  }) => {
    await gotoRoute(page, '/flashcards');

    // Flip card FIRST so rating shortcuts ('1'/'2'/'3') WOULD fire if focus guards were missing
    const frontSnap = await captureFlashcardSnapshot(page);
    await page.getByTestId('flashcard-flip-btn').click();
    await assertFlashcardFlipped(page, frontSnap);

    // 1. Focus <select> (flashcard-filter-topic) and press '1' -> must NOT rate card
    const topicFilter = page.getByTestId('flashcard-filter-topic');
    await expect(topicFilter).toBeVisible();
    const nestedSelect = topicFilter.locator('select').first();
    const selectTarget =
      (await topicFilter.evaluate((el) => el.tagName.toUpperCase())) === 'SELECT'
        ? topicFilter
        : (await nestedSelect.count()) > 0
          ? nestedSelect
          : topicFilter;
    await selectTarget.focus();
    await expect(selectTarget).toBeFocused();
    await page.keyboard.press('1');

    let store = await readProgress(page);
    expect(
      Object.keys(store?.flashcardProgress ?? {}),
      'Pressing "1" while focused inside flashcard-filter-topic <select> must not rate card',
    ).toHaveLength(0);

    // 2. Focus <input> (global-search-input) and type '1 2 3' -> must type cleanly and NOT rate card
    await page.getByTestId('global-search-trigger').click();
    const searchInput = page.getByTestId('global-search-input');
    await expect(searchInput).toBeFocused();
    await searchInput.fill('');
    await page.keyboard.type('1 2 3');
    expect(await searchInput.inputValue()).toBe('1 2 3');

    await page.keyboard.press('Escape');
    store = await readProgress(page);
    expect(
      Object.keys(store?.flashcardProgress ?? {}),
      'Typing "1 2 3" inside <input> must not trigger flashcard rating',
    ).toHaveLength(0);
  });

  test('T2-FA11-02 Empty filtered rating pile shows graceful empty state and allows filter reset', async ({
    page,
  }) => {
    await gotoRoute(page, '/flashcards');

    await setFilterControl(page, 'flashcard-filter-rating', 'review', /ต้องทบทวน/);
    expect(await page.locator('#main-content').innerText()).toMatch(/ไม่พบ|ไม่มี|ว่าง|การ์ด/);

    await setFilterControl(page, 'flashcard-filter-rating', 'all', /ทั้งหมด/);
    await expect(page.getByTestId('flashcard-card')).toBeVisible();
    await expect(page.locator('#main-content')).toContainText(
      /\b1\s*\/\s*54\b|\b54\s*(?:ใบ|การ์ด|ข้อ)/,
    );
  });

  test('T2-FA11-03 Rapid flipping does not inflate reviewCount and rating increments count cleanly by 1', async ({
    page,
  }) => {
    await gotoRoute(page, '/flashcards');

    const flipBtn = page.getByTestId('flashcard-flip-btn');
    for (let i = 0; i < 5; i += 1) {
      await flipBtn.click();
    }

    let store = await readProgress(page);
    expect(Object.keys(store?.flashcardProgress ?? {})).toHaveLength(0);

    await page.getByTestId('flashcard-rate-mastered').click();
    await expect
      .poll(async () => Object.values((await readProgress(page))?.flashcardProgress ?? {}).length)
      .toBe(1);
    store = await readProgress(page);
    const records = Object.values(store?.flashcardProgress ?? {});
    expect(records).toHaveLength(1);
    expect(records[0].reviewCount).toBe(1);
  });

  test('T2-FA11-04 prefers-reduced-motion: reduce flips card cleanly without 3D animation clipping or hang', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await gotoRoute(page, '/flashcards');

    const card = page.getByTestId('flashcard-card');
    const frontSnap = await captureFlashcardSnapshot(page);

    await page.getByTestId('flashcard-flip-btn').click();
    await assertFlashcardFlipped(page, frontSnap);
    await assertZeroKatexErrors(card);

    await page.getByTestId('flashcard-rate-mastered').click();
    await expect
      .poll(async () => Object.keys((await readProgress(page))?.flashcardProgress ?? {}).length)
      .toBe(1);
  });

  test('T2-FA11-05 Pre-flip rating guard & deck index boundary clamping at index 0', async ({
    page,
  }) => {
    await gotoRoute(page, '/flashcards');

    const card = page.getByTestId('flashcard-card');
    const initialFront = (await card.innerText()).trim();
    await blurActiveElement(page);

    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    expect((await card.innerText()).trim()).toBe(initialFront);

    // If pre-flip rating button is rendered, it must be disabled before flip
    const masteredBtn = page.getByTestId('flashcard-rate-mastered');
    if ((await masteredBtn.count()) > 0 && (await masteredBtn.isVisible())) {
      await expect(masteredBtn).toBeDisabled();
    }

    // UNCONDITIONALLY verify keyboard shortcut '1' is ignored prior to flipping
    await page.keyboard.press('1');
    const store = await readProgress(page);
    expect(
      Object.keys(store?.flashcardProgress ?? {}),
      'Pressing keyboard "1" before flipping must NOT record a flashcard rating',
    ).toHaveLength(0);
  });
});

// ============================================================================
// Tier 2 — FA12: Traffic-Light Cutoffs, Corrupt Storage & Import Validation (7 tests)
// ============================================================================

test.describe('Tier 2 — FA12: Mastery Thresholds, Mistake Dedup & Storage Recovery', () => {
  test('T2-FA12-01 Minimum-sample neutral guard (<3 attempts stays unrated, NOT alarming red)', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);
    await expect(page.getByTestId('practice-question-card')).toBeVisible();

    for (let i = 0; i < 2; i += 1) {
      await getPracticeStepper(page, i).click();
      await solveCurrentMcq(page, 'wrong');
    }

    await gotoRoute(page, '/progress');
    const setsLight = page.getByTestId('progress-traffic-light-sets');
    await assertTrafficLightStatus(setsLight, 'unrated');
    expect(await setsLight.getAttribute('data-status')).not.toBe('red');
    expect(await setsLight.innerText()).not.toMatch(/ควรทบทวนเร่งด่วน/);
  });

  test('T2-FA12-02 Exact Traffic-Light thresholds (75% green, 50% amber, 33.3% red) with unset confidence', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    // sets: 3 correct + 1 wrong = 75.0% exact -> green
    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);
    await expect(page.getByTestId('practice-question-card')).toBeVisible();
    const setsTargets: Array<'correct' | 'wrong'> = ['correct', 'correct', 'correct', 'wrong'];
    for (let i = 0; i < setsTargets.length; i += 1) {
      await getPracticeStepper(page, i).click();
      await solveCurrentMcq(page, setsTargets[i]);
    }

    // functions-quadratic: 2 correct + 2 wrong = 50.0% exact -> amber
    await setFilterControl(page, 'practice-filter-topic', 'functions-quadratic', /ฟังก์ชันกำลังสอง/);
    await expect(page.getByTestId('practice-question-card')).toBeVisible();
    const quadTargets: Array<'correct' | 'wrong'> = ['correct', 'correct', 'wrong', 'wrong'];
    for (let i = 0; i < quadTargets.length; i += 1) {
      await getPracticeStepper(page, i).click();
      await solveCurrentMcq(page, quadTargets[i]);
    }

    // statistics: 1 correct + 2 wrong = 33.3% -> red
    await setFilterControl(page, 'practice-filter-topic', 'statistics', /สถิติ/);
    await expect(page.getByTestId('practice-question-card')).toBeVisible();
    const statTargets: Array<'correct' | 'wrong'> = ['correct', 'wrong', 'wrong'];
    for (let i = 0; i < statTargets.length; i += 1) {
      await getPracticeStepper(page, i).click();
      await solveCurrentMcq(page, statTargets[i]);
    }

    await gotoRoute(page, '/progress');
    await assertTrafficLightStatus(page.getByTestId('progress-traffic-light-sets'), 'green');
    await assertTrafficLightStatus(
      page.getByTestId('progress-traffic-light-functions-quadratic'),
      'amber',
    );
    await assertTrafficLightStatus(page.getByTestId('progress-traffic-light-statistics'), 'red');
  });

  test.describe('Corrupt Storage Fault Injection', () => {
    test.use({ allowConsoleErrors: true });

    test('T2-FA12-03 Corrupt JSON in localStorage backs up to thai_math_sme_corrupt_backup and shows storage-warning-banner', async ({
      page,
    }) => {
      const corruptPayload = '{not valid json!!!';
      await seedCorruptProgress(page, corruptPayload);
      await gotoRoute(page, '/progress');

      await assertSingleH1(page);
      for (const topicId of ALL_MATH1_TOPICS) {
        await expect(page.getByTestId(`progress-topic-row-${topicId}`)).toBeVisible();
      }

      await expect(page.getByTestId('storage-warning-banner')).toBeVisible();
      expect(await readCorruptBackup(page)).toBe(corruptPayload);
      expect((await readProgress(page))?.schemaVersion).toBe(1);
    });

    test('T2-FA12-07 Unsupported future schemaVersion / corrupted field types in localStorage on boot recovers safely', async ({
      page,
    }) => {
      const badSchemaObj = { schemaVersion: 99, completedSubtopics: 'bad' };
      const rawBad = JSON.stringify(badSchemaObj);
      await seedRawProgress(page, badSchemaObj);
      await gotoRoute(page, '/progress');

      await assertSingleH1(page);
      await expect(page.getByTestId('storage-warning-banner')).toBeVisible();
      expect(await readCorruptBackup(page)).toBe(rawBad);

      const recovered = await readProgress(page);
      expect(recovered?.schemaVersion).toBe(1);
      expect(Array.isArray(recovered?.completedSubtopics)).toBe(true);
    });
  });

  test('T2-FA12-04 Malformed JSON and invalid schemaVersion 999 imports are rejected while preserving existing progress', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subId = await openFirstSubtopicOfTopic(page, 'sets');
    await page.getByTestId('note-complete-btn').click();
    await expect
      .poll(async () => (await readProgress(page))?.completedSubtopics)
      .toEqual([subId]);

    await gotoRoute(page, '/progress');

    const getPortabilityScope = async () => {
      const input = page.getByTestId('progress-import-input');
      const container = page
        .locator(
          '#main-content section, #main-content article, #main-content form, #main-content > div > div',
        )
        .filter({ has: input })
        .last();
      return (await container.count()) > 0 ? container : page.locator('#main-content');
    };

    // 1. Invalid syntax JSON — auto-retrying assertion WITHOUT matching static "JSON" or "คลังข้อผิดพลาด"
    const scope1 = await getPortabilityScope();
    const syntaxErrorPattern =
      /ไม่ถูกต้อง|ไม่สามารถอ่าน|เสียหาย|ล้มเหลว|นำเข้าไม่สำเร็จ|เกิดข้อผิดพลาด|invalid/i;
    await expect(scope1).not.toContainText(syntaxErrorPattern);

    await page.getByTestId('progress-import-input').setInputFiles({
      name: 'bad-syntax.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{bad json', 'utf8'),
    });

    await expect(
      page.locator('[role="alert"], [aria-live="assertive"]').or(scope1).first(),
    ).toBeVisible();
    await expect(scope1).toContainText(syntaxErrorPattern);
    expect((await readProgress(page))?.completedSubtopics).toEqual([subId]);

    // 2. Reload cleanly so Upload 1's error alert cannot bleed into Upload 2, then test schemaVersion: 999
    await page.reload({ waitUntil: 'domcontentloaded' });
    expect((await readProgress(page))?.completedSubtopics).toEqual([subId]);

    const scope2 = await getPortabilityScope();
    const schemaErrorPattern = /ไม่รองรับ|เวอร์ชัน|schema|version/i;
    await expect(scope2).not.toContainText(schemaErrorPattern);

    await page.getByTestId('progress-import-input').setInputFiles({
      name: 'future-version.json',
      mimeType: 'application/json',
      buffer: Buffer.from(
        JSON.stringify({ schemaVersion: 999, completedSubtopics: [] }),
        'utf8',
      ),
    });

    await expect(scope2).toContainText(schemaErrorPattern);
    expect((await readProgress(page))?.completedSubtopics).toEqual([subId]);
  });

  test('T2-FA12-05 Duplicate wrong attempts on same question increment wrongCount without duplicating Mistake Notebook rows', async ({
    page,
  }) => {
    await gotoRoute(page, '/practice');
    await setFilterControl(page, 'practice-filter-topic', 'sets', /เซต/);
    await setFilterControl(page, 'practice-filter-type', 'mcq5', /ปรนัย/);

    const firstWrong = await solveCurrentMcq(page, 'wrong');

    // Retry the exact same Q0 with another wrong answer
    const retryBtn = page
      .locator('#main-content button:not([data-testid^="mistakes-retry-"])')
      .filter({ hasText: /ลองใหม่|ทำอีกครั้ง|รีเซ็ต|ทำใหม่/ })
      .first();
    if ((await retryBtn.count()) > 0 && (await retryBtn.isVisible())) {
      await retryBtn.click();
    }
    await page.getByTestId(`practice-mcq-option-${firstWrong.choice}`).click();
    await expect(page.getByTestId('practice-submit-btn')).toBeEnabled();
    await page.getByTestId('practice-submit-btn').click();
    await expect(page.getByTestId('practice-feedback-banner')).toBeVisible();
    await expect
      .poll(
        async () =>
          (await readProgress(page))?.mistakeNotebook[firstWrong.questionId]?.wrongCount ?? 0,
      )
      .toBeGreaterThanOrEqual(2);

    await gotoRoute(page, '/mistakes');
    await expect(page.locator('[data-testid^="mistakes-retry-"]')).toHaveCount(1);

    const store = await readProgress(page);
    expect(store?.mistakeNotebook[firstWrong.questionId]?.wrongCount).toBeGreaterThanOrEqual(2);
  });

  test('T2-FA12-06 Empty Mistake Notebook and empty Bookmarks Hub render clean cold-start states', async ({
    page,
  }) => {
    await gotoRoute(page, '/mistakes');
    await assertSingleH1(page);
    await expect(page.locator('[data-testid^="mistakes-retry-"]')).toHaveCount(0);
    // Avoid matching static page title "ข้อผิดพลาด"
    await expect(page.locator('#main-content')).toContainText(/ยังไม่มี|ว่าง|ไม่พบ|ยอดเยี่ยม/);
    const cta = page
      .locator(
        '#main-content a[href*="#/practice"], #main-content a[href*="#/mock"], #main-content button',
      )
      .filter({ hasText: /ฝึก|โจทย์|จำลองสอบ/ })
      .first();
    await expect(cta).toBeVisible();

    await gotoRoute(page, '/progress');
    for (const tabId of [
      'bookmarks-tab-notes',
      'bookmarks-tab-formulas',
      'bookmarks-tab-questions',
    ] as const) {
      await page.getByTestId(tabId).click();
      const panel = await getActiveBookmarksPanel(page, tabId);
      await expect(panel).toBeVisible();
      await assertZeroKatexErrors(panel);
      await expect(panel).toContainText(/ยังไม่มี|ว่าง|ไม่พบ|ไม่มีรายการ/);

      if (tabId === 'bookmarks-tab-notes') {
        await expect(panel.locator('a[href*="#/notes/"]')).toHaveCount(0);
      } else if (tabId === 'bookmarks-tab-formulas') {
        await expect(panel.locator('[data-testid^="formula-card-"]')).toHaveCount(0);
      } else {
        await expect(panel.locator('a[href*="#/practice?"]')).toHaveCount(0);
      }
    }
  });
});
