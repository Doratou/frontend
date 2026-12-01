import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { ErrorState } from '@/components/custom/error-state';
import { GroupPageHeader } from '@/components/custom/group-page-header';
import { cn } from '@/lib/utils';
import { useAssistantGroupId } from '../hooks/use-assistant-group-id';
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

const ASSISTANT_TABS: { value: AssistantTab; label: string }[] = [
  { value: 'weather', label: 'آب و هوا' },
  { value: 'checklist', label: 'چک لیست' },
];

export function AssistantView() {
  const groupId = useAssistantGroupId();
  const [activeTab, setActiveTab] = useState<AssistantTab>('weather');

  // Weather tab state
  const [location, setLocation] = useState<WeatherLocation | null>(null);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [queryParams, setQueryParams] = useState<WeatherQueryParams | null>(
    null,
  );

  // Checklist tab state
  const [isCreatingSuggestion, setIsCreatingSuggestion] = useState(false);
  const [suggestionsPage, setSuggestionsPage] = useState(1);
  const [selectedSuggestion, setSelectedSuggestion] =
    useState<TripSuggestion | null>(null);

  const { minDateApi, maxDateApi } = useMemo(() => getForecastBounds(), []);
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
    setQueryParams({
      lat: location.latitude,
      lng: location.longitude,
      startDate,
      endDate,
    });
  };

  if (groupId === null) {
    return (
      <ErrorState error={new Error('Missing group id')} title="اکیپ پیدا نشد" />
    );
  }

  return (
    <div className="flex flex-col gap-4 px-3 py-2.5 sm:px-4 sm:py-3 xl:p-0">
      <GroupPageHeader title="همیار" logo={<Sparkles className="size-6" />} />

      <div className="flex flex-col gap-4 rounded-2xl border border-secondary-60/30 bg-white p-4 md:p-5 dark:border-border dark:bg-card">
        {/* Segmented Tab Switcher (hidden while creating a new suggestion) */}
        {!(activeTab === 'checklist' && isCreatingSuggestion) && (
          <div className="flex items-center">
            <div
              role="tablist"
              aria-label="بخش‌های همیار"
              className="grid w-full grid-cols-2 items-center gap-1 rounded-xl border border-secondary-20/70 bg-secondary-10/60 p-1 sm:inline-flex sm:w-auto dark:border-secondary-80/50 dark:bg-secondary-80/25"
            >
              {ASSISTANT_TABS.map((tab) => {
                const isSelected = activeTab === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveTab(tab.value);
                      if (tab.value === 'weather') {
                        setIsCreatingSuggestion(false);
                      }
                    }}
                    className={cn(
                      'rounded-lg px-4 py-2 text-center text-button-sm transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-60 sm:py-1.5',
                      isSelected
                        ? 'bg-secondary-70 text-white shadow-xs'
                        : 'text-secondary-70 hover:bg-secondary-20/50 dark:text-secondary-30',
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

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
              isLoading={weatherQuery.isFetching}
              isError={weatherQuery.isError}
              error={weatherQuery.error}
              onRetry={() => void weatherQuery.refetch()}
            />
          </div>
        ) : isCreatingSuggestion ? (
          <CreateSuggestionView
            groupId={groupId}
            cities={cities}
            onBackToOverview={() => setIsCreatingSuggestion(false)}
          />
        ) : (
          <ChecklistOverview
            data={suggestionsQuery.data}
            isLoading={suggestionsQuery.isFetching}
            isError={suggestionsQuery.isError}
            error={suggestionsQuery.error}
            page={suggestionsPage}
            onPageChange={setSuggestionsPage}
            onRetry={() => void suggestionsQuery.refetch()}
            onCreateNew={() => setIsCreatingSuggestion(true)}
            onOpenDetails={setSelectedSuggestion}
          />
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
