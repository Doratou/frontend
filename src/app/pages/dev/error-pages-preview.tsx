import { useState } from 'react';
import {
  ErrorPage,
  type ErrorPageVariant,
} from '@/components/custom/error-page';
import { Button } from '@/components/ui/button';

const VARIANTS: { id: ErrorPageVariant; label: string }[] = [
  { id: '404', label: '۴۰۴' },
  { id: '403', label: '۴۰۳' },
  { id: '500', label: '۵۰۰' },
  { id: 'network', label: 'خطای شبکه' },
  { id: '503', label: '۵۰۳' },
  { id: 'invite-expired', label: 'لینک منقضی' },
];

export function Component() {
  const [variant, setVariant] = useState<ErrorPageVariant>('404');

  return (
    <div dir="rtl" className="min-h-svh bg-white">
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-center gap-2 border-b bg-white/90 px-4 py-3 backdrop-blur-sm">
        {VARIANTS.map((item) => (
          <Button
            key={item.id}
            size="md"
            radius="lg"
            variant={variant === item.id ? 'default' : 'outline'}
            aria-pressed={variant === item.id}
            onClick={() => setVariant(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <ErrorPage
        variant={variant}
        fullScreen
        className="min-h-[calc(100svh-3.75rem)]"
        referenceCode={variant === '500' ? 'ERR-500-4F2A' : undefined}
      />
    </div>
  );
}
