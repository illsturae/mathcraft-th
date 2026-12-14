import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Tabs } from '../../../src/components/ui/Tabs';
import type { TabItem } from '../../../src/components/ui/Tabs';

const SAMPLE_TABS: TabItem[] = [
  {
    id: 'notes',
    label: 'สรุปเนื้อหา',
    testId: 'tab-notes',
    content: <p>แผงสรุปเนื้อหา</p>,
  },
  {
    id: 'locked',
    label: 'ปิดใช้งาน',
    disabled: true,
    testId: 'tab-locked',
    content: <p>แผงที่ปิดใช้งาน</p>,
  },
  {
    id: 'formulas',
    label: 'สูตรสำคัญ',
    testId: 'tab-formulas',
    content: <p>แผงสูตรสำคัญ</p>,
  },
  {
    id: 'questions',
    label: 'คลังโจทย์',
    testId: 'tab-questions',
    content: <p>แผงคลังโจทย์</p>,
  },
];

describe('Tabs Component (WAI-ARIA APG)', () => {
  it('renders tablist, tab, and tabpanel with matched aria-controls/aria-labelledby and roving tabIndex', () => {
    render(<Tabs items={SAMPLE_TABS} ariaLabel="หมวดบุ๊กมาร์ก" idPrefix="bm" />);

    expect(screen.getByRole('tablist', { name: 'หมวดบุ๊กมาร์ก' })).toBeInTheDocument();

    const notesTab = screen.getByTestId('tab-notes');
    const formulasTab = screen.getByTestId('tab-formulas');
    const panel = screen.getByRole('tabpanel');

    expect(notesTab).toHaveAttribute('aria-selected', 'true');
    expect(notesTab).toHaveAttribute('tabIndex', '0');
    expect(formulasTab).toHaveAttribute('aria-selected', 'false');
    expect(formulasTab).toHaveAttribute('tabIndex', '-1');

    expect(notesTab).toHaveAttribute('aria-controls', panel.id);
    expect(panel).toHaveAttribute('aria-labelledby', notesTab.id);
    expect(panel).toHaveTextContent('แผงสรุปเนื้อหา');
  });

  it('switches panels on click and calls onChange callback', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<Tabs items={SAMPLE_TABS} ariaLabel="หมวดบุ๊กมาร์ก" onChange={onChange} />);

    await user.click(screen.getByTestId('tab-formulas'));
    expect(onChange).toHaveBeenCalledWith('formulas');
    expect(screen.getByTestId('tab-formulas')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('แผงสูตรสำคัญ');
  });

  it('navigates with ArrowRight, ArrowLeft, Home, and End while skipping disabled tabs', async () => {
    const user = userEvent.setup();
    render(<Tabs items={SAMPLE_TABS} ariaLabel="หมวดบุ๊กมาร์ก" />);

    const notesTab = screen.getByTestId('tab-notes');
    const formulasTab = screen.getByTestId('tab-formulas');
    const questionsTab = screen.getByTestId('tab-questions');

    notesTab.focus();
    expect(document.activeElement).toBe(notesTab);

    // ArrowRight skips disabled `locked` tab and lands on `formulas`
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(formulasTab);
    expect(formulasTab).toHaveAttribute('aria-selected', 'true');

    // ArrowRight moves to `questions`
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(questionsTab);
    expect(questionsTab).toHaveAttribute('aria-selected', 'true');

    // ArrowRight wraps back to `notes`
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(notesTab);

    // ArrowLeft wraps backward to `questions`
    await user.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(questionsTab);

    // Home jumps to first enabled tab
    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(notesTab);

    // End jumps to last enabled tab
    await user.keyboard('{End}');
    expect(document.activeElement).toBe(questionsTab);
  });

  it('supports controlled mode and keepMounted hidden tabpanels', async () => {
    const user = userEvent.setup();

    function ControlledTabs() {
      const [active, setActive] = useState('notes');
      return (
        <Tabs
          items={SAMPLE_TABS}
          activeId={active}
          onChange={setActive}
          keepMounted
          ariaLabel="แท็บควบคุม"
        />
      );
    }

    render(<ControlledTabs />);
    expect(screen.getByText('แผงสรุปเนื้อหา')).toBeVisible();
    expect(screen.getByText('แผงคลังโจทย์')).not.toBeVisible();

    await user.click(screen.getByTestId('tab-questions'));
    expect(screen.getByText('แผงคลังโจทย์')).toBeVisible();
    expect(screen.getByText('แผงสรุปเนื้อหา')).not.toBeVisible();
  });

  it('omits aria-controls on unmounted inactive tabs when keepMounted={false} and includes it when keepMounted={true}', () => {
    const { rerender } = render(
      <Tabs items={SAMPLE_TABS} ariaLabel="ทดสอบ aria-controls" idPrefix="ac" keepMounted={false} />,
    );

    const notesTab = screen.getByTestId('tab-notes');
    const formulasTab = screen.getByTestId('tab-formulas');
    const questionsTab = screen.getByTestId('tab-questions');

    expect(notesTab).toHaveAttribute('aria-controls', 'ac-panel-notes');
    expect(document.getElementById('ac-panel-notes')).toBeInTheDocument();
    expect(formulasTab).not.toHaveAttribute('aria-controls');
    expect(questionsTab).not.toHaveAttribute('aria-controls');

    rerender(
      <Tabs items={SAMPLE_TABS} ariaLabel="ทดสอบ aria-controls" idPrefix="ac" keepMounted={true} />,
    );

    expect(screen.getByTestId('tab-notes')).toHaveAttribute('aria-controls', 'ac-panel-notes');
    expect(screen.getByTestId('tab-formulas')).toHaveAttribute('aria-controls', 'ac-panel-formulas');
    expect(screen.getByTestId('tab-questions')).toHaveAttribute(
      'aria-controls',
      'ac-panel-questions',
    );
    expect(document.getElementById('ac-panel-formulas')).toBeInTheDocument();
    expect(document.getElementById('ac-panel-questions')).toBeInTheDocument();
  });
});
