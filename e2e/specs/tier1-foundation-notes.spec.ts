import {
  ALL_MATH1_TOPICS,
  ALL_NAV_LINK_TESTIDS,
  MATH2_EXCLUDED_TOPICS,
  MATH2_INCLUDED_TOPICS,
  assertNoHorizontalOverflow,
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
  readProgress,
  solveConceptCheck,
  test,
} from '../fixtures/app';
import { activateFormulaTab } from '../fixtures/practiceHelpers';

// ============================================================================
// Tier 1 — FA01: Foundation, Academic Editorial System, Offline Fonts/KaTeX & Shell
// (7 tests; 6 tagged @m1-smoke for live verification against M1 dist/)
// ============================================================================

test.describe('Tier 1 — FA01: Foundation, Design System, Offline Fonts & Responsive Shell', () => {
  test('T1-FA01-01 @m1-smoke Document locale, Academic Editorial surfaces, Thai typography metrics & semantic landmarks', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    await page.evaluate(() => document.fonts.ready);

    await expect(page.locator('html')).toHaveAttribute('lang', 'th');
    const title = await page.title();
    expect(title.trim().length, 'Document <title> must be non-empty').toBeGreaterThan(0);

    await expect(page.locator('header').first()).toBeVisible();
    await expect(page.getByTestId('curriculum-sidebar')).toBeVisible();
    await expect(page.locator('nav').first()).toBeVisible();
    await expect(page.locator('main#main-content')).toBeVisible();
    await expect(page.locator('footer').first()).toBeVisible();
    await assertSingleH1(page);

    const styleMetrics = await page.evaluate(() => {
      const bodyStyle = window.getComputedStyle(document.body);
      const fontSize = parseFloat(bodyStyle.fontSize);
      const lineHeight = parseFloat(bodyStyle.lineHeight);
      const loadedFamilies = Array.from(document.fonts)
        .filter((f) => f.status === 'loaded')
        .map((f) => f.family.replace(/['"]/g, ''));
      return {
        backgroundColor: bodyStyle.backgroundColor,
        fontSize,
        lineHeight,
        ratio: Number.isFinite(lineHeight) && fontSize > 0 ? lineHeight / fontSize : 0,
        loadedFamilies,
      };
    });

    expect(styleMetrics.backgroundColor).toBe('rgb(250, 248, 244)');
    expect(
      styleMetrics.ratio,
      `Thai body line-height ratio (${styleMetrics.ratio.toFixed(2)}) must be >= 1.6 to prevent tone-mark clipping`,
    ).toBeGreaterThanOrEqual(1.6);

    const hasThaiBundledFont = styleMetrics.loadedFamilies.some((fam) =>
      /IBM Plex Sans Thai|Sarabun/i.test(fam),
    );
    expect(
      hasThaiBundledFont,
      `Expected loaded IBM Plex Sans Thai or Sarabun font; found [${styleMetrics.loadedFamilies.join(', ')}]`,
    ).toBe(true);

    await assertZeroKatexErrors(page);
  });

  test('T1-FA01-02 @m1-smoke 100% offline bundled WOFF2 fonts & assets with zero external CDN requests', async ({
    page,
  }) => {
    const offline = await enableStrictOffline(page);

    for (const route of ['/', '/formulas', '/labs']) {
      await gotoRoute(page, route);
      await assertZeroKatexErrors(page);
    }

    await page.evaluate(() => document.fonts.ready);
    offline.assertZeroExternalRequests();

    const resourceUrls = await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .map((entry) => entry.name),
    );
    const allLocalUrls = [...offline.loadedLocalUrls, ...resourceUrls];
    const hasLocalWoff2 = allLocalUrls.some(
      (u) =>
        /\.woff2(\?|$)/i.test(u) &&
        /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])/i.test(u),
    );
    expect(
      hasLocalWoff2,
      'Expected at least 1 locally bundled .woff2 font asset served from loopback',
    ).toBe(true);
  });

  test('T1-FA01-03 @m1-smoke Desktop 272px persistent sidebar & all 10 frozen nav-link-* routes navigate cleanly', async ({
    page,
  }) => {
    await gotoRoute(page, '/');

    const sidebar = page.getByTestId('curriculum-sidebar');
    await expect(sidebar).toBeVisible();
    const sidebarBox = await sidebar.boundingBox();
    expect(sidebarBox, 'Expected sidebar bounding box on desktop').toBeTruthy();
    expect(sidebarBox!.width).toBeGreaterThanOrEqual(220);
    expect(sidebarBox!.width).toBeLessThanOrEqual(320);

    await expect(page.getByTestId('nav-drawer-toggle')).toBeHidden();

    for (const testId of ALL_NAV_LINK_TESTIDS) {
      const link = page.getByTestId(testId);
      await expect(link).toHaveCount(1);
      await expect(link).toBeVisible();
    }

    const hops: Array<{ testId: (typeof ALL_NAV_LINK_TESTIDS)[number]; hash: string }> = [
      { testId: 'nav-link-labs', hash: '#/labs' },
      { testId: 'nav-link-practice', hash: '#/practice' },
      { testId: 'nav-link-formulas', hash: '#/formulas' },
      { testId: 'nav-link-home', hash: '#/' },
    ];

    for (const hop of hops) {
      const link = page.getByTestId(hop.testId);
      await link.click();
      await expect.poll(async () => getHashPath(page)).toBe(hop.hash);
      await expect(link).toHaveAttribute('aria-current', 'page');
      await assertSingleH1(page);
    }
  });

  test('T1-FA01-04 @m1-smoke All 12 frozen HashRouter routes mount cleanly with single <h1> and zero runtime errors', async ({
    page,
  }) => {
    const routes = [
      '/',
      '/notes',
      '/notes/sets/overview',
      '/formulas',
      '/labs',
      '/labs/lab-quadratic',
      '/practice',
      '/target-test',
      '/mock',
      '/flashcards',
      '/mistakes',
      '/progress',
    ];

    for (const route of routes) {
      await gotoRoute(page, route);
      await assertSingleH1(page);
      await assertZeroKatexErrors(page);
      await assertNoHorizontalOverflow(page, 1);
    }
  });

  test('T1-FA01-05 @m1-smoke HashRouter-safe skip-to-main button & global search modal trigger (button + Ctrl+K)', async ({
    page,
  }) => {
    await gotoRoute(page, '/labs');

    const skipBtn = page.getByTestId('skip-to-main');
    await skipBtn.focus();
    await expect(skipBtn).toBeVisible();
    await page.keyboard.press('Enter');

    expect(await getHashPath(page)).toBe('#/labs');
    const activeInMain = await page.evaluate(() => {
      const main = document.getElementById('main-content');
      const active = document.activeElement;
      return Boolean(main && active && (active === main || main.contains(active)));
    });
    expect(activeInMain, 'Focus should move into #main-content without clobbering HashRouter').toBe(
      true,
    );

    const trigger = page.getByTestId('global-search-trigger');
    await trigger.click();
    const dialog = page.locator('[role="dialog"][aria-modal="true"]').first();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);

    await page.keyboard.press('Control+k');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });

  test.describe('Mobile 375x812 Drawer Navigation', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test('T1-FA01-06 @m1-smoke Mobile 375x812 header, 44x44px drawer toggle, slide-over drawer open & navigation auto-close', async ({
      page,
    }) => {
      await gotoRoute(page, '/');

      const toggle = page.getByTestId('nav-drawer-toggle');
      await expect(toggle).toBeVisible();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(toggle).toHaveAttribute('aria-controls', 'curriculum-sidebar');

      const toggleBox = await toggle.boundingBox();
      expect(toggleBox, 'Expected mobile drawer toggle bounding box').toBeTruthy();
      expect(toggleBox!.width).toBeGreaterThanOrEqual(44);
      expect(toggleBox!.height).toBeGreaterThanOrEqual(44);

      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');

      const sidebar = page.getByTestId('curriculum-sidebar');
      await expect(sidebar).toBeVisible();
      await expect
        .poll(async () => {
          const box = await sidebar.boundingBox();
          return box !== null && box.x >= -1 && box.x < 375 && box.width >= 180;
        })
        .toBe(true);

      const labsLink = page.getByTestId('nav-link-labs');
      await expect(labsLink).toBeVisible();
      await labsLink.click();

      await expect.poll(async () => getHashPath(page)).toBe('#/labs');
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });
  });

  test('T1-FA01-07 Offline KaTeX htmlAndMathml accessible dual rendering on live math routes', async ({
    page,
  }) => {
    const offline = await enableStrictOffline(page);

    await gotoRoute(page, '/formulas');
    const formulaKatex = page.locator('.katex');
    const formulaCount = await formulaKatex.count();
    expect(formulaCount).toBeGreaterThanOrEqual(3);
    await expect(page.locator('.katex .katex-mathml')).toHaveCount(formulaCount);
    await expect(page.locator('.katex .katex-html[aria-hidden="true"]')).toHaveCount(
      formulaCount,
    );
    await assertZeroKatexErrors(page);

    await openFirstSubtopicOfTopic(page, 'sets');
    const noteKatex = page.locator('.katex');
    const noteCount = await noteKatex.count();
    expect(noteCount).toBeGreaterThanOrEqual(1);
    await expect(page.locator('.katex .katex-mathml')).toHaveCount(noteCount);
    await expect(page.locator('.katex .katex-html[aria-hidden="true"]')).toHaveCount(noteCount);
    await assertZeroKatexErrors(page);

    offline.assertZeroExternalRequests();
  });
});

