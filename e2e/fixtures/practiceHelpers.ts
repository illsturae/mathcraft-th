import fs from 'node:fs/promises';
import { expect, type Download, type Locator, type Page } from '@playwright/test';
import {
  readProgress,
  type E2EQuestionAttemptRecord,
  type E2ETopicId,
} from './app';
import { selectByValueOrLabel } from './labHelpers';

// ============================================================================
// Practice, OMR, Target Test, Mock Exam, Flashcards & Analytics Helpers
// ============================================================================

export async function setFilterControl(
  page: Page,
  testId: string,
  value: string,
  labelPattern: RegExp,
): Promise<void> {
  const control = page.getByTestId(testId);
  await selectByValueOrLabel(control, value, labelPattern);
}

/**
 * Index-base-agnostic Practice Stepper locator (supports both 0-based `0..N-1`
 * and 1-based `1..N` frozen `practice-stepper-<index>` implementations).
 */
export function getPracticeStepper(page: Page, index: number): Locator {
  return page.locator('[data-testid^="practice-stepper-"]').nth(index);
}

/**
 * Index-base-agnostic Mock Exam Navigator item locator (supports both 0-based
 * `0..N-1` and 1-based `1..N` frozen `mock-nav-q-<index>` implementations).
 */
export function getMockNavItem(page: Page, index: number): Locator {
  return page.locator('[data-testid^="mock-nav-q-"]').nth(index);
}

/**
 * Reads all option labels from a `<select>` via DOM `evaluateAll` (or `innerText` for non-select filters).
 */
export async function readFilterOptionLabels(page: Page, testId: string): Promise<string> {
  const control = page.getByTestId(testId);
  await expect(control).toBeVisible();
  const tagName = await control.evaluate((el) => el.tagName.toUpperCase());
  if (tagName === 'SELECT') {
    const labels = await control
      .locator('option')
      .evaluateAll((els) => els.map((o) => (o.textContent ?? '').trim()));
    return labels.join(' | ');
  }
  return control.innerText();
}

/**
 * Asserts that a visible Practice validation/grading feedback banner
 * (`practice-feedback-banner` or a card-scoped `[role="alert"]`) is displayed
 * and matches `pattern` with zero NaN/Infinity artifacts.
 */
export async function expectPracticeErrorFeedback(
  page: Page,
  pattern: RegExp,
  contextLabel: string,
): Promise<string> {
  const feedbackEl = page
    .locator(
      '#main-content [data-testid="practice-feedback-banner"]:visible, [data-testid="practice-question-card"] [role="alert"]:visible',
    )
    .first();
  await expect(
    feedbackEl,
    `Expected visible practice-feedback-banner or card [role="alert"] for ${contextLabel}`,
  ).toBeVisible();
  await expect(
    feedbackEl,
    `Expected validation feedback matching ${pattern} for ${contextLabel}`,
  ).toContainText(pattern);
  const text = (await feedbackEl.innerText()).trim();
  expect(
    text,
    `Feedback for ${contextLabel} must not contain NaN or Infinity`,
  ).not.toMatch(/\bNaN\b|\bInfinity\b/);
  return text;
}

export async function isTopicToggleChecked(
  page: Page,
  topicId: E2ETopicId,
): Promise<boolean> {
  const toggle = page.getByTestId(`target-test-topic-${topicId}`);
  await expect(toggle).toBeVisible();
  const tagName = await toggle.evaluate((el) => el.tagName.toUpperCase());
  if (tagName === 'INPUT') {
    return toggle.isChecked();
  }
  const nestedCheckbox = toggle.locator('input[type="checkbox"]').first();
  if ((await nestedCheckbox.count()) > 0) {
    return nestedCheckbox.isChecked();
  }
  const pressed = await toggle.getAttribute('aria-pressed');
  const checked = await toggle.getAttribute('aria-checked');
  const dataSelected = await toggle.getAttribute('data-selected');
  return pressed === 'true' || checked === 'true' || dataSelected === 'true';
}

export async function setTopicToggle(
  page: Page,
  topicId: E2ETopicId,
  desiredChecked: boolean,
): Promise<void> {
  const toggle = page.getByTestId(`target-test-topic-${topicId}`);
  await expect(toggle).toBeVisible();
  const tagName = await toggle.evaluate((el) => el.tagName.toUpperCase());
  if (tagName === 'INPUT') {
    if (desiredChecked) {
      await toggle.check();
    } else {
      await toggle.uncheck();
    }
    return;
  }
  const nestedCheckbox = toggle.locator('input[type="checkbox"]').first();
  if ((await nestedCheckbox.count()) > 0) {
    if (desiredChecked) {
      await nestedCheckbox.check();
    } else {
      await nestedCheckbox.uncheck();
    }
    return;
  }
  const currentlyChecked = await isTopicToggleChecked(page, topicId);
  if (currentlyChecked !== desiredChecked) {
    await toggle.click();
  }
  await expect
    .poll(async () => isTopicToggleChecked(page, topicId))
    .toBe(desiredChecked);
}

