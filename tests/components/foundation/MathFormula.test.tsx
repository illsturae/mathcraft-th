import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MathFormula } from '../../../src/components/math/MathFormula';

describe('MathFormula (Offline Hardened KaTeX)', () => {
  it('renders inline KaTeX with accessible MathML and visual HTML', () => {
    const { container } = render(<MathFormula latex="x^2 + y^2 = r^2" data-testid="inline-eq" />);

    const wrapper = screen.getByTestId('inline-eq');
    expect(wrapper.tagName).toBe('SPAN');
    expect(wrapper).toHaveClass('math-inline');
    expect(wrapper).toHaveAttribute('data-math-mode', 'inline');
    expect(container.querySelector('.katex-html')).toBeInTheDocument();
    expect(container.querySelector('.katex-mathml')).toBeInTheDocument();
    expect(container.querySelector('.katex-display')).not.toBeInTheDocument();
  });

  it('renders display KaTeX inside a scrollable <span> wrapper and supports bare mode', () => {
    const latex = '\\int_0^1 x^2\\,dx = \\frac{1}{3}';
    const { container, rerender } = render(
      <MathFormula latex={latex} displayMode data-testid="disp-eq" />,
    );

    const wrapper = screen.getByTestId('disp-eq');
    expect(wrapper.tagName).toBe('SPAN');
    expect(wrapper).toHaveClass('math-display-wrap');
    expect(wrapper).not.toHaveClass('math-display-wrap--bare');
    expect(wrapper).toHaveAttribute('data-math-mode', 'display');
    expect(container.querySelector('.katex-display')).toBeInTheDocument();

    rerender(<MathFormula latex={latex} displayMode bare data-testid="disp-eq" />);
    expect(screen.getByTestId('disp-eq')).toHaveClass('math-display-wrap--bare');
  });

  it('renders Thai characters inside \\text{...} cleanly with zero console warnings or errors', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const { container } = render(
        <MathFormula latex={'\\text{ความชัน} = \\frac{\\Delta y}{\\Delta x}'} />,
      );
      expect(container.textContent).toContain('ความชัน');
      expect(container.querySelector('.katex-error')).toBeNull();
      expect(warnSpy).not.toHaveBeenCalled();
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      warnSpy.mockRestore();
      errorSpy.mockRestore();
    }
  });

  it('returns null without throwing for empty or whitespace-only LaTeX', () => {
    const { container, rerender } = render(<MathFormula latex="" />);
    expect(container).toBeEmptyDOMElement();

    rerender(<MathFormula latex={'   \n\t  '} displayMode />);
    expect(container).toBeEmptyDOMElement();
  });

  it('handles malformed LaTeX safely with throwOnError: false and #B91C1C error styling', () => {
    const { container: c1 } = render(<MathFormula latex={'\\frac{1}{'} />);
    const errEl1 = c1.querySelector('.katex-error');
    expect(errEl1).toBeInTheDocument();
    expect(errEl1?.getAttribute('style') ?? '').toMatch(/#B91C1C|rgb\(185,\s*28,\s*28\)/i);

    const { container: c2 } = render(<MathFormula latex={'\\nonexistentcommand{a}'} />);
    const styledErrorEls = Array.from(c2.querySelectorAll('[style]')).filter((el) =>
      /#B91C1C|rgb\(185,\s*28,\s*28\)/i.test(el.getAttribute('style') ?? ''),
    );
    expect(c2.querySelector('.katex-error') !== null || styledErrorEls.length > 0).toBe(true);
  });

  it('blocks XSS commands via trust: false (\\href, \\url, \\htmlData, \\htmlClass, \\htmlStyle, \\htmlId)', () => {
    const payloads = [
      '\\href{javascript:alert(1)}{click}',
      '\\url{javascript:alert(1)}',
      '\\htmlData{pwn=1}{x}',
      '\\htmlClass{evil-injected}{x}',
      '\\htmlStyle{color:red}{x}',
      '\\htmlId{hijack-id}{x}',
      '<script>alert(1)</script>',
    ];

    for (const payload of payloads) {
      const { container, unmount } = render(<MathFormula latex={payload} />);
      expect(container.querySelector('a')).toBeNull();
      expect(container.querySelector('script')).toBeNull();
      expect(container.querySelector('[data-pwn]')).toBeNull();
      expect(container.querySelector('.evil-injected')).toBeNull();
      expect(container.querySelector('#hijack-id')).toBeNull();
      expect(container.innerHTML.toLowerCase()).not.toContain('href="javascript:');
      unmount();
    }
  });

  it('stops macro expansion DoS bombs cleanly via maxExpand: 500 without crashing', () => {
    const { container } = render(<MathFormula latex={'\\def\\a{\\a\\a}\\a'} />);
    expect(container.querySelector('.katex-error')).toBeInTheDocument();
  });

  it('sets role="math" and aria-label only when ariaLabel prop is explicitly provided', () => {
    const { rerender } = render(<MathFormula latex="a^2 + b^2 = c^2" data-testid="pythag" />);
    expect(screen.getByTestId('pythag')).not.toHaveAttribute('role');
    expect(screen.getByTestId('pythag')).not.toHaveAttribute('aria-label');

    rerender(
      <MathFormula
        latex="a^2 + b^2 = c^2"
        ariaLabel="เอ กำลังสอง บวก บี กำลังสอง เท่ากับ ซี กำลังสอง"
        data-testid="pythag"
      />,
    );
    expect(screen.getByTestId('pythag')).toHaveAttribute('role', 'math');
    expect(screen.getByTestId('pythag')).toHaveAttribute(
      'aria-label',
      'เอ กำลังสอง บวก บี กำลังสอง เท่ากับ ซี กำลังสอง',
    );
  });
});
