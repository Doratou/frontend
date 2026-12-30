import { useMemo } from 'react';
import { Check, ChevronDown, Clock, ListChecks, WifiOff } from 'lucide-react';
import { readOfflineAvatar } from '@/lib/offline-avatar';
import type {
  OfflineChecklist,
  OfflineChecklistItem,
} from '@/lib/offline-checklists';
import settings from '@/lib/offline-settings.json';
import { useAuthStore } from '@/stores/auth-store';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';

const dateFormat = new Intl.DateTimeFormat('fa-IR', {
  dateStyle: 'short',
  timeStyle: 'short',
});

function YouChip({
  avatarUrl,
  initial,
}: {
  avatarUrl: string | null;
  initial: string;
}) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-teal-300/90 bg-teal-50/90 py-0.5 ps-2.5 pe-0.5 text-xs font-bold text-teal-700">
      <span>شما</span>
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt=""
          aria-hidden="true"
          width={24}
          height={24}
          draggable={false}
          className="size-6 rounded-full object-cover ring-1 ring-white"
        />
      ) : (
        <span
          aria-hidden="true"
          className="grid size-6 place-items-center rounded-full bg-teal-200/80 text-[11px] font-extrabold text-teal-800"
        >
          {initial}
        </span>
      )}
    </span>
  );
}

function PillRow({
  item,
  variant,
  avatarUrl,
  initial,
}: {
  item: OfflineChecklistItem;
  variant: 'mine-claimed' | 'personal' | 'other';
  avatarUrl: string | null;
  initial: string;
}) {
  const isDone = item.state === 'done';
  const isClaimed = item.state === 'claimed';

  const rowBorder =
    variant === 'mine-claimed'
      ? 'border-teal-300/85 bg-white'
      : variant === 'personal'
        ? 'border-primary-20 bg-white'
        : 'border-neutral-20 bg-white';

  return (
    <li
      className={cn(
        'flex items-center justify-between gap-3 rounded-full border px-3 py-2.5 shadow-[0_1px_4px_rgba(58,53,135,0.03)]',
        rowBorder,
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {variant === 'mine-claimed' || isDone ? (
          <span
            aria-hidden="true"
            className="grid size-7 shrink-0 place-items-center rounded-full border border-teal-400 bg-teal-50/70 text-teal-600"
          >
            <Check className="size-4" strokeWidth={2.5} />
          </span>
        ) : variant === 'personal' ? (
          <span
            aria-hidden="true"
            className="size-7 shrink-0 rounded-full border border-primary-30/90 bg-primary-10/40"
          />
        ) : isClaimed ? (
          <span
            aria-hidden="true"
            className="grid size-7 shrink-0 place-items-center rounded-full border border-primary-30 bg-primary-10/70 text-primary-60"
          >
            <Check className="size-3.5" strokeWidth={2.2} />
          </span>
        ) : (
          <span
            aria-hidden="true"
            className="size-7 shrink-0 rounded-full border border-neutral-30 bg-neutral-10/60"
          />
        )}

        <span
          className={cn(
            'wrap-anywhere text-sm font-bold',
            isDone && variant !== 'personal'
              ? 'text-neutral-60 line-through'
              : 'text-primary-90',
          )}
        >
          {item.title}
        </span>
      </div>

      {variant === 'mine-claimed' ? (
        <YouChip avatarUrl={avatarUrl} initial={initial} />
      ) : variant === 'other' ? (
        <span
          className={cn(
            'shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
            isDone
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : isClaimed
                ? 'border-primary-20 bg-primary-10 text-primary-70'
                : 'border-neutral-20 bg-neutral-10 text-neutral-70',
          )}
        >
          {settings.states[item.state]}
        </span>
      ) : null}
    </li>
  );
}

function OfflineChecklistGroup({
  title,
  badge,
  subtitle,
  items,
  variant,
  avatarUrl,
  initial,
  dotClass,
  cardClass,
  badgeClass,
  defaultOpen = true,
}: {
  title: string;
  badge: string;
  subtitle?: string;
  items: OfflineChecklistItem[];
  variant: 'mine-claimed' | 'personal' | 'other';
  avatarUrl: string | null;
  initial: string;
  dotClass: string;
  cardClass: string;
  badgeClass: string;
  defaultOpen?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <details
      open={defaultOpen}
      className={cn('group rounded-3xl border p-4', cardClass)}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={cn('size-2.5 shrink-0 rounded-full', dotClass)}
          />
          <h3 className="text-base font-extrabold text-primary-90">{title}</h3>
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums',
              badgeClass,
            )}
          >
            {variant === 'mine-claimed' && (
              <Check aria-hidden="true" className="size-3.5" />
            )}
            {badge}
          </span>
        </div>
        <ChevronDown
          aria-hidden="true"
          className="size-4 text-neutral-50 transition-transform group-open:rotate-180"
        />
      </summary>
      {subtitle && <p className="mt-2 text-xs text-neutral-60">{subtitle}</p>}
      <ul className="mt-3 flex flex-col gap-2.5">
        {items.map((item, index) => (
          <PillRow
            key={`${variant}-${item.title}-${index}`}
            item={item}
            variant={variant}
            avatarUrl={avatarUrl}
            initial={initial}
          />
        ))}
      </ul>
    </details>
  );
}

