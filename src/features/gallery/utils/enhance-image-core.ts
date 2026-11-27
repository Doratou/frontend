/**
 * Pure browser-side image enhancement pipeline combining algorithms from 5 GitHub repos:
 * 1. GPUOpen-Effects/FidelityFX-CAS & BenjaminWegener/AMD-fidelityFX-CAS-webGL (Contrast Adaptive Sharpening)
 * 2. meltingice/CamanJS (skin-safe Vibrance & non-linear S-curve tone mapping)
 * 3. nodeca/pica (stepped halving downscale to prevent aliasing)
 * 4. image-js/image-js & pqina/filepond-plugin-image-resize (Catmull-Rom bicubic upscale + min/max bounds)
 * 5. Donaldcwl/browser-image-compression (OffscreenCanvas + createImageBitmap + adaptive size budget)
 */

const MAX_LONG_EDGE = 1920;
const MIN_LONG_EDGE = 960;
const MAX_UPSCALE_FACTOR = 2.5;
const TARGET_MAX_BYTES = 2.5 * 1024 * 1024;
const INITIAL_JPEG_QUALITY = 0.9;
const MIN_JPEG_QUALITY = 0.72;

export interface EnhancedImageResult {
  file: File;
  width: number;
  height: number;
  wasEnhanced: boolean;
}

type RenderCanvas = OffscreenCanvas | HTMLCanvasElement;
type RenderContext =
  OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;

function createCanvas(
  width: number,
  height: number,
): {
  canvas: RenderCanvas;
  ctx: RenderContext;
} {
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (ctx) return { canvas, ctx };
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable');
  }
  return { canvas, ctx };
}

async function canvasToBlob(
  canvas: RenderCanvas,
  type: string,
  quality: number,
): Promise<Blob> {
  if ('convertToBlob' in canvas) {
    return canvas.convertToBlob({ type, quality });
  }
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error('Failed to encode image')),
      type,
      quality,
    );
  });
}

function computeTargetDimensions(
  srcWidth: number,
  srcHeight: number,
): { width: number; height: number; upscaled: boolean } {
  const longEdge = Math.max(srcWidth, srcHeight);
  let scale = 1;

  if (longEdge > MAX_LONG_EDGE) {
    scale = MAX_LONG_EDGE / longEdge;
  } else if (longEdge < MIN_LONG_EDGE) {
    scale = Math.min(MIN_LONG_EDGE / longEdge, MAX_UPSCALE_FACTOR);
  }

  return {
    width: Math.max(1, Math.round(srcWidth * scale)),
    height: Math.max(1, Math.round(srcHeight * scale)),
    upscaled: scale > 1.05,
  };
}

function cubicWeight(t: number): number {
  const a = -0.5; // Catmull-Rom spline
  const abs = Math.abs(t);
  if (abs <= 1) {
    return (a + 2) * abs * abs * abs - (a + 3) * abs * abs + 1;
  }
  if (abs < 2) {
    return a * abs * abs * abs - 5 * a * abs * abs + 8 * a * abs - 4 * a;
  }
  return 0;
}

/**
 * Catmull-Rom bicubic upscaler for small images: produces crisper edges
 * than browser bilinear drawImage before CAS sharpening.
 */
