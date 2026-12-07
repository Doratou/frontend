import { useMemo, useState } from 'react';
import axios from 'axios';
import {
  ArrowLeft,
  CalendarCheck,
  CalendarDays,
  Check,
  CheckSquare,
  Cloud,
  Info,
  Sparkles,
} from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { PersianDatePicker } from '@/components/custom/persian-picker';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import {
  ApiError,
  extractApiErrorCode,
  getApiErrorMessage,
} from '@/lib/api/error';
import { cn } from '@/lib/utils';
import { toEnglishDigits, toPersianDigits } from '@/utils/format';
import {
  TRIP_ACCOMMODATION_LABELS,
  TRIP_ACCOMMODATION_OPTIONS,
  TRIP_ACTIVITY_OPTIONS,
  TRIP_COMPANION_OPTIONS,
  TRIP_MEAL_OPTIONS,
  TRIP_TIME_OPTIONS,
  TRIP_TRANSPORT_OPTIONS,
  TRIP_TYPE_LABELS,
  TRIP_TYPE_OPTIONS,
} from '../constants';
import { useCreateTripSuggestion } from '../hooks/use-trip-suggestions';
import type {
  CreateTripSuggestionPayload,
  TripAccommodation,
  TripActivity,
  TripCompanion,
  TripMealPlan,
  TripTimeOfDay,
  TripTransport,
  TripType,
  WeatherLocation,
} from '../types';
import { formatJalaliTriggerDate, getForecastBounds } from '../utils';
import { WeatherMapPicker } from './weather-map-picker';

interface CreateSuggestionViewProps {
  groupId: string;
  cities: WeatherLocation[];
  hasActiveSuggestion?: boolean;
  onBackToOverview: () => void;
  onSuggestionSubmitted?: (suggestionId: number) => void;
  onConflictInProgress?: () => void;
}

interface SubmittedSummary {
  cityName: string;
  peopleCount: number;
  startDate: string;
  endDate: string;
  tripType?: TripType;
  accommodation?: TripAccommodation;
  submittedAt: string;
}

function SelectChip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'rounded-lg border px-3 py-1.5 text-caption font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-secondary-60/40',
        selected
          ? 'border-secondary-70 bg-secondary-70 text-white'
          : 'border-secondary-20 bg-white text-secondary-80 hover:border-secondary-60/50 hover:bg-secondary-10/50',
      )}
    >
      {children}
    </button>
  );
}

