import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@/components/custom/toast';
import {
  getGalleryErrorCode,
  getGalleryErrorMessage,
} from '@/features/gallery/api/gallery-error';
import {
  deleteUnboundGalleryAttachment,
  uploadGalleryFile,
  useAddGalleryMedia,
} from '@/features/gallery/api/media';
import { galleryKeys } from '@/features/gallery/api/query-keys';
import type {
  PhotoDraft,
  UploadedDraftAttachments,
} from '@/features/gallery/components/add-photo/photo-draft-types';
import {
  createLocalId,
  formatFileSizeMb,
  stripFileExtension,
} from '@/features/gallery/format';
import {
  ACCEPTED_IMAGE_TYPES,
  ACCEPTED_VIDEO_TYPES,
  MAX_GALLERY_BATCH_ITEMS,
  MAX_MEDIA_TITLE_LENGTH,
  MAX_PHOTO_FILE_SIZE_BYTES,
  MAX_VIDEO_FILE_SIZE_BYTES,
  mediaMetadataSchema,
} from '@/features/gallery/schemas';
import type {
  GalleryMediaKind,
  GalleryMediaPublishItem,
} from '@/features/gallery/types';
import { enhanceGalleryImage } from '@/features/gallery/utils/enhance-image';
import { extractVideoPosterFile } from '@/features/gallery/utils/video-poster';

function detectMediaKind(file: File): GalleryMediaKind | null {
  if (
    ACCEPTED_IMAGE_TYPES.includes(
      file.type as (typeof ACCEPTED_IMAGE_TYPES)[number],
    ) ||
    file.type === 'image/jpg' ||
    (file.type === '' && /\.(jpe?g|png|webp)$/i.test(file.name))
  ) {
    return 'IMAGE';
  }

  if (
    ACCEPTED_VIDEO_TYPES.includes(
      file.type as (typeof ACCEPTED_VIDEO_TYPES)[number],
    ) ||
    (file.type === '' && /\.mp4$/i.test(file.name))
  ) {
    return 'VIDEO';
  }

  return null;
}

function getAttachmentIds(
  uploaded: UploadedDraftAttachments | undefined,
): number[] {
  if (!uploaded) return [];
  const ids = [uploaded.attachmentId];
  if (uploaded.previewAttachmentId != null) {
    ids.push(uploaded.previewAttachmentId);
  }
  return ids;
}

function isDefinitiveAttachmentRejection(error: unknown): boolean {
  const code = getGalleryErrorCode(error);
  return (
    code === 'GALLERY_INVALID_ATTACHMENT' ||
    code === 'GALLERY_INVALID_MEDIA' ||
    code === 'FILE_TOO_LARGE' ||
    code === 'GROUP_STORAGE_CAPACITY' ||
    code === 'GALLERY_FROZEN'
  );
}