function bicubicUpscale(
  source: ImageBitmap,
  targetWidth: number,
  targetHeight: number,
): { canvas: RenderCanvas; ctx: RenderContext } {
  const srcW = source.width;
  const srcH = source.height;
  const srcStage = createCanvas(srcW, srcH);
  srcStage.ctx.drawImage(source, 0, 0);
  const srcData = srcStage.ctx.getImageData(0, 0, srcW, srcH).data;

  const dstStage = createCanvas(targetWidth, targetHeight);
  const dstImg = dstStage.ctx.createImageData(targetWidth, targetHeight);
  const dstData = dstImg.data;

  const scaleX = srcW / targetWidth;
  const scaleY = srcH / targetHeight;

  for (let y = 0; y < targetHeight; y++) {
    const sy = (y + 0.5) * scaleY - 0.5;
    const iy = Math.floor(sy);
    const fy = sy - iy;

    const wy = [
      cubicWeight(fy + 1),
      cubicWeight(fy),
      cubicWeight(fy - 1),
      cubicWeight(fy - 2),
    ];

    for (let x = 0; x < targetWidth; x++) {
      const sx = (x + 0.5) * scaleX - 0.5;
      const ix = Math.floor(sx);
      const fx = sx - ix;

      const wx = [
        cubicWeight(fx + 1),
        cubicWeight(fx),
        cubicWeight(fx - 1),
        cubicWeight(fx - 2),
      ];

      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;

      for (let j = -1; j <= 2; j++) {
        const py = Math.min(srcH - 1, Math.max(0, iy + j));
        const wRow = wy[j + 1] ?? 0;
        for (let i = -1; i <= 2; i++) {
          const px = Math.min(srcW - 1, Math.max(0, ix + i));
          const w = wRow * (wx[i + 1] ?? 0);
          const idx = (py * srcW + px) * 4;
          r += (srcData[idx] ?? 0) * w;
          g += (srcData[idx + 1] ?? 0) * w;
          b += (srcData[idx + 2] ?? 0) * w;
          a += (srcData[idx + 3] ?? 255) * w;
        }
      }

      const dstIdx = (y * targetWidth + x) * 4;
      dstData[dstIdx] = Math.min(255, Math.max(0, Math.round(r)));
      dstData[dstIdx + 1] = Math.min(255, Math.max(0, Math.round(g)));
      dstData[dstIdx + 2] = Math.min(255, Math.max(0, Math.round(b)));
      dstData[dstIdx + 3] = Math.min(255, Math.max(0, Math.round(a)));
    }
  }

  dstStage.ctx.putImageData(dstImg, 0, 0);
  return dstStage;
}

function drawResampled(
  source: ImageBitmap,
  targetWidth: number,
  targetHeight: number,
  upscaled: boolean,
): { canvas: RenderCanvas; ctx: RenderContext } {
  if (upscaled) {
    return bicubicUpscale(source, targetWidth, targetHeight);
  }

  let curCanvas: RenderCanvas | ImageBitmap = source;
  let curWidth = source.width;
  let curHeight = source.height;

  while (curWidth * 0.5 > targetWidth && curHeight * 0.5 > targetHeight) {
    const nextWidth = Math.max(targetWidth, Math.round(curWidth * 0.5));
    const nextHeight = Math.max(targetHeight, Math.round(curHeight * 0.5));
    const step = createCanvas(nextWidth, nextHeight);
    step.ctx.imageSmoothingEnabled = true;
    step.ctx.imageSmoothingQuality = 'high';
    step.ctx.drawImage(curCanvas, 0, 0, nextWidth, nextHeight);
    curCanvas = step.canvas;
    curWidth = nextWidth;
    curHeight = nextHeight;
  }

  const final = createCanvas(targetWidth, targetHeight);
  final.ctx.imageSmoothingEnabled = true;
  final.ctx.imageSmoothingQuality = 'high';
  final.ctx.drawImage(curCanvas, 0, 0, targetWidth, targetHeight);
  return final;
}

/**
 * Combines percentile luminance auto-levels, subtle S-curve tone mapping,
 * and CamanJS-style skin-safe Vibrance in a single pixel pass.
 */
function applyToneAndVibrance(data: Uint8ClampedArray): boolean {
  const pixelCount = data.length / 4;
  if (pixelCount === 0) return false;

  const histogram = new Uint32Array(256);
  let hasTransparency = false;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] ?? 0;
    const g = data[i + 1] ?? 0;
    const b = data[i + 2] ?? 0;
    if ((data[i + 3] ?? 255) < 250) hasTransparency = true;
    const lum = Math.min(255, Math.round(0.299 * r + 0.587 * g + 0.114 * b));
    histogram[lum] = (histogram[lum] ?? 0) + 1;
  }

  const lowTarget = Math.floor(pixelCount * 0.005);
  const highTarget = Math.floor(pixelCount * 0.995);
  let low = 0;
  let high = 255;
  let cumulative = 0;

  for (let i = 0; i < 256; i++) {
    cumulative += histogram[i] ?? 0;
    if (cumulative >= lowTarget) {
      low = i;
      break;
    }
  }
  cumulative = 0;
  for (let i = 0; i < 256; i++) {
    cumulative += histogram[i] ?? 0;
    if (cumulative >= highTarget) {
      high = i;
      break;
    }
  }

  const span = high - low;
  const shouldStretch = span >= 16 && !(low <= 6 && high >= 249);
  const stretchScale = shouldStretch ? 255 / span : 1;
  const stretchBlend = 0.28;
  const sCurveStrength = 0.08;
  const vibranceAmount = 0.16;

  // Precompute 256-entry LUT for auto-level + S-curve
  const lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) {
    let val = i;
    if (shouldStretch) {
      const stretched = Math.min(255, Math.max(0, (i - low) * stretchScale));
      val = i + (stretched - i) * stretchBlend;
    }
    const norm = val / 255;
    const curved = norm - sCurveStrength * Math.sin(2 * Math.PI * norm);
    lut[i] = Math.min(255, Math.max(0, Math.round(curved * 255)));
  }

  for (let i = 0; i < data.length; i += 4) {
    let r = lut[data[i] ?? 0] ?? 0;
    let g = lut[data[i + 1] ?? 0] ?? 0;
    let b = lut[data[i + 2] ?? 0] ?? 0;

    // CamanJS-style Vibrance: boosts muted colors, protects already-saturated/skin tones
    const max = Math.max(r, g, b);
    const avg = (r + g + b) / 3;
    const amt = (((Math.abs(max - avg) * 2) / 255) * -1 + 1) * vibranceAmount;

    if (r !== max) r += (max - r) * -amt;
    if (g !== max) g += (max - g) * -amt;
    if (b !== max) b += (max - b) * -amt;

    data[i] = Math.min(255, Math.max(0, Math.round(r)));
    data[i + 1] = Math.min(255, Math.max(0, Math.round(g)));
    data[i + 2] = Math.min(255, Math.max(0, Math.round(b)));
  }

  return hasTransparency;
}

