import {
  test as base,
  expect,
  type ConsoleMessage,
  type Locator,
  type Page,
} from '@playwright/test';

// ============================================================================
// Frozen Opaque-Box Contracts (PROJECT.md § Interface Contracts — ZERO src/ imports)
// ============================================================================

export const PROGRESS_STORAGE_KEY = 'thai_math_sme_progress_v1';
export const CORRUPT_BACKUP_KEY = 'thai_math_sme_corrupt_backup';

export type E2EExamTrackId = 'a-level-math1' | 'a-level-math2';

export type E2ETopicId =
  | 'sets'
  | 'functions-quadratic'
  | 'trig'
  | 'conics'
  | 'statistics'
  | 'calculus';

export type E2ELabId =
  | 'lab-quadratic'
  | 'lab-trig'
  | 'lab-calculus'
  | 'lab-sets'
  | 'lab-conics'
  | 'lab-stats';

export const ALL_MATH1_TOPICS: readonly E2ETopicId[] = [
  'sets',
  'functions-quadratic',
  'trig',
  'conics',
  'statistics',
  'calculus',
] as const;

export const MATH2_INCLUDED_TOPICS: readonly E2ETopicId[] = [
  'sets',
  'functions-quadratic',
  'statistics',
] as const;

export const MATH2_EXCLUDED_TOPICS: readonly E2ETopicId[] = [
  'trig',
  'conics',
  'calculus',
] as const;

export const ALL_LAB_IDS: readonly E2ELabId[] = [
  'lab-quadratic',
  'lab-trig',
  'lab-calculus',
  'lab-sets',
  'lab-conics',
  'lab-stats',
] as const;

export const ALL_NAV_LINK_TESTIDS = [
  'nav-link-home',
  'nav-link-notes',
  'nav-link-labs',
  'nav-link-practice',
  'nav-link-target-test',
  'nav-link-mock',
  'nav-link-flashcards',
  'nav-link-formulas',
  'nav-link-mistakes',
  'nav-link-progress',
] as const;

export interface E2EQuestionAttemptRecord {
  questionId: string;
  attempts: number;
  correctCount: number;
  lastStatus: 'correct' | 'wrong' | 'revealed_only';
  lastAnswerRaw: string;
  hintsUsedLast: number;
  confidence?: 'high' | 'medium' | 'low';
  bookmarked?: boolean;
  updatedAt: string;
}

export interface E2EMistakeEntry {
  questionId: string;
  topicId: string;
  wrongCount: number;
  lastWrongAnswer: string;
  lastWrongAt: string;
  resolved: boolean;
  resolvedAt?: string;
}

export interface E2EFlashcardProgressRecord {
  cardId: string;
  rating: 'mastered' | 'unsure' | 'review';
  reviewCount: number;
  lastReviewedAt: string;
}

export interface E2EActiveMockExamState {
  sessionId: string;
  presetId: string;
  titleTh: string;
  questionIds: string[];
  answers: Record<string, string>;
  flaggedIds: string[];
  currentIndex: number;
  durationSec: number;
  startedAt: string;
  targetEndMs: number;
  paused: boolean;
  remainingSecAtPause?: number;
}

export interface E2EMockExamItemResult {
  questionId: string;
  userAnswerRaw: string;
  isCorrect: boolean;
  flagged: boolean;
  earnedPoints: number;
  maxPoints: number;
}

export interface E2EMockExamResult {
  sessionId: string;
  presetId: string;
  titleTh: string;
  completedAt: string;
  durationSec: number;
  timeSpentSec: number;
  score: number;
  maxScore: number;
  mcqScore: number;
  mcqMaxScore: number;
  numericScore: number;
  numericMaxScore: number;
  topicBreakdown: Record<
    string,
    { correct: number; total: number; score: number; maxScore: number }
  >;
  items: E2EMockExamItemResult[];
}

