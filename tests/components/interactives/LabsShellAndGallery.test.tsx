import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import {
  InteractiveLabShell,
  InteractiveLabsPage,
  LAB_CATALOG,
  getLabByTopicId,
  getLabComponent,
  getLabDefinition,
  isLabId,
} from '../../../src/features/interactives';
import { ROUTES } from '../../../src/app/routes';

function renderLabsRoute(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path={ROUTES.LABS} element={<InteractiveLabsPage />} />
        <Route path={ROUTES.LAB_DETAIL} element={<InteractiveLabsPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('InteractiveRegistry', () => {
  it('registers all 6 flagship labs with valid metadata and prototype-safe lookups', () => {
    expect(LAB_CATALOG).toHaveLength(6);
    const ids = LAB_CATALOG.map((l) => l.id);
    expect(new Set(ids).size).toBe(6);

    for (const lab of LAB_CATALOG) {
      expect(isLabId(lab.id)).toBe(true);
      expect(getLabComponent(lab.id)).toBeTypeOf('function');
      expect(getLabDefinition(lab.id)?.id).toBe(lab.id);
      expect(getLabByTopicId(lab.topicId)?.id).toBe(lab.id);
      expect(lab.presets.length).toBeGreaterThanOrEqual(4);
      expect(lab.keywords && lab.keywords.length).toBeGreaterThan(2);
    }

    expect(isLabId('lab-unknown')).toBe(false);
    expect(isLabId('__proto__')).toBe(false);
    expect(isLabId('constructor')).toBe(false);
    expect(isLabId('toString')).toBe(false);
    expect(getLabDefinition('__proto__')).toBeUndefined();
  });
});

describe('InteractiveLabShell', () => {
  it('enforces heading hierarchy (h2 full, h3 compact, never h1) and fires preset/reset callbacks', async () => {
    const user = userEvent.setup();
    const onSelectPreset = vi.fn();
    const onReset = vi.fn();

    const { container, rerender } = render(
      <InteractiveLabShell
        labId="lab-quadratic"
        titleTh="ทดสอบห้องทดลอง"
        presets={[{ id: 'p1', labelTh: 'ตัวอย่าง 1' }]}
        activePresetId="p1"
        onSelectPreset={onSelectPreset}
        onReset={onReset}
        formulaLatex="f(x) = x^2 - 4x + 3"
      />,
    );

    const root = screen.getByTestId('lab-quadratic');
    expect(root).toHaveAttribute('data-lab-ready', 'true');
    expect(container.querySelectorAll('h1')).toHaveLength(0);
    expect(container.querySelector('h2')).toHaveTextContent('ทดสอบห้องทดลอง');
    expect(container.querySelectorAll('.katex-error')).toHaveLength(0);

    await user.click(screen.getByTestId('lab-quadratic-preset-p1'));
    expect(onSelectPreset).toHaveBeenCalledWith('p1');

    await user.click(screen.getByTestId('lab-quadratic-reset'));
    expect(onReset).toHaveBeenCalledTimes(1);

    rerender(
      <InteractiveLabShell
        labId="lab-quadratic"
        titleTh="ทดสอบโหมดฝังในสรุปเนื้อหา"
        presets={[{ id: 'p1', labelTh: 'ตัวอย่าง 1' }]}
        activePresetId="p1"
        onSelectPreset={onSelectPreset}
        onReset={onReset}
        compact={true}
      />,
    );

    expect(container.querySelectorAll('h1')).toHaveLength(0);
    expect(container.querySelector('h3')).toHaveTextContent('ทดสอบโหมดฝังในสรุปเนื้อหา');
  });
});

describe('InteractiveLabsPage — Gallery & Detail Routes', () => {
  it('renders /labs gallery with single h1, 6 lab cards, and working track filters', async () => {
    const user = userEvent.setup();
    const { container } = renderLabsRoute('/labs');

    expect(screen.getByTestId('labs-gallery-page')).toBeInTheDocument();
    expect(container.querySelectorAll('h1')).toHaveLength(1);
    expect(screen.getByTestId('page-heading')).toHaveTextContent('ห้องทดลองคณิตศาสตร์โต้ตอบ');

    for (const lab of LAB_CATALOG) {
      expect(screen.getByTestId(`lab-gallery-card-${lab.id}`)).toBeInTheDocument();
      expect(screen.getByTestId(`lab-gallery-open-${lab.id}`)).toBeInTheDocument();
    }

    // Filter to A-Level Math 2 -> 3 shared labs (sets, quadratic, stats)
    await user.click(screen.getByTestId('labs-filter-math2'));
    expect(screen.getByTestId('lab-gallery-card-lab-sets')).toBeInTheDocument();
    expect(screen.getByTestId('lab-gallery-card-lab-quadratic')).toBeInTheDocument();
    expect(screen.getByTestId('lab-gallery-card-lab-stats')).toBeInTheDocument();
    expect(screen.queryByTestId('lab-gallery-card-lab-calculus')).not.toBeInTheDocument();
    expect(screen.queryByTestId('lab-gallery-card-lab-trig')).not.toBeInTheDocument();
    expect(screen.queryByTestId('lab-gallery-card-lab-conics')).not.toBeInTheDocument();
  });

  it('mounts every valid /labs/:labId route with single h1, data-lab-ready, zero NaN/Infinity, and zero KaTeX errors', () => {
    for (const lab of LAB_CATALOG) {
      const { container, unmount } = renderLabsRoute(`/labs/${lab.id}`);
      expect(screen.getByTestId('lab-detail-page')).toBeInTheDocument();
      expect(container.querySelectorAll('h1')).toHaveLength(1);
      expect(screen.getByTestId(lab.id)).toHaveAttribute('data-lab-ready', 'true');
      expect(screen.getByTestId('lab-back-to-gallery')).toBeInTheDocument();
      expect(container.querySelectorAll('.katex-error')).toHaveLength(0);
      expect(container.textContent).not.toMatch(/\bNaN\b|\bInfinity\b/);
      unmount();
    }
  });

  it('honors ?preset= deep links (including two-real-roots alias) and ignores unknown presets safely', () => {
    const r1 = renderLabsRoute('/labs/lab-sets?preset=tcas68-q29');
    expect(screen.getByTestId('lab-sets-output-cardinality')).toHaveTextContent('2');
    r1.unmount();

    const r2 = renderLabsRoute('/labs/lab-quadratic?preset=two-real-roots');
    expect(screen.getByTestId('lab-quadratic-output-vertex')).toHaveTextContent('(2, -1)');
    expect(screen.getByTestId('lab-quadratic-preset-two-roots')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    r2.unmount();

    const r3 = renderLabsRoute('/labs/lab-trig?preset=unknown-xyz');
    expect(screen.getByTestId('lab-trig')).toHaveAttribute('data-lab-ready', 'true');
    expect(screen.getByTestId('lab-trig-output-deg')).toHaveTextContent('30°');
    r3.unmount();
  });

  it('recovers gracefully on invalid :labId routes including prototype keys', () => {
    for (const badPath of ['/labs/nonexistent-lab', '/labs/__proto__']) {
      const { container, unmount } = renderLabsRoute(badPath);
      expect(screen.getByTestId('lab-not-found')).toBeInTheDocument();
      expect(container.querySelectorAll('h1')).toHaveLength(1);
      expect(screen.getByRole('link', { name: /กลับไปดูห้องทดลองทั้ง 6 บท/ })).toBeInTheDocument();
      unmount();
    }
  });
});
