import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuadraticLab, TrigLab } from '../../../src/features/interactives';
import { TRIG_SPECIAL_ANGLES } from '../../../src/features/interactives/labs/labMath';

describe('Lab 1 — QuadraticLab (lab-quadratic)', () => {
  it('renders default two-roots preset with unique frozen testids and clean KaTeX', () => {
    const { container } = render(<QuadraticLab />);

    expect(screen.getByTestId('lab-quadratic')).toHaveAttribute('data-lab-ready', 'true');
    expect(screen.getAllByTestId('lab-quadratic-slider-a')).toHaveLength(1);
    expect(screen.getAllByTestId('lab-quadratic-slider-b')).toHaveLength(1);
    expect(screen.getAllByTestId('lab-quadratic-slider-c')).toHaveLength(1);
    expect(screen.getByTestId('lab-quadratic-output-vertex')).toHaveTextContent('(2, -1)');
    expect(screen.getByTestId('lab-quadratic-output-discriminant')).toHaveTextContent('4');
    expect(screen.getByTestId('lab-quadratic-output-roots')).toHaveTextContent('x = 1, 3');
    expect(screen.getByTestId('lab-quadratic-output-range')).toHaveTextContent('[-1, ∞)');
    expect(container.querySelectorAll('.katex-error')).toHaveLength(0);
    expect(container.textContent).not.toMatch(/\bNaN\b|\bInfinity\b/);
  });

  it('switches presets, handles degenerate a=0 safely, and syncs standard <-> vertex modes', async () => {
    const user = userEvent.setup();
    render(<QuadraticLab />);

    // Double root preset
    await user.click(screen.getByTestId('lab-quadratic-preset-double-root'));
    expect(screen.getByTestId('lab-quadratic-output-vertex')).toHaveTextContent('(1, 0)');
    expect(screen.getByTestId('lab-quadratic-output-discriminant')).toHaveTextContent('0');
    expect(screen.getByTestId('lab-quadratic-output-roots')).toHaveTextContent('x = 1 (รากซ้ำ)');
    expect(screen.getByTestId('lab-quadratic-output-range')).toHaveTextContent('(-∞, 0]');

    // No real roots preset
    await user.click(screen.getByTestId('lab-quadratic-preset-no-real-roots'));
    expect(screen.getByTestId('lab-quadratic-output-discriminant')).toHaveTextContent('-16');
    expect(screen.getByTestId('lab-quadratic-output-roots')).toHaveTextContent('-1 ± 2i');

    // Degenerate linear preset (a = 0)
    await user.click(screen.getByTestId('lab-quadratic-preset-linear-degenerate'));
    expect(screen.getByTestId('lab-quadratic-output-vertex')).toHaveTextContent('สมการเชิงเส้น');
    expect(screen.getByTestId('lab-quadratic-output-roots')).toHaveTextContent('x = 2');
    expect(screen.queryByTestId('lab-quadratic-vertex-handle')).not.toBeInTheDocument();

    // Switch to vertex mode while a = 0 -> h, k sliders disabled & slider-a count === 1
    await user.click(screen.getByTestId('lab-quadratic-mode-vertex'));
    expect(screen.getAllByTestId('lab-quadratic-slider-a')).toHaveLength(1);
    expect(screen.getByTestId('lab-quadratic-slider-h')).toBeDisabled();
    expect(screen.getByTestId('lab-quadratic-slider-k')).toBeDisabled();

    // Reset restores two-roots default
    await user.click(screen.getByTestId('lab-quadratic-reset'));
    expect(screen.getByTestId('lab-quadratic-output-vertex')).toHaveTextContent('(2, -1)');
    expect(screen.getByTestId('lab-quadratic-vertex-handle')).toBeInTheDocument();

    // Switch to vertex mode & change h, k -> updates vertex & standard sync
    await user.click(screen.getByTestId('lab-quadratic-mode-vertex'));
    fireEvent.change(screen.getByTestId('lab-quadratic-slider-h'), { target: { value: '-2' } });
    fireEvent.change(screen.getByTestId('lab-quadratic-slider-k'), { target: { value: '3' } });
    expect(screen.getByTestId('lab-quadratic-output-vertex')).toHaveTextContent('(-2, 3)');
    expect(screen.getByTestId('lab-quadratic-output-range')).toHaveTextContent('[3, ∞)');
  });

  it('supports keyboard nudging and jsdom-safe pointer dragging on SVG vertex handle', () => {
    const { container } = render(<QuadraticLab />);
    const handle = screen.getByTestId('lab-quadratic-vertex-handle');

    // Keyboard nudging: ArrowRight (+0.5) & ArrowUp (+0.5) from (2, -1) -> (2.5, -0.5)
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    fireEvent.keyDown(handle, { key: 'ArrowUp' });
    expect(screen.getByTestId('lab-quadratic-output-vertex')).toHaveTextContent('(2.5, -0.5)');

    // Home returns vertex to (0, 0)
    fireEvent.keyDown(handle, { key: 'Home' });
    expect(screen.getByTestId('lab-quadratic-output-vertex')).toHaveTextContent('(0, 0)');

    // Pointer drag with mocked SVG bounding rect on the graph canvas (hasPointerCapture returns false in jsdom!)
    const svg = container.querySelector('svg.lab-svg')!;
    vi.spyOn(svg, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 560,
      bottom: 400,
      width: 560,
      height: 400,
      toJSON: () => ({}),
    });

    fireEvent.pointerDown(handle, { pointerId: 1, button: 0, pointerType: 'mouse', clientX: 280, clientY: 200 });
    fireEvent.pointerMove(handle, { pointerId: 1, clientX: 360, clientY: 140 });
    fireEvent.pointerUp(handle, { pointerId: 1, clientX: 360, clientY: 140 });

    expect(screen.getByTestId('lab-quadratic-output-vertex').textContent).not.toBe('(0, 0)');
    expect(container.textContent).not.toMatch(/\bNaN\b|\bInfinity\b/);
  });
});

