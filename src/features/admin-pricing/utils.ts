import { formatNumber } from '@/utils/format';
import type {
  Allowances,
  PackageInput,
  PremiumSample,
  PremiumTariff,
  PricingPackage,
} from './api/contracts';

export const DEFAULT_PREMIUM_SAMPLE: PremiumSample = {
  member_count: 10,
  days: 4,
  extra_storage_mib: 200,
};

export const PRICING_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  PRICING_INVALID: 'مقادیر قیمت‌گذاری یا بسته‌ها معتبر نیست.',
  PRICING_CONFLICT:
    'بسته‌ها در جای دیگری تغییر کرده‌اند. اطلاعات تازه بارگذاری شد.',
  PRICING_PACKAGE_NOT_FOUND: 'یکی از بسته‌ها دیگر وجود ندارد.',
  PREMIUM_INVALID_SELECTION: 'مقادیر واردشده خارج از بازه‌ی قابل محاسبه است.',
  FORBIDDEN_ROLE: 'این بخش فقط برای ادمین در دسترس است.',
  RATE_LIMIT_EXCEEDED: 'تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.',
};

export interface DraftPackage extends PackageInput {
  /** Stable React key; new packages have no server id yet. */
  key: string;
}

/** A form value that may be temporarily empty while the user is typing. */
export type Nullable<T> = { [K in keyof T]: T[K] | null };

export interface ChangeRow {
  label: string;
  before: string;
  after: string;
}

export const toman = (value: number) => `${formatNumber(value)} تومان`;
export const tokens = (value: number) => `${formatNumber(value)} توکن`;
export const percent = (value: number) => `${formatNumber(value)}٪`;

/** Same formula as the backend: ceil(rate * quantity * (100 - discount) / 100). */
export function packagePrice(
  rate: number,
  quantity: number,
  discount: number,
): number {
  return Math.ceil((rate * quantity * (100 - discount)) / 100);
}

export function toDraftPackages(packages: PricingPackage[]): DraftPackage[] {
  return packages.map((item) => ({
    key: item.id,
    id: item.id,
    token_amount: item.token_amount,
    discount_percent: item.discount_percent,
    is_popular: item.is_popular,
    is_active: item.is_active,
  }));
}

export function toPackageInputs(drafts: DraftPackage[]): PackageInput[] {
  return drafts.map((item) => ({
    ...(item.id ? { id: item.id } : {}),
    token_amount: item.token_amount,
    discount_percent: item.discount_percent,
    is_popular: item.is_popular,
    is_active: item.is_active,
  }));
}

/** Replaces or appends a package, keeping at most one popular active package. */
export function upsertPackage(
  drafts: DraftPackage[],
  next: DraftPackage,
): DraftPackage[] {
  const item = { ...next, is_popular: next.is_popular && next.is_active };
  const exists = drafts.some((draft) => draft.key === item.key);
  const merged = exists
    ? drafts.map((draft) => (draft.key === item.key ? item : draft))
    : [...drafts, item];
  return merged
    .map((draft) =>
      item.is_popular && draft.key !== item.key
        ? { ...draft, is_popular: false }
        : draft,
    )
    .sort((a, b) => a.token_amount - b.token_amount);
}

/** True when the edited active package makes a bigger purchase cheaper than a smaller one. */
export function breaksPriceOrder(
  rate: number,
  drafts: DraftPackage[],
  next: DraftPackage,
): boolean {
  if (!next.is_active) return false;
  const price = packagePrice(rate, next.token_amount, next.discount_percent);
  return drafts.some((other) => {
    if (other.key === next.key || !other.is_active) return false;
    const otherPrice = packagePrice(
      rate,
      other.token_amount,
      other.discount_percent,
    );
    return other.token_amount < next.token_amount
      ? price < otherPrice
      : price > otherPrice;
  });
}

