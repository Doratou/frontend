import { useMemo, useState } from 'react';
import { ChevronDown, Lock, Send, SlidersHorizontal, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import telegramIcon from '@/assets/profile/telegram.svg';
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
  useUpdateNotificationPreference,
} from '../hooks/use-notifications';
import {
  NOTIFICATION_CATEGORY_META,
  NOTIFICATION_EVENT_POLICIES,
  NOTIFICATION_PLATFORM_META,
} from '../notifications.config';
import {
  isNotificationEventEnabled,
  useNotificationPreferencesStore,
} from '../stores/notification-preferences-store';
import type {
  NotificationCategory,
  NotificationEventPolicy,
  NotificationPlatform,
} from '../types';

const PLATFORMS: readonly NotificationPlatform[] = ['WEBSOCKET', 'TELEGRAM'];

const CATEGORY_ORDER: readonly NotificationCategory[] = [
  'join_request',
  'friend_request',
  'poll',
  'lottery',
  'checklist',
  'announcement',
  'wallet',
];

const CATEGORY_GROUP_LABELS: Record<NotificationCategory, string> = {
  join_request: 'اکیپ و اعضا',
  friend_request: 'دوستی',
  poll: 'نظرسنجی',
  lottery: 'قرعه‌کشی',
  checklist: 'چک‌لیست و همیار',
  announcement: 'پشتیبانی و اعلانات',
  wallet: 'تسویه و کیف پول',
};

export interface NotificationSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isTelegramConnected?: boolean;
  isTelegramStatusLoading?: boolean;
  onConnectTelegram?: () => void;
}

