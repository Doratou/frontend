import { useId, useState } from 'react';
import {
  Bell,
  ChevronDown,
  LogOut,
  Send,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import telegramIcon from '@/assets/profile/telegram.svg';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { LoadingButton } from '@/components/custom/loading-button';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import type { ProfilePreferences } from '../types';

export interface ProfileTelegramCardProps {
  isConnected: boolean;
  onToggleConnection: () => void;
}

export function ProfileTelegramCard({
  isConnected,
  onToggleConnection,
}: ProfileTelegramCardProps) {
  return (
    <section
      aria-label="ربات تلگرام"
      className="relative isolate flex flex-col gap-3.5 overflow-hidden rounded-[20px] border border-white bg-gradient-to-br from-white via-white to-info-10/50 p-[17px] shadow-[0_4px_18px_rgba(58,53,135,0.05)] transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(58,53,135,0.08)] sm:gap-4 sm:p-5"
    >
      <Send
        aria-hidden="true"
        className="pointer-events-none absolute -end-4 -bottom-4 -z-10 size-24 rotate-[-12deg] text-info-50 opacity-[0.06]"
      />

      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-[0_2px_10px_rgba(58,53,135,0.12)] ring-4 ring-info-10"
          >
            <img
              src={telegramIcon}
              alt=""
              width={28}
              height={28}
              className="size-7 object-contain"
            />
          </div>
          <h2 className="truncate text-heading-6 leading-6 font-bold text-primary-80">
            ربات تلگرام
          </h2>
        </div>

        <span
          className={cn(
            'inline-flex h-8 shrink-0 items-center rounded-[8px] border-[1.5px] px-3 text-caption font-semibold',
            isConnected
              ? 'border-success-50 bg-success-10 text-success-60'
              : 'border-accent-40 bg-accent-10 text-accent-60',
          )}
        >
          {isConnected ? 'متصل شده' : 'متصل نشده'}
        </span>
      </div>

      <p className="text-caption leading-[18px] text-neutral-70">
        {isConnected
          ? 'حساب شما به ربات دوراتو متصل است و اعلان‌ها در تلگرام ارسال می‌شوند.'
          : 'حساب خود را به ربات دوراتو وصل کنید تا اعلان‌ها و یادآوری‌ها را در تلگرام دریافت کنید.'}
      </p>

      <Button
        type="button"
        variant={isConnected ? 'outline' : 'default'}
        size="lg"
        onClick={onToggleConnection}
        startIcon={<Send className="size-5" />}
        className="h-[42px] w-full cursor-pointer touch-manipulation rounded-[12px] text-button-lg font-medium transition-transform active:scale-[0.99]"
      >
        {isConnected ? 'قطع اتصال تلگرام' : 'اتصال به تلگرام'}
      </Button>
    </section>
  );
}

function SettingsToggleRow({
  icon: Icon,
  title,
  description,
  checked,
  disabled = false,
  className = 'py-3',
  onCheckedChange,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  className?: string;
  onCheckedChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 transition-opacity',
        disabled && 'opacity-55',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-primary-10 text-primary-70"
        >
          <Icon className="size-[18px]" />
        </div>
        <label
          htmlFor={id}
          className={cn(
            'flex min-w-0 flex-col gap-0.5',
            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
          )}
        >
          <span className="truncate text-button-sm font-medium text-neutral-80">
            {title}
          </span>
          <span className="truncate text-caption text-neutral-70">
            {description}
          </span>
        </label>
      </div>
      <Switch
        id={id}
        disabled={disabled}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="data-checked:bg-primary-70"
      />
    </div>
  );
}

export interface ProfileSettingsCardProps {
  preferences: ProfilePreferences;
  isTelegramConnected: boolean;
  onChangePreference: <K extends keyof ProfilePreferences>(
    key: K,
    value: ProfilePreferences[K],
  ) => void;
  forceExpanded?: boolean;
}

export function ProfileSettingsCard({
  preferences,
  isTelegramConnected,
  onChangePreference,
  forceExpanded = false,
}: ProfileSettingsCardProps) {
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);

  return (
    <section
      aria-label="تنظیمات"
      className="flex h-full flex-col rounded-[20px] border border-primary-20/80 bg-white p-[17px] shadow-[0_4px_18px_rgba(58,53,135,0.05)] transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(58,53,135,0.08)] sm:p-5 md:border-white"
    >
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5 md:pb-2">
          <h2 className="text-heading-5 leading-7 font-bold text-primary-80">
            تنظیمات
          </h2>
          <p className="text-caption leading-[18px] text-neutral-70">
            اعلان‌های حساب شما
          </p>
        </div>

        {!forceExpanded && (
          <Button
            type="button"
            variant="outline"
            size="icon-md"
            radius="full"
            aria-expanded={isMobileExpanded}
            aria-label={isMobileExpanded ? 'بستن تنظیمات' : 'نمایش تنظیمات'}
            onClick={() => setIsMobileExpanded((open) => !open)}
            className="size-8.5 shrink-0 cursor-pointer border-primary-20 bg-primary-10/70 text-primary-70 after:absolute after:inset-0 hover:bg-primary-10 md:hidden md:after:hidden"
          >
            <ChevronDown
              aria-hidden="true"
              className={cn(
                'size-4 transition-transform duration-200 motion-reduce:transition-none',
                isMobileExpanded && 'rotate-180',
              )}
            />
          </Button>
        )}
      </div>

      <div
        className={cn(
          'flex-col pt-2 md:pt-0',
          forceExpanded || isMobileExpanded ? 'flex' : 'hidden md:flex',
        )}
      >
        <SettingsToggleRow
          icon={Bell}
          title="اعلان‌های برنامه"
          description="دریافت اعلان درخواست‌ها و رویدادها"
          checked={preferences.appNotifications}
          onCheckedChange={(checked) =>
            onChangePreference('appNotifications', checked)
          }
        />

        <div className="h-px w-full bg-primary-10" />

        <SettingsToggleRow
          icon={Send}
          title="اعلان‌های تلگرام"
          description={
            isTelegramConnected
              ? 'دریافت اعلان‌ها در ربات تلگرام'
              : 'ابتدا حساب تلگرام را وصل کنید'
          }
          disabled={!isTelegramConnected}
          checked={isTelegramConnected && preferences.telegramNotifications}
          className="pt-3"
          onCheckedChange={(checked) =>
            onChangePreference('telegramNotifications', checked)
          }
        />
      </div>
    </section>
  );
}

