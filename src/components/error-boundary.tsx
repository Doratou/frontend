import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ErrorPage } from '@/components/custom/error-page';

export class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) console.error(error, info.componentStack);
  }

  render() {
    if (this.state.failed) {
      return (
        <ErrorPage
          variant="500"
          title="مشکلی در نمایش صفحه پیش آمد"
          description="صفحه را دوباره بارگذاری کنید."
          onRetry={() => window.location.reload()}
          fullScreen
        />
      );
    }
    return this.props.children;
  }
}
