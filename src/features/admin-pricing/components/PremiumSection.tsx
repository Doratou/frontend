import { useState } from 'react';
import { Crown } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import type { PremiumTariff, PricingSettings } from '../api/contracts';
import {
  usePremiumPreview,
  usePricingPreview,
  useSavePremiumTariff,
} from '../hooks/use-admin-pricing';
import {
  DEFAULT_PREMIUM_SAMPLE,
  isComplete,
  isSameRecord,
  percent,
  premiumErrors,
  tokens,
  type ChangeRow,
  type Nullable,
} from '../utils';
import { ChangesConfirmDialog } from './ChangesConfirmDialog';
import { PricingNumberField } from './PricingNumberField';
import { PricingSectionCard } from './PricingSectionCard';

type Field = { key: keyof PremiumTariff; label: string; unit: string };

const RATE_FIELDS: Field[] = [
  { key: 'base_tokens', label: 'قیمت پایه', unit: 'توکن' },
  { key: 'seat_day_tokens', label: 'هر نفر در هر روز', unit: 'توکن' },
  {
    key: 'storage_step_tokens',
    label: 'هر ۱۰۰ مگابایت فضای اضافه',
    unit: 'توکن',
  },
  { key: 'hamyar_tokens', label: 'هر درخواست اضافه‌ی همیار', unit: 'توکن' },
];

const DISCOUNT_FIELDS: Field[] = [
  { key: 'discount_start_tokens', label: 'شروع تخفیف', unit: 'توکن' },
  { key: 'discount_full_at_tokens', label: 'رسیدن به سقف', unit: 'توکن' },
  { key: 'max_discount_percent', label: 'سقف تخفیف', unit: '٪' },
];

const SAMPLE_LABEL = '۱۰ نفر · ۴ روز · ۲۰۰ مگ اضافه';