/**
 * AMD FidelityFX Contrast Adaptive Sharpening (CAS) in 5-tap cross.
 * Sharpens soft regions strongly while attenuating already-sharp edges to avoid halos.
 */
function applyFidelityFxCas(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  sharpness: number,
): void {
  const src = new Uint8ClampedArray(data);
  const stride = width * 4;
  const peak = -1 / (8 - 3 * sharpness);

  for (let y = 1; y < height - 1; y++) {
    const row = y * stride;
    for (let x = 1; x < width - 1; x++) {
      const idx = row + x * 4;
      const up = idx - stride;
      const down = idx + stride;
      const left = idx - 4;
      const right = idx + 4;

      for (let c = 0; c < 3; c++) {
        const b = (src[up + c] ?? 0) / 255;
        const d = (src[left + c] ?? 0) / 255;
        const e = (src[idx + c] ?? 0) / 255;
        const f = (src[right + c] ?? 0) / 255;
        const h = (src[down + c] ?? 0) / 255;

        const minVal = Math.min(b, d, e, f, h);
        const maxVal = Math.max(b, d, e, f, h);
        const denom = maxVal > 0 ? maxVal : 1e-5;
        const amp = Math.sqrt(
          Math.min(Math.max(0, Math.min(minVal, 1 - maxVal) / denom), 1),
        );
        const w = amp * peak;
        const sharpened = (e + w * (b + d + f + h)) / (1 + 4 * w);

        data[idx + c] = Math.min(255, Math.max(0, Math.round(sharpened * 255)));
      }
    }
  }
}

export async function enhanceGalleryImageCore(
  file: File,
): Promise<EnhancedImageResult> {
  if (!file.type.startsWith('image/')) {
    return { file, width: 0, height: 0, wasEnhanced: false };
  }

  const bitmap = await createImageBitmap(file, {
    imageOrientation: 'from-image',
  });

  try {
    const { width, height, upscaled } = computeTargetDimensions(
      bitmap.width,
      bitmap.height,
    );
    const { canvas, ctx } = drawResampled(bitmap, width, height, upscaled);

    const imageData = ctx.getImageData(0, 0, width, height);
    const hasTransparency = applyToneAndVibrance(imageData.data);
    applyFidelityFxCas(imageData.data, width, height, upscaled ? 0.82 : 0.48);
    ctx.putImageData(imageData, 0, 0);

    const outputType =
      file.type === 'image/png' && hasTransparency ? 'image/png' : 'image/jpeg';

    let quality = INITIAL_JPEG_QUALITY;
    let blob = await canvasToBlob(canvas, outputType, quality);

    if (outputType === 'image/jpeg') {
      while (blob.size > TARGET_MAX_BYTES && quality > MIN_JPEG_QUALITY) {
        quality = Number((quality - 0.06).toFixed(2));
        blob = await canvasToBlob(canvas, outputType, quality);
      }
    }

    const extension = outputType === 'image/png' ? 'png' : 'jpg';
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo';
    const enhancedFile = new File([blob], `${baseName}.${extension}`, {
      type: outputType,
      lastModified: file.lastModified,
    });

    return {
      file: enhancedFile,
      width,
      height,
      wasEnhanced: true,
    };
  } finally {
    bitmap.close();
  }
}