export function isSameRecord<T extends object>(a: T, b: T): boolean {
  return (Object.keys(a) as (keyof T)[]).every((key) => a[key] === b[key]);
}

export function isComplete<T extends object>(
  value: Nullable<T>,
): value is Nullable<T> & T {
  return Object.values(value).every((field) => field !== null);
}

export function premiumErrors(
  value: Nullable<PremiumTariff>,
): Partial<Record<keyof PremiumTariff, string>> {
  const errors: Partial<Record<keyof PremiumTariff, string>> = {};
  for (const key of Object.keys(value) as (keyof PremiumTariff)[]) {
    if (value[key] === null) errors[key] = 'این مقدار را وارد کنید.';
  }
  const positive = [
    'base_tokens',
    'seat_day_tokens',
    'storage_step_tokens',
    'hamyar_tokens',
  ] as const;
  for (const key of positive) {
    if (value[key] === 0) errors[key] = 'مقدار باید بیشتر از صفر باشد.';
  }
  const { discount_start_tokens: start, discount_full_at_tokens: full } = value;
  if (start !== null && full !== null && full <= start) {
    errors.discount_full_at_tokens = 'باید بیشتر از شروع تخفیف باشد.';
  }
  if ((value.max_discount_percent ?? 0) > 99) {
    errors.max_discount_percent = 'حداکثر ۹۹٪ مجاز است.';
  }
  return errors;
}

export function allowanceErrors(
  value: Nullable<Allowances>,
): Partial<Record<keyof Allowances, string>> {
  const errors: Partial<Record<keyof Allowances, string>> = {};
  for (const key of Object.keys(value) as (keyof Allowances)[]) {
    if (value[key] === null) errors[key] = 'این مقدار را وارد کنید.';
  }
  if (value.profile_reward_tokens === 0) {
    errors.profile_reward_tokens = 'مقدار باید بیشتر از صفر باشد.';
  }
  return errors;
}

/** Rows for the confirmation dialog, built from the preview catalogs. */
export function packageChangeRows(
  before: PricingPackage[],
  after: PricingPackage[],
): ChangeRow[] {
  const rows: ChangeRow[] = [];
  const name = (item: PricingPackage) =>
    `بسته‌ی ${formatNumber(item.token_amount)} توکنی`;
  const status = (value: boolean) => (value ? 'فعال' : 'غیرفعال');
  const popular = (value: boolean) => (value ? 'پرطرفدار' : 'عادی');

  for (const next of after) {
    const prev = before.find((item) => item.id === next.id);
    if (!prev) {
      rows.push({
        label: name(next),
        before: 'جدید',
        after: toman(next.amount_toman),
      });
      continue;
    }
    if (prev.token_amount !== next.token_amount) {
      rows.push({
        label: 'تعداد توکن بسته',
        before: tokens(prev.token_amount),
        after: tokens(next.token_amount),
      });
    }
    if (prev.amount_toman !== next.amount_toman) {
      rows.push({
        label: `قیمت ${name(next)}`,
        before: toman(prev.amount_toman),
        after: toman(next.amount_toman),
      });
    }
    if (prev.discount_percent !== next.discount_percent) {
      rows.push({
        label: `تخفیف ${name(next)}`,
        before: percent(prev.discount_percent),
        after: percent(next.discount_percent),
      });
    }
    if (prev.is_active !== next.is_active) {
      rows.push({
        label: `وضعیت ${name(next)}`,
        before: status(prev.is_active),
        after: status(next.is_active),
      });
    }
    if (prev.is_popular !== next.is_popular) {
      rows.push({
        label: `نشان ${name(next)}`,
        before: popular(prev.is_popular),
        after: popular(next.is_popular),
      });
    }
  }

  for (const prev of before) {
    if (!after.some((item) => item.id === prev.id)) {
      rows.push({
        label: name(prev),
        before: toman(prev.amount_toman),
        after: 'حذف می‌شود',
      });
    }
  }
  return rows;
}