export function CreateSuggestionView({
  groupId,
  cities,
  hasActiveSuggestion = false,
  onBackToOverview,
  onSuggestionSubmitted,
  onConflictInProgress,
}: CreateSuggestionViewProps) {
  const { minDateApi, maxDateApi } = useMemo(() => getForecastBounds(), []);
  const createMutation = useCreateTripSuggestion(groupId);

  const [cityName, setCityName] = useState('');
  const [location, setLocation] = useState<WeatherLocation | null>(null);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [peopleCountText, setPeopleCountText] = useState('4');

  const [tripType, setTripType] = useState<TripType | undefined>(undefined);
  const [timeOfDay, setTimeOfDay] = useState<TripTimeOfDay | undefined>(
    undefined,
  );
  const [transport, setTransport] = useState<TripTransport | undefined>(
    undefined,
  );
  const [accommodation, setAccommodation] = useState<
    TripAccommodation | undefined
  >(undefined);
  const [mealPlan, setMealPlan] = useState<TripMealPlan | undefined>(undefined);
  const [companions, setCompanions] = useState<TripCompanion[]>([]);
  const [activities, setActivities] = useState<TripActivity[]>([]);
  const [notes, setNotes] = useState('');

  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedSummary | null>(null);

  const parsedPeopleCount = Number(toEnglishDigits(peopleCountText.trim()));
  const isPeopleCountValid =
    Number.isInteger(parsedPeopleCount) &&
    parsedPeopleCount >= 1 &&
    parsedPeopleCount <= 100;

  const trimmedCity = cityName.trim();
  const isCityFormatValid =
    trimmedCity.length > 0 &&
    trimmedCity.length <= 60 &&
    /^[\p{L}\p{M}\s\u200c\-'.]+$/u.test(trimmedCity);

  const cityError = hasAttemptedSubmit
    ? !trimmedCity
      ? 'وارد کردن نام شهر مقصد الزامی است.'
      : trimmedCity.length > 60
        ? 'نام شهر مقصد نباید بیشتر از ۶۰ کاراکتر باشد.'
        : !isCityFormatValid
          ? 'نام شهر فقط می‌تواند شامل حروف، فاصله، نیم‌فاصله، خط تیره، آپاستروف و نقطه باشد.'
          : ''
    : '';
  const locationError =
    hasAttemptedSubmit && !location
      ? 'انتخاب موقعیت مقصد روی نقشه الزامی است.'
      : '';
  const startDateError =
    hasAttemptedSubmit && !startDate ? 'انتخاب تاریخ شروع الزامی است.' : '';
  const endDateError =
    hasAttemptedSubmit && !endDate ? 'انتخاب تاریخ پایان الزامی است.' : '';
  const peopleError =
    hasAttemptedSubmit && !isPeopleCountValid
      ? 'تعداد نفرات باید عددی بین ۱ تا ۱۰۰ باشد.'
      : '';

  const handleQuickCitySelect = (city: WeatherLocation) => {
    setCityName(city.name);
    setLocation(city);
  };

  const handleMapSelect = (picked: WeatherLocation) => {
    setLocation(picked);
    if (picked.name && picked.name !== 'موقعیت انتخابی') {
      setCityName(picked.name);
      return;
    }
    setCityName((prev) => {
      const trimmed = prev.trim();
      const wasPresetCity = cities.some((c) => c.name === trimmed);
      return wasPresetCity ? '' : prev;
    });
  };

  const handleStartDateChange = (nextStart: string | null) => {
    setStartDate(nextStart);
    if (nextStart && endDate && endDate < nextStart) {
      setEndDate(nextStart);
    }
  };

  const toggleCompanion = (value: TripCompanion) => {
    setCompanions((prev) => {
      if (value === 'none') {
        return prev.includes('none') ? [] : ['none'];
      }
      const withoutNone = prev.filter((item) => item !== 'none');
      if (withoutNone.includes(value)) {
        return withoutNone.filter((item) => item !== value);
      }
      if (withoutNone.length >= 6) return withoutNone;
      return [...withoutNone, value];
    });
  };

  const toggleActivity = (value: TripActivity) => {
    setActivities((prev) => {
      if (prev.includes(value)) {
        return prev.filter((item) => item !== value);
      }
      if (prev.length >= 12) return prev;
      return [...prev, value];
    });
  };

  const handleSubmit = () => {
    const freshBounds = getForecastBounds();
    const isStartInWindow =
      Boolean(startDate) &&
      startDate! >= freshBounds.minDateApi &&
      startDate! <= freshBounds.maxDateApi;
    const isEndInWindow =
      Boolean(endDate) &&
      Boolean(startDate) &&
      endDate! >= startDate! &&
      endDate! <= freshBounds.maxDateApi;

    if (
      !isCityFormatValid ||
      !location ||
      !startDate ||
      !endDate ||
      !isStartInWindow ||
      !isEndInWindow ||
      !isPeopleCountValid
    ) {
      setHasAttemptedSubmit(true);
      const firstError = !trimmedCity
        ? 'لطفاً نام شهر مقصد را وارد کنید.'
        : trimmedCity.length > 60
          ? 'نام شهر مقصد نباید بیشتر از ۶۰ کاراکتر باشد.'
          : !isCityFormatValid
            ? 'نام شهر فقط می‌تواند شامل حروف، فاصله، نیم‌فاصله، خط تیره، آپاستروف و نقطه باشد.'
            : !location
              ? 'لطفاً موقعیت مقصد را روی نقشه انتخاب کنید.'
              : !startDate
                ? 'لطفاً تاریخ شروع سفر را انتخاب کنید.'
                : !endDate
                  ? 'لطفاً تاریخ پایان سفر را انتخاب کنید.'
                  : !isStartInWindow || !isEndInWindow
                    ? 'تاریخ شروع و پایان سفر باید از امروز تا حداکثر ۱۴ روز آینده و تاریخ پایان پس از تاریخ شروع باشد.'
                    : 'تعداد نفرات باید عددی بین ۱ تا ۱۰۰ باشد.';
      toast.error(firstError);
      return;
    }

    const payload: CreateTripSuggestionPayload = {
      city_name: trimmedCity,
      lat: location.latitude,
      lng: location.longitude,
      start_date: startDate,
      end_date: endDate,
      people_count: parsedPeopleCount,
      ...(tripType ? { trip_type: tripType } : {}),
      ...(timeOfDay ? { time_of_day: timeOfDay } : {}),
      ...(transport ? { transport } : {}),
      ...(accommodation ? { accommodation } : {}),
      ...(mealPlan ? { meal_plan: mealPlan } : {}),
      ...(companions.length > 0 ? { companions } : {}),
      ...(activities.length > 0 ? { activities } : {}),
      ...(notes.trim() ? { notes: notes.trim().slice(0, 250) } : {}),
    };

    if (hasActiveSuggestion || createMutation.isPending) return;

    createMutation.mutate(payload, {
      onSuccess: (result) => {
        if (onSuggestionSubmitted) {
          toast.success('درخواست شما ثبت شد و در حال آماده‌سازی است.');
          onSuggestionSubmitted(result.id);
          return;
        }
        toast.success('درخواست شما ثبت شد و در صف پردازش قرار گرفت.');
        setSubmitted({
          cityName: payload.city_name,
          peopleCount: payload.people_count,
          startDate: payload.start_date,
          endDate: payload.end_date,
          tripType,
          accommodation,
          submittedAt: new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
            day: 'numeric',
            month: 'long',
            hour: '2-digit',
            minute: '2-digit',
          }).format(new Date()),
        });
      },
      onError: (err) => {
        const status = err instanceof ApiError ? err.status : undefined;
        const cause = err instanceof ApiError ? err.cause : err;
        const body = axios.isAxiosError(cause)
          ? (cause.response?.data as
              | {
                  code?: string;
                  error?: string | { code?: string; message?: string };
                  message?: string;
                }
              | undefined)
          : undefined;
        const resolvedCode =
          extractApiErrorCode(err) ??
          body?.code ??
          (typeof body?.error === 'object' ? body.error?.code : undefined);
        const rawMessage =
          typeof body?.error === 'string'
            ? body.error
            : (body?.error?.message ?? body?.message ?? '');

        const lowerMessage = rawMessage.toLowerCase();

        if (
          status === 409 ||
          (axios.isAxiosError(err) && err.response?.status === 409)
        ) {
          if (resolvedCode !== 'GROUP_HAMYAR_QUOTA') {
            toast.warning(
              'در حال حاضر یک درخواست پیشنهاد سفر برای این اکیپ در حال پردازش است.',
            );
            onConflictInProgress?.();
            return;
          }
        }

        const message422 = lowerMessage.includes('14-day')
          ? 'تاریخ شروع و پایان سفر باید از امروز تا حداکثر ۱۴ روز آینده باشد.'
          : lowerMessage.includes('city_name')
            ? 'نام شهر مقصد معتبر نیست (حداکثر ۶۰ کاراکتر و فقط حروف، فاصله، نیم‌فاصله، خط تیره، آپاستروف و نقطه).'
            : lowerMessage.includes('notes')
              ? 'توضیحات تکمیلی نباید بیشتر از ۲۵۰ کاراکتر باشد.'
              : lowerMessage.includes('end_date before start_date')
                ? 'تاریخ پایان سفر نمی‌تواند قبل از تاریخ شروع باشد.'
                : lowerMessage.includes('trip too long')
                  ? 'مدت سفر نباید بیشتر از ۶۰ روز باشد.'
                  : 'اطلاعات واردشده معتبر نیست. نام شهر و بازه‌ی تاریخ ۱۴ روزه را بررسی کنید.';

        toast.error(
          getApiErrorMessage(err, {
            statusMessages: {
              400: 'اطلاعات ارسالی نامعتبر است. لطفاً مقادیر انتخاب‌شده را بررسی کنید.',
              403: 'فقط مالک اکیپ می‌تواند درخواست پیشنهاد سفر ثبت کند.',
              404: 'اکیپ مورد نظر پیدا نشد.',
              409: 'این اکیپ برای استفاده از همیار نیاز به اشتراک ویژه فعال و سهمیه باقیمانده دارد.',
              422: message422,
              500: 'خطای سرور در ثبت درخواست رخ داد. لطفاً دوباره تلاش کنید.',
            },
          }),
        );
      },
    });
  };

  const resetForm = () => {
    setSubmitted(null);
    setHasAttemptedSubmit(false);
    setCityName('');
    setLocation(null);
    setStartDate(null);
    setEndDate(null);
    setPeopleCountText('4');
    setTripType(undefined);
    setTimeOfDay(undefined);
    setTransport(undefined);
    setAccommodation(undefined);
    setMealPlan(undefined);
    setCompanions([]);
    setActivities([]);
    setNotes('');
  };

  if (submitted) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-heading-6 text-foreground">
              درخواست پیشنهاد سفر جدید
            </h2>
            <p className="text-caption text-neutral-50">مرحله‌ی نهایی</p>
          </div>
          <Button
            type="button"
            variant="outline"
            tone="secondary"
            size="icon-md"
            radius="lg"
            aria-label="بازگشت به لیست پیشنهادها"
            onClick={onBackToOverview}
          >
            <ArrowLeft className="size-4.5" />
          </Button>
        </div>

        {/* Success Card */}
        <section className="flex flex-col items-center justify-center rounded-2xl border border-success-30/70 bg-success-10/60 px-6 py-10 text-center">
          <span className="mb-3 grid size-12 place-items-center rounded-xl bg-success-20 text-success-60">
            <Check className="size-6" />
          </span>
          <h3 className="text-heading-5 text-foreground">درخواست شما ثبت شد</h3>
          <p className="mt-1.5 max-w-lg text-caption leading-relaxed text-neutral-60">
            درخواست شما در صف پردازش همیار قرار گرفت و به‌محض آماده شدن در بخش
            «پیشنهادهای سفر» نمایش داده می‌شود.
          </p>

          <div className="mt-5 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <Button
              type="button"
              tone="secondary"
              size="md"
              radius="lg"
              onClick={onBackToOverview}
              endIcon={<CheckSquare />}
              className="w-full bg-secondary-70 px-4 text-button-sm text-white hover:bg-secondary-80 sm:w-auto [&_svg]:size-4"
            >
              رفتن به پیشنهادهای سفر
            </Button>
            <Button
              type="button"
              variant="outline"
              tone="secondary"
              size="md"
              radius="lg"
              onClick={resetForm}
              className="w-full px-4 text-button-sm sm:w-auto"
            >
              ایجاد درخواست دیگر
            </Button>
          </div>
        </section>

        {/* Processing Status + Request Summary */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <section className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-4 lg:col-span-6">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-secondary-10 text-secondary-70">
                <Sparkles className="size-4.5" />
              </span>
              <h3 className="text-heading-6 text-foreground">وضعیت پردازش</h3>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-3 rounded-xl border border-neutral-20 bg-neutral-10/60 px-3.5 py-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-success-20 text-success-60">
                  <Check className="size-4" />
                </span>
                <div className="flex flex-col">
                  <span className="text-caption font-bold text-foreground">
                    درخواست دریافت شد
                  </span>
                  <span className="text-label-md text-neutral-50">
                    ثبت شده در {submitted.submittedAt}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-secondary-60/50 bg-secondary-10/50 px-3.5 py-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary-20 text-secondary-70">
                  <Sparkles className="size-4" />
                </span>
                <div className="flex flex-col">
                  <span className="text-caption font-bold text-foreground">
                    تولید پیشنهاد با هوش مصنوعی
                  </span>
                  <span className="text-label-md text-neutral-50">
                    در حال تحلیل شرایط سفر و تهیه فهرست وسایل
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-neutral-20 bg-neutral-10/60 px-3.5 py-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-10 text-primary-60">
                  <CheckSquare className="size-4" />
                </span>
                <div className="flex flex-col">
                  <span className="text-caption font-bold text-foreground">
                    آماده در پیشنهادهای سفر
                  </span>
                  <span className="text-label-md text-neutral-50">
                    می‌توانید آیتم‌ها را به چک‌لیست اضافه کنید
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-4 lg:col-span-6">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-secondary-10 text-secondary-70">
                <CalendarCheck className="size-4.5" />
              </span>
              <h3 className="text-heading-6 text-foreground">
                خلاصه‌ی درخواست
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'مقصد', value: submitted.cityName },
                {
                  label: 'تعداد نفرات',
                  value: `${toPersianDigits(submitted.peopleCount)} نفر`,
                },
                {
                  label: 'تاریخ شروع',
                  value: formatJalaliTriggerDate(submitted.startDate),
                },
                {
                  label: 'تاریخ پایان',
                  value: formatJalaliTriggerDate(submitted.endDate),
                },
                {
                  label: 'نوع سفر',
                  value: submitted.tripType
                    ? TRIP_TYPE_LABELS[submitted.tripType]
                    : 'تعیین‌نشده',
                },
                {
                  label: 'اقامت',
                  value: submitted.accommodation
                    ? TRIP_ACCOMMODATION_LABELS[submitted.accommodation]
                    : 'تعیین‌نشده',
                },
              ].map((cell) => (
                <div
                  key={cell.label}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl border border-secondary-20/60 bg-secondary-10/55 px-3 py-3 text-center"
                >
                  <span className="text-label-md text-neutral-50">
                    {cell.label}
                  </span>
                  <span className="text-caption font-bold text-foreground">
                    {cell.value}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header + Back Button */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-heading-6 text-foreground">
            درخواست پیشنهاد سفر جدید
          </h2>
          <p className="text-caption text-neutral-50">
            اطلاعات سفر را وارد کنید تا همیار با هوش مصنوعی فهرست وسایل پیشنهادی
            را آماده کند
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          tone="secondary"
          size="icon-md"
          radius="lg"
          aria-label="بازگشت به لیست پیشنهادها"
          onClick={onBackToOverview}
        >
          <ArrowLeft className="size-4.5" />
        </Button>
      </div>

      {/* Warning Banner */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-xl border border-warning-30/60 bg-warning-10 px-3.5 py-2.5 text-caption text-warning-60"
      >
        <Info className="mt-0.5 size-4 shrink-0 text-warning-50" />
        <p>
          تاریخ سفر باید از امروز تا ۱۴ روز آینده باشد. پس از ثبت، پیشنهاد آماده
          شده در فهرست «پیشنهادهای سفر» قرار می‌گیرد.
        </p>
      </div>

      {/* Row 1: Map Picker (Right) + Destination Name (Left) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-4 lg:order-2 lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-secondary-10 text-secondary-70">
              <Cloud className="size-4.5" />
            </span>
            <h3 className="text-heading-6 text-foreground">مقصد سفر</h3>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="hamyar-city-name"
              className="text-button-sm font-medium text-foreground"
            >
              نام شهر مقصد <span className="text-danger-40">*</span>
            </label>
            <input
              id="hamyar-city-name"
              type="text"
              maxLength={100}
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
              placeholder="مثلاً رامسر"
              className={cn(
                'h-10 rounded-lg border bg-white px-3 text-caption text-foreground transition-colors outline-none focus:border-primary-60 focus:ring-2 focus:ring-primary-20/50',
                cityError ? 'border-danger-40' : 'border-neutral-20',
              )}
            />
            {cityError && (
              <p role="alert" className="text-caption text-destructive">
                {cityError}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-caption">
              <span className="font-bold text-foreground">شهرهای آماده</span>
              <span className="text-label-md text-neutral-50">انتخاب سریع</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {cities.slice(0, 10).map((city) => (
                <SelectChip
                  key={city.slug ?? city.name}
                  selected={
                    cityName.trim() === city.name &&
                    location?.latitude === city.latitude
                  }
                  onClick={() => handleQuickCitySelect(city)}
                >
                  {city.name}
                </SelectChip>
              ))}
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-1.5 lg:order-1 lg:col-span-7">
          <div
            className={cn(
              'rounded-2xl transition-colors',
              locationError && 'ring-1 ring-danger-40',
            )}
          >
            <WeatherMapPicker
              title="موقعیت مقصد روی نقشه"
              cities={cities}
              location={location}
              onSelectLocation={handleMapSelect}
            />
          </div>
          {locationError && (
            <p role="alert" className="text-caption text-destructive">
              {locationError}
            </p>
          )}
        </div>
      </div>

      {/* Row 2: Trip Type & Time (Right) + Dates & People Count (Left) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-4 lg:order-2 lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-secondary-10 text-secondary-70">
              <CalendarCheck className="size-4.5" />
            </span>
            <h3 className="text-heading-6 text-foreground">
              تاریخ و تعداد نفرات
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col">
              <span className="mb-2 block text-button-sm font-medium text-foreground">
                تاریخ شروع <span className="text-danger-40">*</span>
              </span>
              <PersianDatePicker
                label=""
                value={startDate}
                error={startDateError}
                onValueChange={handleStartDateChange}
                min={minDateApi}
                max={maxDateApi}
                renderTrigger={({ value }) => (
                  <button
                    type="button"
                    aria-label="تاریخ شروع"
                    className={cn(
                      'flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-right text-caption transition-colors outline-none',
                      startDateError
                        ? 'border-danger-40 text-danger-50'
                        : value
                          ? 'border-primary-60/75 font-medium text-foreground'
                          : 'border-neutral-20 text-neutral-50',
                    )}
                  >
                    <span className="truncate">
                      {value ? formatJalaliTriggerDate(value) : 'انتخاب تاریخ'}
                    </span>
                    <CalendarDays
                      className={cn(
                        'size-4 shrink-0',
                        startDateError
                          ? 'text-danger-40'
                          : value
                            ? 'text-primary-60'
                            : 'text-neutral-50',
                      )}
                    />
                  </button>
                )}
              />
            </div>

            <div className="flex flex-col">
              <span className="mb-2 block text-button-sm font-medium text-foreground">
                تاریخ پایان <span className="text-danger-40">*</span>
              </span>
              <PersianDatePicker
                label=""
                value={endDate}
                error={endDateError}
                onValueChange={setEndDate}
                min={startDate ?? minDateApi}
                max={maxDateApi}
                renderTrigger={({ value }) => (
                  <button
                    type="button"
                    aria-label="تاریخ پایان"
                    className={cn(
                      'flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-right text-caption transition-colors outline-none',
                      endDateError
                        ? 'border-danger-40 text-danger-50'
                        : value
                          ? 'border-primary-60/75 font-medium text-foreground'
                          : 'border-neutral-20 text-neutral-50',
                    )}
                  >
                    <span className="truncate">
                      {value ? formatJalaliTriggerDate(value) : 'انتخاب تاریخ'}
                    </span>
                    <CalendarDays
                      className={cn(
                        'size-4 shrink-0',
                        endDateError
                          ? 'text-danger-40'
                          : value
                            ? 'text-primary-60'
                            : 'text-neutral-50',
                      )}
                    />
                  </button>
                )}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="hamyar-people-count"
              className="text-button-sm font-medium text-foreground"
            >
              تعداد نفرات (۱ تا ۱۰۰) <span className="text-danger-40">*</span>
            </label>
            <input
              id="hamyar-people-count"
              type="text"
              inputMode="numeric"
              value={peopleCountText}
              onChange={(e) => setPeopleCountText(e.target.value)}
              className={cn(
                'h-10 rounded-lg border bg-white px-3 text-caption text-foreground transition-colors outline-none focus:border-primary-60 focus:ring-2 focus:ring-primary-20/50',
                peopleError ? 'border-danger-40' : 'border-neutral-20',
              )}
            />
            {peopleError && (
              <p role="alert" className="text-caption text-destructive">
                {peopleError}
              </p>
            )}
            <p className="text-label-md text-neutral-50">
              حداکثر طول سفر ۶۰ روز است، اما محدوده‌ی پیش‌بینی ۱۴ روز آینده شرط
              مؤثرتر است.
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-4 lg:order-1 lg:col-span-7">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-secondary-10 text-secondary-70">
              <CalendarCheck className="size-4.5" />
            </span>
            <h3 className="text-heading-6 text-foreground">نوع سفر و زمان</h3>
            <span className="text-label-md text-neutral-50">اختیاری</span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-caption font-bold text-foreground">
              نوع سفر{' '}
              <span className="font-normal text-neutral-50">
                یکی را انتخاب کنید
              </span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TRIP_TYPE_OPTIONS.map((opt) => (
                <SelectChip
                  key={opt.value}
                  selected={tripType === opt.value}
                  onClick={() =>
                    setTripType((prev) =>
                      prev === opt.value ? undefined : opt.value,
                    )
                  }
                >
                  {opt.label}
                </SelectChip>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-caption font-bold text-foreground">
              زمان سفر{' '}
              <span className="font-normal text-neutral-50">
                یکی را انتخاب کنید
              </span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TRIP_TIME_OPTIONS.map((opt) => (
                <SelectChip
                  key={opt.value}
                  selected={timeOfDay === opt.value}
                  onClick={() =>
                    setTimeOfDay((prev) =>
                      prev === opt.value ? undefined : opt.value,
                    )
                  }
                >
                  {opt.label}
                </SelectChip>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Row 3: Meal & Companions (Right) + Transport & Accommodation (Left) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-4 lg:order-2 lg:col-span-6">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-secondary-10 text-secondary-70">
              <CheckSquare className="size-4.5" />
            </span>
            <h3 className="text-heading-6 text-foreground">حمل‌ونقل و اقامت</h3>
            <span className="text-label-md text-neutral-50">اختیاری</span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-caption font-bold text-foreground">
              وسیله‌ی سفر
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TRIP_TRANSPORT_OPTIONS.map((opt) => (
                <SelectChip
                  key={opt.value}
                  selected={transport === opt.value}
                  onClick={() =>
                    setTransport((prev) =>
                      prev === opt.value ? undefined : opt.value,
                    )
                  }
                >
                  {opt.label}
                </SelectChip>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-caption font-bold text-foreground">
              محل اقامت
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TRIP_ACCOMMODATION_OPTIONS.map((opt) => (
                <SelectChip
                  key={opt.value}
                  selected={accommodation === opt.value}
                  onClick={() =>
                    setAccommodation((prev) =>
                      prev === opt.value ? undefined : opt.value,
                    )
                  }
                >
                  {opt.label}
                </SelectChip>
              ))}
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-4 lg:order-1 lg:col-span-6">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-secondary-10 text-secondary-70">
              <CheckSquare className="size-4.5" />
            </span>
            <h3 className="text-heading-6 text-foreground">غذا و همراهان</h3>
            <span className="text-label-md text-neutral-50">اختیاری</span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-caption font-bold text-foreground">
              برنامه‌ی غذایی
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TRIP_MEAL_OPTIONS.map((opt) => (
                <SelectChip
                  key={opt.value}
                  selected={mealPlan === opt.value}
                  onClick={() =>
                    setMealPlan((prev) =>
                      prev === opt.value ? undefined : opt.value,
                    )
                  }
                >
                  {opt.label}
                </SelectChip>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-caption font-bold text-foreground">
              همراهان{' '}
              <span className="font-normal text-neutral-50">حداکثر ۶ مورد</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TRIP_COMPANION_OPTIONS.map((opt) => (
                <SelectChip
                  key={opt.value}
                  selected={companions.includes(opt.value)}
                  onClick={() => toggleCompanion(opt.value)}
                >
                  {opt.label}
                </SelectChip>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Row 4: Activities (Right) + Notes (Left; last on mobile) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-4 lg:order-1 lg:col-span-7">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-secondary-10 text-secondary-70">
              <CheckSquare className="size-4.5" />
            </span>
            <h3 className="text-heading-6 text-foreground">فعالیت‌ها</h3>
            <span className="text-label-md text-neutral-50">
              حداکثر ۱۲ مورد
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TRIP_ACTIVITY_OPTIONS.map((opt) => (
              <SelectChip
                key={opt.value}
                selected={activities.includes(opt.value)}
                onClick={() => toggleActivity(opt.value)}
              >
                {opt.label}
              </SelectChip>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-4 lg:order-2 lg:col-span-5">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-secondary-10 text-secondary-70">
              <CheckSquare className="size-4.5" />
            </span>
            <h3 className="text-heading-6 text-foreground">توضیحات تکمیلی</h3>
            <span className="text-label-md text-neutral-50">اختیاری</span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="hamyar-notes"
              className="text-caption font-bold text-foreground"
            >
              توضیحات سفر
            </label>
            <textarea
              id="hamyar-notes"
              rows={3}
              maxLength={250}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="می‌خواهیم دو شب در جنگل چادر بزنیم و کنار آتش شام بخوریم..."
              className="resize-none rounded-lg border border-neutral-20 bg-white p-3 text-caption text-foreground transition-colors outline-none focus:border-primary-60 focus:ring-2 focus:ring-primary-20/50"
            />
            <span className="text-left text-label-md text-neutral-50">
              {toPersianDigits(notes.length)} / ۲۵۰ کاراکتر
            </span>
          </div>
        </section>
      </div>

      {/* Bottom Submit Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-secondary-20/70 bg-secondary-10/60 p-4 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex items-center gap-2.5 text-caption text-neutral-60">
          <Sparkles className="size-4.5 shrink-0 text-secondary-70" />
          <span>
            با ثبت درخواست، پیشنهاد با هوش مصنوعی تولید می‌شود و در بخش
            «پیشنهادهای سفر» ذخیره خواهد شد.
          </span>
        </div>

        <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
          <LoadingButton
            type="button"
            tone="secondary"
            size="md"
            radius="lg"
            disabled={hasActiveSuggestion}
            isLoading={createMutation.isPending}
            loadingText="در حال ثبت درخواست..."
            onClick={handleSubmit}
            endIcon={<Sparkles />}
            className="w-full bg-secondary-70 px-4 text-button-sm text-white hover:bg-secondary-80 sm:w-auto [&_svg]:size-4"
          >
            ثبت درخواست و تولید پیشنهاد
          </LoadingButton>
          <Button
            type="button"
            variant="outline"
            tone="secondary"
            size="md"
            radius="lg"
            onClick={onBackToOverview}
            className="w-full px-4 text-button-sm sm:w-auto"
          >
            انصراف
          </Button>
        </div>
      </div>
    </div>
  );
}
