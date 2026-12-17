import { lazy, Suspense, useRef, useState } from 'react';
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

export interface ProfilePageViewProps {
  profile: ProfileData;
  preferences: ProfilePreferences;
  isUploadingAvatar?: boolean;
  isRegeneratingFriendCode?: boolean;
  isSavingName?: boolean;
  isSavingCard?: boolean;
  isLoggingOut?: boolean;
  isDeletingAccount?: boolean;
  onAvatarChange: (file: File) => void;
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
  onToggleTelegram: () => void;
  onChangePreference: <K extends keyof ProfilePreferences>(
    key: K,
    value: ProfilePreferences[K],
  ) => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
}

export function ProfilePageView({
  profile,
  preferences,
  isUploadingAvatar = false,
  isRegeneratingFriendCode = false,
  isSavingName = false,
  isSavingCard = false,
  isLoggingOut = false,
  isDeletingAccount = false,
  onAvatarChange,
  onRefreshFriendCode,
  onIncreaseTokens,
  onSaveDisplayName,
  onSaveCardSettings,
  onSendContactOtp,
  onVerifyAndSaveContact,
  onChangePassword,
  onToggleTelegram,
  onChangePreference,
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
  const [isPersonalMobileOpen, setIsPersonalMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<
    'completion' | 'personal' | 'telegram' | 'settings' | 'account' | null
  >(null);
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
  } as const;

  const mobileMenuItems = [
    {
      id: 'personal' as const,
      label: 'اطلاعات شخصی',
      icon: UserRound,
      badge: null,
    },
    {
      id: 'telegram' as const,
      label: 'اتصال به تلگرام',
      icon: Send,
      badge: profile.isTelegramConnected ? 'متصل' : 'متصل نیست',
      badgeConnected: profile.isTelegramConnected,
    },
    {
      id: 'settings' as const,
      label: 'تنظیمات',
      icon: Settings,
      badge: null,
    },
    {
      id: 'account' as const,
      label: 'خروج و مدیریت حساب',
      icon: ShieldAlert,
      badge: null,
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
          friendCode={profile.friendCode}
          walletBalance={profile.walletBalance}
          isUploadingAvatar={isUploadingAvatar}
          isRegeneratingFriendCode={isRegeneratingFriendCode}
          avatarInputRef={avatarInputRef}
          onAvatarChange={onAvatarChange}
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
              onUploadAvatar={() => avatarInputRef.current?.click()}
              onEditPhone={() => openContactDialog('phone')}
              onEditEmail={() => openContactDialog('email')}
              onEditCard={focusCardInput}
              onConnectTelegram={onToggleTelegram}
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
                      <span className="truncate text-sm font-bold text-primary-80">
                        {item.label}
                      </span>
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
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 rounded-2xl border border-primary-20/80 bg-white px-3 py-2.5 shadow-2xs">
              <button
                type="button"
                onClick={() => setMobileSection(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-2 py-1 text-xs font-bold text-primary-70 transition-colors hover:bg-primary-10/60"
              >
                <ArrowRight aria-hidden="true" className="size-4" />
                <span>بازگشت</span>
              </button>
              <span className="h-4 w-px bg-neutral-20" aria-hidden="true" />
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
                onUploadAvatar={() => avatarInputRef.current?.click()}
                onEditPhone={() => openContactDialog('phone')}
                onEditEmail={() => openContactDialog('email')}
                onEditCard={focusCardInput}
                onConnectTelegram={onToggleTelegram}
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
                onToggleConnection={onToggleTelegram}
              />
            )}

            {mobileSection === 'settings' && (
              <ProfileSettingsCard
                forceExpanded
                preferences={preferences}
                isTelegramConnected={profile.isTelegramConnected}
                onChangePreference={onChangePreference}
              />
            )}

            {mobileSection === 'account' && (
              <ProfileAccountActionsCard
                isLoggingOut={isLoggingOut}
                isDeletingAccount={isDeletingAccount}
                onLogout={onLogout}
                onDeleteAccount={onDeleteAccount}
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
            onUploadAvatar={() => avatarInputRef.current?.click()}
            onEditPhone={() => openContactDialog('phone')}
            onEditEmail={() => openContactDialog('email')}
            onEditCard={focusCardInput}
            onConnectTelegram={onToggleTelegram}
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
            onToggleConnection={onToggleTelegram}
          />
        </div>

        <div className="min-w-0 lg:col-start-2 lg:row-start-3">
          <ProfileSettingsCard
            preferences={preferences}
            isTelegramConnected={profile.isTelegramConnected}
            onChangePreference={onChangePreference}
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
    </div>
  );
}