export async function setTargetTestCount(page: Page, count: number): Promise<void> {
  const control = page.getByTestId('target-test-count');
  await expect(control).toBeVisible();
  const tagName = await control.evaluate((el) => el.tagName.toUpperCase());

  if (tagName === 'INPUT') {
    await control.fill(String(count));
    await control.dispatchEvent('change');
    return;
  }
  if (tagName === 'SELECT') {
    await control.selectOption(String(count));
    return;
  }
  const nestedInput = control.locator('input').first();
  if ((await nestedInput.count()) > 0) {
    await nestedInput.fill(String(count));
    await nestedInput.dispatchEvent('change');
    return;
  }
  const pill = control
    .locator('button, [role="radio"], [role="tab"]')
    .filter({ hasText: new RegExp(`^\\s*${count}(?:\\s*ข้อ)?\\s*$`) })
    .first();
  await expect(pill).toBeVisible();
  await pill.click();
}

export interface SolvedMcqOutcome {
  questionId: string;
  choice: number;
  status: 'correct' | 'wrong';
}

function findUpdatedAttempt(
  before: Record<string, E2EQuestionAttemptRecord>,
  after: Record<string, E2EQuestionAttemptRecord>,
): E2EQuestionAttemptRecord | null {
  let latest: E2EQuestionAttemptRecord | null = null;
  for (const [qid, rec] of Object.entries(after)) {
    const prev = before[qid];
    const changed =
      !prev ||
      rec.attempts !== prev.attempts ||
      rec.updatedAt !== prev.updatedAt ||
      rec.lastStatus !== prev.lastStatus ||
      rec.lastAnswerRaw !== prev.lastAnswerRaw;
    if (changed) {
      if (!latest || rec.updatedAt >= latest.updatedAt) {
        latest = rec;
      }
    }
  }
  return latest;
}

/**
 * Opaque-box MCQ solver (ZERO hardcoded answer keys!):
 * Tries options 1..5 until the submitted attempt achieves `target` ('correct' | 'wrong').
 * Supports both full `practice-question-card` views and inline Mistake Notebook retry views,
 * handling locked options OR locked submit buttons cleanly without clicking `mistakes-retry-*`.
 */
export async function solveCurrentMcq(
  page: Page,
  target: 'correct' | 'wrong',
  scopeRoot?: Locator,
): Promise<SolvedMcqOutcome> {
  const queryRoot: Page | Locator = scopeRoot ?? page;
  const card = queryRoot.getByTestId('practice-question-card');
  const firstOption = queryRoot.getByTestId('practice-mcq-option-1');
  await expect(card.or(firstOption).first()).toBeVisible();

  const retryScope: Locator =
    scopeRoot ??
    ((await card.count()) > 0 && (await card.isVisible())
      ? card
      : page.locator('#main-content'));

  const findVisibleRetryBtn = async (): Promise<Locator | null> => {
    const scopedRetry = retryScope
      .locator('button:not([data-testid^="mistakes-retry-"])')
      .filter({ hasText: /ลองใหม่|ทำอีกครั้ง|รีเซ็ต|ทำใหม่/ })
      .first();
    if ((await scopedRetry.count()) > 0 && (await scopedRetry.isVisible())) {
      return scopedRetry;
    }
    if (!scopeRoot) {
      const mainRetry = page
        .locator('#main-content button:not([data-testid^="mistakes-retry-"])')
        .filter({ hasText: /ลองใหม่|ทำอีกครั้ง|รีเซ็ต|ทำใหม่/ })
        .first();
      if ((await mainRetry.count()) > 0 && (await mainRetry.isVisible())) {
        return mainRetry;
      }
    }
    return null;
  };

  for (let choice = 1; choice <= 5; choice += 1) {
    const beforeStore = await readProgress(page);
    const beforeAttempts = beforeStore?.questionAttempts ?? {};

    const option = queryRoot.getByTestId(`practice-mcq-option-${choice}`);
    const submitBtn = queryRoot.getByTestId('practice-submit-btn');
    await expect(option).toBeVisible();

    if (choice > 1 || (await option.isDisabled()) || (await submitBtn.isDisabled())) {
      const retryBtn = await findVisibleRetryBtn();
      if (retryBtn) {
        await retryBtn.click();
      }
    }

    await option.click();
    if (await submitBtn.isDisabled()) {
      const retryBtn = await findVisibleRetryBtn();
      if (retryBtn) {
        await retryBtn.click();
        await option.click();
      }
    }

    await expect(submitBtn).toBeEnabled();
    await submitBtn.click();

    const banner = queryRoot.getByTestId('practice-feedback-banner');
    await expect(banner).toBeVisible();

    let updated: E2EQuestionAttemptRecord | null = null;
    await expect
      .poll(async () => {
        const afterStore = await readProgress(page);
        updated = findUpdatedAttempt(
          beforeAttempts,
          afterStore?.questionAttempts ?? {},
        );
        return updated !== null;
      })
      .toBe(true);

    const record = updated!;
    if (record.lastStatus === target) {
      const bannerText = await banner.innerText();
      if (target === 'correct') {
        expect(bannerText).toMatch(/ถูกต้อง|เยี่ยม|ดีมาก|correct/i);
      } else {
        expect(bannerText).toMatch(/ยังไม่ถูกต้อง|ผิด|ไม่ถูก|incorrect|wrong/i);
      }
      return {
        questionId: record.questionId,
        choice,
        status: target,
      };
    }
  }

  throw new Error(
    `Could not achieve target MCQ outcome "${target}" across options 1..5`,
  );
}

