/**
 * Lightweight browser-side image enhancement pipeline tuned for mobile & low server load:
 * 1. Pica (nodeca/pica): tiled WASM/JS downscale directly from ImageBitmap (`mks2013` / `lanczos3`), no upscaling
 * 2. WebGL2 Shader Pipeline: sqrt-luma Bilateral Denoise, sparse 8-tap Chroma Denoise,
 *    luminance-only tone/CLAHE-Lite, non-clipping Vibrance, FidelityFX CAS, and triangular dither
 * 3. Fast single-pass CPU fallback + "do no harm" output safety guard
 */
import pica, { type Pica as PicaInstance, type ResizeOptions } from 'pica';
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
const TARGET_MAX_BYTES = 1.8 * 1024 * 1024;
const TARGET_PNG_MAX_BYTES = 700 * 1024;
const INITIAL_JPEG_QUALITY = 0.9;
const MIN_JPEG_QUALITY = 0.78;
const SKIP_RESIZE_MIN_SCALE = 0.95;
const NON_ENHANCED_TYPES = new Set(['image/svg+xml', 'image/gif']);
const CLAHE_NEUTRAL = 128 / 255;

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
        tile: 512,
        concurrency: 1,
      });
    }
    return cachedWorkerPica;
  }

  if (!cachedMainPica) {
    cachedMainPica = pica({
      features: ['js', 'wasm', 'ww'],
      tile: 512,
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
): { width: number; height: number; needsResize: boolean } {
  const longEdge = Math.max(srcWidth, srcHeight);
  let scale = longEdge > MAX_LONG_EDGE ? MAX_LONG_EDGE / longEdge : 1;

  // Avoid soft fractional resampling when already close to target bounds
  if (scale >= SKIP_RESIZE_MIN_SCALE) {
    scale = 1;
  }

  const width = Math.max(1, Math.round(srcWidth * scale));
  const height = Math.max(1, Math.round(srcHeight * scale));
  return {
    width,
    height,
    needsResize: width !== srcWidth || height !== srcHeight,
  };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function ditherDelta(x: number, y: number): number {
  const h1 = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  const h2 = Math.sin((x + 17) * 12.9898 + (y + 17) * 78.233) * 43758.5453;
  const f1 = h1 - Math.floor(h1);
  const f2 = h2 - Math.floor(h2);
  return (f1 + f2 - 1) * (0.5 / 255);
}

function cloneCanvas(source: RenderCanvas): RenderCanvas {
  const { canvas, ctx } = createRenderCanvas(source.width, source.height, true);
  ctx.drawImage(source, 0, 0);
  return canvas;
}

/**
 * Fast single-pass CPU fallback for devices without WebGL2.
 * Uses a combined 3x3 rational-kernel bilateral/chroma pass (zero per-pixel Math.exp).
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

  const needsBilateral = analysis.denoiseAmount > 0.02;
  const needsChroma = analysis.chromaDenoiseAmount > 0.15;
  if (needsBilateral || needsChroma) {
    const srcCopy = new Uint8ClampedArray(data);
    const stride = width * 4;
    const pixelCount = width * height;
    const lumaNorm = new Float32Array(pixelCount);
    const sqrtLuma = new Float32Array(pixelCount);

    for (let i = 0; i < pixelCount; i++) {
      const off = i * 4;
      const y =
        (0.299 * (srcCopy[off] ?? 0) +
          0.587 * (srcCopy[off + 1] ?? 0) +
          0.114 * (srcCopy[off + 2] ?? 0)) /
        255;
      lumaNorm[i] = y;
      sqrtLuma[i] = Math.sqrt(Math.max(0, y));
    }

    const bilateralBlend = Math.min(0.85, analysis.denoiseAmount * 0.85);
    const sigmaRange = 0.028 + (0.078 - 0.028) * analysis.denoiseAmount;
    const invTwoSigmaSq = 1 / (2 * sigmaRange * sigmaRange);
    const chromaBlend = 0.65 * analysis.chromaDenoiseAmount;
    const invChromaSq = 1 / (0.07 * 0.07);

    for (let y = 0; y < height; y++) {
      const yMin = Math.max(0, y - 1);
      const yMax = Math.min(height - 1, y + 1);
      for (let x = 0; x < width; x++) {
        const pIdx = y * width + x;
        const idx = pIdx * 4;
        let r = (srcCopy[idx] ?? 0) / 255;
        let g = (srcCopy[idx + 1] ?? 0) / 255;
        let b = (srcCopy[idx + 2] ?? 0) / 255;
        const y0 = lumaNorm[pIdx] ?? 0;
        const cSqrt = sqrtLuma[pIdx] ?? 0;

        let sr = r;
        let sg = g;
        let sb = b;
        let wSum = 1;
        let crSum = r - y0;
        let cbSum = b - y0;
        let cWs = 1;

        const xMin = Math.max(0, x - 1);
        const xMax = Math.min(width - 1, x + 1);

        for (let ny = yMin; ny <= yMax; ny++) {
          for (let nx = xMin; nx <= xMax; nx++) {
            if (nx === x && ny === y) continue;
            const nP = ny * width + nx;
            const nIdx = ny * stride + nx * 4;
            const spatialW = nx === x || ny === y ? 0.75 : 0.5;

            if (needsBilateral) {
              const dL = (sqrtLuma[nP] ?? cSqrt) - cSqrt;
              const w = spatialW / (1 + dL * dL * invTwoSigmaSq);
              sr += ((srcCopy[nIdx] ?? 0) / 255) * w;
              sg += ((srcCopy[nIdx + 1] ?? 0) / 255) * w;
              sb += ((srcCopy[nIdx + 2] ?? 0) / 255) * w;
              wSum += w;
            }

            if (needsChroma) {
              const ys = lumaNorm[nP] ?? y0;
              const dY = ys - y0;
              const cw = spatialW / (1 + dY * dY * invChromaSq);
              crSum += ((srcCopy[nIdx] ?? 0) / 255 - ys) * cw;
              cbSum += ((srcCopy[nIdx + 2] ?? 0) / 255 - ys) * cw;
              cWs += cw;
            }
          }
        }

        if (needsBilateral) {
          r += (sr / wSum - r) * bilateralBlend;
          g += (sg / wSum - g) * bilateralBlend;
          b += (sb / wSum - b) * bilateralBlend;
        }

        if (needsChroma) {
          const curY = 0.299 * r + 0.587 * g + 0.114 * b;
          const cr = r - curY + (crSum / cWs - (r - curY)) * chromaBlend;
          const cb = b - curY + (cbSum / cWs - (b - curY)) * chromaBlend;
          const nextR = curY + cr;
          const nextB = curY + cb;
          const nextG = (curY - 0.299 * nextR - 0.114 * nextB) / 0.587;
          r = Math.min(1, Math.max(0, nextR));
          g = Math.min(1, Math.max(0, nextG));
          b = Math.min(1, Math.max(0, nextB));
        }

        data[idx] = Math.round(r * 255);
        data[idx + 1] = Math.round(g * 255);
        data[idx + 2] = Math.round(b * 255);
      }
    }
  }

  // 2. Luminance-only Auto-Levels + CLAHE-Lite (texel-center aligned) + S-Curve + Luma-safe Vibrance
  const span = Math.max(0.12, analysis.highNorm - analysis.lowNorm);
  const gridSize = analysis.claheGridSize;
  const maxGridIdx = Math.max(0, gridSize - 1);
  const x0Lut = new Uint8Array(width);
  const x1Lut = new Uint8Array(width);
  const fxLut = new Float32Array(width);
  for (let x = 0; x < width; x++) {
    const gx = Math.max(
      0,
      Math.min(maxGridIdx, ((x + 0.5) / width) * gridSize - 0.5),
    );
    const ix0 = Math.floor(gx);
    x0Lut[x] = ix0;
    x1Lut[x] = Math.min(maxGridIdx, ix0 + 1);
    fxLut[x] = gx - ix0;
  }
  const rowClahe = new Float32Array(gridSize);
  const applyDitherDirect = sharpness <= 0.01;

  for (let y = 0; y < height; y++) {
    const gy = Math.max(
      0,
      Math.min(maxGridIdx, ((y + 0.5) / height) * gridSize - 0.5),
    );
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

      const c0 = rowClahe[x0Lut[x] ?? 0] ?? CLAHE_NEUTRAL;
      const c1 = rowClahe[x1Lut[x] ?? 0] ?? CLAHE_NEUTRAL;
      const claheVal = c0 + (c1 - c0) * (fxLut[x] ?? 0);
      const localOffset = (claheVal - CLAHE_NEUTRAL) * 0.55;
      const shadowMask =
        smoothstep(0.015, 0.06, targetY) *
        (1 - smoothstep(0.12, 0.58, targetY));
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
        const maxC0 = Math.max(r, g, b, 1e-4);
        const ratio = Math.min(targetY / luma, 2.2, 1 / maxC0);
        r *= ratio;
        g *= ratio;
        b *= ratio;
      }

      if (analysis.vibranceAmount > 0.0001) {
        const maxC = Math.max(r, g, b);
        const avgC = (r + g + b) / 3;
        const satMetric = Math.min(1, Math.max(0, (maxC - avgC) * 2));
        const skinWarmth =
          r >= g && g >= b
            ? smoothstep(0.02, 0.16, r - g) * smoothstep(0.04, 0.25, r - b)
            : 0;
        const skinProtect = 1 - 0.8 * skinWarmth;
        const amt = (1 - satMetric) * analysis.vibranceAmount * skinProtect;

        const yv = 0.299 * r + 0.587 * g + 0.114 * b;
        const satScale = 1 + amt;
        r = Math.min(1, Math.max(0, yv + (r - yv) * satScale));
        g = Math.min(1, Math.max(0, yv + (g - yv) * satScale));
        b = Math.min(1, Math.max(0, yv + (b - yv) * satScale));
      }

      if (applyDitherDirect) {
        const d = ditherDelta(x, y);
        r = Math.min(1, Math.max(0, r + d));
        g = Math.min(1, Math.max(0, g + d));
        b = Math.min(1, Math.max(0, b + d));
      }

      data[idx] = Math.round(r * 255);
      data[idx + 1] = Math.round(g * 255);
      data[idx + 2] = Math.round(b * 255);
    }
  }

  // 3. Luminance-driven FidelityFX CAS + triangular dither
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
        const d = ditherDelta(x, y) * 255;

        for (let c = 0; c < 3; c++) {
          const b = src[idx - stride + c] ?? 0;
          const dVal = src[idx - 4 + c] ?? 0;
          const e = src[idx + c] ?? 0;
          const f = src[idx + 4 + c] ?? 0;
          const h = src[idx + stride + c] ?? 0;
          const sharpened = (e + w * (b + dVal + f + h)) * normFactor + d;
          data[idx + c] = Math.min(255, Math.max(0, Math.round(sharpened)));
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function exceedsSafety(before: ImageAnalysis, after: ImageAnalysis): boolean {
  return (
    Math.abs(after.medianNorm - before.medianNorm) > 0.12 ||
    after.clipHigh - before.clipHigh > 0.015 ||
    after.clipLow - before.clipLow > 0.015
  );
}

function scaleToneStrength(
  analysis: ImageAnalysis,
  factor: number,
): ImageAnalysis {
  if (factor === 1) return analysis;
  if (factor === 0) {
    return {
      ...analysis,
      stretchBlend: 0,
      shadowLift: 0,
      contrastAmount: 0,
      vibranceAmount: 0,
      claheGrid: new Uint8Array(
        analysis.claheGridSize * analysis.claheGridSize,
      ).fill(128),
    };
  }
  const scaledGrid = new Uint8Array(analysis.claheGrid.length);
  for (let i = 0; i < analysis.claheGrid.length; i++) {
    const v = analysis.claheGrid[i] ?? 128;
    scaledGrid[i] = Math.round(128 + (v - 128) * factor);
  }
  return {
    ...analysis,
    stretchBlend: analysis.stretchBlend * factor,
    shadowLift: analysis.shadowLift * factor,
    contrastAmount: analysis.contrastAmount * factor,
    vibranceAmount: analysis.vibranceAmount * factor,
    claheGrid: scaledGrid,
  };
}

function renderEnhancedPass(
  sourceCanvas: RenderCanvas,
  analysis: ImageAnalysis,
  sharpness: number,
): { canvas: RenderCanvas; engine: 'webgl2' | 'cpu' } {
  const glResult = enhanceCanvasWithWebGL2(sourceCanvas, analysis, sharpness);
  if (glResult) {
    return { canvas: glResult, engine: 'webgl2' };
  }
  const cpuCanvas = cloneCanvas(sourceCanvas);
  enhanceCanvasCpuFallback(cpuCanvas, analysis, sharpness);
  return { canvas: cpuCanvas, engine: 'cpu' };
}

function hasEffectiveChanges(
  analysis: ImageAnalysis,
  sharpness: number,
): boolean {
  return (
    sharpness > 0.01 ||
    analysis.denoiseAmount > 0.02 ||
    analysis.chromaDenoiseAmount > 0.02 ||
    analysis.stretchBlend > 0.001 ||
    analysis.shadowLift > 0.001 ||
    analysis.contrastAmount > 0.0001 ||
    analysis.vibranceAmount > 0.0001
  );
}

function isEnhanceableImage(file: File): boolean {
  if (NON_ENHANCED_TYPES.has(file.type)) return false;
  if (file.type.startsWith('image/')) return true;
  return file.type === '' && /\.(jpe?g|png|webp|avif|bmp)$/i.test(file.name);
}

async function decodeImageBitmap(file: File): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, {
      imageOrientation: 'from-image',
    });
  } catch {
    return createImageBitmap(file);
  }
}

export async function enhanceGalleryImageCore(
  file: File,
): Promise<EnhancedImageResult> {
  if (!isEnhanceableImage(file)) {
    return { file, width: 0, height: 0, wasEnhanced: false };
  }

  const startedAt = performance.now();
  const bitmap = await decodeImageBitmap(file);

  let bitmapClosed = false;
  const closeBitmap = () => {
    if (!bitmapClosed) {
      bitmap.close();
      bitmapClosed = true;
    }
  };

  let resizedCanvas: RenderCanvas | null = null;
  let outputCanvas: RenderCanvas | null = null;

  try {
    const srcW = bitmap.width;
    const srcH = bitmap.height;
    const preAnalysis = analyzeCanvasImage(bitmap);

    // Real alpha images (logos/stickers/cutouts) bypass enhancement cleanly
    if (preAnalysis.hasTransparency) {
      closeBitmap();
      return {
        file,
        width: srcW,
        height: srcH,
        originalWidth: srcW,
        originalHeight: srcH,
        durationMs: Math.round(performance.now() - startedAt),
        resizeFilter: 'none',
        wasEnhanced: false,
      };
    }

    const { width, height, needsResize } = computeTargetDimensions(srcW, srcH);
    const isNoisy = preAnalysis.denoiseAmount > 0.15;

    let resizeFilter: 'mks2013' | 'lanczos3' | 'none' = 'none';

    if (needsResize) {
      const pica = getPicaInstance();
      // mks2013 for clean downscale; lanczos3 for noisy downscale so WebGL2 handles CAS cleanly
      const filter: NonNullable<ResizeOptions['filter']> = isNoisy
        ? 'lanczos3'
        : 'mks2013';
      resizeFilter = filter;

      const dstStage = createRenderCanvas(width, height, true);
      resizedCanvas = dstStage.canvas;
      const resizeOpts: ResizeOptions = { filter, unsharpAmount: 0 };
      try {
        await pica.resize(bitmap, resizedCanvas, resizeOpts);
      } catch {
        const stage = createRenderCanvas(srcW, srcH, true);
        stage.ctx.drawImage(bitmap, 0, 0);
        try {
          await pica.resize(stage.canvas, resizedCanvas, resizeOpts);
        } finally {
          releaseRenderCanvas(stage.canvas);
        }
      }
      closeBitmap();
    } else {
      const stage = createRenderCanvas(srcW, srcH, true);
      stage.ctx.drawImage(bitmap, 0, 0);
      closeBitmap();
      resizedCanvas = stage.canvas;
    }

    const analysis = needsResize
      ? analyzeCanvasImage(resizedCanvas)
      : preAnalysis;

    // Apply subtle CAS sharpening even after Pica `mks2013` downscale for crisp detail
    const usedMks2013 = resizeFilter === 'mks2013';
    const baseCas = usedMks2013 ? 0.28 : 0.42;
    const noiseAttenuatedCas = baseCas * (1 - analysis.denoiseAmount * 0.65);

    // "Do no harm" safety loop on WebGL2; single-pass on CPU fallback to keep low-end phones responsive
    const toneFactors = [1, 0.5, 0] as const;
    let engine: 'webgl2' | 'cpu' = 'webgl2';
    let appliedToneFactor: 1 | 0.5 | 0 = 1;
    let appliedAnalysis = analysis;

    for (const factor of toneFactors) {
      appliedToneFactor = factor;
      appliedAnalysis = scaleToneStrength(analysis, factor);
      const rendered = renderEnhancedPass(
        resizedCanvas,
        appliedAnalysis,
        noiseAttenuatedCas,
      );
      releaseRenderCanvas(outputCanvas);
      outputCanvas = rendered.canvas;
      engine = rendered.engine;

      if (engine === 'cpu' || factor === 0) break;
      const outStats = analyzeCanvasImage(outputCanvas, {
        includeNoise: false,
      });
      if (!exceedsSafety(analysis, outStats)) {
        break;
      }
    }

    releaseRenderCanvas(resizedCanvas);
    resizedCanvas = null;

    if (
      !needsResize &&
      appliedToneFactor === 0 &&
      !hasEffectiveChanges(appliedAnalysis, noiseAttenuatedCas)
    ) {
      return {
        file,
        width: srcW,
        height: srcH,
        originalWidth: srcW,
        originalHeight: srcH,
        durationMs: Math.round(performance.now() - startedAt),
        resizeFilter: 'none',
        wasEnhanced: false,
      };
    }

    if (!outputCanvas) {
      throw new Error('Failed to render the enhanced image');
    }

    const isPngInput =
      file.type === 'image/png' ||
      (file.type === '' && /\.png$/i.test(file.name));
    let outputType = isPngInput ? 'image/png' : 'image/jpeg';
    let quality = INITIAL_JPEG_QUALITY;
    let blob = await canvasToBlob(outputCanvas, outputType, quality);

    if (outputType === 'image/png' && blob.size > TARGET_PNG_MAX_BYTES) {
      outputType = 'image/jpeg';
      blob = await canvasToBlob(outputCanvas, outputType, quality);
    }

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
    closeBitmap();
    releaseRenderCanvas(resizedCanvas);
    releaseRenderCanvas(outputCanvas);
  }
}