export function usePhotoDrafts({
  groupId,
  albumId,
  availableBytes,
  maxImageBytes = MAX_PHOTO_FILE_SIZE_BYTES,
  maxVideoBytes = MAX_VIDEO_FILE_SIZE_BYTES,
}: {
  groupId: string;
  albumId: string;
  availableBytes?: number;
  maxImageBytes?: number;
  maxVideoBytes?: number;
}) {
  const queryClient = useQueryClient();
  const addGalleryMedia = useAddGalleryMedia(groupId, albumId);

  const [drafts, setDrafts] = useState<PhotoDraft[]>([]);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [isBatchPublishing, setIsBatchPublishing] = useState(false);
  const previewUrlsRef = useRef<Set<string>>(new Set());
  // Synchronous ref lock prevents duplicate uploads/publishes on rapid double-clicks.
  const publishLockRef = useRef(false);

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
    isBatchPublishing ||
    drafts.some((draft) => draft.status === 'publishing') ||
    addGalleryMedia.isPending;
  const publishedCount = drafts.filter((d) => d.status === 'published').length;
  const remainingDraftsCount = drafts.filter(
    (d) => d.status !== 'published',
  ).length;

  const cleanupOrphanUploads = (attachmentIds: number[]) => {
    if (attachmentIds.length === 0) return;
    void Promise.allSettled(
      attachmentIds.map((id) => deleteUnboundGalleryAttachment(id)),
    );
  };

  const resetDrafts = () => {
    if (publishLockRef.current) return;
    const orphanIds = drafts
      .filter((d) => d.status !== 'published')
      .flatMap((d) => getAttachmentIds(d.uploadedAttachments));
    cleanupOrphanUploads(orphanIds);
    revokeAllPreviews();
    setDrafts([]);
    setActiveDraftId(null);
  };

  const addFilesAsDrafts = (incoming: FileList | null) => {
    if (
      publishLockRef.current ||
      isPublishing ||
      !incoming ||
      incoming.length === 0
    ) {
      return;
    }

    const currentQueuedBytes = drafts
      .filter((d) => d.status !== 'published')
      .reduce((sum, d) => sum + d.file.size, 0);
    let addedBytes = 0;

    const created: PhotoDraft[] = [];
    for (const file of Array.from(incoming)) {
      const kind = detectMediaKind(file);
      if (!kind) {
        toast.error(
          `فرمت فایل «${file.name}» مجاز نیست (فقط JPG، PNG، WebP یا MP4).`,
        );
        continue;
      }

      const maxBytes = kind === 'VIDEO' ? maxVideoBytes : maxImageBytes;
      if (file.size > maxBytes) {
        toast.error(
          `حجم فایل «${file.name}» بیشتر از حد مجاز (${formatFileSizeMb(maxBytes)}) است.`,
        );
        continue;
      }

      if (
        availableBytes !== undefined &&
        currentQueuedBytes + addedBytes + file.size > availableBytes
      ) {
        toast.error(
          `فضای باقی‌مانده اکیپ (${formatFileSizeMb(availableBytes)}) برای «${file.name}» کافی نیست.`,
        );
        continue;
      }

      addedBytes += file.size;
      const previewUrl = URL.createObjectURL(file);
      previewUrlsRef.current.add(previewUrl);
      created.push({
        id: createLocalId(),
        kind,
        file,
        previewUrl,
        title: stripFileExtension(
          file.name,
          kind === 'VIDEO' ? 'ویدیو گالری' : 'عکس گالری',
        ).slice(0, MAX_MEDIA_TITLE_LENGTH),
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

  const updateDraftById = (
    draftId: string,
    patch: Partial<
      Pick<
        PhotoDraft,
        | 'title'
        | 'description'
        | 'titleError'
        | 'descriptionError'
        | 'status'
        | 'uploadProgress'
        | 'uploadedAttachments'
      >
    >,
  ) => {
    setDrafts((prev) =>
      prev.map((draft) =>
        draft.id === draftId ? { ...draft, ...patch } : draft,
      ),
    );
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
    updateDraftById(activeDraftId, patch);
  };

  const removeDraft = (draftId: string) => {
    if (publishLockRef.current || isPublishing) return;
    const targetIndex = drafts.findIndex((d) => d.id === draftId);
    const target = drafts[targetIndex];
    if (!target) return;

    if (target.status !== 'published') {
      cleanupOrphanUploads(getAttachmentIds(target.uploadedAttachments));
    }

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

  const ensureDraftUploaded = async (
    draft: PhotoDraft,
    title: string,
    description: string | undefined,
  ): Promise<{
    item: GalleryMediaPublishItem;
    uploaded: UploadedDraftAttachments;
  }> => {
    if (draft.uploadedAttachments) {
      return {
        item: {
          attachmentId: draft.uploadedAttachments.attachmentId,
          previewAttachmentId: draft.uploadedAttachments.previewAttachmentId,
          title,
          description,
        },
        uploaded: draft.uploadedAttachments,
      };
    }

    if (draft.kind === 'VIDEO') {
      const [posterFile, videoUpload] = await Promise.all([
        extractVideoPosterFile(draft.file),
        uploadGalleryFile({
          file: draft.file,
          type: 'GALLERY_VIDEO',
          groupId,
          onUploadProgress: (percent) => {
            updateDraftById(draft.id, { uploadProgress: percent });
          },
        }),
      ]);

      let previewAttachmentId: number | undefined;
      if (posterFile) {
        try {
          const posterUpload = await uploadGalleryFile({
            file: posterFile,
            type: 'GALLERY_IMAGE',
            groupId,
          });
          previewAttachmentId = posterUpload.id;
        } catch {
          // Video poster is optional; proceed without it if poster upload fails.
        }
      }

      const uploaded: UploadedDraftAttachments = {
        attachmentId: videoUpload.id,
        previewAttachmentId,
      };
      updateDraftById(draft.id, { uploadedAttachments: uploaded });

      return {
        item: {
          attachmentId: videoUpload.id,
          previewAttachmentId,
          title,
          description,
        },
        uploaded,
      };
    }

    let fileToUpload = draft.file;
    try {
      const enhanced = await enhanceGalleryImage(draft.file);
      fileToUpload = enhanced.file;
    } catch {
      // Image enhancement is best-effort; keep original file on failure.
    }

    const uploadedFile = await uploadGalleryFile({
      file: fileToUpload,
      type: 'GALLERY_IMAGE',
      groupId,
      onUploadProgress: (percent) => {
        updateDraftById(draft.id, { uploadProgress: percent });
      },
    });

    const uploaded: UploadedDraftAttachments = {
      attachmentId: uploadedFile.id,
    };
    updateDraftById(draft.id, { uploadedAttachments: uploaded });

    return {
      item: {
        attachmentId: uploadedFile.id,
        title,
        description,
      },
      uploaded,
    };
  };

  const publishActiveDraft = async () => {
    if (
      publishLockRef.current ||
      !activeDraft ||
      activeDraft.status !== 'draft' ||
      isPublishing
    ) {
      return;
    }

    const validation = mediaMetadataSchema.safeParse({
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

    publishLockRef.current = true;
    const publishingId = activeDraft.id;
    const currentIndex = drafts.findIndex((d) => d.id === publishingId);

    updateDraftById(publishingId, {
      status: 'publishing',
      uploadProgress: 0,
      titleError: undefined,
      descriptionError: undefined,
    });

    let uploaded: UploadedDraftAttachments | undefined =
      activeDraft.uploadedAttachments;

    try {
      const prepared = await ensureDraftUploaded(
        activeDraft,
        validation.data.title,
        validation.data.description,
      );
      uploaded = prepared.uploaded;

      await addGalleryMedia.mutateAsync([prepared.item]);

      toast.success(
        activeDraft.kind === 'VIDEO'
          ? `ویدیو «${validation.data.title}» منتشر شد.`
          : `عکس «${validation.data.title}» منتشر شد.`,
      );

      setDrafts((prev) => {
        const nextDrafts = prev.map((draft) =>
          draft.id === publishingId
            ? {
                ...draft,
                status: 'published' as const,
                uploadProgress: 100,
                uploadedAttachments: undefined,
              }
            : draft,
        );
        const nextPending =
          nextDrafts
            .slice(currentIndex + 1)
            .find((d) => d.status === 'draft') ??
          nextDrafts.find((d) => d.status === 'draft') ??
          null;
        setActiveDraftId(nextPending?.id ?? null);
        return nextDrafts;
      });
    } catch (error) {
      if (getGalleryErrorCode(error) === 'GALLERY_ATTACHMENT_ALREADY_USED') {
        void queryClient.invalidateQueries({
          queryKey: galleryKeys.albums(groupId),
        });
        void queryClient.invalidateQueries({
          queryKey: galleryKeys.album(groupId, albumId),
        });
        updateDraftById(publishingId, {
          status: 'published',
          uploadProgress: 100,
          uploadedAttachments: undefined,
        });
        toast.success('این فایل قبلاً با موفقیت منتشر شده است.');
        return;
      }

      if (uploaded && isDefinitiveAttachmentRejection(error)) {
        cleanupOrphanUploads(getAttachmentIds(uploaded));
        updateDraftById(publishingId, {
          status: 'draft',
          uploadProgress: undefined,
          uploadedAttachments: undefined,
        });
      } else {
        // Keep uploaded attachment IDs so retrying publish does not re-upload duplicates.
        updateDraftById(publishingId, {
          status: 'draft',
          uploadProgress: undefined,
        });
      }
      toast.error(getGalleryErrorMessage(error));
    } finally {
      publishLockRef.current = false;
    }
  };

  const publishAllDrafts = async () => {
    if (publishLockRef.current || isPublishing) return;
    const pendingDrafts = drafts.filter((d) => d.status === 'draft');
    if (pendingDrafts.length === 0) return;

    const validatedItems: Array<{
      draft: PhotoDraft;
      title: string;
      description?: string;
    }> = [];

    for (const draft of pendingDrafts) {
      const validation = mediaMetadataSchema.safeParse({
        title: draft.title,
        description: draft.description,
      });
      if (!validation.success) {
        const fieldErrors = validation.error.flatten().fieldErrors;
        updateDraftById(draft.id, {
          titleError: fieldErrors.title?.[0],
          descriptionError: fieldErrors.description?.[0],
        });
        setActiveDraftId(draft.id);
        toast.error(`لطفاً عنوان معتبر برای «${draft.file.name}» وارد کنید.`);
        return;
      }
      validatedItems.push({
        draft,
        title: validation.data.title,
        description: validation.data.description,
      });
    }

    publishLockRef.current = true;
    setIsBatchPublishing(true);

    try {
      for (
        let offset = 0;
        offset < validatedItems.length;
        offset += MAX_GALLERY_BATCH_ITEMS
      ) {
        const chunk = validatedItems.slice(
          offset,
          offset + MAX_GALLERY_BATCH_ITEMS,
        );
        const preparedChunk: Array<{
          draftId: string;
          item: GalleryMediaPublishItem;
          uploaded: UploadedDraftAttachments;
        }> = [];

        try {
          for (const entry of chunk) {
            updateDraftById(entry.draft.id, {
              status: 'publishing',
              uploadProgress: 0,
              titleError: undefined,
              descriptionError: undefined,
            });

            const prepared = await ensureDraftUploaded(
              entry.draft,
              entry.title,
              entry.description,
            );
            preparedChunk.push({
              draftId: entry.draft.id,
              item: prepared.item,
              uploaded: prepared.uploaded,
            });
          }

          await addGalleryMedia.mutateAsync(preparedChunk.map((p) => p.item));

          const doneIds = new Set(preparedChunk.map((p) => p.draftId));
          setDrafts((prev) =>
            prev.map((d) =>
              doneIds.has(d.id)
                ? {
                    ...d,
                    status: 'published',
                    uploadProgress: 100,
                    uploadedAttachments: undefined,
                  }
                : d,
            ),
          );
        } catch (error) {
          const definitive = isDefinitiveAttachmentRejection(error);
          if (definitive) {
            cleanupOrphanUploads(
              preparedChunk.flatMap((p) => getAttachmentIds(p.uploaded)),
            );
          }
          const chunkIds = new Set(chunk.map((c) => c.draft.id));
          setDrafts((prev) =>
            prev.map((d) =>
              chunkIds.has(d.id) && d.status === 'publishing'
                ? {
                    ...d,
                    status: 'draft',
                    uploadProgress: undefined,
                    ...(definitive ? { uploadedAttachments: undefined } : {}),
                  }
                : d,
            ),
          );
          toast.error(getGalleryErrorMessage(error));
          return;
        }
      }

      setActiveDraftId(null);
      toast.success('تمام فایل‌ها با موفقیت منتشر شدند.');
    } finally {
      setIsBatchPublishing(false);
      publishLockRef.current = false;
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
    publishAllDrafts,
    resetDrafts,
  };
}