/**
 * Scans `[data-testid^="practice-stepper-"]` sequentially until `predicate()` returns true.
 */
export async function findQuestionMatching(
  page: Page,
  predicate: () => Promise<boolean>,
  description: string,
): Promise<number> {
  const steppers = page.locator('[data-testid^="practice-stepper-"]');
  await expect(
    steppers.first(),
    `No practice stepper items available while searching for: ${description}`,
  ).toBeVisible();
  const count = await steppers.count();
  expect(
    count,
    `No practice stepper items available while searching for: ${description}`,
  ).toBeGreaterThan(0);

  for (let i = 0; i < count; i += 1) {
    await steppers.nth(i).click();
    await expect(page.getByTestId('practice-question-card')).toBeVisible();
    if (await predicate()) {
      return i;
    }
  }

  throw new Error(
    `Scanned all ${count} questions without finding match for: ${description}`,
  );
}

export interface TargetTestSessionResult {
  mode: 'instant' | 'deferred';
  solvedMcqCount: number;
  totalAnswered: number;
}

/**
 * Completes an active Target Test session cleanly under either instant-marking
 * or deferred-marking implementations, unconditionally finishing the session.
 */
export async function completeTargetTestSession(
  page: Page,
  expectedCount: number,
  options?: { targetMcq?: 'correct' | 'wrong'; numericFill?: string },
): Promise<TargetTestSessionResult> {
  const targetMcq = options?.targetMcq ?? 'correct';
  const numericFill = options?.numericFill ?? '1';

  await expect(page.getByTestId('practice-question-card')).toBeVisible();
  const steppers = page.locator('[data-testid^="practice-stepper-"]');
  await expect(steppers).toHaveCount(expectedCount);

  // Probe Q0 to detect instant-marking vs deferred-marking cleanly
  await getPracticeStepper(page, 0).click();
  await expect(page.getByTestId('practice-question-card')).toBeVisible();

  const submitBtn = page.getByTestId('practice-submit-btn');
  const q0HasMcq =
    (await page.getByTestId('practice-mcq-option-1').count()) > 0 &&
    (await page.getByTestId('practice-mcq-option-1').isVisible());

  let mode: 'instant' | 'deferred' =
    (await submitBtn.count()) > 0 && (await submitBtn.isVisible())
      ? 'instant'
      : 'deferred';

  let solvedMcqCount = 0;

  if (mode === 'deferred') {
    if (q0HasMcq) {
      await page.getByTestId('practice-mcq-option-1').click();
    } else {
      await page.getByTestId('practice-numeric-input').fill(numericFill);
    }
    if ((await submitBtn.count()) > 0 && (await submitBtn.isVisible())) {
      mode = 'instant';
    }
  }

  if (mode === 'instant') {
    for (let i = 0; i < expectedCount; i += 1) {
      await getPracticeStepper(page, i).click();
      await expect(page.getByTestId('practice-question-card')).toBeVisible();
      const mcq1 = page.getByTestId('practice-mcq-option-1');
      if ((await mcq1.count()) > 0 && (await mcq1.isVisible())) {
        await solveCurrentMcq(page, targetMcq);
        solvedMcqCount += 1;
      } else {
        const beforeStore = await readProgress(page);
        const beforeAttemptSum = Object.values(beforeStore?.questionAttempts ?? {}).reduce(
          (sum, r) => sum + r.attempts,
          0,
        );
        const numInput = page.getByTestId('practice-numeric-input');
        await expect(numInput).toBeVisible();
        await numInput.fill(numericFill);
        await expect(submitBtn).toBeEnabled();
        await submitBtn.click();
        await expect(page.getByTestId('practice-feedback-banner')).toBeVisible();
        await expect
          .poll(async () =>
            Object.values((await readProgress(page))?.questionAttempts ?? {}).reduce(
              (sum, r) => sum + r.attempts,
              0,
            ),
          )
          .toBeGreaterThan(beforeAttemptSum);
      }
    }

    const finishBtn = page
      .locator('#main-content button:not([data-testid="practice-submit-btn"])')
      .filter({ hasText: /ส่งชุดฝึก|สรุปผล|เสร็จสิ้น|จบชุดฝึก|ดูผลคะแนน/i })
      .first();
    if ((await finishBtn.count()) > 0 && (await finishBtn.isVisible())) {
      await finishBtn.click();
      const dialogConfirm = page
        .locator('[role="dialog"] button')
        .filter({ hasText: /ยืนยัน|ส่ง|ตกลง/i })
        .first();
      if ((await dialogConfirm.count()) > 0 && (await dialogConfirm.isVisible())) {
        await dialogConfirm.click();
      }
    }
  } else {
    for (let i = 1; i < expectedCount; i += 1) {
      await getPracticeStepper(page, i).click();
      await expect(page.getByTestId('practice-question-card')).toBeVisible();
      const mcq1 = page.getByTestId('practice-mcq-option-1');
      if ((await mcq1.count()) > 0 && (await mcq1.isVisible())) {
        await mcq1.click();
      } else {
        await page.getByTestId('practice-numeric-input').fill(numericFill);
      }
    }

    const finishBtn = page
      .locator('#main-content button:not([data-testid="practice-submit-btn"])')
      .filter({ hasText: /ส่งชุดฝึก|ส่งคำตอบ|สรุปผล|เสร็จสิ้น|จบชุดฝึก|ตรวจชุดฝึก/i })
      .first();
    await expect(
      finishBtn,
      'Deferred-marking Target Test must display a visible Finish/Submit button',
    ).toBeVisible();
    await finishBtn.click();

    const dialogConfirm = page
      .locator('[role="dialog"] button')
      .filter({ hasText: /ยืนยัน|ส่ง|ตกลง/i })
      .first();
    if ((await dialogConfirm.count()) > 0 && (await dialogConfirm.isVisible())) {
      await dialogConfirm.click();
    }

    await expect(page.locator('#main-content')).toContainText(
      new RegExp(`สรุปผล|คะแนน|%|/\\s*${expectedCount}`),
    );
  }

  return {
    mode,
    solvedMcqCount,
    totalAnswered: expectedCount,
  };
}

