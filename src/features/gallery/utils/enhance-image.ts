import {
  enhanceGalleryImageCore,
  type EnhancedImageResult,
} from './enhance-image-core';

export type { EnhancedImageResult };

function runInWorker(file: File): Promise<EnhancedImageResult> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      new URL('./enhance-image.worker.ts', import.meta.url),
      { type: 'module' },
    );

    const id = Date.now();
    worker.onmessage = (
      event: MessageEvent<{
        id: number;
        result?: EnhancedImageResult;
        error?: string;
      }>,
    ) => {
      worker.terminate();
      if (event.data.result) {
        resolve(event.data.result);
      } else {
        reject(new Error(event.data.error ?? 'Image worker failed'));
      }
    };
    worker.onerror = (err) => {
      worker.terminate();
      reject(err instanceof Error ? err : new Error('Image worker error'));
    };

    worker.postMessage({ id, file });
  });
}

export async function enhanceGalleryImage(
  file: File,
): Promise<EnhancedImageResult> {
  if (typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined') {
    try {
      return await runInWorker(file);
    } catch {
      // Fallback to main thread if worker/OffscreenCanvas fails in this browser
    }
  }
  return enhanceGalleryImageCore(file);
}

export async function enhanceGalleryImages(
  files: File[],
): Promise<EnhancedImageResult[]> {
  return Promise.all(files.map((file) => enhanceGalleryImage(file)));
}