describe('Lab 2 — TrigLab (lab-trig)', () => {
  it('renders all 17 special angles, default 30° readouts, and handles 90° tan undefined cleanly', async () => {
    const user = userEvent.setup();
    const { container } = render(<TrigLab />);

    expect(screen.getByTestId('lab-trig')).toHaveAttribute('data-lab-ready', 'true');
    for (const deg of TRIG_SPECIAL_ANGLES) {
      expect(screen.getAllByTestId(`lab-trig-special-${deg}`)).toHaveLength(1);
    }

    expect(screen.getByTestId('lab-trig-output-deg')).toHaveTextContent('30°');
    expect(screen.getByTestId('lab-trig-output-rad')).toHaveTextContent('π/6');
    expect(screen.getByTestId('lab-trig-output-sin')).toHaveTextContent('0.5000 (1/2)');
    expect(screen.getByTestId('lab-trig-output-cos')).toHaveTextContent('0.8660 (√3/2)');
    expect(screen.getByTestId('lab-trig-output-quadrant')).toHaveTextContent('Q1');

    // Click 90° asymptote preset
    await user.click(screen.getByTestId('lab-trig-preset-asymptote-90'));
    expect(screen.getByTestId('lab-trig-output-deg')).toHaveTextContent('90°');
    expect(screen.getByTestId('lab-trig-output-sin')).toHaveTextContent('1.0000');
    expect(screen.getByTestId('lab-trig-output-cos')).toHaveTextContent('0.0000');
    expect(screen.getByTestId('lab-trig-output-tan')).toHaveTextContent('ไม่นิยาม');
    // Disjoint tan branches and vertical asymptotes mounted
    expect(screen.getByTestId('lab-trig-asymptote-90')).toBeInTheDocument();
    expect(screen.getByTestId('lab-trig-tan-branch-0')).toBeInTheDocument();

    // Click 180° special button -> zero signed-zero
    await user.click(screen.getByTestId('lab-trig-special-180'));
    expect(screen.getByTestId('lab-trig-output-sin')).toHaveTextContent('0.0000');
    expect(screen.getByTestId('lab-trig-output-sin').textContent).not.toContain('-0');
    expect(screen.getByTestId('lab-trig-output-cos')).toHaveTextContent('-1.0000');
    expect(screen.getByTestId('lab-trig-output-tan')).toHaveTextContent('0.0000');

    // Toggles work cleanly
    await user.click(screen.getByTestId('lab-trig-unit-toggle'));
    expect(screen.getByTestId('lab-trig-unit-toggle')).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByTestId('lab-trig-snap-toggle'));
    expect(screen.getByTestId('lab-trig-snap-toggle')).toHaveAttribute('aria-pressed', 'false');

    // Keyboard nudging on unit circle handle
    const pointHandle = screen.getByTestId('lab-trig-point-handle');
    fireEvent.keyDown(pointHandle, { key: 'Home' });
    expect(screen.getByTestId('lab-trig-output-deg')).toHaveTextContent('0°');
    fireEvent.keyDown(pointHandle, { key: 'PageUp' });
    expect(screen.getByTestId('lab-trig-output-deg')).toHaveTextContent('15°');

    expect(container.querySelectorAll('.katex-error')).toHaveLength(0);
    expect(container.textContent).not.toMatch(/\bNaN\b|\bInfinity\b/);
  });

  it('enforces valid HTML5 <dl> structure, role="group" on interactive SVGs, End key, and clamped ARIA slider bounds', async () => {
    const user = userEvent.setup();
    const { container: quadContainer } = render(<QuadraticLab />);

    // Valid HTML5 <dl> > <div> children (only <dt> and <dd>)
    expect(quadContainer.querySelectorAll('dl > div > :not(dt):not(dd)')).toHaveLength(0);
    // Interactive SVG wraps focusable handle => role="group", never role="img"
    const quadSvg = quadContainer.querySelector('svg.lab-svg')!;
    expect(quadSvg).toHaveAttribute('role', 'group');

    // End key on vertex handle moves h to 6
    const vertexHandle = screen.getByTestId('lab-quadratic-vertex-handle');
    fireEvent.keyDown(vertexHandle, { key: 'End' });
    expect(screen.getByTestId('lab-quadratic-output-vertex')).toHaveTextContent('(6, -1)');

    // Extreme vertex -> standard sync keeps aria-valuenow strictly within [aria-valuemin, aria-valuemax]
    await user.click(screen.getByTestId('lab-quadratic-mode-vertex'));
    fireEvent.change(screen.getByTestId('lab-quadratic-slider-a'), { target: { value: '5' } });
    fireEvent.change(screen.getByTestId('lab-quadratic-slider-h'), { target: { value: '6' } });
    fireEvent.change(screen.getByTestId('lab-quadratic-slider-k'), { target: { value: '8' } });
    await user.click(screen.getByTestId('lab-quadratic-mode-standard'));

    const assertSlidersValid = (root: HTMLElement) => {
      const sliders = root.querySelectorAll<HTMLElement>('input[type="range"], [role="slider"]');
      expect(sliders.length).toBeGreaterThan(0);
      sliders.forEach((el) => {
        const min = Number(el.getAttribute('aria-valuemin'));
        const max = Number(el.getAttribute('aria-valuemax'));
        const now = Number(el.getAttribute('aria-valuenow'));
        const text = el.getAttribute('aria-valuetext') ?? '';
        expect(Number.isFinite(min)).toBe(true);
        expect(Number.isFinite(max)).toBe(true);
        expect(Number.isFinite(now)).toBe(true);
        expect(now).toBeGreaterThanOrEqual(min);
        expect(now).toBeLessThanOrEqual(max);
        expect(text.trim().length).toBeGreaterThan(0);
      });
    };
    assertSlidersValid(quadContainer);

    // Extreme standard -> vertex sync keeps aria-valuenow clamped
    await user.click(screen.getByTestId('lab-quadratic-reset'));
    fireEvent.change(screen.getByTestId('lab-quadratic-slider-a'), { target: { value: '0.5' } });
    fireEvent.change(screen.getByTestId('lab-quadratic-slider-b'), { target: { value: '10' } });
    fireEvent.change(screen.getByTestId('lab-quadratic-slider-c'), { target: { value: '10' } });
    await user.click(screen.getByTestId('lab-quadratic-mode-vertex'));
    assertSlidersValid(quadContainer);

    // TrigLab: interactive unit circle SVG uses role="group", non-interactive wave SVG keeps role="img", valid <dl>
    const { container: trigContainer } = render(<TrigLab />);
    expect(trigContainer.querySelectorAll('dl > div > :not(dt):not(dd)')).toHaveLength(0);
    const trigSvgs = trigContainer.querySelectorAll('svg.lab-svg');
    expect(trigSvgs).toHaveLength(2);
    expect(trigSvgs[0]).toHaveAttribute('role', 'group');
    expect(trigSvgs[1]).toHaveAttribute('role', 'img');
    assertSlidersValid(trigContainer);
  });
});
