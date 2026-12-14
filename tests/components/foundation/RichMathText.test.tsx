import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RichMathText, tokenizeRichMath } from '../../../src/components/math/RichMathText';

describe('tokenizeRichMath (Linear-Time Tokenizer Edge Cases)', () => {
  it('handles empty strings and plain Thai prose', () => {
    expect(tokenizeRichMath('')).toEqual([]);
    expect(tokenizeRichMath('หลักสูตร สสวท. 2560')).toEqual([
      { type: 'text', value: 'หลักสูตร สสวท. 2560' },
    ]);
  });

  it('tokenizes inline math directly adjacent to unspaced Thai prose', () => {
    expect(tokenizeRichMath('ค่าของ$x+1$เท่ากับ$5$')).toEqual([
      { type: 'text', value: 'ค่าของ' },
      { type: 'inline', value: 'x+1' },
      { type: 'text', value: 'เท่ากับ' },
      { type: 'inline', value: '5' },
    ]);
  });

  it('distinguishes adjacent inline $a$$b$ from display $$x$$', () => {
    expect(tokenizeRichMath('$a$$b$')).toEqual([
      { type: 'inline', value: 'a' },
      { type: 'inline', value: 'b' },
    ]);
    expect(tokenizeRichMath('$$x$$')).toEqual([{ type: 'display', value: 'x' }]);
  });

  it('tokenizes mixed adjacent display and inline delimiters $$a$$$b$ and $a$$$b$$', () => {
    expect(tokenizeRichMath('$$a$$$b$')).toEqual([
      { type: 'display', value: 'a' },
      { type: 'inline', value: 'b' },
    ]);
    expect(tokenizeRichMath('$a$$$b$$')).toEqual([
      { type: 'inline', value: 'a' },
      { type: 'display', value: 'b' },
    ]);
  });

  it('degrades unclosed currency $ and unclosed $$ gracefully to literal text', () => {
    expect(tokenizeRichMath('ราคา 500$')).toEqual([{ type: 'text', value: 'ราคา 500$' }]);
    expect(tokenizeRichMath('เปิดค้างไว้ $$x+1')).toEqual([
      { type: 'text', value: 'เปิดค้างไว้ $$x+1' },
    ]);
  });

  it('preserves escaped \\$ outside math as literal $ and inside math without closing', () => {
    expect(tokenizeRichMath('ราคา \\$100 และ \\$250')).toEqual([
      { type: 'text', value: 'ราคา $100 และ $250' },
    ]);
    expect(tokenizeRichMath('$f(x) = \\text{\\$100}$')).toEqual([
      { type: 'inline', value: 'f(x) = \\text{\\$100}' },
    ]);
  });

  it('handles even backslash count (LaTeX line break \\\\) immediately before closing $$', () => {
    expect(tokenizeRichMath('$$a \\\\ b \\\\$$')).toEqual([
      { type: 'display', value: 'a \\\\ b \\\\' },
    ]);
  });

  it('handles even and odd backslash runs before $ and $$ in prose accurately', () => {
    expect(tokenizeRichMath('\\$100')).toEqual([{ type: 'text', value: '$100' }]);
    expect(tokenizeRichMath('\\\\$x$')).toEqual([
      { type: 'text', value: '\\\\' },
      { type: 'inline', value: 'x' },
    ]);
    expect(tokenizeRichMath('\\\\$$x$$')).toEqual([
      { type: 'text', value: '\\\\' },
      { type: 'display', value: 'x' },
    ]);
    expect(tokenizeRichMath('\\\\\\$100')).toEqual([{ type: 'text', value: '\\\\$100' }]);
    expect(tokenizeRichMath('\\\\'.repeat(5000) + '$x$')).toEqual([
      { type: 'text', value: '\\\\'.repeat(5000) },
      { type: 'inline', value: 'x' },
    ]);
  });

  it('supports multiline display equations inside $$...$$', () => {
    expect(tokenizeRichMath('ก่อน\n$$\n\\frac{a}{b}\n$$\nหลัง')).toEqual([
      { type: 'text', value: 'ก่อน\n' },
      { type: 'display', value: '\\frac{a}{b}' },
      { type: 'text', value: '\nหลัง' },
    ]);
  });

  it('isolates an unclosed $ across paragraph breaks (\\n\\n) so later math still parses', () => {
    expect(tokenizeRichMath('line1 $unclosed\n\nline2 $x+1$')).toEqual([
      { type: 'text', value: 'line1 $unclosed\n\nline2 ' },
      { type: 'inline', value: 'x+1' },
    ]);
  });

  it('keeps empty or whitespace-only delimiters literal without throwing', () => {
    expect(tokenizeRichMath('$$$$')).toEqual([{ type: 'text', value: '$$$$' }]);
    expect(tokenizeRichMath('$$   $$')).toEqual([{ type: 'text', value: '$$   $$' }]);
    expect(tokenizeRichMath('$ $')).toEqual([{ type: 'text', value: '$ $' }]);
  });

  it('processes large strings with many unclosed dollars in linear time', () => {
    const adversarial = 'ราคา $100 '.repeat(3000) + 'สุดท้าย $x+1$';
    const tokens = tokenizeRichMath(adversarial);
    expect(tokens.length).toBeGreaterThan(0);
    expect(tokens[tokens.length - 1]).toEqual({ type: 'inline', value: 'x+1' });
  });
});

describe('RichMathText Component', () => {
  it('renders mixed Thai, inline math, and display math inside <p> with zero React DOM nesting errors', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const { container } = render(
        <RichMathText
          as="p"
          text="เมื่อ $a \neq 0$ จะได้สมการ $$ax^2 + bx + c = 0$$ ที่มีรากจริงเมื่อ $\Delta \ge 0$"
        />,
      );

      expect(container.querySelector('p')).toBeInTheDocument();
      expect(container.querySelectorAll('[data-math-mode="inline"]')).toHaveLength(2);
      expect(container.querySelectorAll('[data-math-mode="display"]')).toHaveLength(1);
      expect(container.querySelector('p div')).toBeNull();
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });

  it('neutralizes raw HTML/XSS payloads in prose and untrusted LaTeX commands in math', () => {
    const payload =
      '<script>alert(1)</script><img src=x onerror=alert(1)> และ $\\href{javascript:alert(1)}{evil}$';
    const { container } = render(<RichMathText text={payload} />);

    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('a')).toBeNull();
    expect(container.textContent).toContain('<script>alert(1)</script>');
  });
});