export interface ProfileAccountActionsCardProps {
  isLoggingOut?: boolean;
  isDeletingAccount?: boolean;
  onLogout: () => void;
  onDeleteAccount: () => void;
}

export function ProfileAccountActionsCard({
  isLoggingOut = false,
  isDeletingAccount = false,
  onLogout,
  onDeleteAccount,
}: ProfileAccountActionsCardProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  return (
    <>
      <section
        aria-label="عملیات حساب کاربری"
        className="grid grid-cols-1 rounded-[20px] border border-primary-20/80 bg-white p-[17px] shadow-[0_4px_18px_rgba(58,53,135,0.05)] transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(58,53,135,0.08)] md:grid-cols-2 md:border-white md:p-5"
      >
        <div className="flex flex-col gap-3 pb-3.5 sm:flex-row sm:items-center sm:justify-between md:pe-5 md:pb-0">
          <div className="flex min-w-0 items-center gap-3">
            <div
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-primary-70 shadow-[0_2px_10px_rgba(58,53,135,0.12)] ring-4 ring-primary-10"
            >
              <LogOut className="size-5 rtl:-scale-x-100" />
            </div>
            <div className="min-w-0">
              <p className="text-button-sm font-bold text-neutral-80">
                خروج از حساب
              </p>
              <p className="text-caption leading-[18px] text-neutral-70">
                از این دستگاه خارج می‌شوید.
              </p>
            </div>
          </div>

          <LoadingButton
            type="button"
            variant="outline"
            isLoading={isLoggingOut}
            loadingText="در حال خروج…"
            onClick={onLogout}
            startIcon={<LogOut className="size-4 rtl:-scale-x-100" />}
            className="h-[35px] w-full shrink-0 cursor-pointer touch-manipulation rounded-[10px] border-primary-70 px-3.5 text-button-md text-primary-70 transition-all hover:bg-primary-10 active:scale-95 sm:w-auto"
          >
            خروج
          </LoadingButton>
        </div>

        <div className="flex flex-col gap-3 border-t border-primary-10 pt-3.5 sm:flex-row sm:items-center sm:justify-between md:border-s md:border-t-0 md:ps-5 md:pt-0">
          <div className="flex min-w-0 items-center gap-3">
            <div
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-danger-50 shadow-[0_2px_10px_rgba(166,31,35,0.12)] ring-4 ring-danger-10"
            >
              <Trash2 className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-button-sm font-bold text-danger-50">
                حذف حساب کاربری
              </p>
              <p className="text-caption leading-[18px] text-neutral-70">
                این کار قابل بازگشت نیست.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => setDeleteDialogOpen(true)}
            startIcon={<Trash2 className="size-4" />}
            className="h-[35px] w-full shrink-0 cursor-pointer touch-manipulation rounded-[10px] border-danger-50 bg-danger-10 px-3 text-button-md text-danger-50 transition-all hover:bg-danger-20/70 active:scale-95 active:bg-danger-20 sm:w-auto"
          >
            حذف حساب
          </Button>
        </div>
      </section>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="حذف حساب کاربری"
        description="آیا از حذف دائمی حساب کاربری خود مطمئن هستید؟ تمامی اطلاعات و عضویت‌های شما حذف خواهد شد و این عملیات قابل بازگشت نیست."
        confirmLabel="حذف حساب"
        loadingText="در حال حذف…"
        tone="danger"
        isLoading={isDeletingAccount}
        onConfirm={onDeleteAccount}
      />
    </>
  );
}