export function NotificationSettingsDialog({
  open,
  onOpenChange,
  isTelegramConnected,
  isTelegramStatusLoading = false,
  onConnectTelegram,
}: NotificationSettingsDialogProps) {
  const [platform, setPlatform] = useState<NotificationPlatform>('WEBSOCKET');
  const [expandedCategories, setExpandedCategories] = useState<
    Record<string, boolean>
  >({ join_request: true });
  const shouldReduceMotion = useReducedMotion();
  const overrides = useNotificationPreferencesStore((state) => state.overrides);

  const preferencesQuery = useNotificationPreferencesQuery(open);
  const updateMutation = useUpdateNotificationPreference();

  const { groupedToggleablePolicies, mandatoryPolicies } = useMemo(() => {
    const supported = NOTIFICATION_EVENT_POLICIES.filter((policy) =>
      policy.platforms.includes(platform),
    );
    const toggleable = supported.filter(
      (policy) => !policy.mandatoryOn.includes(platform),
    );
    const byCategory = new Map<
      NotificationCategory,
      NotificationEventPolicy[]
    >();
    for (const policy of toggleable) {
      const list = byCategory.get(policy.category) ?? [];
      list.push(policy);
      byCategory.set(policy.category, list);
    }
    const grouped = CATEGORY_ORDER.flatMap((category) => {
      const items = byCategory.get(category);
      return items && items.length > 0 ? [{ category, items }] : [];
    });

    return {
      groupedToggleablePolicies: grouped,
      mandatoryPolicies: supported.filter((policy) =>
        policy.mandatoryOn.includes(platform),
      ),
    };
  }, [platform]);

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
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setPlatform(item)}
                  className={cn(
                    'flex min-w-0 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-2.5 sm:text-caption',
                    isActive
                      ? 'bg-primary-70 text-white shadow-2xs'
                      : 'text-primary-70 hover:bg-primary-10',
                  )}
                >
                  <span className="truncate">
                    {NOTIFICATION_PLATFORM_META[item].label}
                  </span>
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
              {platform === 'TELEGRAM' &&
                !isTelegramStatusLoading &&
                isTelegramConnected === false && (
                  <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-accent-30 bg-accent-10/60 px-3.5 py-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-accent-20"
                      >
                        <img
                          src={telegramIcon}
                          alt=""
                          width={18}
                          height={18}
                          className="size-4.5 object-contain"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="text-caption font-bold text-primary-80">
                          حساب تلگرام متصل نیست
                        </p>
                        <p className="text-[11px] text-neutral-70">
                          برای دریافت این اعلان‌ها ابتدا ربات را وصل کنید.
                        </p>
                      </div>
                    </div>

                    {onConnectTelegram && (
                      <Button
                        type="button"
                        size="md"
                        onClick={onConnectTelegram}
                        startIcon={<Send className="size-3.5" />}
                        className="h-8 shrink-0 rounded-lg bg-primary-70 px-3 text-caption font-semibold text-white hover:bg-primary-80"
                      >
                        اتصال
                      </Button>
                    )}
                  </div>
                )}

              <div className="flex flex-col gap-2.5">
                {groupedToggleablePolicies.map(({ category, items }) => {
                  const meta = NOTIFICATION_CATEGORY_META[category];
                  const Icon = meta.icon;
                  const isExpanded = Boolean(expandedCategories[category]);

                  return (
                    <section
                      key={`${platform}-${category}`}
                      className={cn(
                        'overflow-hidden rounded-2xl border border-primary-20/75 transition-colors',
                        isExpanded ? 'bg-primary-10/20' : 'bg-white',
                      )}
                    >
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedCategories((prev) => ({
                            ...prev,
                            [category]: !prev[category],
                          }))
                        }
                        className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-3 text-start focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'flex size-7 shrink-0 items-center justify-center rounded-lg border border-primary-20/40',
                              meta.tileClass,
                              meta.iconClass,
                            )}
                          >
                            <Icon className="size-4 shrink-0" strokeWidth={2} />
                          </span>
                          <h3 className="truncate text-paragraph-sm font-bold text-primary-80">
                            {CATEGORY_GROUP_LABELS[category]}
                          </h3>
                          <span className="shrink-0 rounded-full bg-primary-10/80 px-2 py-0.5 text-[11px] font-semibold text-primary-70 tabular-nums">
                            {formatNumber(items.length)} مورد
                          </span>
                        </div>

                        <ChevronDown
                          aria-hidden="true"
                          className={cn(
                            'size-4 shrink-0 text-primary-70 transition-transform duration-200',
                            isExpanded && 'rotate-180',
                          )}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded ? (
                          <motion.div
                            key="content"
                            initial={
                              shouldReduceMotion
                                ? { opacity: 1 }
                                : { height: 0, opacity: 0 }
                            }
                            animate={
                              shouldReduceMotion
                                ? { opacity: 1 }
                                : { height: 'auto', opacity: 1 }
                            }
                            exit={
                              shouldReduceMotion
                                ? { opacity: 0 }
                                : { height: 0, opacity: 0 }
                            }
                            transition={
                              shouldReduceMotion
                                ? { duration: 0 }
                                : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
                            }
                            className="overflow-hidden"
                          >
                            <div className="flex flex-col gap-2 px-3 pb-3">
                              {items.map((policy) => {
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
                                      'flex items-center justify-between gap-3 rounded-xl border border-primary-20/60 bg-white px-3.5 py-2.5 transition-opacity',
                                      !isEnabled && 'opacity-75',
                                    )}
                                  >
                                    <label
                                      htmlFor={switchId}
                                      className="min-w-0 flex-1 cursor-pointer truncate text-start text-paragraph-sm font-semibold text-primary-80"
                                    >
                                      {policy.label}
                                    </label>

                                    <Switch
                                      id={switchId}
                                      checked={isEnabled}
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
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </section>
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
                          <div className="flex min-w-0 flex-1 items-center gap-1.5">
                            <span className="truncate text-caption font-bold text-primary-80">
                              {policy.label}
                            </span>
                            <span className="shrink-0 rounded-md bg-primary-20/70 px-1.5 py-0.25 text-[10px] font-medium text-primary-70">
                              ضروری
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
      </DialogContent>
    </Dialog>
  );
}
