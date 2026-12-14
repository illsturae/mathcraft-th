import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BookOpen } from 'lucide-react';
import { ErrorBoundary } from '../../../src/app/ErrorBoundary';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { Callout } from '../../../src/components/ui/Callout';
import { Card, CardBody, CardFooter, CardHeader } from '../../../src/components/ui/Card';
import { EmptyState } from '../../../src/components/ui/EmptyState';
import { ProgressBar } from '../../../src/components/ui/ProgressBar';

describe('UI Primitives & ErrorBoundary', () => {
  it('Button defaults to type="button", applies variants/sizes, and handles loading state', () => {
    const { rerender } = render(<Button variant="primary">ตรวจคำตอบ</Button>);
    const btn = screen.getByRole('button', { name: 'ตรวจคำตอบ' });
    expect(btn).toHaveAttribute('type', 'button');
    expect(btn).toHaveClass('btn', 'btn--primary', 'btn--md');
    expect(btn).not.toBeDisabled();

    rerender(
      <Button variant="danger" size="lg" isLoading fullWidth>
        กำลังบันทึก
      </Button>,
    );
    const loadingBtn = screen.getByRole('button', { name: 'กำลังบันทึก' });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
    expect(loadingBtn).toHaveClass('btn--danger', 'btn--lg', 'btn--full');
  });

  it('Card renders polymorphic container, variants, and Header/Body/Footer subcomponents', () => {
    render(
      <Card as="article" variant="inset" padding="none" data-testid="editorial-card">
        <CardHeader>ส่วนหัว</CardHeader>
        <CardBody>ส่วนเนื้อหา</CardBody>
        <CardFooter>ส่วนท้าย</CardFooter>
      </Card>,
    );

    const card = screen.getByTestId('editorial-card');
    expect(card.tagName).toBe('ARTICLE');
    expect(card).toHaveClass('card', 'card--inset', 'card--pad-none');
    expect(screen.getByText('ส่วนหัว')).toHaveClass('card__header');
    expect(screen.getByText('ส่วนเนื้อหา')).toHaveClass('card__body');
    expect(screen.getByText('ส่วนท้าย')).toHaveClass('card__footer');
  });

  it('Badge supports all 5 matte semantic variants and optional icon', () => {
    const variants = ['neutral', 'cobalt', 'emerald', 'amber', 'crimson'] as const;
    render(
      <div>
        {variants.map((variant) => (
          <Badge
            key={variant}
            variant={variant}
            icon={<BookOpen size={12} />}
            data-testid={`badge-${variant}`}
          >
            {variant}
          </Badge>
        ))}
      </div>,
    );

    for (const variant of variants) {
      const el = screen.getByTestId(`badge-${variant}`);
      expect(el).toHaveClass(`badge--${variant}`);
      expect(el).toHaveAttribute('data-variant', variant);
    }
  });

  it('Callout renders all 5 visual variants and normalizes M4 curriculum aliases', () => {
    render(
      <div>
        <Callout variant="formula" testId="co-formula">
          เนื้อหาสูตร
        </Callout>
        <Callout variant="definition" testId="co-def">
          เนื้อหานิยาม
        </Callout>
        <Callout variant="tip" testId="co-tip">
          เนื้อหาทริค
        </Callout>
        <Callout variant="warning" testId="co-warn" title="คำเตือนเฉพาะ">
          เนื้อหาคำเตือน
        </Callout>
        <Callout variant="ipst" testId="co-ipst">
          เนื้อหา สสวท.
        </Callout>
        <Callout variant="examiner-tip" testId="co-alias-tip">
          ทริคจากผู้ออกข้อสอบ
        </Callout>
        <Callout variant="curriculum-note" testId="co-alias-ipst">
          หมายเหตุหลักสูตร
        </Callout>
      </div>,
    );

    expect(screen.getByTestId('co-formula')).toHaveAttribute('data-variant', 'formula');
    expect(screen.getByTestId('co-formula')).toHaveTextContent('สูตรสำคัญ');
    expect(screen.getByTestId('co-def')).toHaveAttribute('data-variant', 'definition');
    expect(screen.getByTestId('co-tip')).toHaveAttribute('data-variant', 'tip');
    expect(screen.getByTestId('co-warn')).toHaveAttribute('data-variant', 'warning');
    expect(screen.getByTestId('co-warn')).toHaveTextContent('คำเตือนเฉพาะ');
    expect(screen.getByTestId('co-ipst')).toHaveAttribute('data-variant', 'ipst');

    // Normalized curriculum data variants
    expect(screen.getByTestId('co-alias-tip')).toHaveAttribute('data-variant', 'tip');
    expect(screen.getByTestId('co-alias-tip')).toHaveClass('callout--tip');
    expect(screen.getByTestId('co-alias-ipst')).toHaveAttribute('data-variant', 'ipst');
    expect(screen.getByTestId('co-alias-ipst')).toHaveClass('callout--ipst');
  });

  it('ProgressBar clamps out-of-range values and guards max <= min against NaN', () => {
    const { rerender } = render(
      <ProgressBar value={140} min={0} max={100} label="ความคืบหน้า" testId="pb" />,
    );

    const bar = screen.getByTestId('pb');
    expect(bar).toHaveAttribute('role', 'progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '100');
    expect(bar).toHaveAttribute('aria-valuetext', '100%');

    rerender(<ProgressBar value={-25} min={0} max={100} label="ความคืบหน้า" testId="pb" />);
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuetext', '0%');

    // Zero-division guard: max === min -> 0%, never NaN
    rerender(<ProgressBar value={5} min={0} max={0} label="ว่าง" testId="pb" />);
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuetext', '0%');
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();

    // Inverted bounds (min > max): enforce aria-valuemin <= aria-valuenow <= aria-valuemax
    rerender(<ProgressBar value={15} min={20} max={10} label="ขอบเขตกลับด้าน" testId="pb" />);
    const inverted = screen.getByTestId('pb');
    expect(inverted).toHaveAttribute('aria-valuemin', '20');
    expect(inverted).toHaveAttribute('aria-valuemax', '20');
    expect(inverted).toHaveAttribute('aria-valuenow', '20');
    expect(inverted).toHaveAttribute('aria-valuetext', '0%');
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();

    // Non-finite min/max bounds fall back cleanly without NaN%
    rerender(
      <ProgressBar value={50} min={Number.NaN} max={100} label="ขอบเขตต่ำสุดไม่ถูกต้อง" testId="pb" />,
    );
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuemin', '0');
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuemax', '100');
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuenow', '50');
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuetext', '50%');
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();

    rerender(
      <ProgressBar value={50} min={0} max={Number.NaN} label="ขอบเขตสูงสุดไม่ถูกต้อง" testId="pb" />,
    );
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuemin', '0');
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuemax', '100');
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuenow', '50');
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuetext', '50%');
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();

    // +Infinity clamps to max (100%); -Infinity and NaN clamp to min (0%)
    rerender(
      <ProgressBar value={Number.POSITIVE_INFINITY} min={0} max={100} label="ค่าอนันต์บวก" testId="pb" />,
    );
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuetext', '100%');

    rerender(
      <ProgressBar value={Number.NEGATIVE_INFINITY} min={0} max={100} label="ค่าอนันต์ลบ" testId="pb" />,
    );
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuetext', '0%');

    rerender(
      <ProgressBar value={Number.NaN} min={0} max={100} label="ค่าไม่ถูกต้อง" testId="pb" />,
    );
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuetext', '0%');
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();

    // Extreme finite IEEE-754 bounds where max - min overflows to Infinity must never produce NaN%
    rerender(
      <ProgressBar value={1e308} min={-1e308} max={1e308} label="ขอบเขตสุดขั้วสูงสุด" testId="pb" />,
    );
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuetext', '100%');
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();

    rerender(
      <ProgressBar value={0} min={-1e308} max={1e308} label="ขอบเขตสุดขั้วกึ่งกลาง" testId="pb" />,
    );
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuetext', '50%');
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();

    rerender(
      <ProgressBar value={-1e308} min={-1e308} max={1e308} label="ขอบเขตสุดขั้วต่ำสุด" testId="pb" />,
    );
    expect(screen.getByTestId('pb')).toHaveAttribute('aria-valuetext', '0%');
    expect(screen.getByText('0%')).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });

  it('EmptyState renders title, description, icon, and CTA action', () => {
    render(
      <EmptyState
        icon={<BookOpen size={24} />}
        title="ยังไม่มีข้อผิดพลาด"
        description="เมื่อคุณตอบผิดในคลังโจทย์ ระบบจะเก็บข้อเหล่านั้นไว้ทบทวนที่นี่"
        action={<Button>เริ่มทำโจทย์</Button>}
        data-testid="empty-mistakes"
      />,
    );

    const root = screen.getByTestId('empty-mistakes');
    expect(root).toHaveTextContent('ยังไม่มีข้อผิดพลาด');
    expect(root).toHaveTextContent('เมื่อคุณตอบผิดในคลังโจทย์');
    expect(screen.getByRole('button', { name: 'เริ่มทำโจทย์' })).toBeInTheDocument();
  });

  it('ErrorBoundary catches child render error, displays Thai fallback, and recovers on reset', async () => {
    const user = userEvent.setup();
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    function Bomb({ shouldThrow }: { shouldThrow: boolean }) {
      if (shouldThrow) {
        throw new Error('Simulated crash');
      }
      return <p data-testid="healthy-child">ระบบทำงานปกติ</p>;
    }

    function Harness() {
      const [broken, setBroken] = useState(true);
      return (
        <ErrorBoundary onReset={() => setBroken(false)}>
          <Bomb shouldThrow={broken} />
        </ErrorBoundary>
      );
    }

    try {
      render(<Harness />);

      const fallback = screen.getByTestId('error-boundary-fallback');
      expect(fallback).toHaveAttribute('role', 'alert');
      expect(fallback).toHaveTextContent('เกิดข้อผิดพลาดในการแสดงผลหน้านี้');

      await user.click(screen.getByTestId('error-boundary-reset'));
      expect(screen.getByTestId('healthy-child')).toHaveTextContent('ระบบทำงานปกติ');
    } finally {
      consoleErrorSpy.mockRestore();
    }
  });
});
