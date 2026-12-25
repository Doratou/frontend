import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Tag } from 'lucide-react';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { DeleteIconButton } from '@/components/custom/delete-icon-button';
import { EmptyState } from '@/components/custom/empty-state';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { extractApiErrorCode } from '@/lib/api/error';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import type { PricingSettings } from '../api/contracts';
import { adminPricingKeys } from '../api/query-keys';
import {
  usePricingPreview,
  useSaveTokenPackages,
} from '../hooks/use-admin-pricing';
import {
  packageChangeRows,
  packagePrice,
  percent,
  toDraftPackages,
  tokens,
  toman,
  toPackageInputs,
  upsertPackage,
  type ChangeRow,
  type DraftPackage,
} from '../utils';
import { ChangesConfirmDialog } from './ChangesConfirmDialog';
import { PackageDialog } from './PackageDialog';
import { PricingSectionCard } from './PricingSectionCard';

interface PackagesDraft {
  /** Catalog revision the edits started from; used to detect conflicts. */
  version: number;
  items: DraftPackage[];
}

type ActiveDialog = { type: 'edit' | 'delete'; item: DraftPackage | null };

const BADGE =
  'inline-flex shrink-0 items-center rounded-lg border px-2.5 py-1 text-label-md';

function DiscountBadge({ value }: { value: number }) {
  if (value === 0) return null;
  return (
    <span
      className={cn(BADGE, 'border-success-50 bg-success-10 text-primary-80')}
    >
      {percent(value)} تخفیف
    </span>
  );
}

function PopularBadge() {
  return (
    <span
      className={cn(BADGE, 'border-accent-40 bg-accent-10 text-primary-80')}
    >
      پرطرفدار
    </span>
  );
}

