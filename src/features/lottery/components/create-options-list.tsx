import { Copy } from 'lucide-react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { DeleteIconButton } from '@/components/custom/delete-icon-button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { LOTTERY_WEIGHT_TOTAL } from '@/features/lottery/config';
import { summarizeWeights } from '@/features/lottery/utils';
import { OptionAvatar } from '@/features/lottery/components/option-avatar';
import type { CreateLotteryFormValues } from '@/features/lottery/schemas';
import type { LotteryMember, LotteryMode } from '@/features/lottery/types';

export interface OptionRow {
  // Stable React key from useFieldArray.
  key: string;
  index: number;
  label: string;
  member: LotteryMember | null;
}

interface CreateOptionsListProps {
  mode: LotteryMode;
  rows: OptionRow[];
  // Current weights in list order. The last one is ignored in weighted mode:
  // it is calculated from the others.
  weights: number[];
  register: UseFormRegister<CreateLotteryFormValues>;
  errors: FieldErrors<CreateLotteryFormValues>;
  onRemove: (index: number) => void;
}

export function CreateOptionsList({
  mode,
  rows,
  weights,
  register,
  errors,
  onRemove,
}: CreateOptionsListProps) {
  const isWeighted = mode === 'weighted';
  const lastIndex = rows.length - 1;
  const { lastWeight, total, totalIsValid } = summarizeWeights(
    weights,
    rows.length,
    isWeighted,
  );
  const allWeightsPositive =
    rows.length > 0 &&
    weights.every((w, index) =>
      index === lastIndex ? lastWeight > 0 : Number.isFinite(w) && w > 0,
    );
  const isTotalBadgeValid = totalIsValid && allWeightsPositive;
  const listError = errors.options?.message ?? errors.options?.root?.message;

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <h3 className="text-neutral-90 text-[13px] font-bold md:text-heading-mobile-6">
            گزینه‌های انتخاب شده
          </h3>
          <span className="text-xs text-neutral-60 md:text-caption">
            ({formatNumber(rows.length)} گزینه)
          </span>
        </div>
        {isWeighted && rows.length > 0 && (
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
              isTotalBadgeValid
                ? 'border-success/40 bg-success/10 text-success'
                : 'border-destructive/40 bg-destructive/10 text-destructive',
            )}
          >
            مجموع شانس: {formatNumber(total)}٪
          </span>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-20 bg-neutral-10/35 px-4 py-6 text-center">
          <Copy className="size-6 text-neutral-40" aria-hidden="true" />
          <p className="text-[13px] text-neutral-60">
            هنوز گزینه‌ای انتخاب نشده است
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {rows.map((row) => {
            const rowError = errors.options?.[row.index]?.weight?.message;
            // In weighted mode the last row is calculated, never typed.
            const isAuto = isWeighted && row.index === lastIndex;
            return (
              <li key={row.key} className="flex flex-col gap-1">
                <div className="flex items-center gap-2.5 rounded-xl border border-neutral-20 bg-background p-2.5">
                  {row.member && (
                    <OptionAvatar
                      member={row.member}
                      size="xs"
                      className="size-6.5 text-[11px] md:size-6 md:text-caption"
                    />
                  )}
                  <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-primary-80 md:text-paragraph-sm">
                    {row.label}
                  </span>
                  {isWeighted && (
                    <div className="relative w-22 shrink-0 md:w-24">
                      {isAuto ? (
                        <Input
                          readOnly
                          type="number"
                          value={lastWeight}
                          title="باقی‌مانده‌ی درصد گزینه‌های دیگر"
                          aria-label={`درصد ${row.label} (محاسبه‌ی خودکار)`}
                          aria-invalid={rowError ? true : undefined}
                          className="bg-muted ps-2 pe-6 text-center text-muted-foreground md:h-9 md:pe-7 md:text-[13px]"
                        />
                      ) : (
                        <Input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={LOTTERY_WEIGHT_TOTAL}
                          step={1}
                          aria-label={`درصد ${row.label}`}
                          aria-invalid={rowError ? true : undefined}
                          className="ps-2 pe-6 text-center md:h-9 md:pe-7 md:text-[13px]"
                          {...register(`options.${row.index}.weight`, {
                            valueAsNumber: true,
                          })}
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 inset-e-2.5 grid place-items-center text-xs text-muted-foreground md:inset-e-3 md:text-caption"
                      >
                        ٪
                      </span>
                    </div>
                  )}
                  <DeleteIconButton
                    aria-label={`حذف ${row.label}`}
                    className="size-9"
                    onClick={() => onRemove(row.index)}
                  />
                </div>
                {rowError && (
                  <p role="alert" className="text-xs text-destructive">
                    {rowError}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {listError && (
        <p role="alert" className="text-xs text-destructive">
          {listError}
        </p>
      )}
    </div>
  );
}
