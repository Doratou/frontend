/**
 * Hybrid browser-side image enhancement pipeline:
 * 1. Pica (nodeca/pica): tiled WASM/JS resize with `mks2013` (downscale) & `lanczos3` (upscale / noisy downscale)
 * 2. WebGL2 Shader Pipeline: edge-aware 3x3 Bilateral Denoise, Auto-Levels + highlight roll-off,
 *    8x8 CLAHE-Lite local contrast, skin-safe Vibrance, and FidelityFX CAS
 * 3. CPU fallback path if WebGL2 is unavailable on the device
 */
import pica, { type Pica as PicaInstance } from 'pica';
import {
  analyzeCanvasImage,
  createRenderCanvas,
  getRenderContext2D,
  releaseRenderCanvas,
  type ImageAnalysis,
  type RenderCanvas,
} from './image-analysis';
import { enhanceCanvasWithWebGL2 } from './webgl-enhance';

const MAX_LONG_EDGE = 1920;
const MIN_LONG_EDGE = 960;
const MAX_UPSCALE_FACTOR = 2.5;
const TARGET_MAX_BYTES = 2.5 * 1024 * 1024;
const INITIAL_JPEG_QUALITY = 0.92;
const MIN_JPEG_QUALITY = 0.72;
const SKIP_RESIZE_MIN_SCALE = 0.95;
const SKIP_RESIZE_MAX_SCALE = 1.08;
const NON_ENHANCED_TYPES = new Set(['image/svg+xml', 'image/gif']);

export interface EnhancedImageResult {
  file: File;
  width: number;
  height: number;
  originalWidth?: number;
  originalHeight?: number;
  durationMs?: number;
  engine?: 'webgl2' | 'cpu';
  resizeFilter?: 'mks2013' | 'lanczos3' | 'none';
  wasEnhanced: boolean;
}

let cachedWorkerPica: PicaInstance | null = null;
let cachedMainPica: PicaInstance | null = null;