export function ChecklistOfflineView({
  checklist,
}: {
  checklist?: OfflineChecklist;
}) {
  const user = useAuthStore((state) => state.user);
  const userId = user?.id;
  const avatarUrl = useMemo(
    () => (userId ? readOfflineAvatar(userId) : null),
    [userId],
  );
  const initial = Array.from(user?.displayName?.trim() || 'د')[0] || 'د';

  const items = checklist?.items ?? [];
  const hasOwnershipInfo = items.some((item) => typeof item.mine === 'boolean');
  const myClaimedItems = items.filter(
    (item) => item.mine === true && item.kind !== 'PERSONAL',
  );
  const myPersonalItems = items.filter(
    (item) => item.mine === true && item.kind === 'PERSONAL',
  );
  const myPersonalDoneCount = myPersonalItems.filter(
    (item) => item.state === 'done',
  ).length;
  const otherItems = hasOwnershipInfo
    ? items.filter((item) => item.mine !== true)
    : items;

  const myTotal = myClaimedItems.length + myPersonalItems.length;

  return (
    <section className="flex flex-col gap-3.5">
      {/* Offline status banner */}
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/80 px-3.5 py-2.5 text-sm text-amber-900"
      >
        <div className="flex items-center gap-2 font-medium">
          <WifiOff
            aria-hidden="true"
            className="size-4 shrink-0 text-amber-600"
          />
          <span>آفلاین هستید • چک‌لیست فقط‌خواندنی است.</span>
        </div>
        {checklist && (
          <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-0.5 text-caption font-medium text-amber-800">
            <Clock aria-hidden="true" className="size-3.5 shrink-0" />
            <span>آخرین دریافت: {dateFormat.format(checklist.savedAt)}</span>
          </span>
        )}
      </div>

      {checklist ? (
        items.length ? (
          <>
            <OfflineChecklistGroup
              title="برداشته‌شده"
              badge={`${formatNumber(myClaimedItems.length)} آیتم`}
              items={myClaimedItems}
              variant="mine-claimed"
              avatarUrl={avatarUrl}
              initial={initial}
              dotClass="bg-teal-500"
              cardClass="border-teal-200/90 bg-teal-50/20 shadow-[0_2px_12px_rgba(20,184,166,0.06)]"
              badgeClass="bg-teal-50 text-teal-800"
            />

            <OfflineChecklistGroup
              title="لوازم شخصی"
              badge={`${formatNumber(myPersonalItems.length)} آیتم • ${formatNumber(myPersonalDoneCount)} تکمیل`}
              subtitle="یادآوری برای وسایلی که هر نفر باید خودش همراه بیاورد."
              items={myPersonalItems}
              variant="personal"
              avatarUrl={avatarUrl}
              initial={initial}
              dotClass="bg-primary-60"
              cardClass="border-primary-20 bg-white shadow-[0_2px_12px_rgba(58,53,135,0.05)]"
              badgeClass="bg-primary-10 text-primary-80"
            />

            <OfflineChecklistGroup
              title={hasOwnershipInfo ? 'سایر موارد اکیپ' : 'موارد ذخیره‌شده'}
              badge={`${formatNumber(otherItems.length)} آیتم`}
              items={otherItems}
              variant="other"
              avatarUrl={avatarUrl}
              initial={initial}
              dotClass="bg-neutral-40"
              cardClass="border-neutral-20 bg-white shadow-[0_2px_10px_rgba(58,53,135,0.04)]"
              badgeClass="bg-neutral-10 text-neutral-70"
              defaultOpen={!hasOwnershipInfo || myTotal === 0}
            />

            {checklist.truncated && (
              <p className="rounded-xl border border-primary-20 bg-primary-10/40 px-3 py-2 text-center text-caption text-primary-80">
                برای دیدن همهٔ موارد اکیپ به اینترنت وصل شوید.
              </p>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-primary-20/80 bg-white p-6 text-center">
            <ListChecks
              aria-hidden="true"
              className="size-8 text-primary-40"
            />
            <p className="text-sm font-semibold text-primary-90">
              چک‌لیست در زمان ذخیره خالی بود.
            </p>
          </div>
        )
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-primary-20/80 bg-white p-6 text-center">
          <ListChecks aria-hidden="true" className="size-8 text-primary-40" />
          <p className="text-sm font-semibold text-primary-90">
            نسخه‌ای از این چک‌لیست ذخیره نشده است.
          </p>
          <p className="max-w-xs text-caption leading-6 text-neutral-60">
            بعد از اتصال به اینترنت، یک بار چک‌لیست این اکیپ را باز کنید تا در
            حالت آفلاین هم در دسترس باشد.
          </p>
        </div>
      )}
    </section>
  );
}
