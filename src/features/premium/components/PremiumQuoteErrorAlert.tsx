import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface PremiumQuoteErrorAlertProps {
  message: string;
  onRetry: () => void;
  retryLabel?: string;
  className?: string;
}

export function PremiumQuoteErrorAlert({
  message,
  onRetry,
  retryLabel = 'تلاش مجدد',
  className,
}: PremiumQuoteErrorAlertProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col gap-3 rounded-2xl border border-danger-20 bg-danger-10 p-4 text-right',
        className,
      )}
    >
      <p className="text-caption text-danger-50">{message}</p>
      <Button
        type="button"
        variant="outline"
        tone="primary"
        size="md"
        onClick={onRetry}
        startIcon={<RefreshCw className="size-4" />}
        className="self-start"
      >
        {retryLabel}
      </Button>
    </div>
  );
}
