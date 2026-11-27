import { fetchGalleryAttachmentBlob } from '@/features/gallery/api/gallery-attachments';
import type { GalleryPhoto } from '@/features/gallery/types';

export function triggerAnchorDownload(
  url: string,
  filename: string,
  openInNewTab = false,
): void {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  if (openInNewTab) {
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
  }
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
}

/** Downloads a gallery photo via authenticated attachment stream or direct URL fallback. */
export async function downloadPhotoFile(photo: GalleryPhoto): Promise<void> {
  const filename = photo.originalFilename || `${photo.title}.jpg`;
  if (photo.attachmentId) {
    const blob = await fetchGalleryAttachmentBlob(photo.attachmentId);
    const blobUrl = URL.createObjectURL(blob);
    try {
      triggerAnchorDownload(blobUrl, filename);
    } finally {
      URL.revokeObjectURL(blobUrl);
    }
    return;
  }
  triggerAnchorDownload(photo.url, filename, true);
}
