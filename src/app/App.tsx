import { GrowthProvider, ProgressProvider } from '../storage';
import { ErrorBoundary } from './ErrorBoundary';
import { AppRouter } from './router';

/** Root application composition shell. */
export function App() {
  return (
    <ErrorBoundary>
      <ProgressProvider>
        <GrowthProvider>
          <AppRouter />
        </GrowthProvider>
      </ProgressProvider>
    </ErrorBoundary>
  );
}
