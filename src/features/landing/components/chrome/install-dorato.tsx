import { useSyncExternalStore } from 'react';
import {
  getPwaInstallOption,
  promptPwaInstall,
  subscribeToPwaInstall,
} from '@/lib/pwa-install';
import { toast } from 'sonner';

export function InstallDorato() {
  const option = useSyncExternalStore(
    subscribeToPwaInstall,
    getPwaInstallOption,
    () => null,
  );

  if (option === 'ios') {
    return (
      <details className="mt-4 text-paragraph-sm text-primary-20">
        <summary className="w-fit cursor-pointer hover:text-white">
          نصب دوراتو روی آیفون و آیپد
        </summary>
        <p className="mt-2">
          این صفحه را در Safari باز کنید. از منوی اشتراک‌گذاری، «Add to Home
          Screen» را انتخاب کنید و سپس «Add» را بزنید.
        </p>
      </details>
    );
  }

  if (option === 'browser') {
    return (
      <button
        type="button"
        className="mt-4 rounded-lg border border-primary-40 px-3 py-1.5 text-paragraph-sm text-white hover:bg-primary-70"
        onClick={() => {
          void promptPwaInstall().catch(() => {
            toast.error('نصب شروع نشد. از منوی مرورگر دوباره تلاش کنید.');
          });
        }}
      >
        نصب دوراتو
      </button>
    );
  }

  return null;
}
