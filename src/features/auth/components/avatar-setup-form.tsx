import { useState } from 'react';
import { useNavigate } from 'react-router';
import { LoadingButton } from '@/components/custom/loading-button';
import { PresetAvatarGrid } from '@/components/custom/preset-avatar-grid';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { uploadAttachment } from '@/lib/api/attachments';
import { apiClient } from '@/lib/api/client';
import { env } from '@/lib/api/env';
import {
  getDeterministicPresetForSeed,
  renderPresetToPngFile,
} from '@/lib/avatar-presets';
import { useAuthStore } from '@/stores/auth-store';
import { useAvatarSelectionStore } from '@/stores/avatar-selection-store';

export function AvatarSetupForm({ disabled }: { disabled: boolean }) {
  const navigate = useNavigate();
  const authUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const setPresetId = useAvatarSelectionStore((state) => state.setPresetId);

  const userId = authUser?.id || 'dorato-user';
  const [selectedId, setSelectedId] = useState(
    () => getDeterministicPresetForSeed(userId).id,
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (disabled || isSaving) return;
    setIsSaving(true);

    try {
      if (env.VITE_AUTH_API_ENABLED) {
        const file = await renderPresetToPngFile(selectedId);
        const uploaded = await uploadAttachment({
          file,
          type: 'PROFILE_IMAGE',
          isPublic: true,
        });
        await apiClient.patch('/auth/me/avatar', {
          avatar_attachment_id: uploaded.id,
        });
        if (authUser) {
          setUser({
            ...authUser,
            avatarAttachmentId: uploaded.id,
          });
        }
      }

      if (authUser?.id) {
        setPresetId(authUser.id, selectedId);
      }
      toast.success('آواتار شما ذخیره شد!');
      void navigate('/home', { replace: true });
    } catch {
      toast.error('ذخیره آواتار انجام نشد', {
        description:
          'می‌توانید دوباره تلاش کنید یا فعلاً این مرحله را رد کنید.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <p className="text-center text-paragraph-sm text-muted-foreground">
        قبل از ورود، کاراکتر خودتان را انتخاب کنید. هر زمان از پروفایل قابل
        تغییر است.
      </p>

      <PresetAvatarGrid
        selectedId={selectedId}
        disabled={disabled || isSaving}
        onSelect={setSelectedId}
      />

      <div className="flex flex-col gap-2 pt-1">
        <LoadingButton
          type="button"
          size="lg"
          radius="lg"
          isLoading={isSaving}
          disabled={disabled || isSaving}
          loadingText="در حال ذخیره آواتار…"
          onClick={() => void handleSave()}
          className="auth-action w-full text-button-md"
        >
          ذخیره و ورود به دوراتو
        </LoadingButton>
        <Button
          type="button"
          variant="ghost"
          size="md"
          radius="lg"
          disabled={disabled || isSaving}
          onClick={() => void navigate('/home', { replace: true })}
          className="h-10 w-full text-button-sm text-neutral-60 hover:text-primary-80"
        >
          رد کردن، بعداً تنظیم می‌کنم
        </Button>
      </div>
    </div>
  );
}