/**
 * Detects whether frozen `practice-omr-cell-<col>-<digit>` uses 0-based (0..5) or 1-based (1..6) columns.
 */
export async function detectOmrColumnBase(page: Page): Promise<0 | 1> {
  if ((await page.getByTestId('practice-omr-cell-0-0').count()) > 0) {
    return 0;
  }
  if ((await page.getByTestId('practice-omr-cell-1-0').count()) > 0) {
    return 1;
  }
  throw new Error(
    'Neither practice-omr-cell-0-0 nor practice-omr-cell-1-0 was found on OMR question',
  );
}

/**
 * Clicks 6 OMR bubble digits (e.g., `'004250'` for `0042.50`) using auto-detected column base.
 */
export async function clickOmrDigits(page: Page, sixDigits: string): Promise<void> {
  expect(sixDigits).toMatch(/^\d{6}$/);
  const base = await detectOmrColumnBase(page);
  for (let i = 0; i < 6; i += 1) {
    const digit = sixDigits[i];
    const cell = page.getByTestId(`practice-omr-cell-${base + i}-${digit}`);
    await expect(cell).toBeVisible();
    await cell.click();
  }
}

export async function selectMockPreset(
  page: Page,
  pattern: RegExp,
): Promise<Locator> {
  const preset = page
    .locator('[data-testid^="mock-preset-"]')
    .filter({ hasText: pattern })
    .first();
  await expect(
    preset,
    `No mock-preset-* card matched pattern ${pattern}`,
  ).toBeVisible();
  await preset.click();
  return preset;
}

export async function startMockExam(
  page: Page,
  presetPattern: RegExp,
  q0Choice: 1 | 2 = 1,
): Promise<void> {
  await selectMockPreset(page, presetPattern);
  const q0 = page.getByTestId(`mock-q0-choice-${q0Choice}`);
  await expect(q0).toBeVisible();
  await q0.click();
  const startBtn = page.getByTestId('mock-start-btn');
  await expect(startBtn).toBeEnabled();
  await startBtn.click();
  await expect(page.getByTestId('mock-timer')).toBeVisible();
}

