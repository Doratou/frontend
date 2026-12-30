import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useNavigate } from 'react-router';
import { ErrorState } from '@/components/custom/error-state';
import { toast } from '@/components/custom/toast';
import { attachmentUrlKey, useAttachmentUrl } from '@/hooks/use-attachment-url';
import {
  getAttachmentDownloadUrl,
  uploadAttachment,
} from '@/lib/api/attachments';
import { prepareProfileAvatarUpload } from '@/lib/avatar-cache';
import {
  clearOfflineAvatar,
  saveOfflineAvatar,
} from '@/lib/offline-avatar';
import { authApi } from '@/features/auth/api/auth-api';
import { AuthError, authErrorMessage } from '@/features/auth/api/auth-error';
import { useLogout } from '@/features/auth/hooks/use-logout';
import { renderPresetToPngFile } from '@/lib/avatar-presets';
import { useAuthStore } from '@/stores/auth-store';
import { useAvatarSelectionStore } from '@/stores/avatar-selection-store';
import {
  regenerateFriendCode,
  updateProfile,
  updateProfileAvatar,
  updateProfileEmail,
  updateProfilePhone,
  useDeleteAccountMutation,
  useMyProfileQuery,
  type UpdateProfileInput,
} from '@/features/profile/api/profile-api';
import { profileKeys } from '@/features/profile/api/query-keys';
import { getProfileErrorMessage } from '@/features/profile/api/profile-error';
import { ROOT_QUERY_KEYS } from '@/lib/query-keys';
import { NotificationSettingsPanel } from '@/app/components/NotificationSettingsPanel';
import { useOpenNotificationSettings } from '@/features/notifications/hooks/use-open-notification-settings';
import {
  useBatchUpdateNotificationPreferences,
  useNotificationPreferencesQuery,
} from '@/features/notifications/hooks/use-notifications';
import { getToggleableNotificationEvents } from '@/features/notifications/notifications.config';
import {
  isNotificationEventEnabled,
  useNotificationPreferencesStore,
} from '@/features/notifications/stores/notification-preferences-store';
import type { NotificationPlatform } from '@/features/notifications/types';
import {
  useTelegramStatusQuery,
  useUnlinkTelegramMutation,
} from '@/features/telegram/hooks/use-telegram';
import { getTelegramErrorMessage } from '@/features/telegram/api/telegram-error';
import {
  TelegramLinkDialog,
  TelegramLinkPanel,
} from '@/features/telegram/components/TelegramLinkDialog';
import { ProfilePageView } from '@/features/profile/components/ProfilePageView';
import type { ContactOtpChallenge } from '@/features/profile/components/ProfileContactDialog';
import type { PasswordChangeResult } from '@/features/profile/components/ProfilePasswordDialog';
import { formatNumber } from '@/utils/format';
import type {
  CardVisibility,
  ContactDialogField,
  ProfileData,
  ProfilePreferences,
  UserProfile,
} from '@/features/profile/types';
import { useWalletSummaryQuery } from '@/features/wallet/api/wallet-api';
import { runProfileAction } from '@/features/profile/utils/profile-action';

