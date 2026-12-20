import { useState } from 'react';
import { CalendarCheck, CalendarDays, Cloud, Info } from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { PersianDatePicker } from '@/components/custom/persian-picker';
import { cn } from '@/lib/utils';
import {
  formatJalaliTriggerDate,
  formatPersianDecimal,
  MAX_FORECAST_DAYS,
} from '../utils';
import { toPersianDigits } from '@/utils/format';
import type { WeatherLocation } from '../types';

function ForecastDateField({
  label,
  value,
  error,
  min,
  max,
  onValueChange,
}: {
  label: string;
  value: string | null;
  error: string;
  min: string;
  max: string;
  onValueChange: (value: string | null) => void;
}) {
  return (
    <div className="flex flex-col">
      <span className="mb-2 block text-button-sm font-medium text-foreground">
        {label} <span className="text-danger-40">*</span>
      </span>
      <PersianDatePicker
        label=""
        value={value}
        error={error}
        onValueChange={onValueChange}
        min={min}
        max={max}
        renderTrigger={({ value: selectedValue }) => (
          <button
            type="button"
            aria-label={label}
            className={cn(
              'flex h-10 w-full items-center gap-2 rounded-lg border bg-white px-3 text-start text-caption transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-20',
              error
                ? 'border-danger-40 text-danger-50'
                : selectedValue
                  ? 'border-primary-60/75 font-medium text-foreground'
                  : 'border-neutral-20 text-neutral-50 hover:border-neutral-30',
            )}
          >
            <CalendarDays
              className={cn(
                'size-4 shrink-0',
                error
                  ? 'text-danger-40'
                  : selectedValue
                    ? 'text-primary-60'
                    : 'text-neutral-50',
              )}
            />
            <span className="truncate">
              {selectedValue
                ? formatJalaliTriggerDate(selectedValue)
                : 'انتخاب تاریخ'}
            </span>
          </button>
        )}
      />
    </div>
  );
}

interface ForecastParamsCardProps {
  location: WeatherLocation | null;
  startDate: string | null;
  endDate: string | null;
  minDateApi: string;
  maxDateApi: string;
  isLoading?: boolean;
  onStartDateChange: (value: string | null) => void;
  onEndDateChange: (value: string | null) => void;
  onSubmit: () => void;
}

export function ForecastParamsCard({
  location,
  startDate,
  endDate,
  minDateApi,
  maxDateApi,
  isLoading = false,
  onStartDateChange,
  onEndDateChange,
  onSubmit,
}: ForecastParamsCardProps) {
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  const locationError =
    hasAttemptedSubmit && !location ? 'انتخاب موقعیت الزامی است.' : '';
  const startDateError =
    hasAttemptedSubmit && !startDate ? 'انتخاب تاریخ شروع الزامی است.' : '';
  const endDateError =
    hasAttemptedSubmit && !endDate ? 'انتخاب تاریخ پایان الزامی است.' : '';

  const handleSubmit = () => {
    if (!location || !startDate || !endDate) {
      setHasAttemptedSubmit(true);
      return;
    }
    setHasAttemptedSubmit(false);
    onSubmit();
  };

  return (
    <section
      aria-label="مشخصات پیش‌بینی"
      className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-20 bg-white p-4"
    >
      <div className="flex flex-col gap-4">
        {/* Card Header */}
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-10 text-primary-70"
          >
            <CalendarCheck className="size-4.5" />
          </span>
          <h2 className="text-heading-6 text-primary-80">مشخصات پیش‌بینی</h2>
        </div>

        {/* Selected Location Summary */}
        <div className="flex flex-col">
          <div
            className={cn(
              'flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors',
              locationError
                ? 'border-danger-40 bg-danger-10/40'
                : location
                  ? 'border-secondary-60/40 bg-secondary-10/45'
                  : 'border-neutral-20 bg-neutral-10/60',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'grid size-9 shrink-0 place-items-center rounded-lg',
                locationError
                  ? 'bg-danger-20/60 text-danger-50'
                  : location
                    ? 'bg-secondary-20/70 text-secondary-70'
                    : 'bg-neutral-20/70 text-neutral-60',
              )}
            >
              <Cloud className="size-4.5" />
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="text-label-md text-neutral-50">
                موقعیت انتخاب‌شده <span className="text-danger-40">*</span>
              </span>
              {location ? (
                <span className="truncate text-paragraph-sm font-bold text-foreground">
                  {location.name}{' '}
                  <span className="font-medium text-neutral-60" dir="ltr">
                    {formatPersianDecimal(location.latitude, 2)} ,{' '}
                    {formatPersianDecimal(location.longitude, 2)}
                  </span>
                </span>
              ) : (
                <span className="truncate text-paragraph-sm font-medium text-neutral-60">
                  هنوز موقعیتی انتخاب نشده
                </span>
              )}
            </div>
          </div>
          {locationError && (
            <p role="alert" className="mt-1 text-caption text-destructive">
              {locationError}
            </p>
          )}
        </div>

        {/* Date Range Pickers */}
        <div className="grid grid-cols-2 gap-3">
          <ForecastDateField
            label="تاریخ شروع"
            value={startDate}
            error={startDateError}
            min={minDateApi}
            max={maxDateApi}
            onValueChange={onStartDateChange}
          />
          <ForecastDateField
            label="تاریخ پایان"
            value={endDate}
            error={endDateError}
            min={startDate ?? minDateApi}
            max={maxDateApi}
            onValueChange={onEndDateChange}
          />
        </div>

        {/* Max-day Info Banner */}
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-xl border border-accent-30/60 bg-accent-10/70 px-3 py-2.5 text-caption leading-relaxed text-accent-80"
        >
          <Info className="mt-0.5 size-4 shrink-0 text-accent-60" />
          <p>
            پیش‌بینی فقط برای امروز تا {toPersianDigits(MAX_FORECAST_DAYS)} روز
            آینده امکان‌پذیر است و بازه‌ی انتخابی نباید از این محدوده بیرون
            بزند.
          </p>
        </div>
      </div>

      {/* Submit Button */}
      <LoadingButton
        type="button"
        size="lg"
        tone="secondary"
        radius="lg"
        isLoading={isLoading}
        loadingText="در حال دریافت پیش‌بینی..."
        onClick={handleSubmit}
        className="w-full bg-secondary-70 text-white hover:bg-secondary-80"
      >
        دریافت پیش‌بینی
      </LoadingButton>
    </section>
  );
}
