import { useState, useSyncExternalStore } from 'react';
import { HardDrive } from 'lucide-react';
import { toast } from '@/components/custom/toast';
import {
  vibrate,
  vibrationEnabled,
  saveVibration,
  subscribeVibration,
} from '@/lib/device-feedback';

const formatSize = (bytes: number) =>
  new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 2 }).format(
    bytes / 1048576,
  ) + ' مگابایت';

async function temporaryCaches() {
  return (await caches.keys()).filter((name) =>
    /^dorato-(shell|onboarding)-[a-f0-9]{64}$/.test(name),
  );
}
export function DeviceSettings() {
  const enabled = useSyncExternalStore(
    subscribeVibration,
    vibrationEnabled,
    () => false,
  );
  const [busy, setBusy] = useState(false);
  const [usage, setUsage] = useState<string>();
  const [temporary, setTemporary] = useState<number>();
  async function inspect(clear = false) {
    setBusy(true);
    try {
      let bytes = 0;
      for (const name of await temporaryCaches()) {
        if (clear) {
          await caches.delete(name);
          continue;
        }
        const cache = await caches.open(name);
        for (const request of await cache.keys()) {
          const response = await cache.match(request);
          if (response) bytes += (await response.blob()).size;
        }
      }
      setTemporary(bytes);
      if (clear) toast.success('کش موقت برنامه پاک شد');
      const estimate = await navigator.storage
        ?.estimate?.()
        .catch(() => undefined);
      setUsage(
        estimate?.usage === undefined ? undefined : formatSize(estimate.usage),
      );
    } catch {
      toast.error('دسترسی به حافظهٔ موقت ممکن نشد');
    } finally {
      setBusy(false);
    }
  }
  return (
    <details
      className="rounded-2xl border border-primary-20 bg-card p-4 text-paragraph-sm text-primary-80"
      onToggle={(e) => {
        if (e.currentTarget.open && !busy && 'caches' in window) void inspect();
      }}
    >
      <summary className="cursor-pointer font-bold">
        <HardDrive className="mx-2 inline size-5" />
        حافظه و تنظیمات دستگاه
      </summary>
      {typeof navigator.vibrate === 'function' && (
        <label className="mt-4 flex items-center justify-between">
          لرزش هنگام انجام کارها
          <input
            className="size-5 accent-primary"
            type="checkbox"
            checked={enabled}
            onChange={(e) => {
              try {
                const next = e.target.checked;
                saveVibration(next);
                if (next) vibrate();
              } catch {
                toast.error('تنظیم ذخیره نشد');
              }
            }}
          />
        </label>
      )}
      <div className="mt-4 grid gap-2" aria-live="polite">
        {usage && <p>فضای تقریبی مصرف‌شده توسط سایت و اپ {usage}</p>}
        <p>
          کش فایل‌های برنامه و تصاویر راهنما{' '}
          {busy
            ? 'در حال بررسی…'
            : temporary === undefined
              ? 'در دسترس نیست'
              : formatSize(temporary)}
        </p>
        <p className="text-caption text-muted-foreground">
          پروفایل، چک‌لیست‌های آفلاین و عکس‌های در انتظار ارسال حفظ می‌شوند.
        </p>
        <button
          type="button"
          className="rounded-xl border border-primary-20 p-2 font-bold disabled:opacity-50"
          disabled={busy || !temporary}
          onClick={() => void inspect(true)}
        >
          پاک کردن کش موقت
        </button>
      </div>
    </details>
  );
}
