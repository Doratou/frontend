import { useState } from 'react';
import { Database } from 'lucide-react';
import { formatPersianLongDate } from '@/lib/persian-date';
import type { PricingSettings } from '../api/contracts';
import {
  usePricingPreview,
  useSaveTokenPrice,
} from '../hooks/use-admin-pricing';
import { packageChangeRows, toman, type ChangeRow } from '../utils';
import { ChangesConfirmDialog } from './ChangesConfirmDialog';
import { PricingNumberField } from './PricingNumberField';
import { PricingSectionCard } from './PricingSectionCard';

export function BaseRateSection({ settings }: { settings: PricingSettings }) {
  // undefined means "untouched", so server updates keep flowing into the field.
  const [draft, setDraft] = useState<number | null>();
  const [rows, setRows] = useState<ChangeRow[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const preview = usePricingPreview();
  const save = useSaveTokenPrice();

  const price = draft === undefined ? settings.token_price_toman : draft;
  const dirty = price !== settings.token_price_toman;
  const error =
    price === null || price <= 0 ? 'قیمت هر توکن را وارد کنید.' : undefined;

  const openConfirm = () => {
    if (price === null) return;
    preview.mutate(
      { price_toman: price },
      {
        onSuccess: ({ before, after }) => {
          setRows([
            {
              label: 'قیمت هر توکن',
              before: toman(before.token_price_toman),
              after: toman(after.token_price_toman),
            },
            ...packageChangeRows(before.packages, after.packages),
          ]);
          setConfirmOpen(true);
        },
      },
    );
  };

  return (
    <PricingSectionCard
      title="نرخ پایه"
      subtitle="قیمت فروش هر توکن در کیف پول"
      icon={Database}
      dirty={dirty}
      saveDisabled={Boolean(error)}
      isSaving={preview.isPending}
      onSave={openConfirm}
    >
      <div className="grid gap-3 md:grid-cols-[1fr_2fr]">
        <PricingNumberField
          label="قیمت هر توکن"
          unit="تومان"
          value={price}
          onChange={setDraft}
          error={dirty ? error : undefined}
        />
        <dl className="flex gap-1 rounded-2xl bg-primary-10 px-4 py-3 md:flex-col md:justify-center">
          <dt className="text-caption text-neutral-60">
            تاریخ آخرین تغییر<span className="md:hidden">:</span>
          </dt>
          <dd className="text-caption font-bold text-primary-80 md:text-paragraph-sm">
            {formatPersianLongDate(settings.price_updated_at)}
          </dd>
        </dl>
      </div>
      <ChangesConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        rows={rows}
        note="خریدهای قبلی تغییر نمی‌کنند."
        isSaving={save.isPending}
        onConfirm={() => {
          if (price === null) return;
          save.mutate(price, {
            onSuccess: () => {
              setDraft(undefined);
              setConfirmOpen(false);
            },
          });
        }}
      />
    </PricingSectionCard>
  );
}
