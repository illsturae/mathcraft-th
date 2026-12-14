import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { FormulaCardData, FormulaCard as FormulaCardType } from '../../../src/types';
import { FormulaCard } from '../../../src/components/math/FormulaCard';

const SAMPLE_FORMULA: FormulaCardData = {
  id: 'sets-inclusion-exclusion',
  topicId: 'sets',
  subtopicId: 'sets-cardinality',
  examTrack: 'both',
  titleTh: 'หลักการรวมเข้า-ตัดออกสำหรับ 2 เซต',
  latex: 'n(A \\cup B) = n(A) + n(B) - n(A \\cap B)',
  variablesTh: [
    '$n(A)$ คือจำนวนสมาชิกของเซต $A$',
    '$n(A \\cap B)$ คือจำนวนสมาชิกที่ซ้ำกันทั้งสองเซต',
  ],
  conditionTh: 'ใช้ได้เมื่อ $A$ และ $B$ เป็นเซตจำกัด',
  relatedLabId: 'lab-sets',
  relatedLabPresetId: 'tcas68-q29',
};

describe('FormulaCard Component', () => {
  it('renders formula-card-<id>, display KaTeX, topic badge, description, variables, and condition', () => {
    const typedCheck: FormulaCardType = SAMPLE_FORMULA;
    const { container } = render(
      <MemoryRouter>
        <FormulaCard
          formula={typedCheck}
          topicLabelTh="เซต · ม.4"
          descriptionTh={'สูตรพื้นฐานสำหรับหาจำนวนสมาชิกของ $A \\cup B$'}
        />
      </MemoryRouter>,
    );

    const card = screen.getByTestId('formula-card-sets-inclusion-exclusion');
    expect(card).toBeInTheDocument();
    expect(screen.getByText('หลักการรวมเข้า-ตัดออกสำหรับ 2 เซต')).toBeInTheDocument();
    expect(screen.getByText('เซต · ม.4')).toBeInTheDocument();
    expect(container.querySelector('[data-math-mode="display"]')).toBeInTheDocument();
    expect(card.textContent).toContain('จำนวนสมาชิกของเซต');
    expect(card.textContent).toContain('เป็นเซตจำกัด');
  });

  it('toggles pin state with aria-pressed and invokes onTogglePin(id)', async () => {
    const user = userEvent.setup();
    const onTogglePin = vi.fn();

    const { rerender } = render(
      <MemoryRouter>
        <FormulaCard formula={SAMPLE_FORMULA} isPinned={false} onTogglePin={onTogglePin} />
      </MemoryRouter>,
    );

    const pinBtn = screen.getByTestId('formula-card-sets-inclusion-exclusion-pin');
    expect(pinBtn).toHaveAttribute('aria-pressed', 'false');
    expect(pinBtn).toHaveTextContent('ปักหมุด');

    await user.click(pinBtn);
    expect(onTogglePin).toHaveBeenCalledTimes(1);
    expect(onTogglePin).toHaveBeenCalledWith('sets-inclusion-exclusion');

    rerender(
      <MemoryRouter>
        <FormulaCard formula={SAMPLE_FORMULA} isPinned={true} onTogglePin={onTogglePin} />
      </MemoryRouter>,
    );
    expect(pinBtn).toHaveAttribute('aria-pressed', 'true');
    expect(pinBtn).toHaveTextContent('ปักหมุดแล้ว');
  });

  it('renders a deep link to the related interactive lab with preset query when present', () => {
    render(
      <MemoryRouter>
        <FormulaCard formula={SAMPLE_FORMULA} />
      </MemoryRouter>,
    );

    const labLink = screen.getByTestId('formula-lab-link-sets-inclusion-exclusion');
    expect(labLink).toHaveAttribute('href', '/labs/lab-sets?preset=tcas68-q29');
    expect(labLink).toHaveTextContent('ทดลองในแล็บ');
  });

  it('omits lab link when relatedLabId is absent or showLabLink is false', () => {
    const formulaWithoutLab: FormulaCardData = {
      ...SAMPLE_FORMULA,
      id: 'no-lab',
      relatedLabId: undefined,
      relatedLabPresetId: undefined,
    };

    const { rerender } = render(
      <MemoryRouter>
        <FormulaCard formula={formulaWithoutLab} />
      </MemoryRouter>,
    );
    expect(screen.queryByText('ทดลองในแล็บ')).not.toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <FormulaCard formula={SAMPLE_FORMULA} showLabLink={false} />
      </MemoryRouter>,
    );
    expect(screen.queryByText('ทดลองในแล็บ')).not.toBeInTheDocument();
  });

  it('defaults to <h3> title and supports headingLevel="h2" override', () => {
    const { rerender } = render(
      <MemoryRouter>
        <FormulaCard formula={SAMPLE_FORMULA} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 3, name: SAMPLE_FORMULA.titleTh })).toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <FormulaCard formula={SAMPLE_FORMULA} headingLevel="h2" />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 2, name: SAMPLE_FORMULA.titleTh })).toBeInTheDocument();
  });
});
