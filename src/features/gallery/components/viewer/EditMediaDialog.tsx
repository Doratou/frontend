import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from '@/components/custom/toast';
import { getGalleryErrorMessage } from '@/features/gallery/api/gallery-error';
import { useUpdateGalleryMedia } from '@/features/gallery/api/media';
import {
  MAX_MEDIA_DESCRIPTION_LENGTH,
  MAX_MEDIA_TITLE_LENGTH,
  mediaMetadataSchema,
  type MediaMetadataFormValues,
} from '@/features/gallery/schemas';
import type { GalleryMedia } from '@/features/gallery/types';
import { GalleryFormDialog } from '../GalleryFormDialog';

interface EditMediaDialogProps {
  groupId: string;
  albumId: string;
  media: GalleryMedia | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditMediaDialog({
  groupId,
  albumId,
  media,
  open,
  onOpenChange,
}: EditMediaDialogProps) {
  const updateMedia = useUpdateGalleryMedia(groupId, albumId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MediaMetadataFormValues>({
    resolver: zodResolver(mediaMetadataSchema),
    defaultValues: {
      title: media?.title ?? '',
      description: media?.description ?? '',
    },
  });

  useEffect(() => {
    if (open && media) {
      reset({
        title: media.title,
        description: media.description,
      });
    }
  }, [media, open, reset]);

  const isSubmitting = updateMedia.isPending;

  const handleClose = (nextOpen: boolean) => {
    if (isSubmitting) return;
    onOpenChange(nextOpen);
  };

  const onSubmit = handleSubmit(async (values) => {
    if (!media) return;
    const nextTitle = values.title.trim();
    const nextDescription = (values.description ?? '').trim();

    const payload: {
      mediaId: string;
      title?: string;
      description?: string;
    } = { mediaId: media.id };

    let hasChanges = false;
    if (nextTitle !== media.title) {
      payload.title = nextTitle;
      hasChanges = true;
    }
    if (nextDescription !== media.description) {
      payload.description = nextDescription;
      hasChanges = true;
    }

    if (!hasChanges) {
      onOpenChange(false);
      return;
    }

    try {
      await updateMedia.mutateAsync(payload);
      toast.success('اطلاعات فایل به‌روزرسانی شد.');
      onOpenChange(false);
    } catch (err) {
      toast.error(getGalleryErrorMessage(err));
    }
  });

  const isVideo = media?.kind === 'VIDEO';

  return (
    <GalleryFormDialog
      open={open}
      onOpenChange={handleClose}
      title={isVideo ? 'ویرایش اطلاعات ویدیو' : 'ویرایش اطلاعات عکس'}
      description="عنوان و توضیحات فایل را ویرایش کنید"
      titleLabel={isVideo ? 'عنوان ویدیو' : 'عنوان عکس'}
      titlePlaceholder={
        isVideo ? 'مثلاً: لحظات سفر' : 'مثلاً: غروب کنار دریاچه'
      }
      titleMaxLength={MAX_MEDIA_TITLE_LENGTH}
      titleRegistration={register('title')}
      descriptionLabel="توضیحات"
      descriptionPlaceholder="توضیح کوتاهی بنویسید..."
      descriptionMaxLength={MAX_MEDIA_DESCRIPTION_LENGTH}
      descriptionRegistration={register('description')}
      errors={errors}
      submitLabel="ذخیره تغییرات"
      loadingText="در حال ذخیره..."
      isSubmitting={isSubmitting}
      onSubmit={onSubmit}
    />
  );
}
