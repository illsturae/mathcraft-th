import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CalculusLab, SetsVennLab } from '../../../src/features/interactives';

describe('Lab 3 — CalculusLab (lab-calculus)', () => {
  it('verifies Derivative mode (secant convergence, h=0 safe) and Integral mode (Riemann + geometric area) with strict count===1', async () => {
    const user = userEvent.setup();
    const { container } = render(<CalculusLab />);

    expect(screen.getByTestId('lab-calculus')).toHaveAttribute('data-lab-ready', 'true');
    // Shared fn-select mounted ONCE above Tabs
    expect(screen.getAllByTestId('lab-calculus-fn-select')).toHaveLength(1);
    expect(screen.getAllByTestId('lab-calculus-output-error')).toHaveLength(1);

    // Default cubic-tangent: f(x)=x^3-3x, x0=2, h=0.5 -> f'(2)=9, m_sec=12.25, tangent y = 9x - 16
    expect(screen.getByTestId('lab-calculus-output-slope-exact')).toHaveTextContent('9');
    expect(screen.getByTestId('lab-calculus-output-slope-secant')).toHaveTextContent('12.25');
    expect(screen.getByTestId('lab-calculus-output-tangent-eq')).toHaveTextContent('y = 9x - 16');
    expect(screen.getByTestId('lab-calculus-output-error')).toHaveTextContent('3.25');

    // Step h = 0.01 via slider (verifies step="0.01")
    fireEvent.change(screen.getByTestId('lab-calculus-h-slider'), { target: { value: '0.01' } });
    expect(screen.getByTestId('lab-calculus-output-slope-secant')).toHaveTextContent('9.0601');

    // h = 0 guard (zero NaN!)
    fireEvent.change(screen.getByTestId('lab-calculus-h-slider'), { target: { value: '0' } });
    expect(screen.getByTestId('lab-calculus-output-slope-secant')).toHaveTextContent('h = 0');
    expect(screen.getByTestId('lab-calculus-output-error')).toHaveTextContent('0');

    // Switch to Integral tab via quad-integral preset -> quadratic on [0, 3], n=4, midpoint
    await user.click(screen.getByTestId('lab-calculus-preset-quad-integral'));
    expect(screen.getAllByTestId('lab-calculus-fn-select')).toHaveLength(1);
    expect(screen.getAllByTestId('lab-calculus-output-error')).toHaveLength(1);
    expect(screen.getByTestId('lab-calculus-output-exact-integral')).toHaveTextContent('9');
    expect(screen.getByTestId('lab-calculus-output-geometric-area')).toHaveTextContent('9');
    expect(screen.getByTestId('lab-calculus-output-riemann')).toHaveTextContent('8.859375');

    // Switch rule to Left Riemann -> 5.90625
    await user.selectOptions(screen.getByTestId('lab-calculus-rule-select'), 'left');
    expect(screen.getByTestId('lab-calculus-output-riemann')).toHaveTextContent('5.90625');

    // Increase n to 50 -> error decreases monotonically
    fireEvent.change(screen.getByTestId('lab-calculus-n-slider'), { target: { value: '50' } });
    expect(screen.getByTestId('lab-calculus-output-riemann')).toHaveTextContent('8.7318');

    // Sign-changing signed-area preset: cubic on [-1, 2] -> signed -0.75 vs geometric 3.75
    await user.click(screen.getByTestId('lab-calculus-preset-signed-area'));
    expect(screen.getByTestId('lab-calculus-output-exact-integral')).toHaveTextContent('-0.75');
    expect(screen.getByTestId('lab-calculus-output-geometric-area')).toHaveTextContent('3.75');

    // Reversed bounds a > b -> negative integral & zero NaN
    fireEvent.change(screen.getByTestId('lab-calculus-a-slider'), { target: { value: '2' } });
    fireEvent.change(screen.getByTestId('lab-calculus-b-slider'), { target: { value: '0' } });
    expect(screen.getByTestId('lab-calculus-output-exact-integral')).toHaveTextContent('2');

    expect(container.querySelectorAll('.katex-error')).toHaveLength(0);
    expect(container.textContent).not.toMatch(/\bNaN\b|\bInfinity\b/);
  });
});

