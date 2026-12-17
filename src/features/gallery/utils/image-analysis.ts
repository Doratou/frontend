export type RenderCanvas = OffscreenCanvas | HTMLCanvasElement;
export type RenderContext =
  OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;
export type AnalysisSource = ImageBitmap | RenderCanvas;

export interface ImageAnalysis {
  hasTransparency: boolean;
  lowNorm: number;
  highNorm: number;
  medianNorm: number;
  clipLow: number;
  clipHigh: number;
  stretchBlend: number;
  shadowLift: number;
  denoiseAmount: number;
  chromaDenoiseAmount: number;
  contrastAmount: number;
  vibranceAmount: number;
  claheGrid: Uint8Array;
  claheGridSize: number;
}

const SAMPLE_MAX_EDGE = 128;
const NOISE_CROP_MAX_EDGE = 256;
const CLAHE_GRID_SIZE = 8;

export function createRenderCanvas(
  width: number,
  height: number,
  willReadFrequently = true,
): { canvas: RenderCanvas; ctx: RenderContext } {
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d', { willReadFrequently });
    if (ctx) return { canvas, ctx };
  }
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently });
    if (ctx) return { canvas, ctx };
  }
  throw new Error('Canvas 2D context is unavailable');
}

export function getRenderContext2D(
  canvas: RenderCanvas,
  willReadFrequently = true,
): RenderContext | null {
  if (
    typeof OffscreenCanvas !== 'undefined' &&
    canvas instanceof OffscreenCanvas
  ) {
    return canvas.getContext('2d', { willReadFrequently });
  }
  if ('getContext' in canvas) {
    return (canvas as HTMLCanvasElement).getContext('2d', {
      willReadFrequently,
    });
  }
  return null;
}

export function releaseRenderCanvas(
  canvas: RenderCanvas | null | undefined,
): void {
  if (!canvas) return;
  canvas.width = 0;
  canvas.height = 0;
}

/**
 * Estimates exposure bounds, clipping ratios, noise level, and an 8x8 CLAHE-Lite
 * gain map from a <= 128px preview (plus optional 1:1 center crop for noise).
 */
