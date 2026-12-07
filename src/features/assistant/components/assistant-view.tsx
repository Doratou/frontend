import { useState } from 'react';
import { CheckSquare, Sparkles } from 'lucide-react';
import { GroupPageHeader } from '@/components/custom/group-page-header';
import {
  SegmentedSwitch,
  type SegmentedOption,
} from '@/components/custom/segmented-switch';
import { useGroupId } from '@/hooks/use-group-id';
import { usePopularCities } from '../hooks/use-popular-cities';
import { useTripSuggestions } from '../hooks/use-trip-suggestions';
import { useWeatherForecast } from '../hooks/use-weather-forecast';
import type {
  AssistantTab,
  TripSuggestion,
  WeatherLocation,
  WeatherQueryParams,
} from '../types';
import { getForecastBounds } from '../utils';
import { ChecklistOverview } from './checklist-overview';
import { CreateSuggestionView } from './create-suggestion-view';
import { ForecastParamsCard } from './forecast-params-card';
import { SuggestionDetailsDialog } from './suggestion-details-dialog';
import { WeatherMapPicker } from './weather-map-picker';
import { WeatherResults } from './weather-results';

const ASSISTANT_TABS: readonly SegmentedOption<AssistantTab>[] = [
  { id: 'weather', label: 'آب و هوا' },
  { id: 'checklist', label: 'چک لیست' },
];

export function AssistantView() {
  const groupId = useGroupId();
  const [activeTab, setActiveTab] = useState<AssistantTab>('weather');

  // Weather tab state
  const [location, setLocation] = useState<WeatherLocation | null>(null);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [queryParams, setQueryParams] = useState<WeatherQueryParams | null>(
    null,
  );

  const { minDateApi, maxDateApi } = getForecastBounds();
  const { cities } = usePopularCities(groupId);
  const weatherQuery = useWeatherForecast(groupId, queryParams);
  const suggestionsQuery = useTripSuggestions(groupId, suggestionsPage, 6);

  const handleStartDateChange = (nextStart: string | null) => {
    setStartDate(nextStart);
    if (nextStart && endDate && endDate < nextStart) {
      setEndDate(nextStart);
    }
  };

  const handleFetchForecast = () => {
    if (!location || !startDate || !endDate) return;
    const nextParams: WeatherQueryParams = {
      lat: location.latitude,
      lng: location.longitude,
      startDate,
      endDate,
    };
    if (
      queryParams &&
      queryParams.lat === nextParams.lat &&
      queryParams.lng === nextParams.lng &&
      queryParams.startDate === nextParams.startDate &&
      queryParams.endDate === nextParams.endDate
    ) {
      void weatherQuery.refetch();
      return;
    }
    setQueryParams(nextParams);
  };

  return (
    <div className="flex flex-col gap-4 px-3 py-2.5 sm:px-4 sm:py-3 xl:p-0">
      <GroupPageHeader title="همیار" logo={<Sparkles className="size-6" />} />

      <div className="flex flex-col gap-4 rounded-2xl border border-secondary-60/30 bg-white p-4 md:p-5">
        {/* Segmented Tab Switcher */}
        <div className="flex items-center">
          <SegmentedSwitch
            options={ASSISTANT_TABS}
            value={activeTab}
            onChange={setActiveTab}
            mobileLayout="fill"
            ariaLabel="بخش‌های همیار"
          />
        </div>

        {activeTab === 'weather' ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <WeatherMapPicker
                  cities={cities}
                  location={location}
                  onSelectLocation={setLocation}
                />
              </div>
              <div className="lg:col-span-5">
                <ForecastParamsCard
                  location={location}
                  startDate={startDate}
                  endDate={endDate}
                  minDateApi={minDateApi}
                  maxDateApi={maxDateApi}
                  isLoading={weatherQuery.isFetching}
                  onStartDateChange={handleStartDateChange}
                  onEndDateChange={setEndDate}
                  onSubmit={handleFetchForecast}
                />
              </div>
            </div>

            <WeatherResults
              forecast={weatherQuery.data ?? null}
              isLoading={
                weatherQuery.isPending && weatherQuery.fetchStatus !== 'idle'
              }
              isError={weatherQuery.isError}
              isRetrying={weatherQuery.isRefetching}
              error={weatherQuery.error}
              onRetry={() => void weatherQuery.refetch()}
            />
          </div>
        ) : (
          <section
            aria-label="چک لیست هوشمند"
            className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-neutral-20 bg-neutral-10/60 px-6 py-16 text-center"
          >
            <span
              aria-hidden="true"
              className="mb-3 grid size-12 place-items-center rounded-xl bg-secondary-20/70 text-secondary-70"
            >
              <CheckSquare className="size-6" />
            </span>
            <h2 className="text-heading-6 text-foreground">
              بخش چک‌لیست به‌زودی اضافه می‌شود
            </h2>
            <p className="mt-1.5 max-w-md text-caption leading-relaxed text-neutral-50">
              در این بخش می‌توانید چک‌لیست هوشمند سفر و وسایل موردنیاز اکیپ را
              بر اساس مقصد و وضعیت آب‌وهوا بسازید.
            </p>
          </section>
        )}
      </div>

      <SuggestionDetailsDialog
        key={selectedSuggestion?.id ?? 'empty'}
        groupId={groupId}
        suggestion={selectedSuggestion}
        open={selectedSuggestion !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedSuggestion(null);
        }}
      />
    </div>
  );
}