export function PackagesSection({ settings }: { settings: PricingSettings }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<PackagesDraft | null>(null);
  const [dialog, setDialog] = useState<ActiveDialog>();
  const [dialogOpen, setDialogOpen] = useState(false);
  // Remounts the package form on every open so it starts from fresh values.
  const [dialogSession, setDialogSession] = useState(0);
  const [rows, setRows] = useState<ChangeRow[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const preview = usePricingPreview();
  const save = useSaveTokenPackages();

  const rate = settings.token_price_toman;
  const serverItems = toDraftPackages(settings.packages);
  const items = draft?.items ?? serverItems;
  const version = draft?.version ?? settings.packages_version;
  const dirty = draft !== null;

  const update = (nextItems: DraftPackage[]) => {
    const unchanged =
      JSON.stringify(toPackageInputs(nextItems)) ===
      JSON.stringify(toPackageInputs(serverItems));
    setDraft(unchanged ? null : { version, items: nextItems });
  };

  const openDialog = (
    type: ActiveDialog['type'],
    item: DraftPackage | null,
  ) => {
    setDialog({ type, item });
    setDialogSession((value) => value + 1);
    setDialogOpen(true);
  };

  const openConfirm = () => {
    preview.mutate(
      { packages: toPackageInputs(items) },
      {
        onSuccess: ({ before, after }) => {
          setRows(packageChangeRows(before.packages, after.packages));
          setConfirmOpen(true);
        },
      },
    );
  };

  const confirmSave = () => {
    save.mutate(
      { packages_version: version, packages: toPackageInputs(items) },
      {
        onSuccess: () => {
          setDraft(null);
          setConfirmOpen(false);
        },
        onError: (error) => {
          const code = extractApiErrorCode(error);
          if (
            code !== 'PRICING_CONFLICT' &&
            code !== 'PRICING_PACKAGE_NOT_FOUND'
          ) {
            return;
          }
          // The draft is stale, so drop it and reload the current catalog.
          setDraft(null);
          setConfirmOpen(false);
          void queryClient.invalidateQueries({
            queryKey: adminPricingKeys.settings(),
          });
        },
      },
    );
  };

  const activeSwitch = (item: DraftPackage) => (
    <Switch
      aria-label={`فعال بودن بسته‌ی ${tokens(item.token_amount)}`}
      checked={item.is_active}
      onCheckedChange={(checked) =>
        update(upsertPackage(items, { ...item, is_active: checked }))
      }
      className="data-checked:bg-primary-70"
    />
  );

  const rowActions = (item: DraftPackage) => (
    <div className="flex shrink-0 gap-2">
      <DeleteIconButton
        aria-label={`حذف بسته‌ی ${tokens(item.token_amount)}`}
        onClick={() => openDialog('delete', item)}
      />
      <Button
        size="icon-md"
        radius="md"
        variant="outline"
        className="size-8.5"
        aria-label={`ویرایش بسته‌ی ${tokens(item.token_amount)}`}
        onClick={() => openDialog('edit', item)}
      >
        <Pencil aria-hidden="true" className="size-4!" />
      </Button>
    </div>
  );

  const priceOf = (item: DraftPackage) =>
    packagePrice(rate, item.token_amount, item.discount_percent);

  return (
    <PricingSectionCard
      title="بسته‌های توکن"
      subtitle="نمایش در کیف پول · قیمت هر بسته خودکار از تعداد، نرخ و تخفیف محاسبه می‌شود"
      icon={Tag}
      action={
        <Button
          size="lg"
          variant="outline"
          startIcon={<Plus />}
          onClick={() => openDialog('edit', null)}
          className="text-button-sm"
        >
          افزودن بسته
        </Button>
      }
      dirty={dirty}
      isSaving={preview.isPending}
      onSave={openConfirm}
    >
      {items.length === 0 ? (
        <EmptyState
          title="هنوز بسته‌ای ساخته نشده"
          description="با دکمه‌ی «افزودن بسته» اولین بسته‌ی توکن را بسازید."
          icon={<Tag />}
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-primary-20/75 bg-white md:block">
            <table className="w-full text-start">
              <thead className="border-b border-primary-20/70 bg-primary-10/60 text-caption text-primary-70">
                <tr>
                  {['بسته', 'تخفیف', 'قیمت (تومان)', 'فعال', 'عملیات'].map(
                    (heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className="px-4 py-3 text-start font-bold"
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-20/45 text-paragraph-sm text-primary-80">
                {items.map((item) => (
                  <tr
                    key={item.key}
                    className="animate-in fade-in-0 transition-colors duration-300 hover:bg-primary-10/30 motion-reduce:animate-none"
                  >
                    <td className="w-full px-4 py-2.5">
                      <span className="flex items-center gap-2">
                        {tokens(item.token_amount)}
                        {item.is_popular && <PopularBadge />}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <DiscountBadge value={item.discount_percent} />
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      {formatNumber(priceOf(item))}
                    </td>
                    <td className="px-4 py-2.5">{activeSwitch(item)}</td>
                    <td className="px-4 py-2.5">{rowActions(item)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="flex flex-col gap-3 md:hidden">
            {items.map((item) => (
              <li
                key={item.key}
                className="flex animate-in flex-col gap-3 rounded-2xl border border-primary-20/75 bg-white p-3 shadow-[0_2px_8px_-3px_rgba(35,31,94,0.06)] duration-300 fade-in-0 motion-reduce:animate-none"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 flex-wrap items-center gap-2 text-paragraph-sm font-bold text-primary-80">
                    {tokens(item.token_amount)}
                    {item.is_popular && <PopularBadge />}
                  </span>
                  {rowActions(item)}
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 flex-wrap items-center gap-2 text-caption font-bold text-primary-80">
                    {toman(priceOf(item))}
                    <DiscountBadge value={item.discount_percent} />
                  </span>
                  {activeSwitch(item)}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {dialog?.type === 'edit' && (
        <PackageDialog
          key={dialogSession}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          item={dialog.item}
          packages={items}
          rate={rate}
          onSubmit={(next) => update(upsertPackage(items, next))}
        />
      )}
      {dialog?.type === 'delete' && dialog.item && (
        <ConfirmDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          tone="danger"
          title={`حذف بسته‌ی ${formatNumber(dialog.item.token_amount)} توکنی؟`}
          description={`بسته با ${percent(dialog.item.discount_percent)} تخفیف و قیمت ${toman(priceOf(dialog.item))} پس از ذخیره‌ی تغییرات از کیف پول برداشته می‌شود. خریدهای قبلی تغییر نمی‌کنند.`}
          confirmLabel="حذف بسته"
          onConfirm={() => {
            update(items.filter((p) => p.key !== dialog.item?.key));
            setDialogOpen(false);
          }}
        />
      )}
      <ChangesConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        rows={rows}
        note="خریدهای قبلی تغییر نمی‌کنند."
        isSaving={save.isPending}
        onConfirm={confirmSave}
      />
    </PricingSectionCard>
  );
}
