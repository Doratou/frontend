import { lazy, Suspense, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import {
  ArrowRight,
  ChevronLeft,
  Send,
  Settings,
  ShieldAlert,
  UserRound,
} from 'lucide-react';
import type {
  CardVisibility,
  ContactDialogField,
  ProfileData,
  ProfilePreferences,
} from '../types';
import { ProfileCompletionCard } from './ProfileCompletionCard';
import type { ContactOtpChallenge } from './ProfileContactDialog';
import { ProfileHeroCard } from './ProfileHeroCard';
import type { PasswordChangeResult } from './ProfilePasswordDialog';
import { ProfilePersonalInfoCard } from './ProfilePersonalInfoCard';
import {
  ProfileAccountActionsCard,
  ProfileDeleteAccountView,
  ProfileSettingsCard,
  ProfileTelegramCard,
} from './ProfileSidebarCards';
import { ProfileWalletCard } from './ProfileWalletCard';

const ProfileContactDialog = lazy(() =>
  import('./ProfileContactDialog').then((m) => ({
    default: m.ProfileContactDialog,
  })),
);

const ProfilePasswordDialog = lazy(() =>
  import('./ProfilePasswordDialog').then((m) => ({
    default: m.ProfilePasswordDialog,
  })),
);

const ProfileAvatarPickerDialog = lazy(() =>
  import('./ProfileAvatarPickerDialog').then((m) => ({
    default: m.ProfileAvatarPickerDialog,
  })),
);

export interface ProfilePageViewProps {
  profile: ProfileData;
  tokenPriceToman?: number | null;
  preferences: ProfilePreferences;
  telegramBotUsername?: string | null;
  isTelegramStatusLoading?: boolean;
  isUnlinkingTelegram?: boolean;
  appNotificationsDescription?: string;
  telegramNotificationsDescription?: string;
  isUpdatingAppNotifications?: boolean;
  isUpdatingTelegramNotifications?: boolean;
  isUploadingAvatar?: boolean;
  isRegeneratingFriendCode?: boolean;
  isSavingName?: boolean;
  isSavingCard?: boolean;
  isLoggingOut?: boolean;
  isDeletingAccount?: boolean;
  onAvatarChange: (file: File) => void;
  avatarBaseSeed: string;
  selectedPresetId?: string | null;
  onSelectPresetAvatar: (presetId: string) => Promise<boolean>;
  onRefreshFriendCode: () => void;
  onIncreaseTokens: () => void;
  onSaveDisplayName: (nextName: string) => Promise<boolean>;
  onSaveCardSettings: (next: {
    cardNumber: string | null;
    cardVisibility: CardVisibility;
  }) => Promise<boolean>;
  onSendContactOtp: (
    field: ContactDialogField,
    value: string,
  ) => Promise<ContactOtpChallenge>;
  onVerifyAndSaveContact: (
    field: ContactDialogField,
    value: string,
    code: string,
  ) => Promise<void>;
  onChangePassword: (input: {
    oldPassword: string;
    newPassword: string;
  }) => Promise<PasswordChangeResult>;
  onConnectTelegram: () => void;
  onDisconnectTelegram: () => void;
  renderMobileTelegramLink?: (onClose: () => void) => ReactNode;
  onChangePreference: <K extends keyof ProfilePreferences>(
    key: K,
    value: ProfilePreferences[K],
  ) => void;
  onOpenDetailedNotificationSettings?: () => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
}

export function ProfilePageView({
  profile,
  tokenPriceToman,
  preferences,
  telegramBotUsername,
  isTelegramStatusLoading = false,
  isUnlinkingTelegram = false,
  appNotificationsDescription,
  telegramNotificationsDescription,
  isUpdatingAppNotifications = false,
  isUpdatingTelegramNotifications = false,
  isUploadingAvatar = false,
  isRegeneratingFriendCode = false,
  isSavingName = false,
  isSavingCard = false,
  isLoggingOut = false,
  isDeletingAccount = false,
  onAvatarChange,
  avatarBaseSeed,
  selectedPresetId,
  onSelectPresetAvatar,
  onRefreshFriendCode,
  onIncreaseTokens,
  onSaveDisplayName,
  onSaveCardSettings,
  onSendContactOtp,
  onVerifyAndSaveContact,
  onChangePassword,
  onConnectTelegram,
  onDisconnectTelegram,
  renderMobileTelegramLink,
  onChangePreference,
  onOpenDetailedNotificationSettings,
  onLogout,
  onDeleteAccount,
}: ProfilePageViewProps) {
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const cardInputRef = useRef<HTMLInputElement>(null);
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [contactDialogSession, setContactDialogSession] = useState(0);
  const [contactDialogField, setContactDialogField] =
    useState<ContactDialogField>('email');
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [passwordDialogSession, setPasswordDialogSession] = useState(0);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [avatarPickerSession, setAvatarPickerSession] = useState(0);
  const [isPersonalMobileOpen, setIsPersonalMobileOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const rawSection = searchParams.get('section');
  const mobileSection:
    | 'completion'
    | 'personal'
    | 'telegram'
    | 'settings'
    | 'account'
    | 'delete-account'
    | null =
    rawSection === 'completion' ||
    rawSection === 'personal' ||
    rawSection === 'telegram' ||
    rawSection === 'settings' ||
    rawSection === 'account' ||
    rawSection === 'delete-account'
      ? rawSection
      : null;
  const setMobileSection = (
    next:
      | 'completion'
      | 'personal'
      | 'telegram'
      | 'settings'
      | 'account'
      | 'delete-account'
      | null,
  ) => {
    const nextParams = new URLSearchParams(searchParams);
    if (next) {
      nextParams.set('section', next);
    } else {
      nextParams.delete('section');
    }
    setSearchParams(nextParams);
  };
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingCard, setIsEditingCard] = useState(false);

  const openContactDialog = (field: ContactDialogField) => {
    setContactDialogField(field);
    setContactDialogSession((session) => session + 1);
    setContactDialogOpen(true);
  };

  const openPasswordDialog = () => {
    setPasswordDialogSession((session) => session + 1);
    setPasswordDialogOpen(true);
  };

  const openAvatarPicker = () => {
    setAvatarPickerSession((session) => session + 1);
    setAvatarPickerOpen(true);
  };

  const focusNameInput = () => {
    setMobileSection('personal');
    setIsPersonalMobileOpen(true);
    setIsEditingName(true);
    requestAnimationFrame(() => {
      nameInputRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      nameInputRef.current?.focus();
    });
  };

  const focusCardInput = () => {
    setMobileSection('personal');
    setIsPersonalMobileOpen(true);
    setIsEditingCard(true);
    requestAnimationFrame(() => {
      cardInputRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      cardInputRef.current?.focus();
    });
  };

  const mobileSectionTitles = {
    completion: 'تکمیل پروفایل',
    personal: 'اطلاعات شخصی',
    telegram: 'اتصال به تلگرام',
    settings: 'تنظیمات',
    account: 'مدیریت حساب',
    'delete-account': 'حذف حساب کاربری',
  } as const;

  const mobileMenuItems = [
    {
      id: 'personal' as const,
      label: 'اطلاعات شخصی',
      description: 'اطلاعات هویتی، تماس و رمز عبور',
      icon: UserRound,
      badge:
        Boolean(profile.phone?.trim()) && profile.isPhoneVerified
          ? 'تایید شده'
          : null,
      badgeConnected: true,
    },
    {
      id: 'telegram' as const,
      label: 'اتصال به تلگرام',
      description: 'دریافت اعلان‌ها و یادآوری‌ها در تلگرام',
      icon: Send,
      badge: profile.isTelegramConnected ? 'متصل' : 'متصل نیست',
      badgeConnected: profile.isTelegramConnected,
    },
    {
      id: 'settings' as const,
      label: 'تنظیمات',
      description: 'مدیریت اعلان‌های حساب',
      icon: Settings,
      badge: null,
      badgeConnected: false,
    },
    {
      id: 'account' as const,
      label: 'خروج و مدیریت حساب',
      description: 'خروج از دستگاه یا حذف دائمی حساب',
      icon: ShieldAlert,
      badge: null,
      badgeConnected: false,
    },
  ];

  return (
    <div className="flex w-full flex-col gap-3 pb-4 sm:gap-4">
      <div className={mobileSection !== null ? 'hidden lg:block' : undefined}>
        <ProfileHeroCard
          displayName={profile.displayName}
          role={profile.role}
          joinedAtMs={profile.joinedAtMs}
          avatarUrl={profile.avatarUrl}
          fallbackAvatarUrl={profile.fallbackAvatarUrl}
          avatarSeed={profile.avatarSeed}
          avatarPresetId={profile.avatarPresetId}
          friendCode={profile.friendCode}
          walletBalance={profile.walletBalance}
          isUploadingAvatar={isUploadingAvatar}
          isRegeneratingFriendCode={isRegeneratingFriendCode}
          avatarInputRef={avatarInputRef}
          onAvatarChange={onAvatarChange}
          onOpenAvatarPicker={openAvatarPicker}
          onRefreshFriendCode={onRefreshFriendCode}
          onIncreaseTokens={onIncreaseTokens}
        />
      </div>

      {/* Mobile layout: Completion banner + Digikala-style rows OR full-screen sub-page */}
      <div className="flex flex-col gap-3 lg:hidden">
        {mobileSection === null ? (
          <>
            <ProfileCompletionCard
              hasDisplayName={profile.displayName.trim().length >= 2}
              hasAvatar={Boolean(
                profile.avatarUrl || profile.fallbackAvatarUrl,
              )}
              hasVerifiedPhone={
                Boolean(profile.phone?.trim()) && profile.isPhoneVerified
              }
              hasEmail={Boolean(profile.email?.trim())}
              hasCardNumber={Boolean(profile.cardNumber)}
              isTelegramConnected={profile.isTelegramConnected}
              onEditName={focusNameInput}
              onUploadAvatar={openAvatarPicker}
              onEditPhone={() => openContactDialog('phone')}
              onEditEmail={() => openContactDialog('email')}
              onEditCard={focusCardInput}
              onConnectTelegram={onConnectTelegram}
              onMobileOpen={() => setMobileSection('completion')}
            />

            <nav
              aria-label="بخش‌های پروفایل"
              className="divide-y divide-neutral-20/80 overflow-hidden rounded-[20px] border border-primary-20/80 bg-white shadow-[0_2px_12px_rgba(58,53,135,0.05)]"
            >
              {mobileMenuItems.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMobileSection(item.id)}
                    className="flex w-full cursor-pointer touch-manipulation items-center justify-between gap-3 px-4 py-3.5 text-start transition-colors hover:bg-primary-10/35 active:bg-primary-10/60"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <ItemIcon
                        aria-hidden="true"
                        className="size-5 shrink-0 text-primary-70"
                      />
                      <div className="min-w-0">
                        <span className="block truncate text-sm font-bold text-primary-80">
                          {item.label}
                        </span>
                        <span className="block truncate text-caption text-neutral-60">
                          {item.description}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {item.badge && (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            item.badgeConnected
                              ? 'bg-success-10 text-success-60'
                              : 'bg-neutral-10 text-neutral-60'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      <ChevronLeft
                        aria-hidden="true"
                        className="size-4.5 text-neutral-50"
                      />
                    </div>
                  </button>
                );
              })}
            </nav>
          </>
        ) : mobileSection === 'telegram' &&
          !profile.isTelegramConnected &&
          renderMobileTelegramLink ? (
          <div className="fixed inset-0 z-50 flex flex-col bg-white">
            {renderMobileTelegramLink(() => setMobileSection(null))}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="-mx-4 -mt-3 flex items-center gap-2 border-b border-primary-20/70 bg-white px-4 py-2.5">
              <button
                type="button"
                aria-label="بازگشت"
                onClick={() =>
                  setMobileSection(
                    mobileSection === 'delete-account' ? 'account' : null,
                  )
                }
                className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-primary-80 transition-colors hover:bg-primary-10/60"
              >
                <ArrowRight aria-hidden="true" className="size-5" />
              </button>
              <h2 className="truncate text-sm font-extrabold text-primary-80">
                {mobileSectionTitles[mobileSection]}
              </h2>
            </div>

            {mobileSection === 'completion' && (
              <ProfileCompletionCard
                forceExpanded
                hasDisplayName={profile.displayName.trim().length >= 2}
                hasAvatar={Boolean(
                  profile.avatarUrl || profile.fallbackAvatarUrl,
                )}
                hasVerifiedPhone={
                  Boolean(profile.phone?.trim()) && profile.isPhoneVerified
                }
                hasEmail={Boolean(profile.email?.trim())}
                hasCardNumber={Boolean(profile.cardNumber)}
                isTelegramConnected={profile.isTelegramConnected}
                onEditName={focusNameInput}
                onUploadAvatar={openAvatarPicker}
                onEditPhone={() => openContactDialog('phone')}
                onEditEmail={() => openContactDialog('email')}
                onEditCard={focusCardInput}
                onConnectTelegram={onConnectTelegram}
              />
            )}

            {mobileSection === 'personal' && (
              <ProfilePersonalInfoCard
                displayName={profile.displayName}
                email={profile.email}
                phone={profile.phone}
                isPhoneVerified={profile.isPhoneVerified}
                isEmailVerified={profile.isEmailVerified}
                cardNumber={profile.cardNumber}
                cardVisibility={profile.cardVisibility}
                passwordLastChangedLabel={profile.passwordLastChangedLabel}
                isSavingName={isSavingName}
                isSavingCard={isSavingCard}
                nameInputRef={nameInputRef}
                cardInputRef={cardInputRef}
                isEditingName={isEditingName}
                isEditingCard={isEditingCard}
                onEditingNameChange={setIsEditingName}
                onEditingCardChange={setIsEditingCard}
                onSaveDisplayName={onSaveDisplayName}
                onSaveCardSettings={onSaveCardSettings}
                onOpenContactDialog={openContactDialog}
                onOpenPasswordDialog={openPasswordDialog}
                mobileExpanded
              />
            )}

            {mobileSection === 'telegram' && (
              <ProfileTelegramCard
                isConnected={profile.isTelegramConnected}
                botUsername={telegramBotUsername}
                isLoading={isTelegramStatusLoading}
                isUnlinking={isUnlinkingTelegram}
                onConnect={onConnectTelegram}
                onDisconnect={onDisconnectTelegram}
              />
            )}

            {mobileSection === 'settings' && (
              <ProfileSettingsCard
                forceExpanded
                preferences={preferences}
                isTelegramConnected={profile.isTelegramConnected}
                appDescription={appNotificationsDescription}
                telegramDescription={telegramNotificationsDescription}
                isUpdatingApp={isUpdatingAppNotifications}
                isUpdatingTelegram={isUpdatingTelegramNotifications}
                onChangePreference={onChangePreference}
                onOpenDetailedSettings={onOpenDetailedNotificationSettings}
              />
            )}

            {mobileSection === 'account' && (
              <ProfileAccountActionsCard
                isLoggingOut={isLoggingOut}
                isDeletingAccount={isDeletingAccount}
                onLogout={onLogout}
                onDeleteAccount={onDeleteAccount}
                onOpenDeleteAccountPage={() =>
                  setMobileSection('delete-account')
                }
              />
            )}

            {mobileSection === 'delete-account' && (
              <ProfileDeleteAccountView
                isDeletingAccount={isDeletingAccount}
                onConfirmDelete={onDeleteAccount}
                onCancel={() => setMobileSection('account')}
              />
            )}
          </div>
        )}
      </div>

      {/* Desktop layout */}
      <div className="hidden lg:grid lg:grid-cols-[minmax(0,1fr)_22.5rem] lg:gap-4">
        <div className="min-w-0 lg:col-start-2 lg:row-start-1">
          <ProfileWalletCard
            balance={profile.walletBalance}
            tokenPriceToman={tokenPriceToman}
            onIncreaseTokens={onIncreaseTokens}
          />
        </div>

        <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <ProfileCompletionCard
            hasDisplayName={profile.displayName.trim().length >= 2}
            hasAvatar={Boolean(profile.avatarUrl || profile.fallbackAvatarUrl)}
            hasVerifiedPhone={
              Boolean(profile.phone?.trim()) && profile.isPhoneVerified
            }
            hasEmail={Boolean(profile.email?.trim())}
            hasCardNumber={Boolean(profile.cardNumber)}
            isTelegramConnected={profile.isTelegramConnected}
            onEditName={focusNameInput}
            onUploadAvatar={openAvatarPicker}
            onEditPhone={() => openContactDialog('phone')}
            onEditEmail={() => openContactDialog('email')}
            onEditCard={focusCardInput}
            onConnectTelegram={onConnectTelegram}
          />
        </div>

        <div className="min-w-0 lg:col-start-1 lg:row-start-3">
          <ProfilePersonalInfoCard
            displayName={profile.displayName}
            email={profile.email}
            phone={profile.phone}
            isPhoneVerified={profile.isPhoneVerified}
            isEmailVerified={profile.isEmailVerified}
            cardNumber={profile.cardNumber}
            cardVisibility={profile.cardVisibility}
            passwordLastChangedLabel={profile.passwordLastChangedLabel}
            isSavingName={isSavingName}
            isSavingCard={isSavingCard}
            nameInputRef={nameInputRef}
            cardInputRef={cardInputRef}
            isEditingName={isEditingName}
            isEditingCard={isEditingCard}
            onEditingNameChange={setIsEditingName}
            onEditingCardChange={setIsEditingCard}
            onSaveDisplayName={onSaveDisplayName}
            onSaveCardSettings={onSaveCardSettings}
            onOpenContactDialog={openContactDialog}
            onOpenPasswordDialog={openPasswordDialog}
            mobileExpanded={isPersonalMobileOpen}
            onToggleMobileExpanded={() =>
              setIsPersonalMobileOpen((open) => !open)
            }
          />
        </div>

        <div className="min-w-0 lg:col-start-2 lg:row-start-2">
          <ProfileTelegramCard
            isConnected={profile.isTelegramConnected}
            botUsername={telegramBotUsername}
            isLoading={isTelegramStatusLoading}
            isUnlinking={isUnlinkingTelegram}
            onConnect={onConnectTelegram}
            onDisconnect={onDisconnectTelegram}
          />
        </div>

        <div className="min-w-0 lg:col-start-2 lg:row-start-3">
          <ProfileSettingsCard
            preferences={preferences}
            isTelegramConnected={profile.isTelegramConnected}
            appDescription={appNotificationsDescription}
            telegramDescription={telegramNotificationsDescription}
            isUpdatingApp={isUpdatingAppNotifications}
            isUpdatingTelegram={isUpdatingTelegramNotifications}
            onChangePreference={onChangePreference}
            onOpenDetailedSettings={onOpenDetailedNotificationSettings}
          />
        </div>

        <div className="min-w-0 lg:col-span-2 lg:row-start-4">
          <ProfileAccountActionsCard
            isLoggingOut={isLoggingOut}
            isDeletingAccount={isDeletingAccount}
            onLogout={onLogout}
            onDeleteAccount={onDeleteAccount}
          />
        </div>
      </div>

      {contactDialogSession > 0 && (
        <Suspense fallback={null}>
          <ProfileContactDialog
            open={contactDialogOpen}
            sessionKey={contactDialogSession}
            field={contactDialogField}
            currentValue={
              contactDialogField === 'email' ? profile.email : profile.phone
            }
            onClose={() => setContactDialogOpen(false)}
            onSendOtp={onSendContactOtp}
            onVerifyAndSave={onVerifyAndSaveContact}
          />
        </Suspense>
      )}

      {passwordDialogSession > 0 && (
        <Suspense fallback={null}>
          <ProfilePasswordDialog
            open={passwordDialogOpen}
            sessionKey={passwordDialogSession}
            onClose={() => setPasswordDialogOpen(false)}
            onChangePassword={onChangePassword}
          />
        </Suspense>
      )}

      {avatarPickerSession > 0 && (
        <Suspense fallback={null}>
          <ProfileAvatarPickerDialog
            open={avatarPickerOpen}
            sessionKey={avatarPickerSession}
            baseSeed={avatarBaseSeed}
            selectedPresetId={selectedPresetId}
            isSaving={isUploadingAvatar}
            onClose={() => setAvatarPickerOpen(false)}
            onSelectPreset={onSelectPresetAvatar}
            onUploadPhoto={() => avatarInputRef.current?.click()}
          />
        </Suspense>
      )}
    </div>
  );
}
