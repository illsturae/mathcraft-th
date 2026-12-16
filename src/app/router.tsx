import { useCallback, useEffect, useState } from 'react';
import { HashRouter, Link, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import type { AppShellProps } from '../components/layout/AppShell';
import { EmptyState } from '../components/ui/EmptyState';
import {
  GlobalSearchModal,
  HomePage,
  SidebarTopicTree,
  TopicOverviewPage,
  TrackPicker,
} from '../features/curriculum';
import { FlashcardDeckPage } from '../features/flashcards';
import { DiagnosticQuizPage, PricingPage, SidebarProCard } from '../features/growth';
import { InteractiveLabsPage } from '../features/interactives';
import { MockExamPage } from '../features/mock';
import { FormulaSheetPage, RevisionNotePage } from '../features/notes';
import { TargetTestPage, TopicPracticePage } from '../features/practice';
import { MistakeNotebookPage, StrengthsWeaknessesPage } from '../features/progress';
import { EnsureGrowthProvider, EnsureProgressProvider, useOptionalProgress } from '../storage';
import { getRouteMeta, ROUTES } from './routes';

function RouteDocumentEffects() {
  const location = useLocation();

  useEffect(() => {
    const meta = getRouteMeta(location.pathname);
    document.title = meta.documentTitle;
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [location.pathname]);

  return null;
}

function ShellLayout({ shellProps }: { shellProps?: Omit<AppShellProps, 'children'> }) {
  const progress = useOptionalProgress();
  const [searchOpen, setSearchOpen] = useState(false);

  const effectiveStorageWarning =
    shellProps?.storageWarning !== undefined ? shellProps.storageWarning : progress?.storageWarning;
  const effectiveDismiss =
    shellProps?.onDismissStorageWarning ?? progress?.dismissStorageWarning;

  const customOnOpenSearch = shellProps?.onOpenSearch;
  const handleOpenSearch = useCallback(() => {
    if (customOnOpenSearch) {
      customOnOpenSearch();
      return;
    }
    setSearchOpen(true);
  }, [customOnOpenSearch]);

  const handleCloseSearch = useCallback(() => {
    setSearchOpen(false);
  }, []);

  return (
    <>
      <AppShell
        {...shellProps}
        sidebarTopSlot={shellProps?.sidebarTopSlot ?? <TrackPicker />}
        sidebarPromoSlot={shellProps?.sidebarPromoSlot ?? <SidebarProCard />}
        sidebarTreeSlot={shellProps?.sidebarTreeSlot ?? <SidebarTopicTree />}
        onOpenSearch={handleOpenSearch}
        storageWarning={effectiveStorageWarning}
        onDismissStorageWarning={effectiveDismiss}
      >
        <Outlet />
      </AppShell>
      {!customOnOpenSearch && (
        <GlobalSearchModal isOpen={searchOpen} onClose={handleCloseSearch} />
      )}
    </>
  );
}

function NotFoundPage() {
  return (
    <div data-testid="route-not-found">
      <header className="page-header">
        <p className="page-eyebrow">รหัส 404 · ไม่พบเส้นทางที่ระบุ</p>
        <h1 data-testid="page-heading">ไม่พบหน้าที่คุณต้องการ</h1>
      </header>

      <EmptyState
        icon={<Compass size={26} strokeWidth={1.85} />}
        title="เส้นทางนี้อาจถูกย้ายหรือสะกดไม่ถูกต้อง"
        description="คุณสามารถกลับไปหน้าหลักเพื่อเลือกบทเรียน ห้องทดลองโต้ตอบ หรือคลังโจทย์ A-Level ได้ทันที"
        action={
          <Link to={ROUTES.HOME} className="btn btn--primary btn--md">
            กลับหน้าหลัก
          </Link>
        }
      />
    </div>
  );
}

export interface AppRoutesProps {
  shellProps?: Omit<AppShellProps, 'children'>;
}

/** Pure `<Routes>` tree exported separately for `<MemoryRouter>` unit & integration testing. */
export function AppRoutes({ shellProps }: AppRoutesProps) {
  return (
    <EnsureProgressProvider>
      <EnsureGrowthProvider>
        <RouteDocumentEffects />
        <Routes>
          <Route element={<ShellLayout shellProps={shellProps} />}>
            <Route path={ROUTES.HOME} element={<HomePage />} />
            <Route path={ROUTES.NOTES} element={<TopicOverviewPage />} />
            <Route path={ROUTES.NOTE_DETAIL} element={<RevisionNotePage />} />
            <Route path={ROUTES.FORMULAS} element={<FormulaSheetPage />} />
            <Route path={ROUTES.LABS} element={<InteractiveLabsPage />} />
            <Route path={ROUTES.LAB_DETAIL} element={<InteractiveLabsPage />} />
            <Route path={ROUTES.PRACTICE} element={<TopicPracticePage />} />
            <Route path={ROUTES.TARGET_TEST} element={<TargetTestPage />} />
            <Route path={ROUTES.MOCK} element={<MockExamPage />} />
            <Route path={ROUTES.FLASHCARDS} element={<FlashcardDeckPage />} />
            <Route path={ROUTES.MISTAKES} element={<MistakeNotebookPage />} />
            <Route path={ROUTES.PROGRESS} element={<StrengthsWeaknessesPage />} />
            <Route path={ROUTES.PRICING} element={<PricingPage />} />
            <Route path={ROUTES.DIAGNOSTIC} element={<DiagnosticQuizPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </EnsureGrowthProvider>
    </EnsureProgressProvider>
  );
}

/** Root production router using `<HashRouter>` for static/preview deep-link reliability. */
export function AppRouter() {
  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  );
}