export interface E2EProgressStoreV1 {
  schemaVersion: 1;
  activeTrack: E2EExamTrackId;
  updatedAt: string;
  completedSubtopics: string[];
  bookmarkedSubtopics: string[];
  bookmarkedQuestions: string[];
  pinnedFormulaIds: string[];
  conceptCheckSolved: string[];
  questionAttempts: Record<string, E2EQuestionAttemptRecord>;
  mistakeNotebook: Record<string, E2EMistakeEntry>;
  flashcardProgress: Record<string, E2EFlashcardProgressRecord>;
  activeMockExam: E2EActiveMockExamState | null;
  mockExamHistory: E2EMockExamResult[];
}

export function createDefaultProgressSeed(
  overrides: Partial<E2EProgressStoreV1> = {},
): E2EProgressStoreV1 {
  return {
    schemaVersion: 1,
    activeTrack: 'a-level-math1',
    updatedAt: new Date().toISOString(),
    completedSubtopics: [],
    bookmarkedSubtopics: [],
    bookmarkedQuestions: [],
    pinnedFormulaIds: [],
    conceptCheckSolved: [],
    questionAttempts: {},
    mistakeNotebook: {},
    flashcardProgress: {},
    activeMockExam: null,
    mockExamHistory: [],
    ...overrides,
  };
}

// ============================================================================
// Extended Playwright Test Fixture with Automatic Console & PageError Traps
// ============================================================================

export interface AppFixtureOptions {
  allowConsoleErrors: boolean;
  allowPageErrors: boolean;
}

export interface RuntimeErrorLog {
  pageErrors: string[];
  consoleErrors: string[];
}

export const test = base.extend<
  { runtimeErrors: RuntimeErrorLog; _errorTrapGuard: void } & AppFixtureOptions
>({
  allowConsoleErrors: [false, { option: true }],
  allowPageErrors: [false, { option: true }],
  runtimeErrors: async ({}, use) => {
    await use({ pageErrors: [], consoleErrors: [] });
  },
  _errorTrapGuard: [
    async ({ page, runtimeErrors, allowConsoleErrors, allowPageErrors }, use) => {
      const onPageError = (err: Error) => {
        runtimeErrors.pageErrors.push(err.message || String(err));
      };
      const onConsole = (msg: ConsoleMessage) => {
        if (msg.type() === 'error') {
          runtimeErrors.consoleErrors.push(msg.text());
        }
      };
      page.on('pageerror', onPageError);
      page.on('console', onConsole);
      try {
        await use();
      } finally {
        page.off('pageerror', onPageError);
        page.off('console', onConsole);
      }
      if (!allowPageErrors) {
        expect(runtimeErrors.pageErrors, 'Uncaught pageerror(s) detected').toEqual([]);
      }
      if (!allowConsoleErrors) {
        expect(runtimeErrors.consoleErrors, 'Console error(s) detected').toEqual([]);
      }
    },
    { auto: true },
  ],
});

export { expect };

// ============================================================================
// Strict Offline Network Guard
// ============================================================================

export interface OfflineGuardController {
  blockedUrls: string[];
  loadedLocalUrls: string[];
  assertZeroExternalRequests: () => void;
}

export async function enableStrictOffline(page: Page): Promise<OfflineGuardController> {
  const blockedUrls: string[] = [];
  const loadedLocalUrls: string[] = [];

  await page.route('**/*', (route) => {
    const rawUrl = route.request().url();
    if (
      rawUrl.startsWith('data:') ||
      rawUrl.startsWith('blob:') ||
      rawUrl.startsWith('about:')
    ) {
      return route.continue();
    }
    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      blockedUrls.push(rawUrl);
      return route.abort('internetdisconnected');
    }
    const isLoopback =
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === 'localhost' ||
      parsed.hostname === '[::1]';

    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && isLoopback) {
      loadedLocalUrls.push(rawUrl);
      return route.continue();
    }
    blockedUrls.push(rawUrl);
    return route.abort('internetdisconnected');
  });

  return {
    blockedUrls,
    loadedLocalUrls,
    assertZeroExternalRequests: () => {
      expect(
        blockedUrls,
        `External network requests blocked in offline mode: ${blockedUrls.join(', ')}`,
      ).toEqual([]);
    },
  };
}

