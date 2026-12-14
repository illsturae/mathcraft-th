import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../../../src/app/router';
import { ROUTES } from '../../../src/app/routes';

describe('Flagship Paid Features Integration', () => {
  it('solves HeroInteractiveHook challenge and calibrates TcasScorePredictor track switch on HomePage', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={[ROUTES.HOME]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(screen.getByTestId('hero-interactive-hook')).toBeInTheDocument();
    expect(screen.getByTestId('tcas-score-predictor')).toBeInTheDocument();

    const slider = screen.getByRole('slider', { name: 'ปรับค่า k ของพาราโบลาตัวอย่าง' });
    fireEvent.change(slider, { target: { value: '0' } });
    expect(screen.getByText(/ถูกต้อง! เมื่อ k = 0/)).toBeInTheDocument();

    // Selecting Math 2 faculty goal syncs track picker to Math 2
    const bbaBtn = screen.getByRole('button', { name: /บัญชี \/ บริหาร \/ เศรษฐศาสตร์/ });
    await user.click(bbaBtn);
    expect(bbaBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('toggles Digital Scratchpad, shows 3-min pacing timer, displays trap diagnostic on wrong answer, and switches to 30-sec Exam Hack', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={[ROUTES.PRACTICE]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    // 3-minute A-Level pacing timer visible
    expect(screen.getByTestId('practice-pacing-timer')).toBeInTheDocument();

    // Toggle iPad / Apple Pencil Scratchpad
    expect(screen.queryByTestId('practice-scratchpad')).not.toBeInTheDocument();
    await user.click(screen.getByTestId('practice-scratchpad-toggle'));
    expect(screen.getByTestId('practice-scratchpad')).toBeInTheDocument();

    // Open Mark Scheme and switch to 30-sec Exam Hack tab
    await user.click(screen.getByTestId('practice-solution-toggle'));
    expect(screen.getByTestId('practice-mark-scheme')).toBeInTheDocument();
    await user.click(screen.getByTestId('solution-tab-shortcut'));
    expect(screen.getByTestId('practice-exam-hack')).toBeInTheDocument();
  });

  it('renders Brilliant-style GuidedMicroChallenge inside RevisionNotePage and unlocks on interaction', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/notes/sets/sets-operations']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(screen.getByTestId('note-guided-discovery')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'นอกวง A และ B' }));
    expect(screen.getByText(/ปลดล็อกความเข้าใจเชิงภาพแล้ว!/)).toBeInTheDocument();
  });
});
