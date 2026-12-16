import type { GalleryMediaKind } from '@/features/gallery/types';

export type DraftStatus = 'draft' | 'publishing' | 'published';

export interface UploadedDraftAttachments {
  attachmentId: number;
  previewAttachmentId?: number;
}

export interface PhotoDraft {
  id: string;
  kind: GalleryMediaKind;
  file: File;
  previewUrl: string;
  title: string;
  description: string;
  status: DraftStatus;
  uploadProgress?: number;
  uploadedAttachments?: UploadedDraftAttachments;
  titleError?: string;
  descriptionError?: string;
}

export const DARK_ICON_FOCUS_CLASS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
