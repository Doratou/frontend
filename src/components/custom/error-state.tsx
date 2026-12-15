import type { ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { LoadingButton } from '@/components/custom/loading-button';
import { ApiError, getApiErrorMessage } from '@/lib/api/error';

interface ErrorStateProps {
  error: unknown;
  title?: string;
  description?: ReactNode;
  onRetry?: () => void;
  isRetrying?: boolean;
}

function resolveErrorDescription(error: unknown): string {
  if (error instanceof ApiError) return getApiErrorMessage(error);
  if (
    error instanceof Error &&
    error.message.trim() &&
    /[\u0600-\u06FF]/.test(error.message)
  ) {
    return error.message;
  }
  return getApiErrorMessage(error);
}

export function ErrorState({
  error,
  title = 'دریافت اطلاعات انجام نشد',
  description,
  onRetry,
  isRetrying = false,
}: ErrorStateProps) {
  return (
    <EmptyState
      role="alert"
      title={title}
      description={description ?? resolveErrorDescription(error)}
      icon={<CircleAlert />}
      action={
        onRetry && (
          <LoadingButton
            variant="outline"
            onClick={onRetry}
            isLoading={isRetrying}
            loadingText="در حال تلاش…"
          >
            تلاش دوباره
          </LoadingButton>
        )
      }
    />
  );
}
