import { DeviceSettings } from './DeviceSettings';
import { useId, useState } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronLeft,
  LogOut,
  Send,
  SlidersHorizontal,
  Trash2,
  X,
  type LucideIcon,
} from 'lucide-react';
import telegramIcon from '@/assets/profile/telegram.svg';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { LoadingButton } from '@/components/custom/loading-button';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import type { ProfilePreferences } from '../types';

export interface ProfileTelegramCardProps {
  isConnected: boolean;
  botUsername?: string | null;
  isLoading?: boolean;
  isUnlinking?: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function ProfileTelegramCard({
  isConnected,
  botUsername,
  isLoading = false,
  isUnlinking = false,
  onConnect,
  onDisconnect,
}: ProfileTelegramCardProps) {
  const [unlinkDialogOpen, setUnlinkDialogOpen] = useState(false);

  return (
    <>
      <section
        aria-label="ربات تلگرام"
        className="relative isolate flex flex-col gap-3.5 overflow-hidden rounded-[20px] border border-white bg-gradient-to-br from-white via-white to-info-10/50 p-[17px] shadow-[0_4px_18px_rgba(58,53,135,0.05)] transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(58,53,135,0.08)] sm:gap-4 sm:p-5"
      >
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
            <div className="min-w-0">
              <h2 className="truncate text-heading-6 leading-6 font-bold text-primary-80">
                ربات تلگرام
              </h2>
              {botUsername && isConnected ? (
                <p
                  dir="ltr"
                  className="truncate text-start text-[11px] font-medium text-neutral-60"
                >
                  @{botUsername}
                </p>
              ) : null}
            </div>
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

        <LoadingButton
          type="button"
          variant={isConnected ? 'outline' : 'default'}
          size="lg"
          isLoading={isLoading || isUnlinking}
          loadingText={isUnlinking ? 'در حال قطع اتصال…' : 'در حال بررسی…'}
          onClick={() => {
            if (isConnected) {
              setUnlinkDialogOpen(true);
            } else {
              onConnect();
            }
          }}
          startIcon={<Send className="size-5" />}
          className="h-[42px] w-full cursor-pointer touch-manipulation rounded-[12px] text-button-lg font-medium transition-transform active:scale-[0.99]"
        >
          {isConnected ? 'قطع اتصال تلگرام' : 'اتصال به تلگرام'}
        </LoadingButton>
      </section>

      <ConfirmDialog
        open={unlinkDialogOpen}
        onOpenChange={setUnlinkDialogOpen}
        title="قطع اتصال تلگرام"
        description="آیا مطمئن هستید که می‌خواهید اتصال حساب خود به ربات تلگرام دوراتو را قطع کنید؟ پس از قطع اتصال، تا زمانی که دوباره وصل نشوید، اعلانی در تلگرام دریافت نخواهید کرد."
        confirmLabel="قطع اتصال"
        loadingText="در حال قطع اتصال…"
        tone="danger"
        isLoading={isUnlinking}
        onConfirm={() => {
          setUnlinkDialogOpen(false);
          onDisconnect();
        }}
      />
    </>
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
  appDescription?: string;
  telegramDescription?: string;
  isUpdatingApp?: boolean;
  isUpdatingTelegram?: boolean;
  onChangePreference: <K extends keyof ProfilePreferences>(
    key: K,
    value: ProfilePreferences[K],
  ) => void;
  onOpenDetailedSettings?: () => void;
  forceExpanded?: boolean;
}

export function ProfileSettingsCard({
  preferences,
  isTelegramConnected,
  appDescription = 'دریافت اعلان درخواست‌ها و رویدادها',
  telegramDescription,
  isUpdatingApp = false,
  isUpdatingTelegram = false,
  onChangePreference,
  onOpenDetailedSettings,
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
            اعلان‌ها و تنظیمات دستگاه
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {onOpenDetailedSettings && (
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={onOpenDetailedSettings}
              startIcon={<SlidersHorizontal className="size-3.5" />}
              className="relative z-10 h-8 cursor-pointer rounded-lg px-2.5 text-caption font-semibold text-primary-70 hover:bg-primary-10"
            >
              جزئیات
            </Button>
          )}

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
          description={appDescription}
          disabled={isUpdatingApp}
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
            telegramDescription ??
            (isTelegramConnected
              ? 'دریافت اعلان‌ها در ربات تلگرام'
              : 'ابتدا حساب تلگرام را وصل کنید')
          }
          disabled={!isTelegramConnected || isUpdatingTelegram}
          checked={isTelegramConnected && preferences.telegramNotifications}
          className="pt-3"
          onCheckedChange={(checked) =>
            onChangePreference('telegramNotifications', checked)
          }
        />
        <DeviceSettings />
      </div>
    </section>
  );
}

export interface ProfileAccountActionsCardProps {
  isLoggingOut?: boolean;
  isDeletingAccount?: boolean;
  onLogout: () => void;
  onDeleteAccount: () => void;
  onOpenDeleteAccountPage?: () => void;
}

export function ProfileAccountActionsCard({
  isLoggingOut = false,
  isDeletingAccount = false,
  onLogout,
  onDeleteAccount,
  onOpenDeleteAccountPage,
}: ProfileAccountActionsCardProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  return (
    <>
      <section
        aria-label="عملیات حساب کاربری"
        className="grid grid-cols-1 rounded-[20px] border border-primary-20/80 bg-white p-[17px] shadow-[0_4px_18px_rgba(58,53,135,0.05)] transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(58,53,135,0.08)] md:grid-cols-2 md:border-white md:p-5"
      >
        {/* Mobile Logout Row (< md) */}
        <button
          type="button"
          onClick={() => setLogoutDialogOpen(true)}
          className="flex w-full cursor-pointer items-center justify-between gap-3 pb-3.5 text-start md:hidden"
        >
          <div className="flex items-center gap-2.5">
            <LogOut
              aria-hidden="true"
              className="size-5 shrink-0 text-primary-80 rtl:-scale-x-100"
            />
            <span className="text-button-sm font-bold text-primary-80">
              خروج از حساب کاربری
            </span>
          </div>
          <ChevronLeft
            aria-hidden="true"
            className="size-4.5 shrink-0 text-neutral-50"
          />
        </button>

        {/* Desktop Logout Block (>= md) */}
        <div className="hidden flex-col gap-3 pb-3.5 sm:flex-row sm:items-center sm:justify-between md:flex md:pe-5 md:pb-0">
          <div className="flex min-w-0 items-center gap-3">
            <div
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-primary-20/60 bg-white text-primary-70"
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
            onClick={() => setLogoutDialogOpen(true)}
            startIcon={<LogOut className="size-4 rtl:-scale-x-100" />}
            className="h-[35px] w-full shrink-0 cursor-pointer touch-manipulation rounded-[10px] border-primary-70 px-3.5 text-button-md text-primary-70 transition-all hover:bg-primary-10 active:scale-95 sm:w-auto"
          >
            خروج
          </LoadingButton>
        </div>

        {/* Mobile Delete Account Row (< md) */}
        <button
          type="button"
          onClick={() =>
            onOpenDeleteAccountPage
              ? onOpenDeleteAccountPage()
              : setDeleteDialogOpen(true)
          }
          className="flex w-full cursor-pointer items-center justify-between gap-3 border-t border-primary-10 pt-3.5 text-start md:hidden"
        >
          <div className="flex items-center gap-2.5">
            <Trash2
              aria-hidden="true"
              className="size-5 shrink-0 text-danger-50"
            />
            <span className="text-button-sm font-bold text-danger-50">
              حذف حساب کاربری
            </span>
          </div>
          <ChevronLeft
            aria-hidden="true"
            className="size-4.5 shrink-0 text-neutral-50"
          />
        </button>

        {/* Desktop Delete Account Block (>= md) */}
        <div className="hidden flex-col gap-3 border-t border-primary-10 pt-3.5 sm:flex-row sm:items-center sm:justify-between md:flex md:border-s md:border-t-0 md:ps-5 md:pt-0">
          <div className="flex min-w-0 items-center gap-3">
            <div
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-danger-20/70 bg-white text-danger-50"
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

      <Dialog
        open={logoutDialogOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !isLoggingOut) setLogoutDialogOpen(false);
        }}
      >
        <DialogContent className="max-w-md rounded-2xl max-sm:top-auto max-sm:right-0 max-sm:bottom-0 max-sm:left-0 max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-t-3xl max-sm:rounded-b-none max-sm:data-ending-style:translate-y-full max-sm:data-ending-style:scale-100 max-sm:data-starting-style:translate-y-full max-sm:data-starting-style:scale-100">
          <div className="flex items-center justify-between border-b border-neutral-20 px-4 py-3.5 sm:px-5">
            <DialogTitle className="text-heading-6 font-bold text-primary-80">
              از حساب کاربری خارج می‌شوید؟
            </DialogTitle>
            <Button
              type="button"
              variant="ghost"
              size="icon-md"
              radius="full"
              disabled={isLoggingOut}
              onClick={() => setLogoutDialogOpen(false)}
              aria-label="بستن"
              className="size-8 text-neutral-60 hover:text-primary-80"
            >
              <X className="size-4" />
            </Button>
          </div>