// ============================================================================
// HashRouter Navigation Helpers
// ============================================================================

export function normalizeHashRoute(routePath: string): string {
  const trimmed = routePath.trim();
  if (trimmed === '' || trimmed === '/' || trimmed === '#/' || trimmed === '#') {
    return '/#/';
  }
  if (trimmed.startsWith('/#/')) {
    return trimmed;
  }
  if (trimmed.startsWith('#/')) {
    return `/${trimmed}`;
  }
  if (trimmed.startsWith('/')) {
    return `/#${trimmed}`;
  }
  return `/#/${trimmed}`;
}

export async function gotoRoute(
  page: Page,
  routePath: string,
  options?: { waitForH1?: boolean },
): Promise<void> {
  const targetUrl = normalizeHashRoute(routePath);
  await page.goto(targetUrl, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#main-content')).toBeVisible();
  if (options?.waitForH1 !== false) {
    await expect(page.locator('h1').first()).toBeVisible();
  }
}

export async function getHashPath(page: Page): Promise<string> {
  return page.evaluate(() => window.location.hash);
}

// ============================================================================
// Reload-Safe localStorage Helpers (One-Shot Guard Prevents Overwriting on Reload)
// ============================================================================

let seedSequence = 0;

function isOnLoopbackOrigin(page: Page): boolean {
  const currentUrl = page.url();
  return (
    currentUrl.startsWith('http://127.0.0.1') ||
    currentUrl.startsWith('http://localhost') ||
    currentUrl.startsWith('http://[::1]')
  );
}

async function writeStorageValueOnce(
  page: Page,
  key: string,
  rawValue: string | null,
  extraRemoveKey?: string,
): Promise<void> {
  if (isOnLoopbackOrigin(page)) {
    await page.evaluate(
      ({ k, val, removeK }) => {
        if (val === null) {
          window.localStorage.removeItem(k);
        } else {
          window.localStorage.setItem(k, val);
        }
        if (removeK) {
          window.localStorage.removeItem(removeK);
        }
      },
      { k: key, val: rawValue, removeK: extraRemoveKey ?? null },
    );
    return;
  }

  seedSequence += 1;
  const guardKey = `__e2e_seed_once_${seedSequence}_${Date.now()}__`;
  await page.addInitScript(
    ({ k, val, removeK, guard }) => {
      if (window.sessionStorage.getItem(guard)) {
        return;
      }
      window.sessionStorage.setItem(guard, '1');
      if (val === null) {
        window.localStorage.removeItem(k);
      } else {
        window.localStorage.setItem(k, val);
      }
      if (removeK) {
        window.localStorage.removeItem(removeK);
      }
    },
    { k: key, val: rawValue, removeK: extraRemoveKey ?? null, guard: guardKey },
  );
}

export async function clearProgress(page: Page): Promise<void> {
  await writeStorageValueOnce(page, PROGRESS_STORAGE_KEY, null, CORRUPT_BACKUP_KEY);
}

export async function seedProgress(
  page: Page,
  partial: Partial<E2EProgressStoreV1> = {},
): Promise<E2EProgressStoreV1> {
  const seeded = createDefaultProgressSeed(partial);
  await writeStorageValueOnce(
    page,
    PROGRESS_STORAGE_KEY,
    JSON.stringify(seeded),
    CORRUPT_BACKUP_KEY,
  );
  return seeded;
}

export async function seedRawProgress(
  page: Page,
  rawObject: Record<string, unknown>,
): Promise<void> {
  await writeStorageValueOnce(
    page,
    PROGRESS_STORAGE_KEY,
    JSON.stringify(rawObject),
    CORRUPT_BACKUP_KEY,
  );
}

export async function seedCorruptProgress(
  page: Page,
  rawString = '{corrupt_json:::not_valid',
): Promise<void> {
  await writeStorageValueOnce(page, PROGRESS_STORAGE_KEY, rawString, CORRUPT_BACKUP_KEY);
}

export async function readProgress(page: Page): Promise<E2EProgressStoreV1 | null> {
  return page.evaluate((key) => {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as E2EProgressStoreV1;
  }, PROGRESS_STORAGE_KEY);
}

export async function readRawProgressString(page: Page): Promise<string | null> {
  return page.evaluate((key) => window.localStorage.getItem(key), PROGRESS_STORAGE_KEY);
}

export async function patchProgress(
  page: Page,
  mutator: (current: E2EProgressStoreV1) => E2EProgressStoreV1,
): Promise<E2EProgressStoreV1> {
  const current = (await readProgress(page)) ?? createDefaultProgressSeed();
  const next = mutator(current);
  await page.evaluate(
    ({ key, payload }) => {
      window.localStorage.setItem(key, JSON.stringify(payload));
    },
    { key: PROGRESS_STORAGE_KEY, payload: next },
  );
  return next;
}

export async function readCorruptBackup(page: Page): Promise<string | null> {
  return page.evaluate((key) => window.localStorage.getItem(key), CORRUPT_BACKUP_KEY);
}

// ============================================================================
// React 19 Controlled Range Slider Helper
// ============================================================================

export async function setRangeValue(
  locator: Locator,
  value: number | string,
  tolerance = 0.05,
): Promise<void> {
  await expect(locator).toBeVisible();
  await expect(locator).toBeEnabled();
  const targetStr = String(value);
  await locator.evaluate((el, val) => {
    if (!(el instanceof HTMLInputElement)) {
      throw new Error(`Expected HTMLInputElement for setRangeValue, got ${el.tagName}`);
    }
    const nativeSetter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )?.set;
    if (!nativeSetter) {
      throw new Error('Could not resolve HTMLInputElement native value setter');
    }
    nativeSetter.call(el, val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, targetStr);

  const actualStr = await locator.inputValue();
  const expectedNum = Number(value);
  const actualNum = Number(actualStr);
  expect(
    Number.isFinite(actualNum) && Math.abs(actualNum - expectedNum) <= tolerance,
    `Range input failed to update to ${targetStr} (actual: "${actualStr}", tol: ${tolerance})`,
  ).toBe(true);
}

/**
 * Dispatches a React 19 native-setter range update WITHOUT asserting the slider
 * settled on the exact requested value — for boundary clamping/snapping tests
 * (e.g., Ellipse IPST `a >= b` clamp or Trig ±4° special-angle snap).
 */
export async function setRangeValueRaw(
  locator: Locator,
  value: number | string,
): Promise<number> {
  await expect(locator).toBeVisible();
  await expect(locator).toBeEnabled();
  const targetStr = String(value);
  await locator.evaluate((el, val) => {
    if (!(el instanceof HTMLInputElement)) {
      throw new Error(`Expected HTMLInputElement for setRangeValueRaw, got ${el.tagName}`);
    }
    const nativeSetter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )?.set;
    if (!nativeSetter) {
      throw new Error('Could not resolve HTMLInputElement native value setter');
    }
    nativeSetter.call(el, val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, targetStr);
  return Number(await locator.inputValue());
}

// ============================================================================
// Shared Opaque-Box A11y, KaTeX & Dynamic Discovery Helpers
// ============================================================================

export async function assertNoHorizontalOverflow(
  page: Page,
  tolerancePx = 1,
): Promise<void> {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(
    metrics.scrollWidth,
    `Horizontal overflow detected: scrollWidth=${metrics.scrollWidth} > clientWidth=${metrics.clientWidth} (+${tolerancePx}px)`,
  ).toBeLessThanOrEqual(metrics.clientWidth + tolerancePx);
}

export async function assertZeroKatexErrors(
  scope: Page | Locator,
): Promise<void> {
  await expect(scope.locator('.katex-error')).toHaveCount(0);
}

export async function assertSingleH1(page: Page): Promise<void> {
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toBeVisible();
}

export async function assertNoNaN(scope: Locator): Promise<void> {
  const text = await scope.innerText();
  expect(text, 'Unexpected NaN/Infinity/-0.00 artifact found in rendered UI').not.toMatch(
    /\bNaN\b|\bInfinity\b|-0\.00\b/,
  );
}

export async function expandTopicAndGetSubtopics(
  page: Page,
  topicId: E2ETopicId,
): Promise<Locator> {
  const topicNode = page.getByTestId(`sidebar-topic-${topicId}`);
  await expect(topicNode).toBeVisible();
  const expanded = await topicNode.getAttribute('aria-expanded');
  if (expanded === 'false') {
    await topicNode.click();
  }

  // Primary discovery: subtopic links explicitly targeting #/notes/<topicId>/
  const byHref = page
    .getByTestId('curriculum-sidebar')
    .locator(`[data-testid^="sidebar-subtopic-"][href*="#/notes/${topicId}/"]`);
  if ((await byHref.count()) > 0) {
    return byHref;
  }

  // Fallback discovery: subtopics nested inside the topic's sidebar list item/group
  const groupContainer = topicNode.locator('xpath=ancestor::*[self::li or self::section or self::div][1]');
  const nested = groupContainer.locator('[data-testid^="sidebar-subtopic-"]');
  if ((await nested.count()) > 0) {
    return nested;
  }

  // If topic wasn't expanded (e.g., no aria-expanded attribute before click), click once and retry
  if (expanded === null) {
    await topicNode.click();
    if ((await byHref.count()) > 0) {
      return byHref;
    }
    if ((await nested.count()) > 0) {
      return nested;
    }
  }

  // Final check: wait for at least 1 subtopic under the chapter via href
  await expect(byHref.first()).toBeVisible();
  return byHref;
}

export async function openFirstSubtopicOfTopic(
  page: Page,
  topicId: E2ETopicId,
): Promise<string> {
  const subtopics = await expandTopicAndGetSubtopics(page, topicId);
  await expect(subtopics.first()).toBeVisible();
  const firstTestId = await subtopics.first().getAttribute('data-testid');
  expect(firstTestId, `Expected sidebar-subtopic-* under ${topicId}`).toBeTruthy();
  const expectedSubId = (firstTestId ?? '').replace(/^sidebar-subtopic-/, '');
  await subtopics.first().click();

  const noteRoot = page.getByTestId(`note-subtopic-${expectedSubId}`);
  await expect(noteRoot).toBeVisible();
  return expectedSubId;
}

export async function getWorkedExampleRootIds(page: Page): Promise<string[]> {
  const roots = page.locator(
    '[data-testid^="worked-example-"]:not([data-testid$="-next"]):not([data-testid$="-reveal-all"]):not([data-testid$="-reset"])',
  );
  const count = await roots.count();
  const ids: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const id = await roots.nth(i).getAttribute('data-testid');
    if (id) {
      ids.push(id);
    }
  }
  return ids;
}

export async function getConceptCheckRootIds(page: Page): Promise<string[]> {
  const roots = page.locator(
    '[data-testid^="concept-check-"]:not([data-testid$="-submit"]):not([data-testid$="-feedback"])',
  );
  const count = await roots.count();
  const ids: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const id = await roots.nth(i).getAttribute('data-testid');
    if (id) {
      ids.push(id);
    }
  }
  return ids;
}

export async function getMcqConceptCheckRootIds(page: Page): Promise<string[]> {
  const allIds = await getConceptCheckRootIds(page);
  const mcqIds: string[] = [];
  for (const rootTestId of allIds) {
    const root = page.getByTestId(rootTestId);
    const radioCount = await root.locator('input[type="radio"], [role="radio"]').count();
    if (radioCount >= 2) {
      mcqIds.push(rootTestId);
      continue;
    }
    const textInputs = await root
      .locator('input[type="text"], input[type="number"], input[type="search"], input:not([type])')
      .count();
    if (textInputs > 0) {
      continue;
    }
    const choiceButtons = root
      .locator(`button:not([data-testid="${rootTestId}-submit"])`)
      .filter({ hasNotText: /ลองใหม่|ทำอีกครั้ง|รีเซ็ต/ });
    if ((await choiceButtons.count()) >= 2) {
      mcqIds.push(rootTestId);
    }
  }
  return mcqIds;
}

export async function getFormulaCardRootIds(page: Page): Promise<string[]> {
  const roots = page.locator(
    '[data-testid^="formula-card-"]:not([data-testid$="-pin"])',
  );
  const count = await roots.count();
  const ids: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const id = await roots.nth(i).getAttribute('data-testid');
    if (id) {
      ids.push(id);
    }
  }
  return ids;
}