// ============================================================================
// Tier 1 — FA02: Thai Exam Track Picker & 3-Level IPST Topic Tree (5 tests)
// ============================================================================

test.describe('Tier 1 — FA02: Thai Exam Track Picker & 3-Level IPST Topic Tree', () => {
  test('T1-FA02-01 Default A-Level Math 1 (61) track displays all 6 chapters across all 4 official IPST strands', async ({
    page,
  }) => {
    await gotoRoute(page, '/');

    const math1Btn = page.getByTestId('track-picker-math1');
    await expect(math1Btn).toBeVisible();
    const pressed = await math1Btn.getAttribute('aria-pressed');
    const selected = await math1Btn.getAttribute('aria-selected');
    expect(pressed === 'true' || selected === 'true').toBe(true);

    for (const topicId of ALL_MATH1_TOPICS) {
      const node = page.getByTestId(`sidebar-topic-${topicId}`);
      await expect(node).toHaveCount(1);
      await expect(node).toBeVisible();
    }

    const pageText = await page.locator('body').innerText();
    for (const strandLabel of [
      'จำนวนและพีชคณิต',
      'การวัดและเรขาคณิต',
      'สถิติและความน่าจะเป็น',
      'แคลคูลัส',
    ]) {
      expect(pageText, `Missing official IPST strand "${strandLabel}"`).toContain(strandLabel);
    }
  });

  test('T1-FA02-02 Switching to A-Level Math 2 (62) scopes sidebar to 3 core chapters and excludes Math-1-only chapters', async ({
    page,
  }) => {
    await gotoRoute(page, '/');

    await page.getByTestId('track-picker-math2').click();

    for (const topicId of MATH2_INCLUDED_TOPICS) {
      await expect(page.getByTestId(`sidebar-topic-${topicId}`)).toHaveCount(1);
      await expect(page.getByTestId(`sidebar-topic-${topicId}`)).toBeVisible();
    }
    for (const topicId of MATH2_EXCLUDED_TOPICS) {
      await expect(page.getByTestId(`sidebar-topic-${topicId}`)).toHaveCount(0);
    }

    await page.getByTestId('track-picker-math1').click();
    for (const topicId of ALL_MATH1_TOPICS) {
      await expect(page.getByTestId(`sidebar-topic-${topicId}`)).toHaveCount(1);
    }
  });

  test('T1-FA02-03 3-level Strand -> Chapter -> Subtopic tree expands cleanly and navigates to Revision Note', async ({
    page,
  }) => {
    await gotoRoute(page, '/');

    const setsSubtopics = await expandTopicAndGetSubtopics(page, 'sets');
    expect(await setsSubtopics.count()).toBeGreaterThanOrEqual(3);
    const setsSubId = await openFirstSubtopicOfTopic(page, 'sets');
    expect(await getHashPath(page)).toContain(`#/notes/sets/${setsSubId}`);
    await expect(page.getByTestId(`note-subtopic-${setsSubId}`)).toBeVisible();
    await assertSingleH1(page);

    const calcSubtopics = await expandTopicAndGetSubtopics(page, 'calculus');
    expect(await calcSubtopics.count()).toBeGreaterThanOrEqual(3);
    const calcSubId = await openFirstSubtopicOfTopic(page, 'calculus');
    expect(await getHashPath(page)).toContain(`#/notes/calculus/${calcSubId}`);
    await expect(page.getByTestId(`note-subtopic-${calcSubId}`)).toBeVisible();
    await assertSingleH1(page);
  });

  test('T1-FA02-04 Selected exam track (a-level-math2) persists in localStorage across full page reload', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    await page.getByTestId('track-picker-math2').click();

    await expect
      .poll(async () => (await readProgress(page))?.activeTrack)
      .toBe('a-level-math2');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#main-content')).toBeVisible();

    const math2Btn = page.getByTestId('track-picker-math2');
    const pressed = await math2Btn.getAttribute('aria-pressed');
    const selected = await math2Btn.getAttribute('aria-selected');
    expect(pressed === 'true' || selected === 'true').toBe(true);

    for (const topicId of MATH2_INCLUDED_TOPICS) {
      await expect(page.getByTestId(`sidebar-topic-${topicId}`)).toBeVisible();
    }
    for (const topicId of MATH2_EXCLUDED_TOPICS) {
      await expect(page.getByTestId(`sidebar-topic-${topicId}`)).toHaveCount(0);
    }
  });

  test('T1-FA02-05 Completing a subtopic updates completion indicator in Topic Tree and #/notes overview', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subId = await openFirstSubtopicOfTopic(page, 'sets');

    await page.getByTestId('note-complete-btn').click();
    await expect
      .poll(async () => (await readProgress(page))?.completedSubtopics.includes(subId))
      .toBe(true);

    await gotoRoute(page, '/notes');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#main-content')).toBeVisible();

    const persisted = await readProgress(page);
    expect(persisted?.completedSubtopics).toContain(subId);

    const setsSubtopics = await expandTopicAndGetSubtopics(page, 'sets');
    const sidebarText = await page.getByTestId('curriculum-sidebar').innerText();
    const notesText = await page.locator('#main-content').innerText();
    const subtopicNode = page.getByTestId(`sidebar-subtopic-${subId}`);
    const subAttrCompleted =
      (await subtopicNode.getAttribute('data-completed')) === 'true' ||
      /✓|เสร็จ|จบแล้ว|1\s*\/\s*3|1\s*\/\s*18/.test(`${sidebarText} ${notesText}`);

    expect(await setsSubtopics.count()).toBeGreaterThanOrEqual(3);
    expect(
      subAttrCompleted,
      'Expected visible completion indicator in Topic Tree or #/notes overview after reload',
    ).toBe(true);
  });
});