export function Component() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const authUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const clearSession = useAuthStore((state) => state.clearSession);
  const { logout, isLoggingOut } = useLogout();
  const [telegramLinkDialogOpen, setTelegramLinkDialogOpen] = useState(false);
  const notificationSettings = useOpenNotificationSettings(
    '/home/notification/settings',
  );

  const syncSessionUser = useCallback(
    (next: UserProfile) => {
      const current = useAuthStore.getState().user;
      if (current?.id !== next.id) return;
      const nextDisplayName = next.displayName || current.displayName;
      if (
        current.displayName === nextDisplayName &&
        current.systemRole === next.role &&
        current.status === next.status &&
        (current.email ?? null) === next.email &&
        (current.phone ?? null) === next.phone &&
        (current.friendCode ?? '') === next.friendCode &&
        (current.cardNumber ?? null) === next.cardNumber &&
        (current.cardVisibility ?? 'PRIVATE') === next.cardVisibility &&
        (current.avatarAttachmentId ?? null) === next.avatarAttachmentId &&
        (current.wallet ?? 0) === next.walletBalance
      ) {
        return;
      }
      setUser({
        ...current,
        displayName: nextDisplayName,
        systemRole: next.role,
        status: next.status,
        email: next.email,
        phone: next.phone,
        friendCode: next.friendCode || null,
        cardNumber: next.cardNumber,
        cardVisibility: next.cardVisibility,
        avatarAttachmentId: next.avatarAttachmentId,
        wallet: next.walletBalance,
      });
    },
    [setUser],
  );

  const profileQuery = useMyProfileQuery({
    enabled: Boolean(authUser),
  });
  const telegramStatusQuery = useTelegramStatusQuery({
    enabled: Boolean(authUser),
  });
  const unlinkTelegramMutation = useUnlinkTelegramMutation();
  const walletSummaryQuery = useWalletSummaryQuery({
    enabled: Boolean(authUser),
  });

  const remoteProfile =
    profileQuery.data?.id === authUser?.id ? profileQuery.data : undefined;
  const isTelegramConnected =
    telegramStatusQuery.data?.linked ??
    remoteProfile?.isTelegramConnected ??
    false;

  const overrides = useNotificationPreferencesStore((state) => state.overrides);
  useNotificationPreferencesQuery(Boolean(authUser));
  const batchPrefMutation = useBatchUpdateNotificationPreferences();

  const appCounts = useMemo(() => {
    const events = getToggleableNotificationEvents('WEBSOCKET');
    const enabled = events.filter((event) =>
      isNotificationEventEnabled(overrides, 'WEBSOCKET', event),
    ).length;
    return { enabled, total: events.length };
  }, [overrides]);

  const telegramCounts = useMemo(() => {
    const events = getToggleableNotificationEvents('TELEGRAM');
    const enabled = events.filter((event) =>
      isNotificationEventEnabled(overrides, 'TELEGRAM', event),
    ).length;
    return { enabled, total: events.length };
  }, [overrides]);

  const preferences: ProfilePreferences = {
    appNotifications: appCounts.enabled > 0,
    telegramNotifications: telegramCounts.enabled > 0,
  };

  const appDescription =
    appCounts.enabled === appCounts.total
      ? 'دریافت اعلان درخواست‌ها و رویدادها'
      : appCounts.enabled === 0
        ? 'فقط اعلان‌های ضروری فعال هستند'
        : `${formatNumber(appCounts.enabled)} از ${formatNumber(appCounts.total)} نوع اعلان فعال است`;

  const telegramDescription = !isTelegramConnected
    ? 'ابتدا حساب تلگرام را وصل کنید'
    : telegramCounts.enabled === telegramCounts.total
      ? 'دریافت اعلان‌ها در ربات تلگرام'
      : telegramCounts.enabled === 0
        ? 'فقط اعلان‌های ضروری تلگرام فعال هستند'
        : `${formatNumber(telegramCounts.enabled)} از ${formatNumber(telegramCounts.total)} نوع اعلان فعال است`;

  const isUpdatingApp =
    batchPrefMutation.isPending &&
    batchPrefMutation.variables?.platform === 'WEBSOCKET';
  const isUpdatingTelegram =
    batchPrefMutation.isPending &&
    batchPrefMutation.variables?.platform === 'TELEGRAM';

  const handleChangePreference = <K extends keyof ProfilePreferences>(
    key: K,
    value: ProfilePreferences[K],
  ) => {
    const platform: NotificationPlatform =
      key === 'appNotifications' ? 'WEBSOCKET' : 'TELEGRAM';
    batchPrefMutation.mutate({ platform, enabled: value });
  };

  useEffect(() => {
    if (profileQuery.data) {
      syncSessionUser(profileQuery.data);
    }
  }, [profileQuery.data, syncSessionUser]);

  const setProfileCache = (next: UserProfile) => {
    if (useAuthStore.getState().user?.id !== next.id) return;
    const prev = queryClient.getQueryData<UserProfile>(profileKeys.me());
    queryClient.setQueryData(profileKeys.me(), next);
    void queryClient.invalidateQueries({ queryKey: ROOT_QUERY_KEYS.wallet });
    if (prev && prev.walletBalance !== next.walletBalance) {
      void queryClient.invalidateQueries({ queryKey: ROOT_QUERY_KEYS.premium });
    }
  };
  const updateNameMutation = useMutation({
    mutationFn: (input: UpdateProfileInput) => updateProfile(input),
    onSuccess: setProfileCache,
  });
  const updateCardMutation = useMutation({
    mutationFn: (input: UpdateProfileInput) => updateProfile(input),
    onSuccess: setProfileCache,
  });
  const updateEmailMutation = useMutation({
    mutationFn: (input: { email: string }) => updateProfileEmail(input),
    onSuccess: setProfileCache,
  });
  const updatePhoneMutation = useMutation({
    mutationFn: (input: { phone: string }) => updateProfilePhone(input),
    onSuccess: setProfileCache,
  });
  const regenerateFriendCodeMutation = useMutation({
    mutationFn: () => regenerateFriendCode(),
    onSuccess: setProfileCache,
  });
  const updateAvatarMutation = useMutation({
    mutationFn: async (file: File) => {
      const uploaded = await uploadAttachment({
        file: await prepareProfileAvatarUpload(file),
        type: 'PROFILE_IMAGE',
        isPublic: true,
      });
      if (uploaded.accessUrl) {
        queryClient.setQueryData(
          attachmentUrlKey(String(uploaded.id)),
          uploaded.accessUrl,
        );
      }
      return updateProfileAvatar({ avatarAttachmentId: uploaded.id });
    },
    onSuccess: setProfileCache,
  });
  const deleteAccountMutation = useDeleteAccountMutation();

  const [localAvatarPreview, setLocalAvatarPreview] = useState<string | null>(
    null,
  );

  useEffect(() => {
    return () => {
      if (localAvatarPreview) URL.revokeObjectURL(localAvatarPreview);
    };
  }, [localAvatarPreview]);

  const userId = remoteProfile?.id || authUser?.id || '';
  const savedPresetId = useAvatarSelectionStore((state) =>
    userId ? (state.selectedPresetIds[userId] ?? null) : null,
  );
  const setPresetId = useAvatarSelectionStore((state) => state.setPresetId);
  const clearPresetId = useAvatarSelectionStore((state) => state.clearPresetId);
  const avatarBaseSeed = userId || authUser?.displayName || 'dorato-user';
  const effectiveAvatarAttachmentId =
    remoteProfile?.avatarAttachmentId ?? authUser?.avatarAttachmentId ?? null;
  const avatarAttachmentKey =
    effectiveAvatarAttachmentId !== null
      ? String(effectiveAvatarAttachmentId)
      : null;
  const { data: avatarUrl } = useAttachmentUrl(avatarAttachmentKey);

  useEffect(() => {
    if (!userId) return;
    if (avatarUrl) {
      void saveOfflineAvatar(userId, avatarUrl);
    } else if (remoteProfile && effectiveAvatarAttachmentId === null) {
      clearOfflineAvatar();
    }
  }, [userId, avatarUrl, remoteProfile, effectiveAvatarAttachmentId]);

  const profile: ProfileData = {
    displayName:
      remoteProfile?.displayName || authUser?.displayName || 'کاربر دوراتو',
    role: remoteProfile?.role ?? authUser?.systemRole ?? 'USER',
    joinedAtMs: remoteProfile?.joinedAtMs ?? null,
    avatarUrl: localAvatarPreview ?? avatarUrl ?? null,
    fallbackAvatarUrl: avatarAttachmentKey
      ? getAttachmentDownloadUrl(avatarAttachmentKey)
      : null,
    avatarSeed: avatarBaseSeed,
    avatarPresetId: savedPresetId,
    friendCode: remoteProfile?.friendCode || authUser?.friendCode || null,
    walletBalance: remoteProfile?.walletBalance ?? authUser?.wallet ?? 0,
    email:
      remoteProfile !== undefined
        ? remoteProfile.email
        : (authUser?.email ?? null),
    phone:
      remoteProfile !== undefined
        ? remoteProfile.phone
        : (authUser?.phone ?? null),
    isEmailVerified: remoteProfile?.isEmailVerified ?? false,
    isPhoneVerified: remoteProfile?.isPhoneVerified ?? false,
    cardNumber:
      remoteProfile !== undefined
        ? remoteProfile.cardNumber
        : (authUser?.cardNumber ?? null),
    cardVisibility:
      remoteProfile?.cardVisibility ?? authUser?.cardVisibility ?? 'PRIVATE',
    passwordLastChangedLabel: 'برای امنیت بیشتر، رمز عبور قوی انتخاب کنید',
    isTelegramConnected,
  };

  const handleAvatarChange = (file: File) => {
    const previewUrl = URL.createObjectURL(file);
    setLocalAvatarPreview(previewUrl);
    void runProfileAction(() => updateAvatarMutation.mutateAsync(file), {
      operation: 'updateAvatar',
      errorTitle: 'به‌روزرسانی تصویر انجام نشد',
      successMessage: 'تصویر پروفایل به‌روزرسانی شد.',
      onSuccess: (next) => {
        if (userId) clearPresetId(userId);
        syncSessionUser(next);
      },
      onError: () => {
        setLocalAvatarPreview((prev) => (prev === previewUrl ? null : prev));
      },
    });
  };

  const handleSelectPresetAvatar = async (
    presetId: string,
  ): Promise<boolean> => {
    let file: File;
    try {
      file = await renderPresetToPngFile(presetId);
    } catch (error) {
      toast.error('ساخت تصویر آواتار انجام نشد', {
        description:
          error instanceof Error ? error.message : 'لطفاً دوباره تلاش کنید.',
      });
      return false;
    }

    const previewUrl = URL.createObjectURL(file);
    setLocalAvatarPreview(previewUrl);
    return runProfileAction(() => updateAvatarMutation.mutateAsync(file), {
      operation: 'updateAvatar',
      errorTitle: 'ذخیره آواتار انجام نشد',
      successMessage: 'آواتار جدید شما ذخیره شد.',
      onSuccess: (next) => {
        if (userId) setPresetId(userId, presetId);
        syncSessionUser(next);
      },
      onError: () => {
        setLocalAvatarPreview((prev) => (prev === previewUrl ? null : prev));
      },
    });
  };

  const handleRefreshFriendCode = () => {
    void runProfileAction(() => regenerateFriendCodeMutation.mutateAsync(), {
      operation: 'regenerateFriendCode',
      errorTitle: 'تغییر کد دوستی انجام نشد',
      successMessage: 'کد دوستی جدید ایجاد شد.',
      onSuccess: syncSessionUser,
    });
  };

  const handleSaveDisplayName = (nextName: string) =>
    runProfileAction(
      () =>
        updateNameMutation.mutateAsync({
          name: nextName,
          card_number: profile.cardNumber,
          card_visibility: profile.cardVisibility,
        }),
      {
        operation: 'updateName',
        errorTitle: 'ذخیره نام انجام نشد',
        successMessage: 'نام و نام خانوادگی ذخیره شد.',
        onSuccess: syncSessionUser,
      },
    );

  const handleSaveCardSettings = (next: {
    cardNumber: string | null;
    cardVisibility: CardVisibility;
  }) => {
    const isVisibilityOnly = next.cardNumber === profile.cardNumber;
    return runProfileAction(
      () =>
        updateCardMutation.mutateAsync({
          name: profile.displayName,
          card_number: next.cardNumber,
          card_visibility: next.cardVisibility,
        }),
      {
        operation: 'updateCard',
        errorTitle: 'ذخیره اطلاعات کارت انجام نشد',
        successMessage: isVisibilityOnly
          ? 'تنظیمات نمایش شماره کارت ذخیره شد.'
          : next.cardNumber
            ? 'شماره کارت بانکی ذخیره شد.'
            : 'شماره کارت بانکی حذف شد.',
        onSuccess: syncSessionUser,
      },
    );
  };

  const handleSendContactOtp = async (
    _field: ContactDialogField,
    value: string,
  ): Promise<ContactOtpChallenge> => {
    try {
      const challenge = await authApi.requestCode({
        identifier: value,
        purpose: 'contact-verify',
      });
      toast.info('کد تأیید ارسال شد.');
      return {
        codeLength: challenge.codeLength,
        expiresAt: challenge.expiresAt,
      };
    } catch (error) {
      if (axios.isCancel(error)) throw error;
      throw new Error(
        authErrorMessage(error) ??
          'ارسال کد تأیید انجام نشد. دوباره تلاش کنید.',
        { cause: error },
      );
    }
  };

  const handleVerifyAndSaveContact = async (
    field: ContactDialogField,
    value: string,
    code: string,
  ): Promise<void> => {
    try {
      await authApi.verifyCode({ identifier: value, code });
    } catch (error) {
      if (axios.isCancel(error)) throw error;
      throw new Error(
        authErrorMessage(error) ?? 'کد تأیید معتبر نیست. دوباره بررسی کنید.',
        { cause: error },
      );
    }

    try {
      const next =
        field === 'email'
          ? await updateEmailMutation.mutateAsync({ email: value })
          : await updatePhoneMutation.mutateAsync({ phone: value });
      syncSessionUser(next);
      toast.success(
        field === 'email'
          ? 'ایمیل با موفقیت ثبت و تأیید شد.'
          : 'شماره تلفن با موفقیت ثبت و تأیید شد.',
      );
    } catch (error) {
      if (axios.isCancel(error)) throw error;
      const message = getProfileErrorMessage(
        error,
        field === 'email' ? 'updateEmail' : 'updatePhone',
      );
      throw new Error(message ?? 'ذخیره اطلاعات تماس انجام نشد.', {
        cause: error,
      });
    }
  };

  const handleChangePassword = async ({
    oldPassword,
    newPassword,
  }: {
    oldPassword: string;
    newPassword: string;
  }): Promise<PasswordChangeResult> => {
    try {
      await authApi.changePassword({ oldPassword, newPassword });
      return { ok: true };
    } catch (error) {
      if (axios.isCancel(error)) throw error;
      const message =
        authErrorMessage(error) ??
        'تغییر رمز عبور انجام نشد. دوباره تلاش کنید.';
      if (error instanceof AuthError) {
        return {
          ok: false,
          message,
          fields: {
            oldPassword: error.fields.oldPassword,
            password: error.fields.password,
            confirmPassword: error.fields.confirmPassword,
          },
        };
      }
      return { ok: false, message };
    }
  };

  const handleDisconnectTelegram = async () => {
    try {
      await unlinkTelegramMutation.mutateAsync();
      toast.success('اتصال حساب تلگرام با موفقیت قطع شد.');
    } catch (error) {
      if (axios.isCancel(error)) return;
      toast.error(
        getTelegramErrorMessage(error, 'unlink') ??
          'قطع اتصال تلگرام انجام نشد.',
      );
    }
  };

  const handleDeleteAccount = () => {
    void runProfileAction(() => deleteAccountMutation.mutateAsync(), {
      operation: 'deleteAccount',
      errorTitle: 'حذف حساب انجام نشد',
      successMessage: 'حساب کاربری شما با موفقیت حذف شد.',
      onSuccess: () => {
        queryClient.clear();
        clearSession();
        void navigate('/login', { replace: true });
      },
    });
  };

  const hasLoadError = profileQuery.isError && !remoteProfile;

  return (
    <div className="flex flex-col gap-3">
      {hasLoadError && (
        <div className="w-full">
          <ErrorState
            error={profileQuery.error}
            title="دریافت اطلاعات پروفایل انجام نشد"
            onRetry={() => void profileQuery.refetch()}
            isRetrying={profileQuery.isFetching}
          />
        </div>
      )}

      <ProfilePageView
        profile={profile}
        profileCompletion={walletSummaryQuery.data?.profile_completion ?? null}
        tokenPriceToman={walletSummaryQuery.data?.token_price_toman ?? null}
        preferences={preferences}
        telegramBotUsername={telegramStatusQuery.data?.botUsername ?? null}
        isTelegramStatusLoading={
          telegramStatusQuery.isLoading && !telegramStatusQuery.data
        }
        isUnlinkingTelegram={unlinkTelegramMutation.isPending}
        appNotificationsDescription={appDescription}
        telegramNotificationsDescription={telegramDescription}
        isUpdatingAppNotifications={isUpdatingApp}
        isUpdatingTelegramNotifications={isUpdatingTelegram}
        isUploadingAvatar={updateAvatarMutation.isPending}
        isRegeneratingFriendCode={regenerateFriendCodeMutation.isPending}
        isSavingName={updateNameMutation.isPending}
        isSavingCard={updateCardMutation.isPending}
        isLoggingOut={isLoggingOut}
        isDeletingAccount={deleteAccountMutation.isPending}
        onAvatarChange={handleAvatarChange}
        avatarBaseSeed={avatarBaseSeed}
        selectedPresetId={savedPresetId}
        onSelectPresetAvatar={handleSelectPresetAvatar}
        onRefreshFriendCode={handleRefreshFriendCode}
        onIncreaseTokens={() => void navigate('/home/wallet')}
        onSaveDisplayName={handleSaveDisplayName}
        onSaveCardSettings={handleSaveCardSettings}
        onSendContactOtp={handleSendContactOtp}
        onVerifyAndSaveContact={handleVerifyAndSaveContact}
        onChangePassword={handleChangePassword}
        onConnectTelegram={() => setTelegramLinkDialogOpen(true)}
        onDisconnectTelegram={() => void handleDisconnectTelegram()}
        renderMobileTelegramLink={(onClose) => (
          <TelegramLinkPanel active onClose={onClose} />
        )}
        onChangePreference={handleChangePreference}
        onOpenDetailedNotificationSettings={notificationSettings.openSettings}
        onLogout={logout}
        onDeleteAccount={handleDeleteAccount}
      />

      <TelegramLinkDialog
        open={telegramLinkDialogOpen}
        onOpenChange={setTelegramLinkDialogOpen}
      />
      <NotificationSettingsPanel
        dialog={{
          open: notificationSettings.dialogOpen,
          onOpenChange: notificationSettings.setDialogOpen,
        }}
      />
    </div>
  );
}

export default Component;