export function parseTimerSeconds(raw: string): number {
  const cleaned = raw.trim();
  const hms = cleaned.match(/(\d+):(\d{2}):(\d{2})/);
  if (hms) {
    return Number(hms[1]) * 3600 + Number(hms[2]) * 60 + Number(hms[3]);
  }
  const ms = cleaned.match(/(\d+):(\d{2})/);
  expect(ms, `Could not parse timer value from "${raw}"`).toBeTruthy();
  return Number(ms![1]) * 60 + Number(ms![2]);
}

export async function assertTrafficLightStatus(
  locator: Locator,
  expected: 'green' | 'amber' | 'red' | 'unrated',
): Promise<void> {
  await expect(locator).toBeVisible();
  const dataStatus = await locator.getAttribute('data-status');
  const text = await locator.innerText();
  const ariaLabel = (await locator.getAttribute('aria-label')) ?? '';
  const combined = `${text} ${ariaLabel}`;

  const patterns: Record<typeof expected, RegExp> = {
    green: /แข็งแกร่ง|สีเขียว|ดีมาก|green/i,
    amber: /กำลังพัฒนา|สีเหลือง|ปานกลาง|amber/i,
    red: /ควรทบทวน|สีแดง|อ่อน|red/i,
    unrated: /กำลังเก็บข้อมูล|ยังไม่เริ่ม|ยังไม่มีข้อมูล|รอทำโจทย์|unrated/i,
  };

  const matched = dataStatus === expected || patterns[expected].test(combined);
  expect(
    matched,
    `Expected traffic light "${expected}", got data-status="${dataStatus ?? ''}" text="${combined.trim()}"`,
  ).toBe(true);
}

export async function activateFormulaTab(
  page: Page,
  tabPattern: RegExp,
): Promise<void> {
  const main = page.locator('#main-content');
  const roleTabs = main.locator('[role="tab"]').filter({ hasText: tabPattern });
  const btnTabs = main
    .locator('button:not([data-testid$="-pin"])')
    .filter({ hasText: tabPattern });

  const anyTab = roleTabs.or(btnTabs).first();
  await expect(anyTab, `Expected visible formula tab matching ${tabPattern}`).toBeVisible();

  if ((await roleTabs.count()) > 0 && (await roleTabs.first().isVisible())) {
    await roleTabs.first().click();
  } else {
    await btnTabs.first().click();
  }
}

export async function readDownloadText(download: Download): Promise<string> {
  const filePath = await download.path();
  if (filePath) {
    return fs.readFile(filePath, 'utf8');
  }
  const stream = await download.createReadStream();
  expect(stream, 'Expected readable download stream').toBeTruthy();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString('utf8');
}

/**
 * Resolves the active Bookmarks Hub tabpanel scoped strictly to the Bookmarks UI
 * (never leaking Strengths & Weaknesses or Data Portability content).
 */
export async function getActiveBookmarksPanel(
  page: Page,
  tabTestId: 'bookmarks-tab-notes' | 'bookmarks-tab-formulas' | 'bookmarks-tab-questions',
): Promise<Locator> {
  const tab = page.getByTestId(tabTestId);
  await expect(tab).toBeVisible();

  const controlsId = await tab.getAttribute('aria-controls');
  if (controlsId) {
    const controlled = page.locator(`[id="${controlsId}"]`);
    if ((await controlled.count()) > 0 && (await controlled.isVisible())) {
      return controlled;
    }
  }

  const bookmarksSection = page
    .locator('#main-content section, #main-content article, #main-content > div > div')
    .filter({ has: tab })
    .last();

  const scopedPanel = bookmarksSection.locator('[role="tabpanel"]:visible').first();
  if ((await scopedPanel.count()) > 0) {
    return scopedPanel;
  }

  const anyVisiblePanel = page.locator('#main-content [role="tabpanel"]:visible').first();
  if ((await anyVisiblePanel.count()) > 0) {
    return anyVisiblePanel;
  }

  return bookmarksSection;
}

/**
 * Discovers and activates JSON import Merge or Replace mode (supporting native `<input type="radio">`,
 * `<select>`, `<label>`/`<button>`/`[role="radio"]`, or post-upload `[role="dialog"]` mode pickers),
 * uploads the JSON payload, handles any confirmation dialog without FileReader races,
 * and unconditionally asserts that the requested mode control was activated.
 */
