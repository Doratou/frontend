import { useEffect, useRef, useState } from 'react';
import { toast } from '@/components/custom/toast';
import { useUploadSinglePhoto } from '@/features/gallery/api/gallery-attachments';
import type { PhotoDraft } from '@/features/gallery/components/add-photo/photo-draft-types';
import { createLocalId, stripFileExtension } from '@/features/gallery/format';
import {
  ACCEPTED_IMAGE_TYPES,
  addPhotoSchema,
  MAX_PHOTO_FILE_SIZE_BYTES,
  MAX_PHOTO_TITLE_LENGTH,
} from '@/features/gallery/schemas';
import { useGalleryStore } from '@/features/gallery/stores/gallery-store';
import { enhanceGalleryImage } from '@/features/gallery/utils/enhance-image';
import { getApiErrorMessage } from '@/lib/api/error';
import { useAuthStore } from '@/stores/auth-store';

function isAcceptedImageFile(file: File): boolean {
  return (
    ACCEPTED_IMAGE_TYPES.includes(
      file.type as (typeof ACCEPTED_IMAGE_TYPES)[number],
    ) ||
    file.type === 'image/jpg' ||
    (file.type === '' && /\.(jpe?g|png)$/i.test(file.name))
  );
}

export function usePhotoDrafts({
  groupId,
  albumId,
}: {
  groupId: string;
  albumId: string;
}) {
  const addPhoto = useGalleryStore((s) => s.addPhoto);
  const currentUser = useAuthStore((s) => s.user);
  const uploadPhoto = useUploadSinglePhoto(groupId);

  const [drafts, setDrafts] = useState<PhotoDraft[]>([]);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const previewUrlsRef = useRef<Set<string>>(new Set());

  const revokeAllPreviews = () => {
    for (const url of previewUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    previewUrlsRef.current.clear();
  };

  useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
      urls.clear();
    };
  }, []);

  const activeDraft =
    drafts.find((draft) => draft.id === activeDraftId) ?? null;
  const isPublishing =
    drafts.some((draft) => draft.status === 'publishing') ||
    uploadPhoto.isPending;
  const publishedCount = drafts.filter((d) => d.status === 'published').length;
  const remainingDraftsCount = drafts.filter(
    (d) => d.status !== 'published',
  ).length;

  const resetDrafts = () => {
    revokeAllPreviews();
    setDrafts([]);
    setActiveDraftId(null);
  };

  const addFilesAsDrafts = (incoming: FileList | null) => {
    if (isPublishing || !incoming || incoming.length === 0) return;

    const created: PhotoDraft[] = [];
    for (const file of Array.from(incoming)) {
      if (!isAcceptedImageFile(file)) {
        toast.error(`فرمت فایل «${file.name}» مجاز نیست (فقط JPG یا PNG).`);
        continue;
      }
      if (file.size > MAX_PHOTO_FILE_SIZE_BYTES) {
        toast.error(`حجم فایل «${file.name}» بیشتر از ۱۰ مگابایت است.`);
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      previewUrlsRef.current.add(previewUrl);
      created.push({
        id: createLocalId(),
        file,
        previewUrl,
        title: stripFileExtension(file.name).slice(0, MAX_PHOTO_TITLE_LENGTH),
        description: '',
        status: 'draft',
      });
    }

    const firstCreated = created[0];
    if (!firstCreated) return;

    setDrafts((prev) => [...prev, ...created]);
    setActiveDraftId((prevActive) => {
      const stillEditable = drafts.some(
        (d) => d.id === prevActive && d.status === 'draft',
      );
      return stillEditable ? prevActive : firstCreated.id;
    });
  };

  const updateActiveDraft = (
    patch: Partial<
      Pick<
        PhotoDraft,
        'title' | 'description' | 'titleError' | 'descriptionError'
      >
    >,
  ) => {
    if (!activeDraftId) return;
    setDrafts((prev) =>
      prev.map((draft) =>
        draft.id === activeDraftId ? { ...draft, ...patch } : draft,
      ),
    );
  };

  const removeDraft = (draftId: string) => {
    if (isPublishing) return;
    const targetIndex = drafts.findIndex((d) => d.id === draftId);
    const target = drafts[targetIndex];
    if (!target) return;

    URL.revokeObjectURL(target.previewUrl);
    previewUrlsRef.current.delete(target.previewUrl);

    const nextDrafts = drafts.filter((d) => d.id !== draftId);
    setDrafts(nextDrafts);

    if (activeDraftId === draftId) {
      const nextUnpublished =
        nextDrafts.slice(targetIndex).find((d) => d.status === 'draft') ??
        nextDrafts.find((d) => d.status === 'draft') ??
        null;
      setActiveDraftId(nextUnpublished?.id ?? null);
    }
  };

  const publishActiveDraft = async () => {
    if (!activeDraft || activeDraft.status !== 'draft' || isPublishing) return;

    const validation = addPhotoSchema.safeParse({
      title: activeDraft.title,
      description: activeDraft.description,
    });

    if (!validation.success) {
      const fieldErrors = validation.error.flatten().fieldErrors;
      updateActiveDraft({
        titleError: fieldErrors.title?.[0],
        descriptionError: fieldErrors.description?.[0],
      });
      return;
    }

    const publishingId = activeDraft.id;
    const currentIndex = drafts.findIndex((d) => d.id === publishingId);

    setDrafts((prev) =>
      prev.map((draft) =>
        draft.id === publishingId
          ? {
              ...draft,
              status: 'publishing',
              titleError: undefined,
              descriptionError: undefined,
            }
          : draft,
      ),
    );

    try {
      const { file: optimizedFile } = await enhanceGalleryImage(
        activeDraft.file,
      );
      const uploaded = await uploadPhoto.mutateAsync({
        file: optimizedFile,
        title: validation.data.title,
        description: validation.data.description,
      });

      addPhoto({
        groupId,
        albumId,
        creatorId: currentUser?.id,
        creatorName: currentUser?.displayName?.trim() || 'شما',
        photo: uploaded,
      });

      toast.success(`عکس «${validation.data.title}» منتشر شد.`);

      const nextDrafts = drafts.map((draft) =>
        draft.id === publishingId
          ? { ...draft, status: 'published' as const }
          : draft,
      );
      const nextPending =
        nextDrafts.slice(currentIndex + 1).find((d) => d.status === 'draft') ??
        nextDrafts.find((d) => d.status === 'draft') ??
        null;
      setDrafts(nextDrafts);
      setActiveDraftId(nextPending?.id ?? null);
    } catch (error) {
      setDrafts((prev) =>
        prev.map((draft) =>
          draft.id === publishingId ? { ...draft, status: 'draft' } : draft,
        ),
      );
      toast.error(getApiErrorMessage(error));
    }
  };

  return {
    drafts,
    activeDraft,
    activeDraftId,
    isPublishing,
    publishedCount,
    remainingDraftsCount,
    setActiveDraftId,
    addFilesAsDrafts,
    updateActiveDraft,
    removeDraft,
    publishActiveDraft,
    resetDrafts,
  };
}
