import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from '@/components/custom/toast';
import { useUploadAlbumPhotos } from '@/features/gallery/api/gallery-attachments';
import { stripFileExtension } from '@/features/gallery/format';
import {
  createAlbumSchema,
  MAX_ALBUM_DESCRIPTION_LENGTH,
  MAX_ALBUM_TITLE_LENGTH,
  type CreateAlbumFormValues,
} from '@/features/gallery/schemas';
import { useGalleryStore } from '@/features/gallery/stores/gallery-store';
import type { UploadedGalleryPhotoInput } from '@/features/gallery/types';
import { enhanceGalleryImages } from '@/features/gallery/utils/enhance-image';
import { getApiErrorMessage } from '@/lib/api/error';
import { GalleryFormDialog } from './gallery-form-dialog';
import { PhotoUploadField } from './photo-upload-field';

interface CreateAlbumDialogProps {
  groupId: string;
  mockup?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (albumId: string) => void;
}

export function CreateAlbumDialog({
  groupId,
  mockup = false,
  open,
  onOpenChange,
  onCreated,
}: CreateAlbumDialogProps) {
  const createAlbum = useGalleryStore((s) => s.createAlbum);
  const uploadBatch = useUploadAlbumPhotos(groupId);
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateAlbumFormValues>({
    resolver: zodResolver(createAlbumSchema),
    defaultValues: { title: '', description: '' },
  });

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      reset();
      setFiles([]);
    }
    onOpenChange(nextOpen);
  };

  const isSubmitting = isProcessing || uploadBatch.isPending;

  const onSubmit = handleSubmit(async (values) => {
    setIsProcessing(true);
    try {
      let uploadedPhotos: UploadedGalleryPhotoInput[] = [];
      if (files.length > 0) {
        const enhanced = await enhanceGalleryImages(files);
        const readyFiles = enhanced.map((item) => item.file);

        uploadedPhotos = mockup
          ? readyFiles.map((file, index) => ({
              originalFilename: file.name,
              url: URL.createObjectURL(file),
              title: stripFileExtension(file.name, `عکس ${index + 1}`),
            }))
          : await uploadBatch.mutateAsync(readyFiles);
      }

      const created = createAlbum({
        groupId,
        title: values.title,
        description: values.description,
        creatorName: 'شما',
        photos: uploadedPhotos,
      });
      toast.success(`آلبوم «${created.title}» ساخته شد.`);
      handleClose(false);
      onCreated?.(created.id);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsProcessing(false);
    }
  });

  return (
    <GalleryFormDialog
      open={open}
      onOpenChange={handleClose}
      title="آلبوم جدید"
      description="عنوان، توضیحات و عکس‌های آلبوم را وارد کنید"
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
      loadingText="در حال بهینه‌سازی و ایجاد..."
      isSubmitting={isSubmitting}
      onSubmit={onSubmit}
    >
      <PhotoUploadField
        label="عکس‌های آلبوم"
        files={files}
        onFilesChange={setFiles}
        multiple
        disabled={isSubmitting}
      />
    </GalleryFormDialog>
  );
}