export function PremiumSection({ settings }: { settings: PricingSettings }) {
  const [draft, setDraft] = useState<Nullable<PremiumTariff> | null>(null);
  const [rows, setRows] = useState<ChangeRow[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const preview = usePricingPreview();
  const save = useSavePremiumTariff();

  const value: Nullable<PremiumTariff> = draft ?? settings.premium;
  const errors = premiumErrors(value);
  const valid = Object.keys(errors).length === 0;
  const dirty = draft !== null && !isSameRecord(draft, settings.premium);

  const debounced = useDebouncedValue(value, 400);
  const debouncedValid =
    isComplete<PremiumTariff>(debounced) &&
    Object.keys(premiumErrors(debounced)).length === 0;
  const sample = usePremiumPreview(
    debouncedValid ? debounced : settings.premium,
    debouncedValid,
  );
  const result = sample.data?.premium_after;

  const fields = (list: Field[]) =>
    list.map(({ key, label, unit }) => (
      <PricingNumberField
        key={key}
        label={label}
        unit={unit}
        value={value[key]}
        error={errors[key]}
        onChange={(next) => setDraft({ ...value, [key]: next })}
      />
    ));

  const openConfirm = () => {
    if (!isComplete<PremiumTariff>(value)) return;
    preview.mutate(
      { premium: value, sample: DEFAULT_PREMIUM_SAMPLE },
      {
        onSuccess: ({ premium_before, premium_after }) => {
          const changed = [...RATE_FIELDS, ...DISCOUNT_FIELDS].filter(
            ({ key }) => value[key] !== settings.premium[key],
          );
          const format = (amount: number, unit: string) =>
            unit === '٪' ? percent(amount) : tokens(amount);
          setRows([
            ...changed.map(({ key, label, unit }) => ({
              label,
              before: format(settings.premium[key], unit),
              after: format(value[key], unit),
            })),
            {
              label: 'قیمت نمونه (۱۰ نفر، ۴ روز، ۲۰۰ مگ)',
              before: tokens(premium_before.price_tokens),
              after: tokens(premium_after.price_tokens),
            },
          ]);
          setConfirmOpen(true);
        },
      },
    );
  };

  const summary = result
    ? [
        ['توکن حاصل از فرمول', tokens(result.subtotal_tokens)],
        [
          'تخفیف پلکانی',
          `حدود ${percent(Math.round(result.discount_percent))}`,
        ],
        ['توکن پس از تخفیف', tokens(result.price_tokens)],
      ]
    : [];

  const {
    discount_start_tokens: start,
    discount_full_at_tokens: full,
    max_discount_percent: max,
  } = value;

  return (
    <PricingSectionCard
      title="تعرفه‌ی پریمیوم"
      subtitle="فرمول ثابت است؛ فقط عددها قابل تغییرند"
      icon={Crown}
      iconClassName="bg-accent-10 text-accent-70"
      dirty={dirty}
      saveDisabled={!valid}
      isSaving={preview.isPending}
      onSave={openConfirm}
    >
      <p className="rounded-2xl bg-primary-10 p-4 text-caption text-primary-80">
        توکن پریمیوم = قیمت پایه + نفر × روز × نرخ نفر + فضای اضافه × نرخ فضا +
        درخواست همیار × نرخ همیار
      </p>
      <div className="mt-3 grid grid-cols-2 items-start gap-3 md:grid-cols-4 max-md:[&>*:nth-child(n+3)]:col-span-2">
        {fields(RATE_FIELDS)}
      </div>

      <h3 className="mt-4 text-paragraph-sm font-bold text-primary-80">
        تخفیف پلکانی پریمیوم
      </h3>
      <p className="mb-3 text-caption text-neutral-60">
        روی توکن حاصل از فرمول و جدا از تخفیف بسته‌ها اعمال می‌شود.
      </p>
      <div className="grid grid-cols-2 items-start gap-3 md:grid-cols-3 max-md:[&>*:nth-child(3)]:col-span-2">
        {fields(DISCOUNT_FIELDS)}
      </div>

      {valid && start !== null && full !== null && max !== null && (
        <p className="mt-3 text-caption text-neutral-60">
          تا {formatNumber(start)} توکن تخفیفی نیست؛ بین {formatNumber(start)}{' '}
          تا {formatNumber(full)} توکن تخفیف نرم زیاد می‌شود و از{' '}
          {formatNumber(full)} به بعد روی {percent(max)} می‌ماند.
        </p>
      )}

      <div className="mt-3 flex flex-col gap-1 rounded-2xl border border-accent-20 bg-accent-10 p-4 md:flex-row md:items-center md:justify-between md:gap-2 md:bg-gradient-to-bl md:from-accent-10 md:via-accent-10/70 md:to-white">
        <div>
          <p className="text-caption text-neutral-70">
            پیش‌نمایش<span className="md:hidden">: {SAMPLE_LABEL}</span>
          </p>
          <p className="hidden text-paragraph-sm font-bold text-primary-80 md:block">
            {SAMPLE_LABEL}
          </p>
        </div>
        {sample.isError ? (
          <p role="alert" className="text-caption text-destructive">
            محاسبه‌ی پیش‌نمایش انجام نشد.
          </p>
        ) : !result ? (
          <Skeleton className="h-10 w-full md:w-1/2" />
        ) : (
          <>
            {/* Mobile shows the calculation as a single line. */}
            <p
              key={result.price_tokens}
              className="animate-in text-paragraph-sm font-bold text-accent-70 duration-300 fade-in-0 motion-reduce:animate-none md:hidden"
            >
              {tokens(result.subtotal_tokens)} ← حدود{' '}
              {percent(Math.round(result.discount_percent))} تخفیف ←{' '}
              {tokens(result.price_tokens)}
            </p>
            <dl className="hidden md:contents">
              {summary.map(([label, text], index) => (
                <div key={label}>
                  <dt className="text-caption text-neutral-70">{label}</dt>
                  {/* Only the final price is highlighted. */}
                  <dd
                    key={text}
                    className={cn(
                      'animate-in text-paragraph-sm font-bold text-primary-80 duration-300 fade-in-0 motion-reduce:animate-none',
                      index === summary.length - 1 && 'text-accent-70',
                    )}
                  >
                    {text}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </div>

      <ChangesConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        rows={rows}
        note="خریدهای قبلی تغییر نمی‌کنند؛ پیش‌فاکتورهای باز باید دوباره گرفته شوند."
        isSaving={save.isPending}
        onConfirm={() => {
          if (!isComplete<PremiumTariff>(value)) return;
          save.mutate(value, {
            onSuccess: () => {
              setDraft(null);
              setConfirmOpen(false);
            },
          });
        }}
      />
    </PricingSectionCard>
  );
}
