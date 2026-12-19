import { Spinner } from '@/components/ui/spinner';

export function PageLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[45dvh] w-full flex-col items-center justify-center gap-3 p-8 text-center"
    >
      <span
        aria-hidden="true"
        className="grid size-12 place-items-center rounded-2xl bg-primary-10/70 text-primary-60"
      >
        <Spinner className="size-6" />
      </span>
      <p className="text-sm font-medium text-neutral-60">در حال بارگذاری…</p>
    </div>
  );
}
