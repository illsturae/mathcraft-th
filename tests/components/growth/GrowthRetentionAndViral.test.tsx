import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../../../src/app/router';
import { NAV_ITEMS, ROUTES } from '../../../src/app/routes';
import {
  ALL_FLASHCARDS,
  ALL_FORMULAS,
  ALL_NOTES,
  ALL_QUESTIONS,
  TOPICS,
} from '../../../src/data/curriculum';
import {
  DailyChallengeCard,
  getDailyChallengeSpec,
  getDiagnosticQuestions,
} from '../../../src/features/growth';
import { CRAM7_HIGH_ROI_FORMULA_IDS } from '../../../src/features/notes/FormulaSheetPage';
import {
  DAILY_CHALLENGE_XP_REWARD,
  GROWTH_STORAGE_KEY,
  GrowthProvider,
  PROGRESS_STORAGE_KEY,
} from '../../../src/storage';

function assertSequentialHeadings(container: HTMLElement) {
  expect(container.querySelectorAll('h1')).toHaveLength(1);
  expect(screen.getByTestId('page-heading').tagName).toBe('H1');
  const levels = Array.from(container.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((el) =>
    Number(el.tagName[1]),
  );
  expect(levels[0]).toBe(1);
  for (let i = 1; i < levels.length; i += 1) {
    expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
  }
}

function getCorrectAnswerString(spec: ReturnType<typeof getDailyChallengeSpec>): string {
  const { question } = spec;
  if (question.type === 'mcq5') {
    return question.correctOptionId ?? '1';
  }
  const display = question.numericSpec?.canonicalDisplayTh ?? '';
  // e.g. "-3/4 หรือ -0.75" -> "-3/4", or "sqrt(3)/2" -> "sqrt(3)/2"
  return display.split(' ')[0] || String(question.numericSpec?.expectedValue ?? '0');
}

describe('Cycle 2: Retention (Daily Challenge & Global XP), $0 CAC Viral Sharing & 7-Day Cram Mode', () => {
  it('renders DailyChallengeCard on /, awards +30 XP and increments streak in mathcraft_th_growth_v1 without mutating ALL_QUESTIONS', async () => {
    const user = userEvent.setup();
    const initialQuestionCount = ALL_QUESTIONS.length;
    expect(initialQuestionCount).toBe(60);

    const { container } = render(
      <MemoryRouter initialEntries={[ROUTES.HOME]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const card = screen.getByTestId('daily-challenge-card');
    expect(card).toBeInTheDocument();
    assertSequentialHeadings(container);
    expect(container.querySelector('.katex-error')).toBeNull();
    expect(card.textContent ?? '').not.toContain('**');

    // Initial badges
    expect(within(card).getByTestId('daily-streak-badge')).toHaveTextContent('สตรีค 0 วันติด');
    expect(within(card).getByTestId('daily-xp-badge')).toHaveTextContent('0 XP');

    // Open Hint and Solution toggles cleanly
    await user.click(within(card).getByTestId('daily-challenge-hint-btn'));
    expect(within(card).getByTestId('daily-challenge-hint-panel')).toBeInTheDocument();
    await user.click(within(card).getByTestId('daily-challenge-solution-btn'));
    expect(within(card).getByTestId('daily-challenge-solution-panel')).toBeInTheDocument();
    expect(container.querySelector('.katex-error')).toBeNull();

    // Submit deterministic correct answer for today
    const todaySpec = getDailyChallengeSpec();
    const correctAnswer = getCorrectAnswerString(todaySpec);

    const input = within(card).getByTestId('daily-challenge-input');
    await user.clear(input);
    await user.type(input, correctAnswer);
    await user.click(within(card).getByTestId('daily-challenge-submit'));

    // Victory banner & live badge updates
    expect(within(card).getByTestId('daily-challenge-victory')).toBeInTheDocument();
    expect(within(card).getByTestId('daily-streak-badge')).toHaveTextContent('สตรีค 1 วันติด');
    expect(within(card).getByTestId('daily-xp-badge')).toHaveTextContent(
      `${DAILY_CHALLENGE_XP_REWARD} XP`,
    );

    // Persisted in mathcraft_th_growth_v1 without mutating progress store or ALL_QUESTIONS
    const stored = JSON.parse(window.localStorage.getItem(GROWTH_STORAGE_KEY) ?? '{}');
    expect(stored.streakDays).toBe(1);
    expect(stored.xpTotal).toBe(DAILY_CHALLENGE_XP_REWARD);
    expect(stored.dailyCompletedDates).toContain(todaySpec.dateKey);
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
    expect(ALL_QUESTIONS).toHaveLength(60);

    // Repeat submission on same day must be idempotent (no double XP or streak)
    await user.click(within(card).getByTestId('daily-challenge-submit'));
    const storedAgain = JSON.parse(window.localStorage.getItem(GROWTH_STORAGE_KEY) ?? '{}');
    expect(storedAgain.streakDays).toBe(1);
    expect(storedAgain.xpTotal).toBe(DAILY_CHALLENGE_XP_REWARD);
  });

  it('supports both numeric-fill (2026-12-15 functions-quadratic) and mcq5 (2026-12-17 conics) procedural days in DailyChallengeCard', async () => {
    const user = userEvent.setup();
    // 20261215 % 6 === 1 -> 'functions-quadratic' (numeric_fill exact_rational)
    const numericDateKey = '2026-12-15';
    const numericSpec = getDailyChallengeSpec(numericDateKey);
    expect(numericSpec.topicId).toBe('functions-quadratic');
    expect(numericSpec.question.type).toBe('numeric_fill');

    const { unmount } = render(
      <GrowthProvider>
        <DailyChallengeCard dateKeyOverride={numericDateKey} />
      </GrowthProvider>,
    );

    const numericCard = screen.getByTestId('daily-challenge-card');
    await user.type(
      within(numericCard).getByTestId('daily-challenge-input'),
      getCorrectAnswerString(numericSpec),
    );
    await user.click(within(numericCard).getByTestId('daily-challenge-submit'));

    expect(within(numericCard).getByTestId('daily-challenge-victory')).toBeInTheDocument();
    expect(within(numericCard).getByTestId('daily-xp-badge')).toHaveTextContent('30 XP');
    unmount();

    // 20261217 % 6 === 3 -> 'conics' (mcq5 clickable option button + input sync)
    window.localStorage.clear();
    const mcqDateKey = '2026-12-17';
    const mcqSpec = getDailyChallengeSpec(mcqDateKey);
    expect(mcqSpec.topicId).toBe('conics');
    expect(mcqSpec.question.type).toBe('mcq5');

    render(
      <GrowthProvider>
        <DailyChallengeCard dateKeyOverride={mcqDateKey} />
      </GrowthProvider>,
    );

    const mcqCard = screen.getByTestId('daily-challenge-card');
    const correctOptionId = mcqSpec.question.correctOptionId ?? '1';
    await user.click(within(mcqCard).getByTestId(`daily-challenge-option-${correctOptionId}`));
    expect(within(mcqCard).getByTestId('daily-challenge-input')).toHaveValue(correctOptionId);
    await user.click(within(mcqCard).getByTestId('daily-challenge-submit'));

    expect(within(mcqCard).getByTestId('daily-challenge-victory')).toBeInTheDocument();
    expect(within(mcqCard).getByTestId('daily-streak-badge')).toHaveTextContent('สตรีค 1 วันติด');
  });

  it('renders ShareReadinessCard on /progress with copy-to-LINE confirmation and crash-free PNG download in jsdom', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <MemoryRouter initialEntries={[ROUTES.PROGRESS]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(screen.getByTestId('progress-page')).toBeInTheDocument();
    const shareCard = screen.getByTestId('share-readiness-card');
    expect(shareCard).toBeInTheDocument();
    assertSequentialHeadings(container);
    expect(shareCard).toHaveTextContent('MathCraft TH · mathcraft-th');

    // Copy to LINE / Studygram confirmation
    const copyBtn = within(shareCard).getByTestId('share-copy-text-btn');
    expect(copyBtn).toHaveAttribute('data-copied', 'false');
    await user.click(copyBtn);
    expect(copyBtn).toHaveTextContent('คัดลอกแล้ว ✓');
    expect(copyBtn).toHaveAttribute('data-copied', 'true');

    // PNG download click does not crash in jsdom
    const pngBtn = within(shareCard).getByTestId('share-download-png-btn');
    await user.click(pngBtn);
    expect(shareCard).toHaveTextContent('บันทึกการ์ด IG Story (PNG) เรียบร้อย ✓');
  });

  it('renders ShareReadinessCard inside /diagnostic results view with sequential headings and working viral actions', async () => {
    const user = userEvent.setup();
    const math1Questions = getDiagnosticQuestions('a-level-math1');

    const { container } = render(
      <MemoryRouter initialEntries={[ROUTES.DIAGNOSTIC]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    // Verify shortened mobile-safe start CTA copy
    expect(screen.getByTestId('diagnostic-start-btn')).toHaveTextContent('เริ่มวัดระดับ 6 ข้อ (3 นาที)');

    await user.click(screen.getByTestId('diagnostic-start-btn'));
    for (const q of math1Questions) {
      await user.click(screen.getByTestId(`diagnostic-option-${q.correctOptionId ?? '1'}`));
      await user.click(screen.getByTestId('diagnostic-next-btn'));
    }

    expect(screen.getByTestId('diagnostic-results')).toBeInTheDocument();
    const shareCard = screen.getByTestId('share-readiness-card');
    expect(shareCard).toBeInTheDocument();
    assertSequentialHeadings(container);

    await user.click(within(shareCard).getByTestId('share-copy-text-btn'));
    expect(within(shareCard).getByTestId('share-copy-text-btn')).toHaveTextContent('คัดลอกแล้ว ✓');
    await user.click(within(shareCard).getByTestId('share-download-png-btn'));
    expect(shareCard).toHaveTextContent('บันทึกการ์ด IG Story (PNG) เรียบร้อย ✓');
  });

  it('filters /formulas via 3rd tab formulas-tab-cram7 to 10 curated High-ROI formulas with survival callout and sequential headings', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <MemoryRouter initialEntries={[ROUTES.FORMULAS]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(screen.getByTestId('formulas-page')).toBeInTheDocument();
    expect(ALL_FORMULAS).toHaveLength(25);
    expect(CRAM7_HIGH_ROI_FORMULA_IDS).toHaveLength(10);

    // Default tab is 'all' showing all 25 formulas
    const cramTab = screen.getByTestId('formulas-tab-cram7');
    expect(cramTab).toHaveAttribute('aria-selected', 'false');
    expect(container.querySelectorAll('.formula-card')).toHaveLength(25);

    // Switch to 7-Day Cram Mode
    await user.click(cramTab);
    expect(cramTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('formulas-cram7-callout')).toBeInTheDocument();
    expect(screen.getByTestId('formulas-cram7-callout')).toHaveTextContent(
      'กติกาจำสูตร 7 วันสุดท้ายก่อนเข้าห้องสอบ A-Level',
    );
    expect(container.querySelectorAll('.formula-card')).toHaveLength(10);

    // Strictly sequential headings, KaTeX rendered cleanly, zero raw $
    assertSequentialHeadings(container);
    expect(container.querySelector('.katex-error')).toBeNull();
    const mainText = container.querySelector('main')?.textContent ?? '';
    expect(mainText).not.toContain('$');
    expect(mainText).not.toContain('**');
  });

  it('awards real global XP via GrowthContext in BrilliantLessonPlayer when solving Stage 1 intuition check (once per stage)', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/notes/sets/sets-operations?mode=interactive']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const player = screen.getByTestId('brilliant-lesson-player');
    expect(player).toBeInTheDocument();

    const intuitionBox = within(player).getByTestId('brilliant-intuition-check');
    const optionButtons = within(intuitionBox).getAllByRole('button');
    // Option 0 ('a') is the correct intuition choice for Sets
    await user.click(optionButtons[0]);

    expect(within(player).getByTestId('brilliant-xp-badge')).toHaveTextContent('20 / 60 XP');

    const stored = JSON.parse(window.localStorage.getItem(GROWTH_STORAGE_KEY) ?? '{}');
    expect(stored.xpTotal).toBe(20);

    // Clicking wrong then right again must not double-count global XP
    await user.click(optionButtons[1]);
    await user.click(optionButtons[0]);
    const storedAfterReclick = JSON.parse(window.localStorage.getItem(GROWTH_STORAGE_KEY) ?? '{}');
    expect(storedAfterReclick.xpTotal).toBe(20);
  });

  it('preserves all frozen curriculum invariants and renders PricingPage mobile stacked cards + Early-Bird All-Pass roadmap', () => {
    expect(TOPICS).toHaveLength(6);
    expect(ALL_NOTES).toHaveLength(18);
    expect(ALL_FORMULAS).toHaveLength(25);
    expect(ALL_QUESTIONS).toHaveLength(60);
    expect(ALL_FLASHCARDS).toHaveLength(54);
    expect(NAV_ITEMS).toHaveLength(10);

    const { container } = render(
      <MemoryRouter initialEntries={[ROUTES.PRICING]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    assertSequentialHeadings(container);
    expect(screen.getByTestId('pricing-allpass-roadmap')).toBeInTheDocument();
    expect(screen.getByTestId('pricing-allpass-roadmap')).toHaveTextContent('เวกเตอร์ในสามมิติ');
    expect(screen.getByTestId('pricing-allpass-roadmap')).toHaveTextContent('เมทริกซ์');
    expect(screen.getByTestId('pricing-allpass-roadmap')).toHaveTextContent('จำนวนเชิงซ้อน');
    expect(screen.getByTestId('pricing-allpass-roadmap')).toHaveTextContent('ลำดับและอนุกรม');
    expect(screen.getByTestId('pricing-allpass-roadmap')).toHaveTextContent('หลักการนับและความน่าจะเป็น');
    expect(container.querySelectorAll('.growth-mobile-compare')).toHaveLength(2);
    expect(screen.getByTestId('header-pro-cta')).toHaveTextContent('Pro · เริ่ม ฿166/ด.');
  });
});