/**
 * Opaque-box MCQ Concept Check solver: discovers choices inside `[data-testid="${checkRootTestId}"]`
 * without hardcoding answer keys, synchronizes across React 19 passive `useEffect` localStorage
 * commits (2×rAF + feedback-aware polling, zero arbitrary sleeps), and verifies persistence.
 */
export async function solveConceptCheck(
  page: Page,
  checkRootTestId: string,
): Promise<string> {
  const checkId = checkRootTestId.replace(/^concept-check-/, '');
  const root = page.getByTestId(checkRootTestId);
  const submitBtn = page.getByTestId(`${checkRootTestId}-submit`);
  const feedback = page.getByTestId(`${checkRootTestId}-feedback`);

  await expect(root).toBeVisible();

  const waitForReactCommit = async (): Promise<void> => {
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        }),
    );
  };

  const clickRetryIfVisible = async (): Promise<void> => {
    const retryBtn = root
      .locator('button')
      .filter({ hasText: /ลองใหม่|ทำอีกครั้ง|รีเซ็ต/ })
      .first();
    if ((await retryBtn.count()) > 0 && (await retryBtn.isVisible())) {
      await retryBtn.click();
    }
  };

  const checkSolvedAfterSubmit = async (): Promise<boolean> => {
    await expect(feedback).toBeVisible();
    await waitForReactCommit();

    const store = await readProgress(page);
    if (store?.conceptCheckSolved.includes(checkId)) {
      return true;
    }

    const fbText = (await feedback.innerText()).trim();
    const looksCorrect =
      /ถูกต้อง|เก่งมาก|เยี่ยม|ผ่าน|Correct/i.test(fbText) &&
      !/ไม่ถูกต้อง|ผิด|Incorrect/i.test(fbText);
    if (looksCorrect) {
      await expect
        .poll(async () => (await readProgress(page))?.conceptCheckSolved.includes(checkId))
        .toBe(true);
      return true;
    }
    return false;
  };

  const radios = root.locator('input[type="radio"], [role="radio"]');
  const radioCount = await radios.count();

  if (radioCount > 0) {
    for (let i = 0; i < radioCount; i += 1) {
      await clickRetryIfVisible();
      const radio = radios.nth(i);
      if (await radio.isVisible()) {
        await radio.click();
      } else {
        await radio.locator('xpath=ancestor::label[1]').click();
      }
      await expect(submitBtn).toBeEnabled();
      await submitBtn.click();
      if (await checkSolvedAfterSubmit()) {
        return checkId;
      }
    }
  } else {
    const optionButtons = root
      .locator(`button:not([data-testid="${checkRootTestId}-submit"])`)
      .filter({ hasNotText: /ลองใหม่|ทำอีกครั้ง|รีเซ็ต/ });
    const btnCount = await optionButtons.count();
    expect(
      btnCount,
      `Expected MCQ options inside "${checkRootTestId}" (pass an MCQ check from getMcqConceptCheckRootIds)`,
    ).toBeGreaterThanOrEqual(2);

    for (let i = 0; i < btnCount; i += 1) {
      await clickRetryIfVisible();
      await optionButtons.nth(i).click();
      await expect(submitBtn).toBeEnabled();
      await submitBtn.click();
      if (await checkSolvedAfterSubmit()) {
        return checkId;
      }
    }
  }

  await expect
    .poll(
      async () => (await readProgress(page))?.conceptCheckSolved ?? [],
      { message: `Concept check "${checkId}" did not record solved state after exhausting choices` },
    )
    .toContain(checkId);
  return checkId;
}
