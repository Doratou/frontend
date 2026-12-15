import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from '@/components/custom/toast';
import {
  createAlbumSchema,
  MAX_ALBUM_DESCRIPTION_LENGTH,
  MAX_ALBUM_TITLE_LENGTH,
  type CreateAlbumFormValues,
} from '@/features/gallery/schemas';
import { useGalleryStore } from '@/features/gallery/stores/gallery-store';
import { useAuthStore } from '@/stores/auth-store';
import { GalleryFormDialog } from './gallery-form-dialog';

interface CreateAlbumDialogProps {
  groupId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (albumId: string) => void;
}

export function CreateAlbumDialog({
  groupId,
  open,
  onOpenChange,
  onCreated,
}: CreateAlbumDialogProps) {
  const createAlbum = useGalleryStore((s) => s.createAlbum);
  const currentUser = useAuthStore((s) => s.user);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateAlbumFormValues>({
    resolver: zodResolver(createAlbumSchema),
    defaultValues: { title: '', description: '' },
  });

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      reset();
    }
    onOpenChange(nextOpen);
  };

  const onSubmit = handleSubmit((values) => {
    const created = createAlbum({
      groupId,
      title: values.title,
      description: values.description,
      creatorId: currentUser?.id,
      creatorName: currentUser?.displayName?.trim() || 'شما',
      photos: [],
    });
    toast.success(`آلبوم «${created.title}» ساخته شد.`);
    handleClose(false);
    onCreated?.(created.id);
  });

  return (
    <GalleryFormDialog
      open={open}
      onOpenChange={handleClose}
      title="آلبوم جدید"
      description="عنوان و توضیحات آلبوم را وارد کنید"
      titleLabel="عنوان آلبوم"
      titlePlaceholder="مثلاً: سفر شمال ۱۴۰۵"
      titleMaxLength={MAX_ALBUM_TITLE_LENGTH}
      titleRegistration={register('title')}
      descriptionLabel="توضیحات آلبوم"
      descriptionPlaceholder="توضیح کوتاهی درباره این آلبوم بنویسید..."
      descriptionMaxLength={MAX_ALBUM_DESCRIPTION_LENGTH}
      descriptionRegistration={register('description')}
      errors={errors}
      submitLabel="ایجاد آلبوم"
      loadingText="در حال ایجاد..."
      isSubmitting={isSubmitting}
      onSubmit={onSubmit}
    />
  );
}