export function analyzeCanvasImage(
  source: AnalysisSource,
  { includeNoise = true }: { includeNoise?: boolean } = {},
): ImageAnalysis {
  const srcW = Math.max(1, source.width);
  const srcH = Math.max(1, source.height);
  const scale = Math.min(1, SAMPLE_MAX_EDGE / Math.max(srcW, srcH));
  const w = Math.max(8, Math.round(srcW * scale));
  const h = Math.max(8, Math.round(srcH * scale));

  const { canvas: sampleCanvas, ctx } = createRenderCanvas(w, h, true);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'medium';
  ctx.drawImage(source, 0, 0, w, h);

  const data = ctx.getImageData(0, 0, w, h).data;
  releaseRenderCanvas(sampleCanvas);

  const pixelCount = w * h;
  const luma = new Float32Array(pixelCount);
  const histogram = new Uint32Array(256);
  let hasTransparency = false;

  for (let i = 0; i < pixelCount; i++) {
    const off = i * 4;
    const r = data[off] ?? 0;
    const g = data[off + 1] ?? 0;
    const b = data[off + 2] ?? 0;
    if ((data[off + 3] ?? 255) < 250) {
      hasTransparency = true;
    }
    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    luma[i] = y;
    const bin = Math.min(255, Math.max(0, Math.round(y)));
    histogram[bin] = (histogram[bin] ?? 0) + 1;
  }

  let clipLowCount = 0;
  for (let i = 0; i <= 5; i++) {
    clipLowCount += histogram[i] ?? 0;
  }
  let clipHighCount = 0;
  for (let i = 250; i <= 255; i++) {
    clipHighCount += histogram[i] ?? 0;
  }
  const clipLow = clipLowCount / pixelCount;
  const clipHigh = clipHighCount / pixelCount;

  // Percentile auto-level bounds (0.5% - 99.5%)
  const lowTarget = Math.floor(pixelCount * 0.005);
  const highTarget = Math.floor(pixelCount * 0.995);
  const medianTarget = Math.floor(pixelCount * 0.5);
  let lowBin = 0;
  let highBin = 255;
  let medianBin = 128;
  let cumulative = 0;
  let foundLow = false;
  let foundMedian = false;

  for (let i = 0; i < 256; i++) {
    cumulative += histogram[i] ?? 0;
    if (!foundLow && cumulative >= lowTarget) {
      lowBin = i;
      foundLow = true;
    }
    if (!foundMedian && cumulative >= medianTarget) {
      medianBin = i;
      foundMedian = true;
    }
    if (cumulative >= highTarget) {
      highBin = i;
      break;
    }
  }

  // Stretch gently when black or white ends are compressed
  const hasCompressedEnds =
    (lowBin > 10 || highBin < 242) && highBin - lowBin > 40;
  const lowNorm = hasCompressedEnds ? lowBin / 255 : 0;
  const highNorm = hasCompressedEnds
    ? Math.max(lowNorm + 0.16, highBin / 255)
    : 1;
  const compressionRatio = hasCompressedEnds
    ? Math.max(0, 1 - (highBin - lowBin) / 255)
    : 0;
  const stretchBlend = hasCompressedEnds
    ? Math.min(0.42, 0.22 + compressionRatio * 0.45)
    : 0;

  // Recover underexposed shadows while preserving intentional low-key silhouettes
  const medianNorm = medianBin / 255;
  const isLowKeyScene = highBin > 244 && medianNorm < 0.16;
  const shadowLift =
    !isLowKeyScene && medianNorm < 0.38
      ? Math.min(0.11, (0.38 - medianNorm) * 0.42)
      : 0;

  let denoiseAmount = 0;
  if (includeNoise) {
    // High-frequency noise estimation on a 1:1 native center crop (avoids downscale blur/aliasing bias)
    const cropW = Math.min(NOISE_CROP_MAX_EDGE, srcW);
    const cropH = Math.min(NOISE_CROP_MAX_EDGE, srcH);
    const cropX = Math.floor((srcW - cropW) / 2);
    const cropY = Math.floor((srcH - cropH) / 2);

    const { canvas: noiseCanvas, ctx: noiseCtx } = createRenderCanvas(
      cropW,
      cropH,
      true,
    );
    noiseCtx.imageSmoothingEnabled = false;
    noiseCtx.drawImage(source, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
    const noiseData = noiseCtx.getImageData(0, 0, cropW, cropH).data;
    releaseRenderCanvas(noiseCanvas);

    const noiseCount = cropW * cropH;
    const noiseLuma = new Float32Array(noiseCount);
    for (let i = 0; i < noiseCount; i++) {
      const off = i * 4;
      noiseLuma[i] =
        0.299 * (noiseData[off] ?? 0) +
        0.587 * (noiseData[off + 1] ?? 0) +
        0.114 * (noiseData[off + 2] ?? 0);
    }

    const edgeThreshold = Math.min(40, Math.max(18, (highBin - lowBin) * 0.15));
    let residualSum = 0;
    let residualCount = 0;
    for (let y = 1; y < cropH - 1; y++) {
      const row = y * cropW;
      for (let x = 1; x < cropW - 1; x++) {
        const idx = row + x;
        const c = noiseLuma[idx] ?? 0;
        const gx = Math.abs(
          (noiseLuma[idx + 1] ?? c) - (noiseLuma[idx - 1] ?? c),
        );
        const gy = Math.abs(
          (noiseLuma[idx + cropW] ?? c) - (noiseLuma[idx - cropW] ?? c),
        );
        // Ignore real structural edges so crisp textures aren't mistaken for noise
        if (gx + gy > edgeThreshold) continue;

        const laplacian =
          4 * c -
          (noiseLuma[idx - 1] ?? c) -
          (noiseLuma[idx + 1] ?? c) -
          (noiseLuma[idx - cropW] ?? c) -
          (noiseLuma[idx + cropW] ?? c);
        residualSum += Math.abs(laplacian);
        residualCount++;
      }
    }

    const meanResidual = residualCount > 32 ? residualSum / residualCount : 0;
    denoiseAmount = Math.min(1, Math.max(0, (meanResidual - 4.0) / 14));
  }

  const chromaDenoiseAmount =
    denoiseAmount > 0.04 ? Math.min(1, 0.15 + denoiseAmount * 1.1) : 0;

  // CLAHE-Lite: subtle local midtone micro-contrast map (0..255 centered at 128)
  const claheGrid = new Uint8Array(CLAHE_GRID_SIZE * CLAHE_GRID_SIZE);
  const tileW = w / CLAHE_GRID_SIZE;
  const tileH = h / CLAHE_GRID_SIZE;
  const neutralNorm = 128 / 255;

  for (let ty = 0; ty < CLAHE_GRID_SIZE; ty++) {
    const y0 = Math.floor(ty * tileH);
    const y1 = Math.max(y0 + 1, Math.min(h, Math.ceil((ty + 1) * tileH)));
    for (let tx = 0; tx < CLAHE_GRID_SIZE; tx++) {
      const x0 = Math.floor(tx * tileW);
      const x1 = Math.max(x0 + 1, Math.min(w, Math.ceil((tx + 1) * tileW)));

      let tileSum = 0;
      let tileCount = 0;
      for (let py = y0; py < y1; py++) {
        const pRow = py * w;
        for (let px = x0; px < x1; px++) {
          tileSum += luma[pRow + px] ?? 128;
          tileCount++;
        }
      }

      const tileMean = tileCount > 0 ? tileSum / tileCount / 255 : neutralNorm;
      // Pull tiles gently toward image median for natural local clarity
      const delta = (medianNorm - tileMean) * 0.18;
      const clampedDelta = Math.max(-0.09, Math.min(0.09, delta));
      claheGrid[ty * CLAHE_GRID_SIZE + tx] = Math.min(
        255,
        Math.max(0, Math.round((neutralNorm + clampedDelta) * 255)),
      );
    }
  }

  return {
    hasTransparency,
    lowNorm,
    highNorm,
    medianNorm,
    clipLow,
    clipHigh,
    stretchBlend,
    shadowLift,
    denoiseAmount,
    chromaDenoiseAmount,
    contrastAmount: 0.042,
    vibranceAmount: 0.16,
    claheGrid,
    claheGridSize: CLAHE_GRID_SIZE,
  };
}