export async function importProgressWithMode(
  page: Page,
  jsonText: string,
  fileName: string,
  mode: 'merge' | 'replace',
  isApplied: (store: Awaited<ReturnType<typeof readProgress>>) => boolean,
): Promise<void> {
  // Avoid bare "รวม" which collides with "ภาพรวม" / "คะแนนรวม" on #/progress
  const labelPattern =
    mode === 'merge'
      ? /ผสาน|รวมข้อมูล|รวมกับ|Merge/i
      : /แทนที่|ทับข้อมูล|Replace/i;

  const importInput = page.getByTestId('progress-import-input');
  await expect(importInput).toBeAttached();

  const portabilityContainer = page
    .locator(
      '#main-content section, #main-content article, #main-content form, #main-content > div > div',
    )
    .filter({ has: importInput })
    .last();
  const preScope =
    (await portabilityContainer.count()) > 0
      ? portabilityContainer
      : page.locator('#main-content');

  let modeActivated = false;

  // 1a. Native <input value="merge|replace"> (NEVER chained with .filter({ hasText })!)
  const valueInput = preScope
    .locator(`input[value="${mode}"], input[value="${mode.toUpperCase()}"]`)
    .first();
  const textControl = preScope
    .locator('label, button, [role="radio"], [role="tab"]')
    .filter({ hasText: labelPattern })
    .first();

  if ((await valueInput.count()) > 0 && (await valueInput.isVisible())) {
    const inputType = ((await valueInput.getAttribute('type')) ?? '').toLowerCase();
    if (inputType === 'radio' || inputType === 'checkbox') {
      await valueInput.check();
    } else {
      await valueInput.click();
    }
    modeActivated = true;
  } else if ((await textControl.count()) > 0 && (await textControl.isVisible())) {
    await textControl.click();
    modeActivated = true;
  } else {
    // 1b. Native <select> containing merge/replace <option>
    const selects = preScope.locator('select');
    const selectCount = await selects.count();
    for (let i = 0; i < selectCount; i += 1) {
      const sel = selects.nth(i);
      if (!(await sel.isVisible())) continue;
      const matchedValue = await sel.locator('option').evaluateAll(
        (opts, { targetMode, src, flags }) => {
          const re = new RegExp(src, flags);
          for (const o of opts) {
            const opt = o as HTMLOptionElement;
            if (opt.value.toLowerCase() === targetMode || re.test(opt.textContent ?? '')) {
              return opt.value;
            }
          }
          return null;
        },
        { targetMode: mode, src: labelPattern.source, flags: labelPattern.flags },
      );
      if (matchedValue !== null) {
        await sel.selectOption(matchedValue);
        modeActivated = true;
        break;
      }
    }
  }

  // 2. Upload JSON file
  await importInput.setInputFiles({
    name: fileName,
    mimeType: 'application/json',
    buffer: Buffer.from(jsonText, 'utf8'),
  });

  // 3. Deterministically wait for [role="dialog"] OR direct persistence (zero FileReader race)
  const dialog = page.locator('[role="dialog"]').first();
  if (!modeActivated) {
    await expect(
      dialog,
      `Import "${mode}" mode control was not found pre-upload and no [role="dialog"] appeared after file upload`,
    ).toBeVisible();
  } else {
    await expect
      .poll(async () => {
        if (await dialog.isVisible()) return 'dialog';
        const current = await readProgress(page);
        if (isApplied(current)) return 'applied';
        return 'pending';
      })
      .not.toBe('pending');
  }

  if (await dialog.isVisible()) {
    const dialogValueInput = dialog
      .locator(`input[value="${mode}"], input[value="${mode.toUpperCase()}"]`)
      .first();
    const dialogModeControl = dialog
      .locator('button, label, [role="radio"]')
      .filter({ hasText: labelPattern })
      .first();

    if ((await dialogValueInput.count()) > 0 && (await dialogValueInput.isVisible())) {
      const inputType = ((await dialogValueInput.getAttribute('type')) ?? '').toLowerCase();
      if (inputType === 'radio' || inputType === 'checkbox') {
        await dialogValueInput.check();
      } else {
        await dialogValueInput.click();
      }
      modeActivated = true;
    } else if ((await dialogModeControl.count()) > 0 && (await dialogModeControl.isVisible())) {
      await dialogModeControl.click();
      modeActivated = true;
    }

    if (await dialog.isVisible()) {
      const confirmBtn = dialog
        .locator('button')
        .filter({ hasText: /ยืนยัน|นำเข้า|ตกลง|Import|Confirm/i })
        .first();
      await expect(confirmBtn).toBeVisible();
      await confirmBtn.click();
    }
  }

  expect(
    modeActivated,
    `Expected JSON import "${mode}" mode control to be discovered and activated`,
  ).toBe(true);
}

// ============================================================================
// Flashcard Opaque-Box Helpers (Conditional DOM + CSS 3D Flip + Auto/Manual Advance)
// ============================================================================

