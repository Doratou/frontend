import { useState } from 'react';
import { Gift } from 'lucide-react';
import { formatNumber } from '@/utils/format';
import type { Allowances, PricingSettings } from '../api/contracts';
import { useSaveAllowances } from '../hooks/use-admin-pricing';
import {
  allowanceErrors,
  isComplete,
  isSameRecord,
  type ChangeRow,
  type Nullable,
} from '../utils';
import { ChangesConfirmDialog } from './ChangesConfirmDialog';
import { PricingNumberField } from './PricingNumberField';
import { PricingSectionCard } from './PricingSectionCard';

const FIELDS: { key: keyof Allowances; label: string; unit: string }[] = [
  {
    key: 'profile_reward_tokens',
    label: 'جایزه‌ی تکمیل پروفایل',
    unit: 'توکن',
  },
  { key: 'free_storage_mib', label: 'فضای رایگان هر اکیپ', unit: 'مگابایت' },
  {
    key: 'initial_hamyar_uses',
    label: 'درخواست رایگان همیار در هر خرید پریمیوم',
    unit: 'درخواست',
  },
];

export function AllowancesSection({ settings }: { settings: PricingSettings }) {
  const [draft, setDraft] = useState<Nullable<Allowances> | null>(null);
  const [rows, setRows] = useState<ChangeRow[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const save = useSaveAllowances();

  const value: Nullable<Allowances> = draft ?? settings.allowances;
  const errors = allowanceErrors(value);
  const dirty = draft !== null && !isSameRecord(draft, settings.allowances);

  // The preview endpoint has no allowances, so the diff is built locally.
  const openConfirm = () => {
    if (!isComplete<Allowances>(value)) return;
    setRows(
      FIELDS.filter(({ key }) => value[key] !== settings.allowances[key]).map(
        ({ key, label, unit }) => ({
          label,
          before: `${formatNumber(settings.allowances[key])} ${unit}`,
          after: `${formatNumber(value[key])} ${unit}`,
        }),
      ),
    );
    setConfirmOpen(true);
  };

  return (
    <PricingSectionCard
      title="هدیه و سهمیه‌ی رایگان"
      subtitle="مقدارهایی که بدون پرداخت به کاربران داده می‌شود"
      icon={Gift}
      dirty={dirty}
      saveDisabled={Object.keys(errors).length > 0}
      isSaving={false}
      onSave={openConfirm}
    >
      <div className="grid items-start gap-3 md:grid-cols-3">
        {FIELDS.map(({ key, label, unit }) => (
          <PricingNumberField
            key={key}
            label={label}
            unit={unit}
            value={value[key]}
            error={errors[key]}
            onChange={(next) => setDraft({ ...value, [key]: next })}
          />
        ))}
      </div>
      <ChangesConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        rows={rows}
        note="جایزه‌ها و سهمیه‌هایی که قبلاً داده شده‌اند تغییر نمی‌کنند."
        isSaving={save.isPending}
        onConfirm={() => {
          if (!isComplete<Allowances>(value)) return;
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
