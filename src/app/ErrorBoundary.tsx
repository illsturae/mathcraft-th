import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { RotateCcw, TriangleAlert } from 'lucide-react';
import { Button } from '../components/ui/Button';

export interface ErrorBoundaryProps {
  children: ReactNode;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Top-level React Error Boundary catching unexpected render errors and presenting
 * a calm Thai academic recovery screen with reset and return-to-home actions.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(_error: Error, _errorInfo: ErrorInfo): void {
    // Error is intentionally caught and surfaced cleanly via fallback UI without crashing the SPA.
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
    this.props.onReset?.();
  };

  private handleGoHome = (): void => {
    this.setState({ hasError: false });
    this.props.onReset?.();
    if (typeof window !== 'undefined') {
      window.location.hash = '#/';
    }
  };

  override render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="error-boundary-shell">
        <section
          role="alert"
          data-testid="error-boundary-fallback"
          className="card card--surface card--pad-lg error-boundary-card"
        >
          <div className="error-boundary-header">
            <TriangleAlert
              size={24}
              strokeWidth={2}
              className="error-boundary-icon"
              aria-hidden="true"
            />
            <h1 className="error-boundary-title">
              เกิดข้อผิดพลาดในการแสดงผลหน้านี้
            </h1>
          </div>

          <p className="text-secondary error-boundary-desc">
            ข้อมูลความก้าวหน้าและบันทึกการฝึกทำโจทย์ของคุณยังคงถูกเก็บไว้อย่างปลอดภัยในเบราว์เซอร์
            กรุณาลองโหลดหน้านี้ใหม่อีกครั้ง หรือกลับไปยังหน้าหลักเพื่อเลือกบทเรียนต่อ
          </p>

          <div className="error-boundary-actions">
            <Button
              variant="primary"
              data-testid="error-boundary-reset"
              leftIcon={<RotateCcw size={16} strokeWidth={2} />}
              onClick={this.handleReset}
            >
              ลองโหลดใหม่
            </Button>
            <Button variant="secondary" onClick={this.handleGoHome}>
              กลับหน้าหลัก
            </Button>
          </div>
        </section>
      </div>
    );
  }
}