export interface FlashcardSnapshot {
  fullText: string;
  visibleFaceText: string;
  dataFlipped: string;
  ariaState: string;
  classSig: string;
  styleSig: string;
  flipBtnText: string;
  ratingVisibleAndEnabled: boolean;
}

export interface FlipAndRateOptions {
  useKeyboard?: boolean;
  advanceToNext?: boolean;
}

/**
 * Safely blurs `<select>` / `<input>` focus before keyboard-shortcut interactions
 * without brittle top-left coordinate clicks that could hit breadcrumb links.
 */
export async function blurActiveElement(page: Page): Promise<void> {
  const heading = page.locator('#main-content h1, h1').first();
  if ((await heading.count()) > 0 && (await heading.isVisible())) {
    await heading.click();
  }
  await page.evaluate(() => {
    const active = document.activeElement;
    if (active instanceof HTMLElement) {
      active.blur();
    }
  });
}

export async function captureFlashcardSnapshot(page: Page): Promise<FlashcardSnapshot> {
  const card = page.getByTestId('flashcard-card');
  await expect(card).toBeVisible();

  const cardState = await card.evaluate((el) => {
    const fullText = (el instanceof HTMLElement ? el.innerText : (el.textContent ?? '')).trim();

    const collectVisibleText = (node: Node): string => {
      if (node.nodeType === Node.TEXT_NODE) {
        return node.textContent ?? '';
      }
      if (node.nodeType !== Node.ELEMENT_NODE) {
        return '';
      }
      const elem = node as HTMLElement;
      const cls = typeof elem.className === 'string' ? elem.className : '';
      if (cls.includes('katex-mathml')) {
        return '';
      }
      // Preserve KaTeX's visual `.katex-html` subtree (which carries aria-hidden="true")
      const insideKatex = Boolean(elem.closest('.katex'));
      if (!insideKatex && elem.getAttribute('aria-hidden') === 'true') {
        return '';
      }
      const style = window.getComputedStyle(elem);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
        return '';
      }
      let out = '';
      for (const child of Array.from(elem.childNodes)) {
        out += collectVisibleText(child);
      }
      return out;
    };
    const visibleFaceText = collectVisibleText(el).replace(/\s+/g, ' ').trim();

    const flippedNodes = [el, ...Array.from(el.querySelectorAll('[data-flipped]'))];
    const dataFlipped = flippedNodes
      .map((n) => n.getAttribute('data-flipped') ?? '')
      .filter(Boolean)
      .join('|');

    const ariaState = [
      el.getAttribute('aria-pressed') ?? '',
      el.getAttribute('aria-expanded') ?? '',
      ...Array.from(el.children).map((c) => c.getAttribute('aria-hidden') ?? ''),
    ].join('|');

    const inspectEls: Element[] = [el];
    for (const child of Array.from(el.children)) {
      inspectEls.push(child);
      for (const grand of Array.from(child.children)) {
        inspectEls.push(grand);
      }
    }
    const classSig = inspectEls
      .map((n) =>
        typeof (n as HTMLElement).className === 'string' ? (n as HTMLElement).className : '',
      )
      .join('||');
    const styleSig = inspectEls
      .map((n) => {
        const s = window.getComputedStyle(n);
        return `${s.transform}|${s.opacity}|${s.visibility}|${s.display}`;
      })
      .join('||');

    return { fullText, visibleFaceText, dataFlipped, ariaState, classSig, styleSig };
  });

  const flipBtn = page.getByTestId('flashcard-flip-btn');
  const flipBtnText =
    (await flipBtn.count()) > 0 && (await flipBtn.isVisible())
      ? (await flipBtn.innerText()).trim()
      : '';

  const masteredBtn = page.getByTestId('flashcard-rate-mastered');
  const ratingVisibleAndEnabled =
    (await masteredBtn.count()) > 0 &&
    (await masteredBtn.isVisible()) &&
    (await masteredBtn.isEnabled());

  return {
    ...cardState,
    flipBtnText,
    ratingVisibleAndEnabled,
  };
}

function didFlashcardStateChange(before: FlashcardSnapshot, after: FlashcardSnapshot): boolean {
  return (
    after.visibleFaceText !== before.visibleFaceText ||
    after.fullText !== before.fullText ||
    after.dataFlipped !== before.dataFlipped ||
    after.ariaState !== before.ariaState ||
    after.classSig !== before.classSig ||
    after.styleSig !== before.styleSig ||
    after.flipBtnText !== before.flipBtnText ||
    after.ratingVisibleAndEnabled !== before.ratingVisibleAndEnabled
  );
}

/**
 * Verifies that a flashcard flip transitioned cleanly from front to back — works identically
 * for conditional DOM rendering, CSS 3D `rotateY(180deg)` (`backface-visibility: hidden`),
 * and `prefers-reduced-motion: reduce`.
 */
