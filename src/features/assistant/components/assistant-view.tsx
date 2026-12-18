import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Info, Sparkles } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { GroupPageHeader } from '@/components/custom/group-page-header';
import {
  SegmentedSwitch,
  type SegmentedOption,
} from '@/components/custom/segmented-switch';
import { UnderlineTabs } from '@/components/custom/underline-tabs';
import { useGroupId } from '@/hooks/use-group-id';
import { useGroupMembersCache } from '@/hooks/use-group-members-cache';
import { ApiError } from '@/lib/api/error';
import { useAuthStore } from '@/stores/auth-store';
import { assistantKeys } from '../api/query-keys';
import { usePopularCities } from '../hooks/use-popular-cities';
import {
  isSuggestionInProgress,
  useTripSuggestionDetail,
  useTripSuggestions,
} from '../hooks/use-trip-suggestions';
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
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlTab = searchParams.get('tab');
  const urlSuggestionIdRaw = searchParams.get('suggestionId');
  const urlSuggestionId =
    urlSuggestionIdRaw && /^\d+$/.test(urlSuggestionIdRaw)
      ? Number(urlSuggestionIdRaw)
      : null;

  const activeTab: AssistantTab =
    urlTab === 'checklist' ? 'checklist' : 'weather';

  const handleTabChange = (nextTab: AssistantTab) => {
    const next = new URLSearchParams(searchParams);
    if (nextTab === 'checklist') {
      next.set('tab', 'checklist');
    } else {
      next.delete('tab');
      next.delete('suggestionId');
    }
    setSearchParams(next, { replace: true });
  };

  // Weather tab state
  const [location, setLocation] = useState<WeatherLocation | null>(null);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [queryParams, setQueryParams] = useState<WeatherQueryParams | null>(
    null,
  );

  // Checklist tab state
  const [checklistMode, setChecklistMode] = useState<'overview' | 'create'>(
    'overview',
  );
  const [suggestionsPage, setSuggestionsPage] = useState(1);
  const [selectedSuggestion, setSelectedSuggestion] =
    useState<TripSuggestion | null>(null);
  const [submittedSuggestionId, setSubmittedSuggestionId] = useState<
    number | null
  >(null);

  const { minDateApi, maxDateApi } = getForecastBounds();
  const currentUserId = useAuthStore((state) => state.user?.id ?? null);
  const { byUserId } = useGroupMembersCache(groupId);
  const currentGroupMember = currentUserId
    ? byUserId.get(currentUserId)
    : undefined;
  const isNonOwnerMember = Boolean(
    currentGroupMember && currentGroupMember.role.toUpperCase() !== 'OWNER',
  );

  const { cities } = usePopularCities(
    groupId,
    Boolean(currentGroupMember) &&
      !isNonOwnerMember &&
      (activeTab === 'weather' || checklistMode === 'create'),
  );
  const weatherQuery = useWeatherForecast(groupId, queryParams);
  const isChecklistTab = activeTab === 'checklist';
  const checklistGroupId = isChecklistTab ? groupId : null;
  const page1SuggestionsQuery = useTripSuggestions(
    isChecklistTab && suggestionsPage !== 1 ? groupId : null,
    1,
    6,
  );
  const suggestionsQuery = useTripSuggestions(
    checklistGroupId,
    suggestionsPage,
    6,
  );
  const page1SuggestionsData =
    suggestionsPage === 1 ? suggestionsQuery.data : page1SuggestionsQuery.data;

  // Detect any in-progress suggestion returned by the list endpoint (e.g. after navigating back)
  const listInProgressItem =
    page1SuggestionsData?.items.find((item) =>
      isSuggestionInProgress(item.status),
    ) ?? null;

  const isSubmittedCompletedInList =
    submittedSuggestionId !== null &&
    page1SuggestionsData?.items.some(
      (item) =>
        item.id === submittedSuggestionId &&
        !isSuggestionInProgress(item.status),
    );
  const activeSubmittedId = isSubmittedCompletedInList
    ? null
    : submittedSuggestionId;

  const trackedSuggestionId = isChecklistTab
    ? (activeSubmittedId ?? listInProgressItem?.id ?? null)
    : null;

  const trackedDetailQuery = useTripSuggestionDetail(
    checklistGroupId,
    trackedSuggestionId,
  );

  // Fetch full details for the latest completed suggestion (list items omit summary/items)
  const latestListSuggestion = page1SuggestionsData?.items[0] ?? null;
  const latestDetailQuery = useTripSuggestionDetail(
    checklistGroupId,
    latestListSuggestion?.status === 'COMPLETED' &&
      latestListSuggestion.items.length === 0
      ? latestListSuggestion.id
      : null,
  );
  const latestSuggestion: TripSuggestion | null =
    latestListSuggestion &&
    latestDetailQuery.data &&
    latestDetailQuery.data.id === latestListSuggestion.id
      ? latestDetailQuery.data
      : latestListSuggestion;

  const enrichedSuggestionsData =
    suggestionsQuery.data &&
    suggestionsPage === 1 &&
    latestDetailQuery.data &&
    suggestionsQuery.data.items[0]?.id === latestDetailQuery.data.id
      ? {
          ...suggestionsQuery.data,
          items: [
            latestDetailQuery.data,
            ...suggestionsQuery.data.items.slice(1),
          ],
        }
      : suggestionsQuery.data;

  // Fetch full details when a suggestion is opened from the list (or via ?suggestionId=XX)
  const selectedIdToFetch =
    selectedSuggestion && selectedSuggestion.items.length === 0
      ? selectedSuggestion.id
      : urlSuggestionId !== null && !selectedSuggestion
        ? urlSuggestionId
        : null;
  const selectedDetailQuery = useTripSuggestionDetail(
    groupId,
    selectedIdToFetch,
  );

  const effectiveSelectedSuggestion =
    selectedSuggestion && selectedSuggestion.items.length > 0
      ? selectedSuggestion
      : selectedDetailQuery.data &&
          (selectedDetailQuery.data.id === selectedSuggestion?.id ||
            selectedDetailQuery.data.id === urlSuggestionId)
        ? selectedDetailQuery.data
        : selectedSuggestion;

  const isDetailsDialogOpen =
    selectedSuggestion !== null || urlSuggestionId !== null;

  const lastInvalidatedDetailIdRef = useRef<number | null>(null);

  // Refresh suggestions list once when tracked suggestion finishes (COMPLETED or FAILED)
  useEffect(() => {
    const detail = trackedDetailQuery.data;
    if (!detail || !groupId) return;
    const alreadySyncedInList = page1SuggestionsData?.items.some(
      (item) => item.id === detail.id && !isSuggestionInProgress(item.status),
    );
    if (
      !isSuggestionInProgress(detail.status) &&
      !alreadySyncedInList &&
      lastInvalidatedDetailIdRef.current !== detail.id
    ) {
      lastInvalidatedDetailIdRef.current = detail.id;
      void queryClient.invalidateQueries({
        queryKey: assistantKeys.suggestionsPrefix(groupId),
      });
    }
  }, [trackedDetailQuery.data, page1SuggestionsData, groupId, queryClient]);

  const trackedFinishedSameAsList =
    Boolean(listInProgressItem) &&
    trackedDetailQuery.data?.id === listInProgressItem?.id &&
    !isSuggestionInProgress(trackedDetailQuery.data?.status);

  const activeSuggestion: TripSuggestion | null =
    trackedDetailQuery.data &&
    isSuggestionInProgress(trackedDetailQuery.data.status)
      ? trackedDetailQuery.data
      : !trackedFinishedSameAsList
        ? listInProgressItem
        : null;

  const isTracked404 =
    trackedDetailQuery.isError &&
    trackedDetailQuery.error instanceof ApiError &&
    trackedDetailQuery.error.status === 404;

  const isSubmittedStillActive =
    activeSubmittedId !== null &&
    !isTracked404 &&
    (!trackedDetailQuery.data ||
      trackedDetailQuery.data.id !== activeSubmittedId ||
      isSuggestionInProgress(trackedDetailQuery.data.status));

  const hasActiveSuggestion =
    isSubmittedStillActive || isSuggestionInProgress(activeSuggestion?.status);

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
      if (weatherQuery.isError || weatherQuery.isStale) {
        void weatherQuery.refetch();
      }
      return;
    }
    setQueryParams(nextParams);
  };

  const handleCheckSuggestionStatus = () => {
    if (trackedSuggestionId !== null) {
      void trackedDetailQuery.refetch();
    }
    void page1SuggestionsQuery.refetch();
    void suggestionsQuery.refetch();
  };

  return (
    <div className="flex flex-col gap-3 p-4 md:gap-4 md:p-4 xl:p-0">
      <GroupPageHeader title="همیار" logo={<Sparkles className="size-6" />} />

      <div className="flex flex-col gap-4 md:rounded-2xl md:border md:border-secondary-60/30 md:bg-white md:p-5">
        {/* Tab Switcher */}
        <div className="-mx-4 -mt-2 sm:hidden">
          <UnderlineTabs
            options={ASSISTANT_TABS}
            value={activeTab}
            onChange={handleTabChange}
            ariaLabel="بخش‌های همیار"
          />
        </div>
        <div className="hidden items-center sm:flex">
          <SegmentedSwitch
            options={ASSISTANT_TABS}
            value={activeTab}
            onChange={handleTabChange}
            mobileLayout="fill"
            ariaLabel="بخش‌های همیار"
          />
        </div>

        {activeTab === 'weather' ? (
          <div className="flex flex-col gap-4">
            {isNonOwnerMember && (
              <div
                role="note"
                className="flex items-start gap-2.5 rounded-xl border border-warning-30/60 bg-warning-10 px-3.5 py-2.5 text-caption text-warning-60"
              >
                <Info className="mt-0.5 size-4 shrink-0 text-warning-50" />
                <p>
                  دریافت پیش‌بینی آب‌وهوا فقط برای مالک اکیپ فعال است؛ در تب
                  «چک‌لیست» می‌توانید پیشنهادهای ثبت‌شده‌ی سفر را مشاهده کنید.
                </p>
              </div>
            )}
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
        ) : checklistMode === 'overview' ? (
          <ChecklistOverview
            data={enrichedSuggestionsData}
            isLoading={suggestionsQuery.isPending}
            isError={suggestionsQuery.isError}
            error={suggestionsQuery.error}
            page={suggestionsPage}
            latestSuggestion={latestSuggestion}
            isLatestDetailLoading={
              latestDetailQuery.isPending &&
              latestDetailQuery.fetchStatus !== 'idle'
            }
            hasActiveSuggestion={hasActiveSuggestion}
            isCheckingStatus={
              trackedDetailQuery.isRefetching ||
              page1SuggestionsQuery.isRefetching
            }
            canCreateSuggestion={!isNonOwnerMember}
            onPageChange={setSuggestionsPage}
            onRetry={() => void suggestionsQuery.refetch()}
            onCheckStatus={handleCheckSuggestionStatus}
            onCreateNew={() => setChecklistMode('create')}
            onOpenDetails={setSelectedSuggestion}
          />
        ) : (
          <CreateSuggestionView
            groupId={groupId}
            cities={cities}
            hasActiveSuggestion={hasActiveSuggestion}
            onBackToOverview={() => setChecklistMode('overview')}
            onSuggestionSubmitted={(suggestionId) => {
              setSubmittedSuggestionId(suggestionId > 0 ? suggestionId : null);
              setSuggestionsPage(1);
            }}
            onConflictInProgress={() => {
              setSuggestionsPage(1);
              if (groupId) {
                void queryClient.invalidateQueries({
                  queryKey: assistantKeys.suggestionsPrefix(groupId),
                });
              }
              setChecklistMode('overview');
            }}
          />
        )}
      </div>

      <SuggestionDetailsDialog
        key={`${effectiveSelectedSuggestion?.id ?? urlSuggestionId ?? 'empty'}-${effectiveSelectedSuggestion?.items.length ?? 0}`}
        groupId={groupId}
        suggestion={effectiveSelectedSuggestion}
        isLoading={
          selectedIdToFetch !== null &&
          selectedDetailQuery.isPending &&
          !selectedDetailQuery.data
        }
        isError={selectedIdToFetch !== null && selectedDetailQuery.isError}
        error={selectedDetailQuery.error}
        onRetry={() => void selectedDetailQuery.refetch()}
        open={isDetailsDialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedSuggestion(null);
            if (urlSuggestionId !== null) {
              const next = new URLSearchParams(searchParams);
              next.delete('suggestionId');
              setSearchParams(next, { replace: true });
            }
          }
        }}
      />
    </div>
  );
}
