import {
  enhanceGalleryImageCore,
  type EnhancedImageResult,
} from './enhance-image-core';

interface WorkerRequest {
  id: number;
  file: File;
}

interface WorkerResponse {
  id: number;
  result?: EnhancedImageResult;
  error?: string;
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { id, file } = event.data;
  try {
    const result = await enhanceGalleryImageCore(file);
    const response: WorkerResponse = { id, result };
    self.postMessage(response);
  } catch (error) {
    const response: WorkerResponse = {
      id,
      error: error instanceof Error ? error.message : 'Image processing failed',
    };
    self.postMessage(response);
  }
};
