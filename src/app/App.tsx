import { ProgressProvider } from '../storage';
import { ErrorBoundary } from './ErrorBoundary';
import { AppRouter } from './router';

/** Root application composition shell. */
export function App() {
  return (
    <ErrorBoundary>
      <ProgressProvider>
        <AppRouter />
      </ProgressProvider>
    </ErrorBoundary>
  );
}
