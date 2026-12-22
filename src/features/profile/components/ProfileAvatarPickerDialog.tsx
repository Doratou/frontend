import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { PresetAvatarGrid } from '@/components/custom/preset-avatar-grid';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { getDeterministicPresetForSeed } from '@/lib/avatar-presets';

export interface ProfileAvatarPickerDialogProps {
  open: boolean;
  sessionKey?: number;
  baseSeed: string;
  selectedPresetId?: string | null;
  isSaving?: boolean;
  onClose: () => void;
  onSelectPreset: (presetId: string) => Promise<boolean>;
  onUploadPhoto: () => void;
}

function ProfileAvatarPickerBody({
  baseSeed,
  selectedPresetId,
  isSaving = false,
  onClose,
  onSelectPreset,
  onUploadPhoto,
}: Omit<ProfileAvatarPickerDialogProps, 'open' | 'sessionKey'>) {
  const [presetId, setPresetId] = useState(
    () => selectedPresetId || getDeterministicPresetForSeed(baseSeed).id,
  );

  const handleConfirm = async () => {
    const ok = await onSelectPreset(presetId);
    if (ok) {
      onClose();
    }
  };

  return (
    <>
      <div className="flex items-center gap-2.5 border-b border-primary-20/70 px-4 py-3.5 sm:px-5">
        <Button
          type="button"
          variant="ghost"
          size="icon-md"
          disabled={isSaving}
          onClick={onClose}
          aria-label="بستن پنجره"
          className="hover:text-neutral-90 size-8 shrink-0 rounded-lg text-neutral-70"
        >
          <X aria-hidden="true" className="size-5" />
        </Button>
        <DialogTitle className="truncate text-heading-5 font-bold text-primary-80">
          انتخاب آواتار
        </DialogTitle>
      </div>

      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto overscroll-contain p-4 sm:p-5">
        <DialogDescription className="sr-only">
          یکی از ۴۰ کاراکتر پیشنهادی را انتخاب کنید یا تصویر خودتان را بارگذاری
          کنید.
        </DialogDescription>

        <PresetAvatarGrid
          selectedId={presetId}
          disabled={isSaving}
          onSelect={setPresetId}
        />

        <div className="flex flex-col gap-2 pt-1 sm:flex-row-reverse sm:items-center">
          <LoadingButton
            type="button"
            size="lg"
            radius="lg"
            isLoading={isSaving}
            disabled={isSaving}
            loadingText="در حال ذخیره…"
            onClick={() => void handleConfirm()}
            className="h-11 w-full rounded-xl text-button-md sm:flex-1"
          >
            انتخاب آواتار
          </LoadingButton>
          <Button
            type="button"
            variant="outline"
            size="lg"
            radius="lg"
            disabled={isSaving}
            onClick={() => {
              onClose();
              onUploadPhoto();
            }}
            startIcon={<Upload aria-hidden="true" className="size-4" />}
            className="h-11 w-full rounded-xl border-primary-20 bg-white text-button-sm font-semibold text-primary-70 hover:bg-primary-10 sm:w-auto"
          >
            آپلود عکس
          </Button>
        </div>
      </div>
    </>
  );
}

export function ProfileAvatarPickerDialog({
  open,
  sessionKey = 0,
  isSaving = false,
  onClose,
  ...rest
}: ProfileAvatarPickerDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSaving) onClose();
      }}
    >
      <DialogContent className="max-w-lg rounded-2xl max-sm:top-auto max-sm:right-0 max-sm:bottom-0 max-sm:left-0 max-sm:max-h-[92dvh] max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-t-3xl max-sm:rounded-b-none max-sm:data-ending-style:translate-y-full max-sm:data-ending-style:scale-100 max-sm:data-starting-style:translate-y-full max-sm:data-starting-style:scale-100">
        <ProfileAvatarPickerBody
          key={sessionKey}
          isSaving={isSaving}
          onClose={onClose}
          {...rest}
        />
      </DialogContent>
    </Dialog>
  );
}