describe('Lab 4 — SetsVennLab (lab-sets)', () => {
  it('evaluates De Morgan equivalence, clickable/keyboard SVG regions, TCAS68 Q29, and Thai syntax errors', async () => {
    const user = userEvent.setup();
    const { container } = render(<SetsVennLab />);

    expect(screen.getByTestId('lab-sets')).toHaveAttribute('data-lab-ready', 'true');
    // Default 2-set mode: 4 atomic regions (00..11)
    for (const bits of ['00', '01', '10', '11']) {
      expect(screen.getAllByTestId(`lab-sets-region-${bits}`)).toHaveLength(1);
      expect(screen.getAllByTestId(`lab-sets-count-${bits}`)).toHaveLength(1);
    }

    // De Morgan equivalence via presets: (A ∪ B)' and A' ∩ B' yield identical bitmask 0x01 (00)
    await user.click(screen.getByTestId('lab-sets-preset-demorgan-union'));
    const mask1 = screen.getByTestId('lab-sets-output-bitmask').textContent;
    expect(mask1).toContain('0x01');

    await user.click(screen.getByTestId('lab-sets-preset-demorgan-inter'));
    const mask2 = screen.getByTestId('lab-sets-output-bitmask').textContent;
    expect(mask2).toBe(mask1);

    // Syntax error preserves last valid bitmask (0x01) and shows lab-sets-error
    const exprInput = screen.getByTestId('lab-sets-expr-input');
    fireEvent.change(exprInput, { target: { value: 'A ∪ (B' } });
    expect(screen.getByTestId('lab-sets-error')).toBeInTheDocument();
    expect(screen.getByTestId('lab-sets-output-bitmask').textContent).toBe(mask1);

    // Keyboard toggle on atomic region 01 clears error and updates bitmask (0x01 ^ 0x02 = 0x03)
    const region01 = screen.getByTestId('lab-sets-region-01');
    fireEvent.keyDown(region01, { key: 'Enter' });
    expect(screen.queryByTestId('lab-sets-error')).not.toBeInTheDocument();
    expect(screen.getByTestId('lab-sets-output-bitmask')).toHaveTextContent('0x03');

    // TCAS68 Q29 preset: 3-set mode, A - (B ∪ C) -> cardinality 2, 8 atomic regions
    await user.click(screen.getByTestId('lab-sets-preset-tcas68-q29'));
    for (const bits of ['000', '001', '010', '011', '100', '101', '110', '111']) {
      expect(screen.getAllByTestId(`lab-sets-region-${bits}`)).toHaveLength(1);
      expect(screen.getAllByTestId(`lab-sets-count-${bits}`)).toHaveLength(1);
    }
    expect(screen.getByTestId('lab-sets-output-cardinality')).toHaveTextContent('2');
    expect(screen.getByTestId('lab-sets-output-bitmask')).toHaveTextContent('0x02');
    expect(screen.getByTestId('lab-sets-output-inclusion-exclusion')).toHaveTextContent('40');

    // Editable region count updates live cardinality immediately
    const count001 = screen.getByTestId('lab-sets-count-001');
    fireEvent.change(count001, { target: { value: '7' } });
    expect(screen.getByTestId('lab-sets-output-cardinality')).toHaveTextContent('7');

    expect(container.querySelectorAll('.katex-error')).toHaveLength(0);
    expect(container.textContent).not.toMatch(/\bNaN\b|\bInfinity\b/);
  });

  it('enforces valid HTML5 <dl>, interactive SVG role="group", slider ARIA, End key, and unoccluded outer Venn rect (00 / 000)', async () => {
    const user = userEvent.setup();

    // CalculusLab: both Derivative and Integral tabs
    const { container: calcContainer } = render(<CalculusLab />);
    expect(calcContainer.querySelectorAll('dl > div > :not(dt):not(dd)')).toHaveLength(0);
    expect(calcContainer.querySelector('svg.lab-svg')).toHaveAttribute('role', 'group');

    const assertSlidersValid = (root: HTMLElement) => {
      const sliders = root.querySelectorAll<HTMLElement>('input[type="range"], [role="slider"]');
      expect(sliders.length).toBeGreaterThan(0);
      sliders.forEach((el) => {
        const min = Number(el.getAttribute('aria-valuemin'));
        const max = Number(el.getAttribute('aria-valuemax'));
        const now = Number(el.getAttribute('aria-valuenow'));
        const text = el.getAttribute('aria-valuetext') ?? '';
        expect(Number.isFinite(min) && Number.isFinite(max) && Number.isFinite(now)).toBe(true);
        expect(now).toBeGreaterThanOrEqual(min);
        expect(now).toBeLessThanOrEqual(max);
        expect(text.trim().length).toBeGreaterThan(0);
      });
    };
    assertSlidersValid(calcContainer);

    // End key on x0 handle jumps to x0 = 3 -> f'(3) = 3(9) - 3 = 24
    fireEvent.keyDown(screen.getByTestId('lab-calculus-x0-handle'), { key: 'End' });
    expect(screen.getByTestId('lab-calculus-output-slope-exact')).toHaveTextContent('24');

    // Integral tab: valid <dl>, non-interactive SVG keeps role="img", all 3 sliders have ARIA
    await user.click(screen.getByTestId('lab-calculus-tab-integral'));
    expect(calcContainer.querySelectorAll('dl > div > :not(dt):not(dd)')).toHaveLength(0);
    expect(calcContainer.querySelector('svg.lab-svg')).toHaveAttribute('role', 'img');
    assertSlidersValid(calcContainer);

    // SetsVennLab: interactive SVG role="group", valid <dl>, outer 00 & 000 are dedicated unoccluded <rect>s
    const { container: setsContainer } = render(<SetsVennLab />);
    expect(setsContainer.querySelectorAll('dl > div > :not(dt):not(dd)')).toHaveLength(0);
    expect(setsContainer.querySelector('svg.lab-svg')).toHaveAttribute('role', 'group');

    const outer2 = screen.getByTestId('lab-sets-region-00');
    expect(outer2.tagName.toLowerCase()).toBe('rect');
    expect(outer2).toHaveAttribute('role', 'button');
    expect(outer2).toHaveAttribute('aria-pressed', 'false');
    await user.click(outer2);
    expect(outer2).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByTestId('lab-sets-mode-3'));
    expect(setsContainer.querySelectorAll('dl > div > :not(dt):not(dd)')).toHaveLength(0);
    expect(screen.getAllByTestId('lab-sets-region-000')).toHaveLength(1);
    const outer3 = screen.getByTestId('lab-sets-region-000');
    expect(outer3.tagName.toLowerCase()).toBe('rect');
    expect(outer3).toHaveAttribute('role', 'button');
    // Bit 0 remained active across 2-set -> 3-set switch; Space toggles off, Enter toggles back on
    expect(outer3).toHaveAttribute('aria-pressed', 'true');
    fireEvent.keyDown(outer3, { key: ' ' });
    expect(outer3).toHaveAttribute('aria-pressed', 'false');
    fireEvent.keyDown(outer3, { key: 'Enter' });
    expect(outer3).toHaveAttribute('aria-pressed', 'true');
  });
});
