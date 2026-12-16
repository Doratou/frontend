const POSTER_MAX_SIDE = 720;
const POSTER_JPEG_QUALITY = 0.82;
const EXTRACTION_TIMEOUT_MS = 8000;

/**
 * Best-effort extraction of a JPEG poster image from an MP4 File in the browser.
 * Returns null if decoding or seeking fails so video upload can still proceed.
 */
export async function extractVideoPosterFile(
  videoFile: File,
): Promise<File | null> {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return null;
  }

  const objectUrl = URL.createObjectURL(videoFile);
  const video = document.createElement('video');
  video.preload = 'metadata';
  video.muted = true;
  video.playsInline = true;

  try {
    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(() => {
        reject(new Error('Video poster timeout'));
      }, EXTRACTION_TIMEOUT_MS);

      const cleanup = () => {
        window.clearTimeout(timer);
        video.onloadeddata = null;
        video.onseeked = null;
        video.onerror = null;
      };

      video.onerror = () => {
        cleanup();
        reject(new Error('Video decode failed'));
      };

      video.onloadedmetadata = () => {
        const targetTime =
          Number.isFinite(video.duration) && video.duration > 0.6
            ? Math.min(0.5, video.duration / 3)
            : 0;
        if (targetTime > 0) {
          video.currentTime = targetTime;
        }
      };

      video.onseeked = () => {
        cleanup();
        resolve();
      };

      video.onloadeddata = () => {
        if (video.currentTime === 0) {
          cleanup();
          resolve();
        }
      };

      video.src = objectUrl;
      video.load();
    });

    const srcW = video.videoWidth;
    const srcH = video.videoHeight;
    if (!srcW || !srcH) return null;

    const scale = Math.min(1, POSTER_MAX_SIDE / Math.max(srcW, srcH));
    const width = Math.max(1, Math.round(srcW * scale));
    const height = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', POSTER_JPEG_QUALITY);
    });
    if (!blob || blob.size === 0) return null;

    const baseName = videoFile.name.replace(/\.[^.]+$/, '') || 'video';
    return new File([blob], `${baseName}-poster.jpg`, {
      type: 'image/jpeg',
      lastModified: videoFile.lastModified,
    });
  } catch {
    return null;
  } finally {
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(objectUrl);
  }
}
