import type { OfflineChecklist } from '@/lib/offline-checklists';
import settings from '@/lib/offline-settings.json';

const dateFormat = new Intl.DateTimeFormat('fa-IR', {
  dateStyle: 'short',
  timeStyle: 'short',
});

export function ChecklistOfflineView({
  checklist,
}: {
  checklist?: OfflineChecklist;
}) {
  return (
    <section className="grid gap-3">
      <p
        role="status"
        className="rounded-xl bg-primary-10 px-3 py-2 text-sm text-primary-80"
      >
        آفلاین هستید. چک‌لیست در این حالت فقط‌خواندنی است.
      </p>
      {checklist ? (
        <>
          <p className="text-caption text-primary-80">
            آخرین دریافت: {dateFormat.format(checklist.savedAt)}
          </p>
          {checklist.items.length ? (
            <ul className="divide-y divide-primary-20 rounded-xl border border-primary-20 px-3">
              {checklist.items.map(({ title, state }, index) => (
                <li
                  key={index}
                  className="flex items-start justify-between gap-3 py-2"
                >
                  <span className="wrap-anywhere">{title}</span>
                  <span className="shrink-0 text-caption text-primary-80">
                    {settings.states[state]}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>چک‌لیست در زمان ذخیره خالی بود.</p>
          )}
          {checklist.truncated && (
            <p>برای دیدن همهٔ موارد به اینترنت وصل شوید.</p>
          )}
        </>
      ) : (
        <p>
          نسخه‌ای از این چک‌لیست ذخیره نشده است. بعد از اتصال دوباره آن را باز
          کنید.
        </p>
      )}
    </section>
  );
}
