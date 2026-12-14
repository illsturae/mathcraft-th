import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '../../../src/app/ErrorBoundary';
import { AppRoutes } from '../../../src/app/router';
import {
  buildFlashcardsPath,
  buildFormulasPath,
  buildLabPath,
  buildNotePath,
  buildPracticePath,
  buildProgressPath,
  buildTargetTestPath,
  getRouteMeta,
  NAV_ITEMS,
  ROUTES,
} from '../../../src/app/routes';
import { Modal } from '../../../src/components/ui/Modal';

describe('AppShell, Navigation & Frozen Routes', () => {
  it('renders semantic landmarks and all 10 unique frozen nav-link-* items in a single-DOM sidebar', () => {
    render(
      <MemoryRouter initialEntries={[ROUTES.HOME]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(document.querySelector('header')).toBeInTheDocument();
    expect(document.querySelector('footer')).toBeInTheDocument();
    expect(document.querySelector('main#main-content')).toBeInTheDocument();
    expect(screen.getAllByTestId('curriculum-sidebar')).toHaveLength(1);

    for (const item of NAV_ITEMS) {
      const links = screen.getAllByTestId(item.testId);
      expect(links).toHaveLength(1);
    }

    expect(screen.getByTestId('nav-link-home')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByTestId('nav-link-notes')).not.toHaveAttribute('aria-current', 'page');
  });

  it('updates aria-current="page" on navigation and keeps parent nav active on nested note/lab routes', async () => {
    const user = userEvent.setup();

    const { unmount: unmountFirst } = render(
      <MemoryRouter initialEntries={[ROUTES.HOME]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    await user.click(screen.getByTestId('nav-link-practice'));
    expect(screen.getByTestId('practice-page')).toBeInTheDocument();
    expect(screen.getByTestId('nav-link-practice')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByTestId('nav-link-home')).not.toHaveAttribute('aria-current', 'page');
    unmountFirst();

    // Nested /notes/:topicId/:subtopicId keeps nav-link-notes active
    const { unmount: unmountNested } = render(
      <MemoryRouter initialEntries={['/notes/sets/sets-operations']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('nav-link-notes')).toHaveAttribute('aria-current', 'page');
    unmountNested();
  });

  it('focuses #main-content via skip-to-main without clobbering active route or window.location.hash', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/practice';

    render(
      <MemoryRouter initialEntries={[ROUTES.PRACTICE]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const skipBtn = screen.getByTestId('skip-to-main');
    await user.click(skipBtn);

    const mainEl = document.getElementById('main-content');
    expect(document.activeElement).toBe(mainEl);
    expect(screen.getByTestId('practice-page')).toBeInTheDocument();
    expect(window.location.hash).toBe('#/practice');
  });

  function mockDesktopMatchMedia(initialDesktopMatches: boolean) {
    const originalMatchMedia = window.matchMedia;
    let desktopMatches = initialDesktopMatches;
    const listeners = new Set<(event: MediaQueryListEvent) => void>();

    window.matchMedia = vi.fn((query: string): MediaQueryList => {
      const mql = {
        get matches() {
          return query === '(min-width: 1024px)' ? desktopMatches : false;
        },
        media: query,
        onchange: null,
        addListener: vi.fn((cb: (e: MediaQueryListEvent) => void) => listeners.add(cb)),
        removeListener: vi.fn((cb: (e: MediaQueryListEvent) => void) => listeners.delete(cb)),
        addEventListener: vi.fn((_type: string, cb: EventListenerOrEventListenerObject) => {
          if (typeof cb === 'function') {
            listeners.add(cb as (e: MediaQueryListEvent) => void);
          }
        }),
        removeEventListener: vi.fn((_type: string, cb: EventListenerOrEventListenerObject) => {
          if (typeof cb === 'function') {
            listeners.delete(cb as (e: MediaQueryListEvent) => void);
          }
        }),
        dispatchEvent: vi.fn(() => true),
      };
      return mql as unknown as MediaQueryList;
    });

    return {
      setDesktop(nextDesktop: boolean) {
        desktopMatches = nextDesktop;
        act(() => {
          for (const listener of listeners) {
            listener({ matches: nextDesktop, media: '(min-width: 1024px)' } as MediaQueryListEvent);
          }
        });
      },
      restore() {
        window.matchMedia = originalMatchMedia;
      },
    };
  }

  it('manages mobile drawer lifecycle: toggle, initial focus, Escape focus restore, backdrop click, and nav link close', async () => {
    const user = userEvent.setup();
    const media = mockDesktopMatchMedia(false);

    try {
      render(
        <MemoryRouter initialEntries={[ROUTES.HOME]}>
          <AppRoutes />
        </MemoryRouter>,
      );

      const toggleBtn = screen.getByTestId('nav-drawer-toggle');
      const sidebar = screen.getByTestId('curriculum-sidebar');

      expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
      expect(sidebar).not.toHaveClass('is-open');

      // Open drawer and verify initial focus moves inside drawer to nav-drawer-close
      await user.click(toggleBtn);
      expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');
      expect(sidebar).toHaveClass('is-open');
      expect(screen.getByTestId('nav-drawer-backdrop')).toBeInTheDocument();
      await waitFor(() => {
        expect(document.activeElement).toBe(screen.getByTestId('nav-drawer-close'));
      });

      // Escape closes drawer and restores focus to toggle button
      await user.keyboard('{Escape}');
      expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
      expect(sidebar).not.toHaveClass('is-open');
      expect(document.activeElement).toBe(toggleBtn);
      expect(document.body.style.overflow).toBe('');

      // Reopen and close via backdrop click
      await user.click(toggleBtn);
      await waitFor(() => {
        expect(document.activeElement).toBe(screen.getByTestId('nav-drawer-close'));
      });
      await user.click(screen.getByTestId('nav-drawer-backdrop'));
      expect(sidebar).not.toHaveClass('is-open');
      expect(document.activeElement).toBe(toggleBtn);
      expect(document.body.style.overflow).toBe('');

      // Reopen and close via selecting a nav link
      await user.click(toggleBtn);
      await user.click(screen.getByTestId('nav-link-labs'));
      expect(sidebar).not.toHaveClass('is-open');
      expect(screen.getByTestId('labs-gallery-page')).toBeInTheDocument();
      expect(document.body.style.overflow).toBe('');
    } finally {
      media.restore();
    }
  });

  it('closes mobile drawer cleanly on Ctrl+K and restores body overflow to empty after Escape', async () => {
    const user = userEvent.setup();
    document.body.style.overflow = '';
    const media = mockDesktopMatchMedia(false);

    try {
      render(
        <MemoryRouter initialEntries={[ROUTES.HOME]}>
          <AppRoutes />
        </MemoryRouter>,
      );

      const toggleBtn = screen.getByTestId('nav-drawer-toggle');
      const sidebar = screen.getByTestId('curriculum-sidebar');

      await user.click(toggleBtn);
      expect(sidebar).toHaveClass('is-open');
      expect(document.body.style.overflow).toBe('hidden');
      await waitFor(() => {
        expect(document.activeElement).toBe(screen.getByTestId('nav-drawer-close'));
      });

      // Open Quick-Jump Search while drawer is open -> drawer closes, search modal opens
      await user.keyboard('{Control>}k{/Control}');
      expect(sidebar).not.toHaveClass('is-open');
      expect(screen.getByTestId('global-search-modal')).toBeInTheDocument();
      expect(document.body.style.overflow).toBe('hidden');

      // Escape closes search modal and cleanly releases scroll lock
      await user.keyboard('{Escape}');
      expect(screen.queryByTestId('global-search-modal')).not.toBeInTheDocument();
      expect(sidebar).not.toHaveClass('is-open');
      expect(document.body.style.overflow).toBe('');
    } finally {
      media.restore();
    }
  });

  it('auto-closes an open mobile drawer and restores body overflow when viewport enters desktop breakpoint', async () => {
    const user = userEvent.setup();
    document.body.style.overflow = '';
    const media = mockDesktopMatchMedia(false);

    try {
      render(
        <MemoryRouter initialEntries={[ROUTES.HOME]}>
          <AppRoutes />
        </MemoryRouter>,
      );

      const toggleBtn = screen.getByTestId('nav-drawer-toggle');
      const sidebar = screen.getByTestId('curriculum-sidebar');

      await user.click(toggleBtn);
      expect(sidebar).toHaveClass('is-open');
      expect(document.body.style.overflow).toBe('hidden');

      // Simulate viewport resizing from mobile (<1024px) to desktop (>=1024px)
      media.setDesktop(true);

      expect(sidebar).not.toHaveClass('is-open');
      expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
      expect(document.body.style.overflow).toBe('');
    } finally {
      media.restore();
    }
  });

  it('opens live GlobalSearchModal via trigger or Ctrl+K, filters bilingual queries, and navigates', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={[ROUTES.HOME]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    await user.click(screen.getByTestId('global-search-trigger'));
    const input = screen.getByTestId('global-search-input');
    expect(input).toBeInTheDocument();

    await user.type(input, 'แคลคูลัส');
    const results = screen.getByTestId('global-search-results');
    const resultButtons = within(results).getAllByRole('button');
    expect(resultButtons.length).toBeGreaterThan(0);
    await user.click(resultButtons[0]);

    expect(screen.queryByTestId('global-search-modal')).not.toBeInTheDocument();

    // Verify Ctrl+K shortcut opens search modal again
    await user.keyboard('{Control>}k{/Control}');
    expect(screen.getByTestId('global-search-input')).toBeInTheDocument();
  });

  it('renders storage-warning-banner when storageWarning is supplied and supports dismissal', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();

    render(
      <MemoryRouter initialEntries={[ROUTES.HOME]}>
        <AppRoutes
          shellProps={{
            storageWarning: {
              code: 'CORRUPT_RECOVERED',
              messageTh: 'ตรวจพบข้อมูลบันทึกเดิมเสียหาย ระบบได้สำรองและรีเซ็ตให้เรียบร้อยแล้ว',
            },
            onDismissStorageWarning: onDismiss,
          }}
        />
      </MemoryRouter>,
    );

    const banner = screen.getByTestId('storage-warning-banner');
    expect(banner).toHaveAttribute('role', 'alert');
    expect(banner).toHaveTextContent('ตรวจพบข้อมูลบันทึกเดิมเสียหาย');

    await user.click(screen.getByRole('button', { name: 'ปิดการแจ้งเตือน' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('renders every one of the 12 frozen routes plus 404 with exactly one <h1>, breadcrumbs, and zero console errors', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const allRouteSamples: Array<{ path: string; expectedTestId: string }> = [
      { path: '/', expectedTestId: 'home-page' },
      { path: '/notes', expectedTestId: 'notes-overview-page' },
      { path: '/notes/sets/sets-operations', expectedTestId: 'note-subtopic-sets-operations' },
      { path: '/formulas', expectedTestId: 'formulas-page' },
      { path: '/labs', expectedTestId: 'labs-gallery-page' },
      { path: '/labs/lab-quadratic', expectedTestId: 'lab-detail-page' },
      { path: '/practice', expectedTestId: 'practice-page' },
      { path: '/target-test', expectedTestId: 'target-test-builder' },
      { path: '/mock', expectedTestId: 'mock-cover-screen' },
      { path: '/flashcards', expectedTestId: 'flashcards-page' },
      { path: '/mistakes', expectedTestId: 'mistakes-page' },
      { path: '/progress', expectedTestId: 'progress-page' },
      { path: '/non-existent-route-404', expectedTestId: 'route-not-found' },
    ];

    try {
      for (const sample of allRouteSamples) {
        const { container, unmount } = render(
          <MemoryRouter initialEntries={[sample.path]}>
            <AppRoutes />
          </MemoryRouter>,
        );

        expect(screen.getByTestId(sample.expectedTestId)).toBeInTheDocument();
        expect(container.querySelectorAll('h1')).toHaveLength(1);
        expect(screen.getByTestId('page-heading').tagName).toBe('H1');
        expect(screen.getByTestId('breadcrumbs')).toBeInTheDocument();
        expect(container.querySelector('.katex-error')).toBeNull();
        expect(document.title).toContain('MathCraft TH');

        // Verify strictly sequential heading outline (zero skipped levels like H1 -> H3)
        const headingLevels = Array.from(container.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(
          (el) => Number(el.tagName[1]),
        );
        expect(headingLevels[0]).toBe(1);
        for (let idx = 1; idx < headingLevels.length; idx += 1) {
          expect(headingLevels[idx] - headingLevels[idx - 1]).toBeLessThanOrEqual(1);
        }

        unmount();
      }
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });

  it('renders /formulas with sequential H1 -> H2 -> H3 heading hierarchy (zero skipped levels)', () => {
    const { container } = render(
      <MemoryRouter initialEntries={[ROUTES.FORMULAS]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const headingLevels = Array.from(container.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(
      (el) => Number(el.tagName[1]),
    );
    expect(headingLevels[0]).toBe(1);
    expect(headingLevels).toContain(2);
    expect(headingLevels).toContain(3);
    for (let idx = 1; idx < headingLevels.length; idx += 1) {
      expect(headingLevels[idx] - headingLevels[idx - 1]).toBeLessThanOrEqual(1);
    }
  });

  it('safely handles Object.prototype keys in getRouteMeta and renders /labs/__proto__ without crashing ErrorBoundary', () => {
    const protoLabMeta = getRouteMeta('/labs/__proto__');
    expect(typeof protoLabMeta.titleTh).toBe('string');
    expect(protoLabMeta.titleTh).toBe('__proto__');
    expect(protoLabMeta.breadcrumbs.every((b) => typeof b.labelTh === 'string')).toBe(true);

    const constructorLabMeta = getRouteMeta('/labs/constructor');
    expect(typeof constructorLabMeta.titleTh).toBe('string');
    expect(constructorLabMeta.titleTh).toBe('constructor');
    expect(constructorLabMeta.breadcrumbs.every((b) => typeof b.labelTh === 'string')).toBe(true);

    const protoNoteMeta = getRouteMeta('/notes/__proto__/sub1');
    expect(typeof protoNoteMeta.titleTh).toBe('string');
    expect(protoNoteMeta.titleTh).toBe('__proto__ — sub1');
    expect(protoNoteMeta.breadcrumbs.every((b) => typeof b.labelTh === 'string')).toBe(true);

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const { unmount } = render(
        <ErrorBoundary>
          <MemoryRouter initialEntries={['/labs/__proto__']}>
            <AppRoutes />
          </MemoryRouter>
        </ErrorBoundary>,
      );

      expect(screen.queryByTestId('error-boundary-fallback')).not.toBeInTheDocument();
      expect(screen.getByTestId('lab-not-found')).toBeInTheDocument();
      expect(screen.getByTestId('page-heading')).toHaveTextContent('ไม่พบห้องทดลองที่ระบุ');
      unmount();

      render(
        <ErrorBoundary>
          <MemoryRouter initialEntries={['/notes/__proto__/sub1']}>
            <AppRoutes />
          </MemoryRouter>
        </ErrorBoundary>,
      );
      expect(screen.queryByTestId('error-boundary-fallback')).not.toBeInTheDocument();
      expect(screen.getByTestId('note-not-found')).toBeInTheDocument();
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });

  it('builds HashRouter-safe URLs starting with / (never #/) and omits undefined query params', () => {
    expect(buildNotePath('sets', 'sets-operations')).toBe('/notes/sets/sets-operations');
    expect(buildLabPath('lab-quadratic')).toBe('/labs/lab-quadratic');
    expect(buildLabPath('lab-quadratic', 'two real')).toBe('/labs/lab-quadratic?preset=two+real');
    expect(buildPracticePath()).toBe('/practice');
    expect(buildPracticePath({ topic: 'calculus', difficulty: 'hard', status: undefined })).toBe(
      '/practice?topic=calculus&difficulty=hard',
    );
    expect(buildTargetTestPath({ mode: 'weak' })).toBe('/target-test?mode=weak');
    expect(buildFlashcardsPath({ topic: 'trig', rating: 'review' })).toBe(
      '/flashcards?topic=trig&rating=review',
    );
    expect(buildFormulasPath({ tab: 'pinned' })).toBe('/formulas?tab=pinned');
    expect(buildProgressPath({ tab: 'backup' })).toBe('/progress?tab=backup');

    const builtPaths = [
      buildNotePath('sets', 'intro'),
      buildLabPath('lab-sets'),
      buildPracticePath({ topic: 'sets' }),
      buildTargetTestPath(),
      buildFlashcardsPath(),
      buildFormulasPath(),
      buildProgressPath(),
    ];
    for (const p of builtPaths) {
      expect(p.startsWith('/')).toBe(true);
      expect(p.startsWith('#/')).toBe(false);
    }
  });

  it('returns 404 metadata from getRouteMeta for extra-segment /labs and /notes URLs matching NotFoundPage', () => {
    const extraLabMeta = getRouteMeta('/labs/lab-sets/extra-invalid');
    expect(extraLabMeta.titleTh).toBe('ไม่พบหน้าที่ต้องการ');
    expect(extraLabMeta.documentTitle).toBe('ไม่พบหน้าที่ต้องการ | MathCraft TH');
    expect(extraLabMeta.breadcrumbs).toEqual([
      { labelTh: 'หน้าหลัก', to: ROUTES.HOME },
      { labelTh: 'ไม่พบหน้าที่ต้องการ' },
    ]);

    const extraNoteMeta = getRouteMeta('/notes/sets/sets-operations/extra-invalid');
    expect(extraNoteMeta.titleTh).toBe('ไม่พบหน้าที่ต้องการ');
    expect(extraNoteMeta.documentTitle).toBe('ไม่พบหน้าที่ต้องการ | MathCraft TH');

    render(
      <MemoryRouter initialEntries={['/labs/lab-sets/extra-invalid']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('route-not-found')).toBeInTheDocument();
    expect(document.title).toBe('ไม่พบหน้าที่ต้องการ | MathCraft TH');
  });

  it('does not stack Quick-Jump Search on Ctrl+K when an unrelated modal dialog is already open', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={[ROUTES.HOME]}>
        <AppRoutes />
        <Modal isOpen={true} onClose={() => {}} title="หน้าต่างยืนยันอื่น" testId="other-modal">
          <p>เนื้อหาของหน้าต่างยืนยัน</p>
        </Modal>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('other-modal')).toBeInTheDocument();
    expect(screen.queryByTestId('global-search-modal')).not.toBeInTheDocument();

    await user.keyboard('{Control>}k{/Control}');
    expect(screen.queryByTestId('global-search-modal')).not.toBeInTheDocument();
    expect(screen.getByTestId('other-modal')).toBeInTheDocument();
  });
});
