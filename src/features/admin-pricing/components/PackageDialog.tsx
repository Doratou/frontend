import { useState, type ReactNode } from 'react';
import { Check, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { formatNumber } from '@/utils/format';
import {
  breaksPriceOrder,
  packagePrice,
  percent,
  toman,
  tokens,
  type DraftPackage,
} from '../utils';
import { PricingDialog } from './PricingDialog';
import { PricingNumberField } from './PricingNumberField';

interface PackageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** null creates a new package. */
  item: DraftPackage | null;
  packages: DraftPackage[];
  rate: number;
  onSubmit: (item: DraftPackage) => void;
}

function SwitchRow({
  title,
  description,
  checked,
  disabled,
  onCheckedChange,
}: {
  title: string;
  description: ReactNode;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex shrink-0 cursor-pointer items-center justify-between gap-3 rounded-2xl border border-primary-20 p-4">
      <span className="flex flex-col">
        <span className="text-paragraph-sm font-bold text-primary-80">
          {title}
        </span>
        <span className="text-caption text-neutral-60">{description}</span>
      </span>
      <Switch
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
        className="data-checked:bg-primary-70"
      />
    </label>
  );
}

export function PackageDialog({
  open,
  onOpenChange,
  item,
  packages,
  rate,
  onSubmit,
}: PackageDialogProps) {
  const [key] = useState(() => item?.key ?? `new-${Date.now()}`);
  const [quantity, setQuantity] = useState(item?.token_amount ?? null);
  const [discount, setDiscount] = useState<number | null>(
    item ? item.discount_percent : 0,
  );
  const [isPopular, setPopular] = useState(item?.is_popular ?? false);
  const [isActive, setActive] = useState(item?.is_active ?? true);
  const [submitted, setSubmitted] = useState(false);

  let quantityError: string | undefined;
  if (quantity === null || quantity < 1 || quantity > 1000) {
    quantityError = 'تعداد باید بین ۱ تا ۱٬۰۰۰ باشد.';
  } else if (
    packages.some((p) => p.key !== key && p.token_amount === quantity)
  ) {
    quantityError = 'بسته‌ای با این تعداد وجود دارد.';
  }

  const discountValue = discount ?? 0;
  let discountError: string | undefined;
  if (discountValue > 99) discountError = 'تخفیف باید بین ۰ تا ۹۹٪ باشد.';

  const next: DraftPackage | null =
    quantity === null || quantityError || discountError
      ? null
      : {
          key,
          id: item?.id,
          token_amount: quantity,
          discount_percent: discountValue,
          is_popular: isPopular && isActive,
          is_active: isActive,
        };
  if (next && breaksPriceOrder(rate, packages, next)) {
    discountError = 'با این تنظیم، خرید بزرگ‌تر ارزان‌تر می‌شود.';
  }

  const price = next
    ? packagePrice(rate, next.token_amount, next.discount_percent)
    : null;

  return (
    <PricingDialog
      open={open}
      onOpenChange={onOpenChange}
      icon={<Tag className="size-6" />}
      title={item ? 'ویرایش بسته‌ی توکن' : 'افزودن بسته‌ی توکن'}
      description="تعداد و درصد تخفیف را وارد کنید؛ قیمت خودکار محاسبه می‌شود."
      footer={
        <Button
          size="lg"
          startIcon={<Check />}
          onClick={() => {
            setSubmitted(true);
            if (!next || discountError) return;
            onSubmit(next);
            onOpenChange(false);
          }}
          className="md:flex-1"
        >
          ذخیره‌ی بسته
        </Button>
      }
    >
      <PricingNumberField
        label="تعداد توکن"
        unit="توکن"
        value={quantity}
        onChange={setQuantity}
        error={submitted || quantity !== null ? quantityError : undefined}
      />
      <PricingNumberField
        label="درصد تخفیف"
        unit="٪"
        value={discount}
        onChange={setDiscount}
        error={discountError}
      />
      <SwitchRow
        title="بسته‌ی پرطرفدار"
        description="فقط یک بسته می‌تواند پرطرفدار باشد؛ نشان از بسته‌ی قبلی برداشته می‌شود."
        checked={isPopular && isActive}
        disabled={!isActive}
        onCheckedChange={setPopular}
      />
      <SwitchRow
        title="فعال در کیف پول"
        description="بسته‌ی غیرفعال به کاربران نمایش داده نمی‌شود."
        checked={isActive}
        onCheckedChange={setActive}
      />
      {next && price !== null && (
        <div className="shrink-0 rounded-2xl border border-primary-20 bg-primary-10 p-4">
          <p className="text-caption text-neutral-70">پیش‌نمایش قیمت</p>
          <p className="text-heading-4 text-primary-80">{toman(price)}</p>
          <p className="text-caption text-neutral-60">
            {tokens(next.token_amount)} × {toman(rate)} با{' '}
            {percent(next.discount_percent)} تخفیف · هر توکن{' '}
            {formatNumber(Math.round(price / next.token_amount))} تومان
          </p>
        </div>
      )}
    </PricingDialog>
  );
}
