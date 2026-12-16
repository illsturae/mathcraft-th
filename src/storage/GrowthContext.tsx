import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type JSX,
  type ReactNode,
} from 'react';
import type { StorageLike } from './localStorageAdapter';
import {
  applyActivateProPlan,
  applyAddXp,
  applyClearDiagnosticResult,
  applyDeactivatePro,
  applyRecordDailyChallengeComplete,
  applySaveDiagnosticResult,
  applyToggleProDemo,
  isProActive,
  loadGrowthStore,
  saveGrowthStore,
  type DiagnosticResultSnapshot,
  type GrowthStoreV1,
  type PaidProPlanId,
  type PaymentMethodId,
} from './growthStore';

export interface GrowthContextValue {
  store: GrowthStoreV1;
  isPro: boolean;
  toggleProDemo: () => void;
  activateProPlan: (plan: PaidProPlanId, paymentMethod: PaymentMethodId) => void;
  deactivatePro: () => void;
  saveDiagnosticResult: (snapshot: DiagnosticResultSnapshot) => void;
  clearDiagnosticResult: () => void;
  addXp: (amount: number) => void;
  recordDailyChallengeComplete: (dateKey: string) => void;
}

const GrowthContext = createContext<GrowthContextValue | null>(null);

export interface GrowthProviderProps {
  children: ReactNode;
  /** Optional storage override for isolated unit/component tests. */
  storage?: StorageLike | null;
}

/**
 * React 19 context provider managing Pro Pass conversion state,
 * 3-minute Diagnostic Quiz results, and Cycle 2 XP/streak readiness.
 */
export function GrowthProvider({ children, storage }: GrowthProviderProps): JSX.Element {
  const initialStoreRef = useRef<GrowthStoreV1 | null>(null);
  if (initialStoreRef.current === null) {
    initialStoreRef.current = loadGrowthStore(storage);
  }

  const [store, setStore] = useState<GrowthStoreV1>(initialStoreRef.current);
  const storeRef = useRef<GrowthStoreV1>(initialStoreRef.current);
  const storageRef = useRef<StorageLike | null | undefined>(storage);
  storageRef.current = storage;

  const commitMutation = useCallback((updater: (current: GrowthStoreV1) => GrowthStoreV1): void => {
    const current = storeRef.current;
    const next = updater(current);
    if (next === current) return;
    storeRef.current = next;
    setStore(next);
    saveGrowthStore(next, storageRef.current);
  }, []);

  const toggleProDemo = useCallback((): void => {
    commitMutation((cur) => applyToggleProDemo(cur));
  }, [commitMutation]);

  const activateProPlan = useCallback(
    (plan: PaidProPlanId, paymentMethod: PaymentMethodId): void => {
      commitMutation((cur) => applyActivateProPlan(cur, plan, paymentMethod));
    },
    [commitMutation],
  );

  const deactivatePro = useCallback((): void => {
    commitMutation((cur) => applyDeactivatePro(cur));
  }, [commitMutation]);

  const saveDiagnosticResult = useCallback(
    (snapshot: DiagnosticResultSnapshot): void => {
      commitMutation((cur) => applySaveDiagnosticResult(cur, snapshot));
    },
    [commitMutation],
  );

  const clearDiagnosticResult = useCallback((): void => {
    commitMutation((cur) => applyClearDiagnosticResult(cur));
  }, [commitMutation]);

  const addXp = useCallback(
    (amount: number): void => {
      commitMutation((cur) => applyAddXp(cur, amount));
    },
    [commitMutation],
  );

  const recordDailyChallengeComplete = useCallback(
    (dateKey: string): void => {
      commitMutation((cur) => applyRecordDailyChallengeComplete(cur, dateKey));
    },
    [commitMutation],
  );

  const isPro = isProActive(store);

  const value = useMemo<GrowthContextValue>(
    () => ({
      store,
      isPro,
      toggleProDemo,
      activateProPlan,
      deactivatePro,
      saveDiagnosticResult,
      clearDiagnosticResult,
      addXp,
      recordDailyChallengeComplete,
    }),
    [
      store,
      isPro,
      toggleProDemo,
      activateProPlan,
      deactivatePro,
      saveDiagnosticResult,
      clearDiagnosticResult,
      addXp,
      recordDailyChallengeComplete,
    ],
  );

  return <GrowthContext.Provider value={value}>{children}</GrowthContext.Provider>;
}

/** Accesses growth/conversion state. Must be called inside `<GrowthProvider>`. */
export function useGrowth(): GrowthContextValue {
  const ctx = useContext(GrowthContext);
  if (ctx === null) {
    throw new Error('useGrowth must be used within a GrowthProvider');
  }
  return ctx;
}

/** Optional growth hook returning null if rendered outside `<GrowthProvider>`. */
export function useOptionalGrowth(): GrowthContextValue | null {
  return useContext(GrowthContext);
}

/** Ensures a `<GrowthProvider>` exists without nesting when tests supply their own provider. */
export function EnsureGrowthProvider({ children }: { children: ReactNode }): JSX.Element {
  const existing = useContext(GrowthContext);
  if (existing !== null) {
    return <>{children}</>;
  }
  return <GrowthProvider>{children}</GrowthProvider>;
}
