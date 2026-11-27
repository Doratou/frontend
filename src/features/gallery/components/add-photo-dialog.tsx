import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from '@/components/custom/toast';
import { useUploadSinglePhoto } from '@/features/gallery/api/gallery-attachments';
import {
  addPhotoSchema,
  MAX_PHOTO_DESCRIPTION_LENGTH,
  MAX_PHOTO_TITLE_LENGTH,
  type AddPhotoFormValues,
} from '@/features/gallery/schemas';
import { useGalleryStore } from '@/features/gallery/stores/gallery-store';
import { enhanceGalleryImage } from '@/features/gallery/utils/enhance-image';
import { getApiErrorMessage } from '@/lib/api/error';
import { GalleryFormDialog } from './gallery-form-dialog';
import { PhotoUploadField } from './photo-upload-field';

interface AddPhotoDialogProps {
  groupId: string;
  albumId: string;
  albumTitle: string;
  mockup?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddPhotoDialog({
  groupId,
  albumId,
  albumTitle,
  mockup = false,
  open,
  onOpenChange,
}: AddPhotoDialogProps) {
  const addPhoto = useGalleryStore((s) => s.addPhoto);
  const uploadPhoto = useUploadSinglePhoto(groupId);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | undefined>();
  const [isProcessing, setIsProcessing] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddPhotoFormValues>({
    resolver: zodResolver(addPhotoSchema),
    defaultValues: { title: '', description: '' },
  });

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      reset();
      setFiles([]);
      setFileError(undefined);
    }
    onOpenChange(nextOpen);
  };

  const isSubmitting = isProcessing || uploadPhoto.isPending;

  const onSubmit = handleSubmit(async (values) => {
    const file = files[0];
    if (!file) {
      setFileError('یک عکس انتخاب کنید.');
      return;
    }

    setIsProcessing(true);
    try {
      const { file: optimizedFile } = await enhanceGalleryImage(file);
      const uploaded = mockup
        ? {
            originalFilename: optimizedFile.name,
            mimeType: optimizedFile.type,
            url: URL.createObjectURL(optimizedFile),
            title: values.title.trim(),
            description: values.description?.trim() || undefined,
          }
        : await uploadPhoto.mutateAsync({
            file: optimizedFile,
            title: values.title,
            description: values.description,
          });
      addPhoto({
        groupId,
        albumId,
        creatorName: 'شما',
        photo: uploaded,
      });
      toast.success('عکس با کیفیت بهینه‌شده به آلبوم اضافه شد.');
      handleClose(false);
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
      title="افزودن عکس"
      description={`عکس جدید به آلبوم «${albumTitle}» اضافه می‌شود`}
      titleLabel="عنوان عکس"
      titlePlaceholder="مثلاً: غروب کنار دریاچه"
      titleMaxLength={MAX_PHOTO_TITLE_LENGTH}
      titleRegistration={register('title')}
      descriptionLabel="توضیحات عکس"
      descriptionPlaceholder="توضیح کوتاهی درباره این عکس بنویسید..."
      descriptionMaxLength={MAX_PHOTO_DESCRIPTION_LENGTH}
      descriptionRegistration={register('description')}
      errors={errors}
      submitLabel="افزودن عکس"
      loadingText="در حال بهینه‌سازی و بارگذاری..."
      isSubmitting={isSubmitting}
      onSubmit={onSubmit}
    >
      <PhotoUploadField
        label="عکس"
        files={files}
        onFilesChange={(next) => {
          setFiles(next);
          if (next.length > 0) setFileError(undefined);
        }}
        multiple={false}
        disabled={isSubmitting}
        error={fileError}
      />
    </GalleryFormDialog>
  );
}