export async function assertFlashcardFlipped(
  page: Page,
  beforeSnapshot: FlashcardSnapshot,
): Promise<FlashcardSnapshot> {
  let after = beforeSnapshot;
  await expect
    .poll(
      async () => {
        after = await captureFlashcardSnapshot(page);
        return didFlashcardStateChange(beforeSnapshot, after);
      },
      { message: 'Expected flashcard face/state to transition after flip' },
    )
    .toBe(true);

  await expect(page.getByTestId('flashcard-rate-mastered')).toBeVisible();
  await expect(page.getByTestId('flashcard-rate-mastered')).toBeEnabled();
  return after;
}

/**
 * Verifies that a second flip returns the flashcard back to its front state.
 */
export async function assertFlashcardReturnedToFront(
  page: Page,
  initialFront: FlashcardSnapshot,
  flippedBack: FlashcardSnapshot,
): Promise<void> {
  await expect
    .poll(
      async () => {
        const now = await captureFlashcardSnapshot(page);
        const changedFromBack = didFlashcardStateChange(flippedBack, now);
        const matchesInitialFront =
          now.visibleFaceText === initialFront.visibleFaceText &&
          now.dataFlipped === initialFront.dataFlipped &&
          now.ariaState === initialFront.ariaState &&
          now.classSig === initialFront.classSig &&
          now.flipBtnText === initialFront.flipBtnText;
        return changedFromBack && matchesInitialFront;
      },
      { message: 'Expected second flip to return flashcard to initial front state' },
    )
    .toBe(true);
}

function sumFlashcardReviews(
  progress: Record<string, { reviewCount: number }> | undefined,
): number {
  if (!progress) {
    return 0;
  }
  return Object.values(progress).reduce((acc, rec) => acc + rec.reviewCount, 0);
}

/**
 * Flips the active flashcard, asserts the flip succeeded (conditional DOM or CSS 3D),
 * submits `rating` via button click or keyboard (`Space` + `1`/`2`/`3`), confirms persistence
 * in `flashcardProgress`, and advances to the next card ONLY if M5 did not auto-advance.
 */
export async function flipAndRateFlashcard(
  page: Page,
  rating: 'mastered' | 'unsure' | 'review',
  options: FlipAndRateOptions = {},
): Promise<void> {
  const { useKeyboard = false, advanceToNext = true } = options;
  const beforeFlip = await captureFlashcardSnapshot(page);
  const beforeReviews = sumFlashcardReviews((await readProgress(page))?.flashcardProgress);

  if (useKeyboard) {
    await page.keyboard.press('Space');
  } else {
    await page.getByTestId('flashcard-flip-btn').click();
  }

  const afterFlip = await assertFlashcardFlipped(page, beforeFlip);

  const keyMap: Record<typeof rating, string> = {
    mastered: '1',
    unsure: '2',
    review: '3',
  };

  if (useKeyboard) {
    await page.keyboard.press(keyMap[rating]);
  } else {
    await page.getByTestId(`flashcard-rate-${rating}`).click();
  }

  await expect
    .poll(
      async () => sumFlashcardReviews((await readProgress(page))?.flashcardProgress),
      {
        message: `Expected flashcardProgress reviewCount total to increment after rating "${rating}"`,
      },
    )
    .toBeGreaterThanOrEqual(beforeReviews + 1);

  if (advanceToNext) {
    const card = page.getByTestId('flashcard-card');
    if ((await card.count()) > 0 && (await card.isVisible())) {
      const afterRate = await captureFlashcardSnapshot(page);
      const stillOnSameCard =
        afterRate.fullText === beforeFlip.fullText ||
        afterRate.fullText === afterFlip.fullText;

      if (stillOnSameCard) {
        const nextBtn = page
          .locator('#main-content button')
          .filter({ hasText: /ถัดไป|การ์ดถัดไป|Next|→/i })
          .first();
        if (
          !useKeyboard &&
          (await nextBtn.count()) > 0 &&
          (await nextBtn.isVisible()) &&
          (await nextBtn.isEnabled())
        ) {
          await nextBtn.click();
        } else {
          await page.evaluate(() => {
            const active = document.activeElement;
            if (
              active instanceof HTMLInputElement ||
              active instanceof HTMLSelectElement ||
              active instanceof HTMLTextAreaElement
            ) {
              active.blur();
            }
          });
          await page.keyboard.press('ArrowRight');
        }

        await expect
          .poll(
            async () => (await card.innerText()).trim() !== afterRate.fullText,
            { message: 'Expected flashcard deck to advance to next card after rating' },
          )
          .toBe(true);
      }
    }
  }
}
