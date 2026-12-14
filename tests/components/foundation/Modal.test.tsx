import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Modal } from '../../../src/components/ui/Modal';
import { lockBodyScroll } from '../../../src/components/ui/scrollLock';

function ModalHarness({
  closeOnEscape = true,
  closeOnBackdropClick = true,
}: {
  closeOnEscape?: boolean;
  closeOnBackdropClick?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        เปิดหน้าต่างยืนยัน
      </button>

      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="ยืนยันการส่งคำตอบ"
        description="ตรวจสอบคำตอบก่อนยืนยันการส่งข้อสอบ"
        closeOnEscape={closeOnEscape}
        closeOnBackdropClick={closeOnBackdropClick}
        testId="confirm-modal"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)}>
              ยกเลิก
            </button>
            <button type="button" onClick={() => setOpen(false)}>
              ยืนยัน
            </button>
          </>
        }
      >
        <p>คุณตอบครบทุกข้อแล้ว</p>
      </Modal>
    </div>
  );
}

describe('Modal Component (Portal, Focus Trap, Escape & Focus Restoration)', () => {
  it('stays unmounted when closed and portals into document.body with ARIA dialog semantics when open', async () => {
    const user = userEvent.setup();
    render(<ModalHarness />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'เปิดหน้าต่างยืนยัน' }));

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby');
    expect(dialog).toHaveAttribute('aria-describedby');
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('closes on Escape when closeOnEscape is true and restores focus to trigger button', async () => {
    const user = userEvent.setup();
    render(<ModalHarness closeOnEscape={true} />);

    const trigger = screen.getByRole('button', { name: 'เปิดหน้าต่างยืนยัน' });
    await user.click(trigger);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe('');
  });

  it('ignores Escape when closeOnEscape is false', async () => {
    const user = userEvent.setup();
    render(<ModalHarness closeOnEscape={false} />);

    await user.click(screen.getByRole('button', { name: 'เปิดหน้าต่างยืนยัน' }));
    await user.keyboard('{Escape}');

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('closes on backdrop click when enabled, ignores clicks inside dialog, and obeys closeOnBackdropClick={false}', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    const { rerender } = render(
      <Modal
        isOpen={true}
        onClose={onClose}
        title="ทดสอบฉากหลัง"
        testId="backdrop-modal"
        closeOnBackdropClick={true}
      >
        <p>เนื้อหาภายใน</p>
      </Modal>,
    );

    // Click inside dialog should NOT close
    await user.click(screen.getByText('เนื้อหาภายใน'));
    expect(onClose).not.toHaveBeenCalled();

    // Click backdrop SHOULD close
    await user.click(screen.getByTestId('backdrop-modal-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(1);

    // When closeOnBackdropClick is false, backdrop click is ignored
    onClose.mockClear();
    rerender(
      <Modal
        isOpen={true}
        onClose={onClose}
        title="ทดสอบฉากหลัง"
        testId="backdrop-modal"
        closeOnBackdropClick={false}
      >
        <p>เนื้อหาภายใน</p>
      </Modal>,
    );
    await user.click(screen.getByTestId('backdrop-modal-backdrop'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('traps Tab and Shift+Tab keyboard focus cyclically within modal controls', async () => {
    const user = userEvent.setup();
    render(<ModalHarness />);

    await user.click(screen.getByRole('button', { name: 'เปิดหน้าต่างยืนยัน' }));

    const closeBtn = screen.getByTestId('confirm-modal-close');
    const cancelBtn = screen.getByRole('button', { name: 'ยกเลิก' });
    const confirmBtn = screen.getByRole('button', { name: 'ยืนยัน' });

    expect(document.activeElement).toBe(closeBtn);

    await user.tab();
    expect(document.activeElement).toBe(cancelBtn);

    await user.tab();
    expect(document.activeElement).toBe(confirmBtn);

    // Wrap forward to first focusable element
    await user.tab();
    expect(document.activeElement).toBe(closeBtn);

    // Wrap backward to last focusable element
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(confirmBtn);
  });

  it('traps Shift+Tab when focus is on the dialog container itself instead of escaping backward', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <button type="button" data-testid="outside-before">
          ปุ่มภายนอกก่อนหน้า
        </button>
        <ModalHarness />
      </div>,
    );

    await user.click(screen.getByRole('button', { name: 'เปิดหน้าต่างยืนยัน' }));
    const dialog = screen.getByRole('dialog');
    const confirmBtn = screen.getByRole('button', { name: 'ยืนยัน' });

    // Simulate user clicking non-interactive text inside modal so dialog container holds focus
    dialog.focus();
    expect(document.activeElement).toBe(dialog);

    await user.tab({ shift: true });
    expect(document.activeElement).toBe(confirmBtn);
    expect(document.activeElement).not.toBe(screen.getByTestId('outside-before'));
  });

  it('skips <input type="hidden"> and hidden elements when moving initial focus into modal', () => {
    render(
      <Modal
        isOpen={true}
        onClose={() => {}}
        title="แบบฟอร์มที่มีฟิลด์ซ่อน"
        showCloseButton={false}
        testId="hidden-input-modal"
      >
        <input type="hidden" name="csrf" value="token" />
        <button type="button" hidden>
          ปุ่มที่ถูกซ่อน
        </button>
        <button type="button" data-testid="real-btn">
          ปุ่มที่โฟกัสได้จริง
        </button>
      </Modal>,
    );

    expect(document.activeElement).toBe(screen.getByTestId('real-btn'));
  });

  it('restores pre-existing document.body.style.overflow cleanly when stacked modals close out of LIFO order', () => {
    document.body.style.overflow = 'auto';

    function StackedModals({ firstOpen, secondOpen }: { firstOpen: boolean; secondOpen: boolean }) {
      return (
        <>
          <Modal isOpen={firstOpen} onClose={() => {}} title="หน้าต่างที่ 1" testId="modal-one">
            <p>ชั้นที่ 1</p>
          </Modal>
          <Modal isOpen={secondOpen} onClose={() => {}} title="หน้าต่างที่ 2" testId="modal-two">
            <p>ชั้นที่ 2</p>
          </Modal>
        </>
      );
    }

    const { rerender, unmount } = render(<StackedModals firstOpen={true} secondOpen={false} />);
    expect(document.body.style.overflow).toBe('hidden');

    // Open second modal on top of first
    rerender(<StackedModals firstOpen={true} secondOpen={true} />);
    expect(document.body.style.overflow).toBe('hidden');

    // Close FIRST modal first (non-LIFO order) -> second modal still open so scroll stays locked
    rerender(<StackedModals firstOpen={false} secondOpen={true} />);
    expect(document.body.style.overflow).toBe('hidden');

    // Close SECOND modal last -> pre-existing 'auto' overflow is cleanly restored
    rerender(<StackedModals firstOpen={false} secondOpen={false} />);
    expect(document.body.style.overflow).toBe('auto');

    unmount();
    document.body.style.overflow = '';
  });

  it('lockBodyScroll handles nested A/B/C non-LIFO release, idempotent double-release, and restores pre-existing overflow', () => {
    document.body.style.overflow = 'scroll';
    try {
      const releaseA = lockBodyScroll();
      expect(document.body.style.overflow).toBe('hidden');

      const releaseB = lockBodyScroll();
      const releaseC = lockBodyScroll();
      expect(document.body.style.overflow).toBe('hidden');

      // Release A first (non-LIFO) and invoke twice — idempotent double-release must not unlock B/C
      releaseA();
      releaseA();
      expect(document.body.style.overflow).toBe('hidden');

      // Release C (and invoke twice) — B is still active so scroll remains locked
      releaseC();
      releaseC();
      expect(document.body.style.overflow).toBe('hidden');

      // Release final active lock B -> restores pre-existing 'scroll' overflow
      releaseB();
      expect(document.body.style.overflow).toBe('scroll');

      // Extra post-zero call remains safe
      releaseB();
      expect(document.body.style.overflow).toBe('scroll');
    } finally {
      document.body.style.overflow = '';
    }
  });

  it('routes Escape and Tab exclusively to the topmost stacked Modal and keeps focus inside Modal B when Modal A closes underneath', async () => {
    const user = userEvent.setup();
    const onCloseA = vi.fn();
    const onCloseB = vi.fn();

    function StackedInteractive({
      openA,
      openB,
    }: {
      openA: boolean;
      openB: boolean;
    }) {
      return (
        <div>
          <button type="button" data-testid="trigger-a">
            เปิดหน้าต่าง A
          </button>
          <Modal isOpen={openA} onClose={onCloseA} title="หน้าต่าง A" testId="modal-a">
            <button type="button" data-testid="modal-a-action">
              ปุ่มใน A
            </button>
          </Modal>
          <Modal isOpen={openB} onClose={onCloseB} title="หน้าต่าง B" testId="modal-b">
            <button type="button" data-testid="modal-b-action">
              ปุ่มใน B
            </button>
          </Modal>
        </div>
      );
    }

    const { rerender } = render(<StackedInteractive openA={false} openB={false} />);
    screen.getByTestId('trigger-a').focus();

    // Open Modal A, then stack Modal B on top
    rerender(<StackedInteractive openA={true} openB={false} />);
    expect(document.activeElement).toBe(screen.getByTestId('modal-a-close'));

    rerender(<StackedInteractive openA={true} openB={true} />);
    const closeB = screen.getByTestId('modal-b-close');
    const actionB = screen.getByTestId('modal-b-action');
    expect(document.activeElement).toBe(closeB);

    // Tab advances inside Modal B without Modal A intercepting
    await user.tab();
    expect(document.activeElement).toBe(actionB);

    // Tab wraps back to closeB inside Modal B
    await user.tab();
    expect(document.activeElement).toBe(closeB);

    // Shift+Tab wraps to actionB inside Modal B
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(actionB);

    // Escape notifies ONLY topmost Modal B, not underlying Modal A
    await user.keyboard('{Escape}');
    expect(onCloseB).toHaveBeenCalledTimes(1);
    expect(onCloseA).not.toHaveBeenCalled();

    // Closing underlying Modal A while Modal B stays open must NOT steal focus away from Modal B
    rerender(<StackedInteractive openA={false} openB={true} />);
    expect(document.activeElement).toBe(actionB);
  });
});