          <DialogDescription className="px-4 py-4 text-paragraph-sm leading-6 text-neutral-70 sm:px-5">
            با خروج از حساب کاربری، از این دستگاه خارج می‌شوید و هر زمان بخواهید
            می‌توانید مجدداً وارد حساب خود شوید.
          </DialogDescription>

          <div className="grid grid-cols-2 gap-2.5 border-t border-neutral-20/80 px-4 py-3 max-sm:pb-7 sm:px-5">
            <LoadingButton
              type="button"
              isLoading={isLoggingOut}
              loadingText="در حال خروج…"
              onClick={() => {
                setLogoutDialogOpen(false);
                onLogout();
              }}
              className="h-11 w-full rounded-xl bg-danger-50 text-button-sm font-bold text-white hover:bg-danger-60 sm:h-10"
            >
              خروج از حساب
            </LoadingButton>
            <Button
              type="button"
              variant="outline"
              disabled={isLoggingOut}
              onClick={() => setLogoutDialogOpen(false)}
              className="h-11 w-full rounded-xl border-danger-40 text-button-sm font-bold text-danger-50 hover:bg-danger-10/60 sm:h-10"
            >
              انصراف
            </Button>
          </div>
        </DialogContent>
      </Dialog>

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

export function ProfileDeleteAccountView({
  isDeletingAccount = false,
  onConfirmDelete,
  onCancel,
}: {
  isDeletingAccount?: boolean;
  onConfirmDelete: () => void;
  onCancel: () => void;
}) {
  return (
    <section
      aria-label="حذف حساب کاربری"
      className="flex flex-col gap-4 rounded-[20px] border border-danger-20/80 bg-white p-4 shadow-[0_4px_18px_rgba(58,53,135,0.05)]"
    >
      <div className="flex items-center gap-3">
        <div
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-danger-20 bg-danger-10/60 text-danger-50"
        >
          <Trash2 className="size-5" />
        </div>
        <div className="min-w-0">
          <h3 className="text-heading-6 font-bold text-danger-50">
            حذف دائمی حساب کاربری
          </h3>
          <p className="text-caption text-neutral-70">
            این عملیات غیرقابل بازگشت است.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-2xl border border-danger-20/60 bg-danger-10/35 p-3.5 text-caption leading-5 text-neutral-70">
        <p className="font-bold text-danger-60">
          با حذف حساب کاربری چه اتفاقی می‌افتد؟
        </p>
        <ul className="list-disc space-y-1.5 ps-4">
          <li>
            تمامی اطلاعات پروفایل، شماره تماس، ایمیل و تاریخچه حساب شما به‌صورت
            دائمی پاک می‌شود.
          </li>
          <li>
            موجودی توکن‌ها و دسترسی شما به تمامی اکیپ‌ها، دنگ‌ها و گالری‌های
            گروهی از بین می‌رود.
          </li>
          <li>
            امکان بازیابی حساب یا داده‌های پاک‌شده پس از تأیید نهایی وجود نخواهد
            داشت.
          </li>
        </ul>
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <LoadingButton
          type="button"
          isLoading={isDeletingAccount}
          loadingText="در حال حذف…"
          onClick={onConfirmDelete}
          className="h-11 w-full rounded-xl bg-danger-50 text-button-sm font-bold text-white hover:bg-danger-60"
        >
          حذف حساب
        </LoadingButton>
        <Button
          type="button"
          variant="outline"
          disabled={isDeletingAccount}
          onClick={onCancel}
          className="h-11 w-full rounded-xl border-neutral-30 text-button-sm font-bold text-neutral-70 hover:bg-neutral-10"
        >
          انصراف
        </Button>
      </div>
    </section>
  );
}