// ============================================================================
// Tier 1 — FA03: Structured Thai Revision Notes, Worked Examples & Concept Checks (6 tests)
// ============================================================================

test.describe('Tier 1 — FA03: Structured Thai Revision Notes, Worked Examples & Concept Checks', () => {
  test('T1-FA03-01 Revision Note renders Learning Objectives, structured sections, KaTeX equations & breadcrumbs', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subId = await openFirstSubtopicOfTopic(page, 'functions-quadratic');

    const noteRoot = page.getByTestId(`note-subtopic-${subId}`);
    await expect(noteRoot).toBeVisible();
    await assertSingleH1(page);

    const noteText = await noteRoot.innerText();
    expect(noteText).toMatch(/สิ่งที่ต้องรู้|วัตถุประสงค์|จุดประสงค์/);

    expect(await noteRoot.locator('h2').count()).toBeGreaterThanOrEqual(1);
    expect(await noteRoot.locator('.katex').count()).toBeGreaterThanOrEqual(1);
    await assertZeroKatexErrors(noteRoot);

    const breadcrumb = page.locator('nav[aria-label*="breadcrumb" i], nav[aria-label*="เส้นทาง"]');
    await expect(breadcrumb.first()).toBeVisible();
  });

  test('T1-FA03-02 Sticky Table of Contents uses <button> controls and jumps without corrupting HashRouter URL', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    await openFirstSubtopicOfTopic(page, 'functions-quadratic');

    const tocButtons = page.locator('[data-testid^="note-toc-btn-"]');
    const count = await tocButtons.count();
    expect(count, 'Expected at least 2 sticky ToC buttons on Revision Note').toBeGreaterThanOrEqual(
      2,
    );

    for (let i = 0; i < count; i += 1) {
      const tag = await tocButtons.nth(i).evaluate((el) => el.tagName.toUpperCase());
      expect(tag, 'HashRouter ToC controls MUST be <button>, never raw <a href="#...">').toBe(
        'BUTTON',
      );
    }

    const hashBefore = await getHashPath(page);
    await tocButtons.last().click();
    expect(await getHashPath(page)).toBe(hashBefore);
  });

  test('T1-FA03-03 Worked Example stepper progresses step-by-step (next), reveals all (reveal-all) and resets (reset)', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subtopics = await expandTopicAndGetSubtopics(page, 'sets');
    const subCount = await subtopics.count();

    let exId = '';
    for (let i = 0; i < subCount; i += 1) {
      await subtopics.nth(i).click();
      await expect(page.locator('[data-testid^="note-subtopic-"]').first()).toBeVisible();
      const ids = await getWorkedExampleRootIds(page);
      if (ids.length > 0) {
        exId = ids[0];
        break;
      }
    }
    expect(exId, 'Expected at least one worked-example-* in sets subtopics').toBeTruthy();

    const exRoot = page.getByTestId(exId);
    const nextBtn = page.getByTestId(`${exId}-next`);
    const revealAllBtn = page.getByTestId(`${exId}-reveal-all`);
    const resetBtn = page.getByTestId(`${exId}-reset`);

    await expect(nextBtn).toBeEnabled();
    const initialTextLen = (await exRoot.innerText()).trim().length;

    await nextBtn.click();
    await expect
      .poll(async () => (await exRoot.innerText()).trim().length)
      .toBeGreaterThan(initialTextLen);

    await revealAllBtn.click();
    await expect(nextBtn).toBeDisabled();
    const fullTextLen = (await exRoot.innerText()).trim().length;
    expect(fullTextLen).toBeGreaterThan(initialTextLen);

    await resetBtn.click();
    await expect(nextBtn).toBeEnabled();
    await expect
      .poll(async () => (await exRoot.innerText()).trim().length)
      .toBeLessThan(fullTextLen);
  });

  test('T1-FA03-04 Inline Concept Check grades answer with instant feedback and persists solved state across reload', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    let checkRootId = '';
    for (const topicId of ['sets', 'functions-quadratic'] as const) {
      const subtopics = await expandTopicAndGetSubtopics(page, topicId);
      const subCount = await subtopics.count();
      for (let i = 0; i < subCount; i += 1) {
        await subtopics.nth(i).click();
        await expect(page.locator('[data-testid^="note-subtopic-"]').first()).toBeVisible();
        const mcqIds = await getMcqConceptCheckRootIds(page);
        if (mcqIds.length > 0) {
          checkRootId = mcqIds[0];
          break;
        }
      }
      if (checkRootId) {
        break;
      }
    }
    expect(
      checkRootId,
      'Expected at least one MCQ concept-check-* in sets or functions-quadratic subtopics',
    ).toBeTruthy();

    const solvedId = await solveConceptCheck(page, checkRootId);
    const feedback = page.getByTestId(`${checkRootId}-feedback`);
    await expect(feedback).toBeVisible();
    expect((await feedback.innerText()).trim().length).toBeGreaterThan(0);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#main-content')).toBeVisible();

    const afterReload = await readProgress(page);
    expect(afterReload?.conceptCheckSolved).toContain(solvedId);
  });

  test('T1-FA03-05 Subtopic Bookmark & Mark Complete toggles sync aria-pressed and persist across reload', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subId = await openFirstSubtopicOfTopic(page, 'trig');

    const bookmarkBtn = page.getByTestId('note-bookmark-btn');
    const completeBtn = page.getByTestId('note-complete-btn');

    await bookmarkBtn.click();
    await completeBtn.click();

    await expect(bookmarkBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(completeBtn).toHaveAttribute('aria-pressed', 'true');

    let store = await readProgress(page);
    expect(store?.bookmarkedSubtopics).toContain(subId);
    expect(store?.completedSubtopics).toContain(subId);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('note-bookmark-btn')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('note-complete-btn')).toHaveAttribute('aria-pressed', 'true');

    await page.getByTestId('note-bookmark-btn').click();
    await page.getByTestId('note-complete-btn').click();

    await expect(page.getByTestId('note-bookmark-btn')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('note-complete-btn')).toHaveAttribute('aria-pressed', 'false');

    store = await readProgress(page);
    expect(store?.bookmarkedSubtopics).not.toContain(subId);
    expect(store?.completedSubtopics).not.toContain(subId);
  });

  test('T1-FA03-06 Embedded Interactive Lab slot renders ready lab or deep-links cleanly to full Interactive Lab', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    const subtopics = await expandTopicAndGetSubtopics(page, 'functions-quadratic');
    const count = await subtopics.count();

    let verified = false;
    for (let i = 0; i < count; i += 1) {
      await subtopics.nth(i).click();
      await expect(page.locator('[data-testid^="note-subtopic-"]').first()).toBeVisible();

      const embeddedLab = page.locator('[data-testid^="lab-"][data-lab-ready="true"]').first();
      if ((await embeddedLab.count()) > 0 && (await embeddedLab.isVisible())) {
        await expect(embeddedLab.locator('svg').first()).toBeVisible();
        verified = true;
        break;
      }

      const labLink = page
        .locator('#main-content')
        .locator('a[href*="#/labs/"], button')
        .filter({ hasText: /ห้องแล็บ|ทดลอง|เปิดแล็บ|Interactive/i })
        .first();
      if ((await labLink.count()) > 0 && (await labLink.isVisible())) {
        await labLink.click();
        await expect
          .poll(async () => getHashPath(page))
          .toMatch(/^#\/labs\/lab-/);
        await expect(
          page.locator('[data-testid^="lab-"][data-lab-ready="true"]').first(),
        ).toBeVisible();
        verified = true;
        break;
      }
    }

    expect(
      verified,
      'Expected functions-quadratic subtopics to embed a ready lab or provide a working lab deep-link',
    ).toBe(true);
  });
});

