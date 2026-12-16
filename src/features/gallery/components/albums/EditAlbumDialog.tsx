import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from '@/components/custom/toast';
import { useUpdateGalleryAlbum } from '@/features/gallery/api/albums';
import { getGalleryErrorMessage } from '@/features/gallery/api/gallery-error';
import {
  editAlbumSchema,
  MAX_ALBUM_DESCRIPTION_LENGTH,
  MAX_ALBUM_TITLE_LENGTH,
  type EditAlbumFormValues,
} from '@/features/gallery/schemas';
import type { GalleryAlbum } from '@/features/gallery/types';
import { GalleryFormDialog } from '../GalleryFormDialog';

interface EditAlbumDialogProps {
  groupId: string;
  album: GalleryAlbum | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function EditAlbumDialogForm({
  groupId,
  album,
  open,
  onOpenChange,
}: {
  groupId: string;
  album: GalleryAlbum;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const updateAlbum = useUpdateGalleryAlbum(groupId);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditAlbumFormValues>({
    resolver: zodResolver(editAlbumSchema),
    defaultValues: {
      title: album.title,
      description: album.description,
    },
  });

  const isSubmitting = updateAlbum.isPending;

  const handleClose = (nextOpen: boolean) => {
    if (isSubmitting) return;
    onOpenChange(nextOpen);
  };

  const onSubmit = handleSubmit(async (values) => {
    const nextTitle = values.title.trim();
    const nextDescription = (values.description ?? '').trim();

    const payload: {
      albumId: string;
      title?: string;
      description?: string;
      coverMediaId?: number;
    } = { albumId: album.id };

    let hasChanges = false;
    if (nextTitle !== album.title) {
      payload.title = nextTitle;
      hasChanges = true;
    }
    if (nextDescription !== album.description) {
      payload.description = nextDescription;
      hasChanges = true;
    }

    if (!hasChanges) {
      onOpenChange(false);
      return;
    }

    try {
      await updateAlbum.mutateAsync(payload);
      toast.success('اطلاعات آلبوم به‌روزرسانی شد.');
      onOpenChange(false);
    } catch (err) {
      toast.error(getGalleryErrorMessage(err));
    }
  });

  return (
    <GalleryFormDialog
      open={open}
      onOpenChange={handleClose}
      title="ویرایش آلبوم"
      description="عنوان، توضیحات یا کاور آلبوم را ویرایش کنید"
      titleLabel="عنوان آلبوم"
      titlePlaceholder="مثلاً: سفر شمال ۱۴۰۵"
      titleMaxLength={MAX_ALBUM_TITLE_LENGTH}
      titleRegistration={register('title')}
      descriptionLabel="توضیحات آلبوم"
      descriptionPlaceholder="توضیح کوتاهی درباره این آلبوم بنویسید..."
      descriptionMaxLength={MAX_ALBUM_DESCRIPTION_LENGTH}
      descriptionRegistration={register('description')}
      errors={errors}
      submitLabel="ذخیره تغییرات"
      loadingText="در حال ذخیره..."
      isSubmitting={isSubmitting}
      onSubmit={onSubmit}
    ></GalleryFormDialog>
  );
}

export function EditAlbumDialog({
  groupId,
  album,
  open,
  onOpenChange,
}: EditAlbumDialogProps) {
  if (!album || !open) return null;
  return (
    <EditAlbumDialogForm
      key={`${album.id}-${album.updatedAt}`}
      groupId={groupId}
      album={album}
      open={open}
      onOpenChange={onOpenChange}
    />
  );
}
