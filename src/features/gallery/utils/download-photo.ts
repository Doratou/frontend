import { fetchGalleryAttachmentBlob } from '@/features/gallery/api/media';
import type { GalleryMedia } from '@/features/gallery/types';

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

/** Downloads a gallery media original via authenticated download_path/attachment stream or signed URL fallback. */
export async function downloadMediaFile(media: GalleryMedia): Promise<void> {
  const fallbackExt = media.kind === 'VIDEO' ? 'mp4' : 'jpg';
  const filename = media.originalFilename || `${media.title}.${fallbackExt}`;
  if (media.attachmentId || media.downloadPath) {
    const blob = await fetchGalleryAttachmentBlob(
      media.attachmentId,
      undefined,
      media.downloadPath,
    );
    const blobUrl = URL.createObjectURL(blob);
    triggerAnchorDownload(blobUrl, filename);
    // Keep the URL alive briefly: immediate revocation can abort the download
    // in browsers that start it asynchronously after the click.
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    return;
  }
  triggerAnchorDownload(media.accessUrl, filename, true);
}
