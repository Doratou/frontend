import { useMemo, useState } from 'react';
import { Lock, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import {
  useNotificationPreferencesQuery,
  useResetNotificationPreferences,
  useUpdateNotificationPreference,
} from '../hooks/use-notifications';
import {
  NOTIFICATION_CATEGORY_META,
  NOTIFICATION_EVENT_POLICIES,
  NOTIFICATION_PLATFORM_META,
} from '../notifications.config';
import {
  countDisabledEventsForPlatform,
  isNotificationEventEnabled,
  useNotificationPreferencesStore,
} from '../stores/notification-preferences-store';
import type { NotificationPlatform } from '../types';

const PLATFORMS: readonly NotificationPlatform[] = ['WEBSOCKET', 'TELEGRAM'];

export interface NotificationSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NotificationSettingsDialog({
  open,
  onOpenChange,
}: NotificationSettingsDialogProps) {
  const [platform, setPlatform] = useState<NotificationPlatform>('WEBSOCKET');
  const overrides = useNotificationPreferencesStore((state) => state.overrides);

  const preferencesQuery = useNotificationPreferencesQuery(open);
  const updateMutation = useUpdateNotificationPreference();
  const resetMutation = useResetNotificationPreferences();

  const { toggleablePolicies, mandatoryPolicies } = useMemo(() => {
    const supported = NOTIFICATION_EVENT_POLICIES.filter((policy) =>
      policy.platforms.includes(platform),
    );
    return {
      toggleablePolicies: supported.filter(
        (policy) => !policy.mandatoryOn.includes(platform),
      ),
      mandatoryPolicies: supported.filter((policy) =>
        policy.mandatoryOn.includes(platform),
      ),
    };
  }, [platform]);

  const disabledForPlatform = countDisabledEventsForPlatform(
    overrides,
    platform,
  );
  const isLocalOnlyMode = preferencesQuery.data?.synced === false;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border border-primary-30 bg-card p-0">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-primary-20 px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-10 text-primary-70"
            >
              <SlidersHorizontal className="size-4.5" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <DialogTitle className="text-heading-mobile-5 font-bold text-primary-80">
                تنظیمات اعلانات
              </DialogTitle>
              <DialogDescription className="text-caption text-muted-foreground">
                اعلانات دریافتی هر پلتفرم را جداگانه روشن یا خاموش کنید.
              </DialogDescription>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-md"
            aria-label="بستن تنظیمات اعلانات"
            onClick={() => onOpenChange(false)}
            className="shrink-0 rounded-xl text-muted-foreground hover:text-primary-80"
          >
            <X className="size-4" strokeWidth={2} />
          </Button>
        </div>

        {/* Platform Switcher */}
        <div className="border-b border-primary-20/80 bg-primary-10/30 px-4 py-2.5 sm:px-5">
          <div
            role="tablist"
            aria-label="انتخاب پلتفرم اعلانات"
            className="grid grid-cols-2 gap-1.5 rounded-xl border border-primary-20 bg-background p-1"
          >
            {PLATFORMS.map((item) => {
              const isActive = item === platform;
              const disabledCount = countDisabledEventsForPlatform(
                overrides,
                item,
              );
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setPlatform(item)}
                  className={cn(
                    'flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-caption font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                    isActive
                      ? 'bg-primary-70 text-white shadow-2xs'
                      : 'text-primary-70 hover:bg-primary-10',
                  )}
                >
                  <span>{NOTIFICATION_PLATFORM_META[item].label}</span>
                  {disabledCount > 0 ? (
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.25 text-[10px] tabular-nums',
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-secondary-10 text-secondary-70',
                      )}
                    >
                      {formatNumber(disabledCount)} خاموش
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            {NOTIFICATION_PLATFORM_META[platform].description}
          </p>
        </div>

        {/* Event List */}
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-3.5 sm:px-5">
          {preferencesQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-muted-foreground">
              <Spinner className="size-5 text-primary-60" />
              <span className="text-caption">در حال دریافت تنظیمات…</span>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2">
                {toggleablePolicies.map((policy) => {
                  const meta = NOTIFICATION_CATEGORY_META[policy.category];
                  const Icon = meta.icon;
                  const isEnabled = isNotificationEventEnabled(
                    overrides,
                    platform,
                    policy.event,
                  );
                  const switchId = `notification-pref-${platform}-${policy.event}`;

                  return (
                    <div
                      key={`${platform}-${policy.event}`}
                      className={cn(
                        'flex items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 transition-colors',
                        isEnabled
                          ? 'border-primary-20/80 bg-background'
                          : 'border-neutral-20/80 bg-neutral-10/60 opacity-80',
                      )}
                    >
                      <label
                        htmlFor={switchId}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-start"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            'flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary-20/40',
                            meta.tileClass,
                            meta.iconClass,
                          )}
                        >
                          <Icon className="size-4.5 shrink-0" strokeWidth={2} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-paragraph-sm font-bold text-primary-80">
                            {policy.label}
                          </span>
                          <span className="block truncate text-[11px] text-muted-foreground">
                            {policy.description}
                          </span>
                        </span>
                      </label>

                      <Switch
                        id={switchId}
                        checked={isEnabled}
                        disabled={resetMutation.isPending}
                        onCheckedChange={(checked) =>
                          updateMutation.mutate({
                            platform,
                            event: policy.event,
                            enabled: checked,
                          })
                        }
                        aria-label={`${policy.label} در ${NOTIFICATION_PLATFORM_META[platform].label}`}
                      />
                    </div>
                  );
                })}
              </div>

              {mandatoryPolicies.length > 0 ? (
                <div className="flex flex-col gap-2 pt-1">
                  <div className="flex items-center gap-2 px-1">
                    <Lock
                      aria-hidden="true"
                      className="size-3.5 text-primary-60"
                    />
                    <span className="text-[11px] font-bold text-primary-70">
                      اعلانات ضروری (غیرقابل خاموش‌کردن)
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-px flex-1 bg-primary-20/70"
                    />
                  </div>

                  {mandatoryPolicies.map((policy) => {
                    const meta = NOTIFICATION_CATEGORY_META[policy.category];
                    const Icon = meta.icon;

                    return (
                      <div
                        key={`${platform}-${policy.event}`}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-primary-20/50 bg-primary-10/25 px-3 py-2"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2.5 text-start">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'flex size-8.5 shrink-0 items-center justify-center rounded-xl border border-primary-20/40',
                              meta.tileClass,
                              meta.iconClass,
                            )}
                          >
                            <Icon className="size-4 shrink-0" strokeWidth={2} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-caption font-bold text-primary-80">
                                {policy.label}
                              </span>
                              <span className="shrink-0 rounded-md bg-primary-20/70 px-1.5 py-0.25 text-[10px] font-medium text-primary-70">
                                ضروری
                              </span>
                            </div>
                            <span className="block truncate text-[11px] text-muted-foreground">
                              {policy.description}
                            </span>
                          </div>
                        </div>

                        <Switch
                          checked
                          disabled
                          aria-label={`${policy.label} (ضروری)`}
                        />
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-primary-20 bg-primary-10/35 px-4 py-3 sm:px-5">
          <div className="flex flex-col gap-0.5 text-start">
            <span className="text-caption text-muted-foreground tabular-nums">
              {disabledForPlatform > 0
                ? `${formatNumber(disabledForPlatform)} اعلان در این بخش خاموش است`
                : 'همه اعلانات این بخش فعال هستند'}
            </span>
            {isLocalOnlyMode ? (
              <span className="text-[10px] text-muted-foreground">
                حالت آفلاین موقت — با فعال‌شدن سرویس روی سرور همگام می‌شود
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            {disabledForPlatform > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="md"
                radius="lg"
                disabled={resetMutation.isPending}
                onClick={() => resetMutation.mutate(platform)}
                className="h-8 px-3 text-caption font-medium"
              >
                فعال کردن همه
              </Button>
            ) : null}
            <Button
              type="button"
              variant="default"
              size="md"
              radius="lg"
              onClick={() => onOpenChange(false)}
              className="h-8 px-3.5 text-caption font-medium"
            >
              تایید
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
