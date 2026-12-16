import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from '@/components/custom/toast';
import { useCreateGalleryAlbum } from '@/features/gallery/api/albums';
import { getGalleryErrorMessage } from '@/features/gallery/api/gallery-error';
import {
  createAlbumSchema,
  MAX_ALBUM_DESCRIPTION_LENGTH,
  MAX_ALBUM_TITLE_LENGTH,
  type CreateAlbumFormValues,
} from '@/features/gallery/schemas';
import { GalleryFormDialog } from '../GalleryFormDialog';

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
  const createAlbum = useCreateGalleryAlbum(groupId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateAlbumFormValues>({
    resolver: zodResolver(createAlbumSchema),
    defaultValues: { title: '', description: '' },
  });

  const isSubmitting = createAlbum.isPending;

  const handleClose = (nextOpen: boolean) => {
    if (isSubmitting) return;
    if (!nextOpen) {
      reset();
    }
    onOpenChange(nextOpen);
  };

  const onSubmit = handleSubmit(async (values) => {
    try {
      const created = await createAlbum.mutateAsync({
        title: values.title,
        description: values.description ?? '',
        items: [],
      });
      toast.success(`آلبوم «${created.title}» ساخته شد.`);
      reset();
      onOpenChange(false);
      onCreated?.(created.id);
    } catch (err) {
      toast.error(getGalleryErrorMessage(err));
    }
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
