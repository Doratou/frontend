import type { EnhancedImageResult } from './enhance-image-core';

export type { EnhancedImageResult };

interface QueuedJob {
  file: File;
  resolve: (value: EnhancedImageResult) => void;
  reject: (reason?: unknown) => void;
}

interface WorkerMessage {
  id: number;
  result?: EnhancedImageResult;
  error?: string;
}

const IDLE_TERMINATE_MS = 30_000;

let persistentWorker: Worker | null = null;
let idleTimer: ReturnType<typeof setTimeout> | null = null;
let isBusy = false;
let usedMainThreadFallback = false;
let nextTaskId = 1;
const jobQueue: QueuedJob[] = [];

function clearIdleTimer(): void {
  if (idleTimer !== null) {
    clearTimeout(idleTimer);
    idleTimer = null;
  }
}

function scheduleIdleCleanup(): void {
  clearIdleTimer();
  idleTimer = setTimeout(() => {
    if (!isBusy && jobQueue.length === 0) {
      if (persistentWorker) {
        persistentWorker.terminate();
        persistentWorker = null;
      }
      if (usedMainThreadFallback) {
        usedMainThreadFallback = false;
        void import('./webgl-enhance').then((mod) =>
          mod.disposeWebGL2Pipeline(),
        );
      }
    }
  }, IDLE_TERMINATE_MS);
}

function destroyWorker(): void {
  clearIdleTimer();
  if (persistentWorker) {
    persistentWorker.terminate();
    persistentWorker = null;
  }
}

function runMainThreadFallback(
  file: File,
  resolve: (value: EnhancedImageResult) => void,
  reject: (reason?: unknown) => void,
  finishJob: () => void,
): void {
  usedMainThreadFallback = true;
  void import('./enhance-image-core')
    .then(({ enhanceGalleryImageCore }) => enhanceGalleryImageCore(file))
    .then(resolve)
    .catch(reject)
    .finally(finishJob);
}

function runNextQueuedJob(): void {
  if (isBusy) return;
  const next = jobQueue.shift();
  if (!next) {
    scheduleIdleCleanup();
    return;
  }

  isBusy = true;
  clearIdleTimer();

  const { file, resolve, reject } = next;

  const finishJob = () => {
    isBusy = false;
    runNextQueuedJob();
  };

  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') {
    runMainThreadFallback(file, resolve, reject, finishJob);
    return;
  }

  try {
    if (!persistentWorker) {
      persistentWorker = new Worker(
        new URL('./enhance-image.worker.ts', import.meta.url),
        { type: 'module' },
      );
    }

    const worker = persistentWorker;
    const taskId = nextTaskId++;

    const handleMessage = (event: MessageEvent<WorkerMessage>) => {
      if (event.data.id !== taskId) return;
      cleanupListeners();

      if (event.data.result) {
        resolve(event.data.result);
      } else {
        if (event.data.error && import.meta.env.DEV) {
          console.warn('[gallery-enhance]', event.data.error);
        }
        // Avoid re-decoding a broken/corrupted file a second time on main thread
        resolve({ file, width: 0, height: 0, wasEnhanced: false });
      }
      finishJob();
    };

    const handleError = () => {
      cleanupListeners();
      destroyWorker();
      runMainThreadFallback(file, resolve, reject, finishJob);
    };

    const cleanupListeners = () => {
      worker.removeEventListener('message', handleMessage);
      worker.removeEventListener('error', handleError);
    };

    worker.addEventListener('message', handleMessage);
    worker.addEventListener('error', handleError);
    worker.postMessage({ id: taskId, file });
  } catch {
    destroyWorker();
    runMainThreadFallback(file, resolve, reject, finishJob);
  }
}

export function enhanceGalleryImage(file: File): Promise<EnhancedImageResult> {
  return new Promise<EnhancedImageResult>((resolve, reject) => {
    jobQueue.push({ file, resolve, reject });
    runNextQueuedJob();
  });
}

export async function enhanceGalleryImages(
  files: File[],
): Promise<EnhancedImageResult[]> {
  return Promise.all(files.map((file) => enhanceGalleryImage(file)));
}