function getPicaInstance(): PicaInstance {
  const isWorker = typeof window === 'undefined';
  if (isWorker) {
    if (!cachedWorkerPica) {
      // Inside our dedicated Worker: avoid nested worker spawning (`window.URL` unavailable)
      cachedWorkerPica = pica({
        features: ['js', 'wasm'],
        tile: 1024,
        concurrency: 1,
      });
    }
    return cachedWorkerPica;
  }

  if (!cachedMainPica) {
    cachedMainPica = pica({
      features: ['js', 'wasm', 'ww'],
      tile: 1024,
      concurrency: 2,
      idle: 2000,
    });
  }
  return cachedMainPica;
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
): { width: number; height: number; upscaled: boolean; needsResize: boolean } {
  const longEdge = Math.max(srcWidth, srcHeight);
  let scale = 1;

  if (longEdge > MAX_LONG_EDGE) {
    scale = MAX_LONG_EDGE / longEdge;
  } else if (longEdge < MIN_LONG_EDGE) {
    scale = Math.min(MIN_LONG_EDGE / longEdge, MAX_UPSCALE_FACTOR);
  }

  // Avoid soft fractional resampling when already close to target bounds
  if (scale >= SKIP_RESIZE_MIN_SCALE && scale <= SKIP_RESIZE_MAX_SCALE) {
    scale = 1;
  }

  const width = Math.max(1, Math.round(srcWidth * scale));
  const height = Math.max(1, Math.round(srcHeight * scale));
  return {
    width,
    height,
    upscaled: scale > 1,
    needsResize: width !== srcWidth || height !== srcHeight,
  };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * CPU fallback matching the WebGL2 pipeline for environments without WebGL2.
 */
function enhanceCanvasCpuFallback(
  canvas: RenderCanvas,
  analysis: ImageAnalysis,
  sharpness: number,
): void {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = getRenderContext2D(canvas, true);
  if (!ctx) return;

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // 1. Optional lightweight 3x3 edge-aware bilateral denoise (Weber-scaled threshold)
  if (analysis.denoiseAmount > 0.08) {
    const srcCopy = new Uint8ClampedArray(data);
    const stride = width * 4;
    const blend = Math.min(0.65, analysis.denoiseAmount * 0.75);
    const baseThreshold = 0.08 + analysis.denoiseAmount * 0.16;

    for (let y = 1; y < height - 1; y++) {
      const row = y * stride;
      for (let x = 1; x < width - 1; x++) {
        const idx = row + x * 4;
        const cr = srcCopy[idx] ?? 0;
        const cg = srcCopy[idx + 1] ?? 0;
        const cb = srcCopy[idx + 2] ?? 0;
        const cLuma = (0.299 * cr + 0.587 * cg + 0.114 * cb) / 255;
        const weberScale = Math.max(0.18, cLuma);

        let sr = cr;
        let sg = cg;
        let sb = cb;
        let wSum = 1;

        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nIdx = idx + dy * stride + dx * 4;
            const nr = srcCopy[nIdx] ?? cr;
            const ng = srcCopy[nIdx + 1] ?? cg;
            const nb = srcCopy[nIdx + 2] ?? cb;
            const nLuma = (0.299 * nr + 0.587 * ng + 0.114 * nb) / 255;
            if (Math.abs(nLuma - cLuma) / weberScale < baseThreshold) {
              const w = dx === 0 || dy === 0 ? 0.65 : 0.4;
              sr += nr * w;
              sg += ng * w;
              sb += nb * w;
              wSum += w;
            }
          }
        }

        data[idx] = Math.round(cr + (sr / wSum - cr) * blend);
        data[idx + 1] = Math.round(cg + (sg / wSum - cg) * blend);
        data[idx + 2] = Math.round(cb + (sb / wSum - cb) * blend);
      }
    }
  }

  // 2. Luminance-only subtle Auto-Levels + CLAHE-Lite + S-Curve + Skin-Safe Vibrance
  const span = Math.max(0.12, analysis.highNorm - analysis.lowNorm);
  const gridSize = analysis.claheGridSize;
  const maxGridIdx = Math.max(0, gridSize - 1);
  const x0Lut = new Uint8Array(width);
  const x1Lut = new Uint8Array(width);
  const fxLut = new Float32Array(width);
  for (let x = 0; x < width; x++) {
    const nx = width > 1 ? x / (width - 1) : 0.5;
    const gx = Math.max(0, Math.min(maxGridIdx, nx * maxGridIdx));
    const ix0 = Math.floor(gx);
    x0Lut[x] = ix0;
    x1Lut[x] = Math.min(maxGridIdx, ix0 + 1);
    fxLut[x] = gx - ix0;
  }
  const rowClahe = new Float32Array(gridSize);

  for (let y = 0; y < height; y++) {
    const ny = height > 1 ? y / (height - 1) : 0.5;
    const gy = Math.max(0, Math.min(maxGridIdx, ny * maxGridIdx));
    const y0 = Math.floor(gy);
    const y1 = Math.min(maxGridIdx, y0 + 1);
    const fy = gy - y0;
    for (let c = 0; c < gridSize; c++) {
      const v0 = (analysis.claheGrid[y0 * gridSize + c] ?? 128) / 255;
      const v1 = (analysis.claheGrid[y1 * gridSize + c] ?? 128) / 255;
      rowClahe[c] = v0 + (v1 - v0) * fy;
    }

    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      let r = (data[idx] ?? 0) / 255;
      let g = (data[idx + 1] ?? 0) / 255;
      let b = (data[idx + 2] ?? 0) / 255;

      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      let targetY = luma;

      if (analysis.stretchBlend > 0.001) {
        const stretchedY = Math.min(
          1,
          Math.max(0, (luma - analysis.lowNorm) / span),
        );
        targetY = luma + (stretchedY - luma) * analysis.stretchBlend;
      }

      const c0 = rowClahe[x0Lut[x] ?? 0] ?? 0.5;
      const c1 = rowClahe[x1Lut[x] ?? 0] ?? 0.5;
      const claheVal = c0 + (c1 - c0) * (fxLut[x] ?? 0);
      const localOffset = (claheVal - 0.5) * 0.35;
      const shadowMask =
        smoothstep(0.015, 0.06, targetY) * (1 - smoothstep(0.12, 0.58, targetY));
      const midtoneMask =
        smoothstep(0.08, 0.28, targetY) * (1 - smoothstep(0.55, 0.78, targetY));

      targetY = Math.min(
        1,
        Math.max(
          0,
          targetY +
            analysis.shadowLift * shadowMask +
            localOffset * midtoneMask,
        ),
      );

      if (analysis.contrastAmount > 0.0001) {
        const curveWeight =
          smoothstep(0.05, 0.25, targetY) *
          (1 - smoothstep(0.68, 0.9, targetY));
        targetY = Math.min(
          1,
          Math.max(
            0,
            targetY -
              analysis.contrastAmount *
                curveWeight *
                Math.sin(2 * Math.PI * targetY),
          ),
        );
      }

      if (luma > 1e-4) {
        const ratio = Math.min(targetY / luma, 2.2);
        r = Math.min(1, Math.max(0, r * ratio));
        g = Math.min(1, Math.max(0, g * ratio));
        b = Math.min(1, Math.max(0, b * ratio));
      }

      const maxC = Math.max(r, g, b);
      const avgC = (r + g + b) / 3;
      const satMetric = Math.min(1, Math.max(0, (maxC - avgC) * 2));
      const skinWarmth =
        r >= g && g >= b
          ? smoothstep(0.02, 0.16, r - g) * smoothstep(0.04, 0.25, r - b)
          : 0;
      const skinProtect = 1 - 0.8 * skinWarmth;
      const amt = (1 - satMetric) * analysis.vibranceAmount * skinProtect;

      r = Math.min(1, Math.max(0, r + (r - maxC) * amt));
      g = Math.min(1, Math.max(0, g + (g - maxC) * amt));
      b = Math.min(1, Math.max(0, b + (b - maxC) * amt));

      data[idx] = Math.round(r * 255);
      data[idx + 1] = Math.round(g * 255);
      data[idx + 2] = Math.round(b * 255);
    }
  }

  // 3. Luminance-driven FidelityFX CAS (skipped when mks2013 already sharpened)
  if (sharpness > 0.01) {
    const src = new Uint8ClampedArray(data);
    const stride = width * 4;
    const clampedSharp = Math.min(1, Math.max(0, sharpness));
    const peak = -1 / (8 - 3 * clampedSharp);
    const lumaAt = (offset: number): number =>
      (0.299 * (src[offset] ?? 0) +
        0.587 * (src[offset + 1] ?? 0) +
        0.114 * (src[offset + 2] ?? 0)) /
      255;

    for (let y = 1; y < height - 1; y++) {
      const row = y * stride;
      for (let x = 1; x < width - 1; x++) {
        const idx = row + x * 4;
        const bL = lumaAt(idx - stride);
        const hL = lumaAt(idx + stride);
        const dL = lumaAt(idx - 4);
        const fL = lumaAt(idx + 4);
        const eL = lumaAt(idx);

        const minL = Math.min(bL, dL, eL, fL, hL);
        const maxL = Math.max(bL, dL, eL, fL, hL);
        const denom = maxL > 0 ? maxL : 1e-5;
        const amp = Math.sqrt(
          Math.min(Math.max(0, Math.min(minL, 1 - maxL) / denom), 1),
        );
        const w = amp * peak;
        const normFactor = 1 / (1 + 4 * w);

        for (let c = 0; c < 3; c++) {
          const b = src[idx - stride + c] ?? 0;
          const d = src[idx - 4 + c] ?? 0;
          const e = src[idx + c] ?? 0;
          const f = src[idx + 4 + c] ?? 0;
          const h = src[idx + stride + c] ?? 0;
          const sharpened = (e + w * (b + d + f + h)) * normFactor;
          data[idx + c] = Math.min(255, Math.max(0, Math.round(sharpened)));
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

export async function enhanceGalleryImageCore(
  file: File,
): Promise<EnhancedImageResult> {
  if (!file.type.startsWith('image/') || NON_ENHANCED_TYPES.has(file.type)) {
    return { file, width: 0, height: 0, wasEnhanced: false };
  }

  const startedAt = performance.now();
  const bitmap = await createImageBitmap(file, {
    imageOrientation: 'from-image',
  });

  let bitmapClosed = false;
  let srcCanvas: RenderCanvas | null = null;
  let resizedCanvas: RenderCanvas | null = null;
  let outputCanvas: RenderCanvas | null = null;

  try {
    const srcW = bitmap.width;
    const srcH = bitmap.height;
    const { width, height, upscaled, needsResize } = computeTargetDimensions(
      srcW,
      srcH,
    );

    const srcStage = createRenderCanvas(srcW, srcH, true);
    srcStage.ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    bitmapClosed = true;
    srcCanvas = srcStage.canvas;

    const preAnalysis = analyzeCanvasImage(srcCanvas);
    const isNoisy = preAnalysis.denoiseAmount > 0.15;

    let preDenoised = false;
    // For noisy small images, denoise BEFORE upscaling so compression artifacts aren't enlarged
    if (upscaled && isNoisy) {
      const preDenoiseAnalysis: ImageAnalysis = {
        ...preAnalysis,
        stretchBlend: 0,
        shadowLift: 0,
        contrastAmount: 0,
        vibranceAmount: 0,
        claheGrid: new Uint8Array(
          preAnalysis.claheGridSize * preAnalysis.claheGridSize,
        ).fill(128),
      };
      const denoised = enhanceCanvasWithWebGL2(
        srcCanvas,
        preDenoiseAnalysis,
        0,
      );
      if (denoised) {
        releaseRenderCanvas(srcCanvas);
        srcCanvas = denoised;
        preDenoised = true;
      }
    }

    let resizeFilter: 'mks2013' | 'lanczos3' | 'none' = 'none';
    if (needsResize) {
      const dstStage = createRenderCanvas(width, height, true);
      resizedCanvas = dstStage.canvas;

      const pica = getPicaInstance();
      // Rule: mks2013 for clean downscale (includes built-in sharpening);
      // lanczos3 (unsharpAmount: 0) for upscaling or noisy photos so WebGL2 handles CAS cleanly.
      const filter = upscaled || isNoisy ? 'lanczos3' : 'mks2013';
      resizeFilter = filter;
      await pica.resize(srcCanvas, resizedCanvas, {
        filter,
        unsharpAmount: 0,
      });

      releaseRenderCanvas(srcCanvas);
      srcCanvas = null;
    } else {
      resizedCanvas = srcCanvas;
      srcCanvas = null;
    }

    const analysis =
      needsResize || preDenoised
        ? analyzeCanvasImage(resizedCanvas)
        : preAnalysis;

    // Avoid double-sharpening: skip CAS when Pica `mks2013` downscaled the image;
    // keep CAS proportional to cleanliness for `lanczos3` / native sizes.
    const usedMks2013 = resizeFilter === 'mks2013';
    const baseCas = usedMks2013 ? 0 : upscaled ? 0.34 : 0.22;
    const noiseAttenuatedCas = baseCas * (1 - analysis.denoiseAmount * 0.65);

    const postAnalysis: ImageAnalysis = preDenoised
      ? { ...analysis, denoiseAmount: 0 }
      : analysis;

    const glResult = enhanceCanvasWithWebGL2(
      resizedCanvas,
      postAnalysis,
      noiseAttenuatedCas,
    );

    let engine: 'webgl2' | 'cpu';
    if (glResult) {
      releaseRenderCanvas(resizedCanvas);
      resizedCanvas = null;
      outputCanvas = glResult;
      engine = 'webgl2';
    } else {
      enhanceCanvasCpuFallback(resizedCanvas, postAnalysis, noiseAttenuatedCas);
      outputCanvas = resizedCanvas;
      resizedCanvas = null;
      engine = 'cpu';
    }

    const outputType = analysis.hasTransparency ? 'image/png' : 'image/jpeg';

    let quality = INITIAL_JPEG_QUALITY;
    let blob = await canvasToBlob(outputCanvas, outputType, quality);

    if (outputType === 'image/jpeg') {
      while (blob.size > TARGET_MAX_BYTES && quality > MIN_JPEG_QUALITY) {
        quality = Number((quality - 0.06).toFixed(2));
        blob = await canvasToBlob(outputCanvas, outputType, quality);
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
      originalWidth: srcW,
      originalHeight: srcH,
      durationMs: Math.round(performance.now() - startedAt),
      engine,
      resizeFilter,
      wasEnhanced: true,
    };
  } finally {
    if (!bitmapClosed) {
      bitmap.close();
    }
    releaseRenderCanvas(srcCanvas);
    releaseRenderCanvas(resizedCanvas);
    releaseRenderCanvas(outputCanvas);
  }
}