// ============================================================================
// Tier 1 — FA04: Printable Formula Cheat Sheet & Bilingual Global Search (6 tests)
// ============================================================================

test.describe('Tier 1 — FA04: Printable Formula Cheat Sheet & Bilingual Global Search', () => {
  test('T1-FA04-01 Global Search opens via trigger button and Ctrl+K, focuses input, and matches Thai unspaced substrings', async ({
    page,
  }) => {
    await gotoRoute(page, '/');

    await page.getByTestId('global-search-trigger').click();
    const dialog = page.locator('[role="dialog"][aria-modal="true"]').first();
    const input = page.getByTestId('global-search-input');
    await expect(dialog).toBeVisible();
    await expect(input).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);

    await page.keyboard.press('Control+k');
    await expect(dialog).toBeVisible();
    await expect(input).toBeFocused();

    await input.fill('พาราโบลา');
    const results = page.getByTestId('global-search-results');
    await expect(results).toBeVisible();
    await expect(results).toContainText(/พาราโบลา|กำลังสอง|จุดยอด/);
    expect(await results.locator('a, button').count()).toBeGreaterThanOrEqual(1);
  });

  test('T1-FA04-02 Bilingual synonym search maps Thai slang & English math terms across all 4 frozen synonym pairs', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    await page.keyboard.press('Control+k');

    const input = page.getByTestId('global-search-input');
    const results = page.getByTestId('global-search-results');

    const pairs: Array<{ query: string; expected: RegExp }> = [
      { query: 'ดิฟ', expected: /อนุพันธ์|แคลคูลัส|Derivative/i },
      { query: 'asymptote', expected: /เส้นกำกับ|ไฮเพอร์โบลา|ภาคตัดกรวย|Asymptote/i },
      { query: 'venn', expected: /เวนน์|เซต|Venn/i },
      { query: 'ค่ามาตรฐาน', expected: /ค่ามาตรฐาน|ปกติมาตรฐาน|Z|สถิติ/i },
      { query: 'z', expected: /ค่ามาตรฐาน|ปกติมาตรฐาน|Z|สถิติ/i },
    ];

    for (const pair of pairs) {
      await input.fill(pair.query);
      await expect(
        results,
        `Synonym query "${pair.query}" should surface matching results`,
      ).toContainText(pair.expected);
    }
  });

  test('T1-FA04-03 Selecting a Global Search result deep-links cleanly to destination route and closes modal', async ({
    page,
  }) => {
    await gotoRoute(page, '/');
    await page.keyboard.press('Control+k');

    await page.getByTestId('global-search-input').fill('อนุพันธ์');
    const results = page.getByTestId('global-search-results');
    const firstItem = results.locator('a, button').first();
    await expect(firstItem).toBeVisible();
    await firstItem.click();

    await expect(page.locator('[role="dialog"][aria-modal="true"]')).toHaveCount(0);
    await expect
      .poll(async () => getHashPath(page))
      .toMatch(/^#\/(notes|labs|formulas|practice)/);
    await assertSingleH1(page);
    await assertZeroKatexErrors(page);
  });

  test('T1-FA04-04 Formula Cheat Sheet (#/formulas) renders KaTeX formula cards across chapters and filters by chapter', async ({
    page,
  }) => {
    await gotoRoute(page, '/formulas');

    const allCardIds = await getFormulaCardRootIds(page);
    expect(allCardIds.length).toBeGreaterThanOrEqual(6);
    expect(await page.locator('.katex').count()).toBeGreaterThanOrEqual(6);
    await assertZeroKatexErrors(page);

    const selectFilter = page.locator('#main-content select').first();
    if ((await selectFilter.count()) > 0 && (await selectFilter.isVisible())) {
      const options = await selectFilter.locator('option').evaluateAll((els) =>
        els.map((o) => ({
          value: (o as HTMLOptionElement).value,
          label: (o.textContent ?? '').trim(),
        })),
      );
      const calcOpt = options.find(
        (o) => o.value === 'calculus' || /แคลคูลัส/i.test(o.label),
      );
      expect(calcOpt, 'Expected calculus chapter option in formula sheet filter').toBeDefined();
      await selectFilter.selectOption(calcOpt!.value);

      const filteredIds = await getFormulaCardRootIds(page);
      expect(filteredIds.length).toBeGreaterThan(0);
      expect(filteredIds.length).toBeLessThan(allCardIds.length);

      const allOpt = options.find((o) => o.value === 'all' || /ทั้งหมด/i.test(o.label));
      expect(allOpt, 'Expected "ทั้งหมด" option in formula sheet filter').toBeDefined();
      await selectFilter.selectOption(allOpt!.value);
      expect((await getFormulaCardRootIds(page)).length).toBe(allCardIds.length);
    } else {
      await activateFormulaTab(page, /แคลคูลัส/);
      const filteredIds = await getFormulaCardRootIds(page);
      expect(filteredIds.length).toBeGreaterThan(0);
      expect(filteredIds.length).toBeLessThan(allCardIds.length);

      await activateFormulaTab(page, /ทั้งหมด/);
      expect((await getFormulaCardRootIds(page)).length).toBe(allCardIds.length);
    }
  });

  test('T1-FA04-05 Pinning/unpinning formulas on #/formulas persists across reload and filters Pinned tab cleanly', async ({
    page,
  }) => {
    await gotoRoute(page, '/formulas');

    const cardIds = await getFormulaCardRootIds(page);
    expect(cardIds.length).toBeGreaterThanOrEqual(2);
    const [card1Id, card2Id] = cardIds;
    const formula1Slug = card1Id.replace(/^formula-card-/, '');

    await page.getByTestId(`${card1Id}-pin`).click();
    await expect(page.getByTestId(`${card1Id}-pin`)).toHaveAttribute('aria-pressed', 'true');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId(`${card1Id}-pin`)).toHaveAttribute('aria-pressed', 'true');
    const store = await readProgress(page);
    expect(store?.pinnedFormulaIds).toEqual([formula1Slug]);

    await activateFormulaTab(page, /ที่ปักหมุด|ปักหมุด/);
    await expect(page.getByTestId(card1Id)).toBeVisible();
    await expect(page.getByTestId(card2Id)).toHaveCount(0);

    await page.getByTestId(`${card1Id}-pin`).click();
    await expect
      .poll(async () => (await readProgress(page))?.pinnedFormulaIds.length ?? -1)
      .toBe(0);
  });

  test('T1-FA04-06 Formula Card related-lab deep link navigates directly to ready Interactive Lab', async ({
    page,
  }) => {
    await gotoRoute(page, '/formulas');

    const labLink = page
      .locator('[data-testid^="formula-card-"] a[href*="#/labs/"]')
      .or(
        page
          .locator('[data-testid^="formula-card-"] button')
          .filter({ hasText: /ห้องแล็บ|ทดลอง|Interactive/i }),
      )
      .first();

    await expect(labLink).toBeVisible();
    await labLink.click();

    await expect
      .poll(async () => getHashPath(page))
      .toMatch(/^#\/labs\/lab-/);
    await expect(
      page.locator('[data-testid^="lab-"][data-lab-ready="true"]').first(),
    ).toBeVisible();
    await assertZeroKatexErrors(page);
  });
});
