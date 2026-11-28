import {
  createRenderCanvas,
  releaseRenderCanvas,
  type ImageAnalysis,
  type RenderCanvas,
} from './image-analysis';

const VERTEX_SHADER = `#version 300 es
layout(location = 0) in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Pass 1: sqrt-luma Bilateral Denoise + luma-guided 5x5 Chroma Denoise + Luminance Tone + Vibrance + optional Dither
const TONE_DENOISE_VIBRANCE_FRAG = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_image;
uniform sampler2D u_clahe;
uniform vec2 u_texelSize;
uniform float u_lowNorm;
uniform float u_highNorm;
uniform float u_stretchBlend;
uniform float u_shadowLift;
uniform float u_denoiseAmount;
uniform float u_chroma;
uniform float u_contrast;
uniform float u_vibrance;
uniform float u_dither;

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

float hash12(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

vec3 applyDither(vec3 rgb, vec2 coord) {
  float n = hash12(coord) + hash12(coord + 17.0) - 1.0;
  return clamp(rgb + n * (0.5 / 255.0), 0.0, 1.0);
}

vec3 applyBilateralDenoise(vec2 uv, vec3 center) {
  if (u_denoiseAmount <= 0.02) {
    return center;
  }

  float centerSqrt = sqrt(max(luma(center), 0.0));
  float sigmaRange = mix(0.028, 0.078, u_denoiseAmount);
  float invTwoSigmaSq = 1.0 / (2.0 * sigmaRange * sigmaRange);

  vec3 sum = center;
  float weightSum = 1.0;

  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      if (dx == 0 && dy == 0) continue;
      vec2 offset = vec2(float(dx), float(dy)) * u_texelSize;
      vec3 sampleRgb = texture(u_image, uv + offset).rgb;
      float dL = sqrt(max(luma(sampleRgb), 0.0)) - centerSqrt;
      float spatialWeight = (dx == 0 || dy == 0) ? 0.75 : 0.5;
      float rangeWeight = exp(-(dL * dL) * invTwoSigmaSq);
      float w = spatialWeight * rangeWeight;
      sum += sampleRgb * w;
      weightSum += w;
    }
  }

  vec3 denoised = sum / weightSum;
  return mix(center, denoised, clamp(u_denoiseAmount * 0.85, 0.0, 0.85));
}

void accumChromaTap(
  vec2 uv,
  vec2 off,
  float y0,
  inout vec2 sum,
  inout float ws
) {
  vec3 s = texture(u_image, uv + off * u_texelSize).rgb;
  float ys = luma(s);
  float d = (ys - y0) / 0.07;
  float w = exp(-d * d) / (1.0 + 0.3 * dot(off, off));
  sum += vec2(s.r - ys, s.b - ys) * w;
  ws += w;
}

vec3 applyChromaDenoise(vec2 uv, vec3 rgb) {
  if (u_chroma <= 0.02) {
    return rgb;
  }

  float y0 = luma(rgb);
  vec2 sum = vec2(rgb.r - y0, rgb.b - y0);
  float ws = 1.0;

  // Sparse 8-tap 5x5 coverage (+/-1 and +/-2 axial) cuts mobile GPU work 3x
  accumChromaTap(uv, vec2(-1.0, 0.0), y0, sum, ws);
  accumChromaTap(uv, vec2(1.0, 0.0), y0, sum, ws);
  accumChromaTap(uv, vec2(0.0, -1.0), y0, sum, ws);
  accumChromaTap(uv, vec2(0.0, 1.0), y0, sum, ws);
  accumChromaTap(uv, vec2(-2.0, 0.0), y0, sum, ws);
  accumChromaTap(uv, vec2(2.0, 0.0), y0, sum, ws);
  accumChromaTap(uv, vec2(0.0, -2.0), y0, sum, ws);
  accumChromaTap(uv, vec2(0.0, 2.0), y0, sum, ws);

  vec2 c = mix(vec2(rgb.r - y0, rgb.b - y0), sum / ws, 0.75 * u_chroma);
  float r = y0 + c.x;
  float b = y0 + c.y;
  float g = (y0 - 0.299 * r - 0.114 * b) / 0.587;
  return clamp(vec3(r, g, b), 0.0, 1.0);
}

void main() {
  vec4 texel = texture(u_image, v_uv);
  vec3 rgb = applyBilateralDenoise(v_uv, texel.rgb);
  rgb = applyChromaDenoise(v_uv, rgb);

  // Luminance-only tone adjustments so hue, skin tone, and highlights stay natural
  float y = luma(rgb);
  float targetY = y;

  if (u_stretchBlend > 0.001) {
    float span = max(0.12, u_highNorm - u_lowNorm);
    float stretchedY = clamp((y - u_lowNorm) / span, 0.0, 1.0);
    targetY = mix(y, stretchedY, u_stretchBlend);
  }

  // Subtle shadow lift & CLAHE-Lite midtone clarity (centered at exact 128/255 neutral)
  float claheSample = texture(u_clahe, vec2(v_uv.x, 1.0 - v_uv.y)).r;
  float localOffset = (claheSample - (128.0 / 255.0)) * 0.35;
  float shadowMask = smoothstep(0.015, 0.06, targetY) * (1.0 - smoothstep(0.12, 0.58, targetY));
  float midtoneMask = smoothstep(0.08, 0.28, targetY) * (1.0 - smoothstep(0.55, 0.78, targetY));

  targetY = clamp(targetY + u_shadowLift * shadowMask + localOffset * midtoneMask, 0.0, 1.0);

  // Subtle luminance-only micro S-curve (skipped during pre-denoise, faded near shadows & highlights)
  if (u_contrast > 0.0001) {
    float curveWeight = smoothstep(0.05, 0.25, targetY) * (1.0 - smoothstep(0.68, 0.90, targetY));
    targetY = clamp(targetY - u_contrast * curveWeight * sin(6.2831853 * targetY), 0.0, 1.0);
  }

  if (y > 1e-4) {
    float maxC0 = max(rgb.r, max(rgb.g, rgb.b));
    float ratio = min(targetY / y, 2.2);
    ratio = min(ratio, 1.0 / max(maxC0, 1e-4));
    rgb *= ratio;
  }

  // Gentle skin-safe Vibrance around luminance (no brightness drop or cast)
  if (u_vibrance > 0.0001) {
    float maxC = max(rgb.r, max(rgb.g, rgb.b));
    float avgC = (rgb.r + rgb.g + rgb.b) / 3.0;
    float satMetric = clamp((maxC - avgC) * 2.0, 0.0, 1.0);

    float isWarm = step(rgb.g, rgb.r) * step(rgb.b, rgb.g);
    float skinWarmth = isWarm * smoothstep(0.02, 0.16, rgb.r - rgb.g) * smoothstep(0.04, 0.25, rgb.r - rgb.b);
    float skinProtect = mix(1.0, 0.2, clamp(skinWarmth, 0.0, 1.0));

    float amt = (1.0 - satMetric) * u_vibrance * skinProtect;
    float yv = luma(rgb);
    rgb = clamp(vec3(yv) + (rgb - vec3(yv)) * (1.0 + amt), 0.0, 1.0);
  }

  if (u_dither > 0.5) {
    rgb = applyDither(rgb, gl_FragCoord.xy);
  }

  fragColor = vec4(rgb, texel.a);
}
`;

// Pass 2: Luminance-driven AMD FidelityFX Contrast Adaptive Sharpening (CAS) + final triangular dither
const CAS_FRAG = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_image;
uniform vec2 u_texelSize;
uniform float u_sharpness;

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

float hash12(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec4 centerTex = texture(u_image, v_uv);
  vec3 e = centerTex.rgb;
  vec3 b = texture(u_image, v_uv + vec2(0.0, -u_texelSize.y)).rgb;
  vec3 h = texture(u_image, v_uv + vec2(0.0, u_texelSize.y)).rgb;
  vec3 d = texture(u_image, v_uv + vec2(-u_texelSize.x, 0.0)).rgb;
  vec3 f = texture(u_image, v_uv + vec2(u_texelSize.x, 0.0)).rgb;

  float eL = luma(e);
  float bL = luma(b);
  float hL = luma(h);
  float dL = luma(d);
  float fL = luma(f);

  float minL = min(min(min(bL, dL), min(fL, hL)), eL);
  float maxL = max(max(max(bL, dL), max(fL, hL)), eL);

  float denom = max(maxL, 1e-5);
  float amp = sqrt(clamp(min(minL, 1.0 - maxL) / denom, 0.0, 1.0));

  float peak = -1.0 / mix(8.0, 5.0, clamp(u_sharpness, 0.0, 1.0));
  float w = amp * peak;
  vec3 sharpened = clamp((e + w * (b + d + f + h)) / (1.0 + 4.0 * w), 0.0, 1.0);

  float n = hash12(gl_FragCoord.xy) + hash12(gl_FragCoord.xy + 17.0) - 1.0;
  sharpened = clamp(sharpened + n * (0.5 / 255.0), 0.0, 1.0);

  fragColor = vec4(sharpened, centerTex.a);
}
`;

interface ToneUniforms {
  image: WebGLUniformLocation | null;
  clahe: WebGLUniformLocation | null;
  texelSize: WebGLUniformLocation | null;
  lowNorm: WebGLUniformLocation | null;
  highNorm: WebGLUniformLocation | null;
  stretchBlend: WebGLUniformLocation | null;
  shadowLift: WebGLUniformLocation | null;
  denoiseAmount: WebGLUniformLocation | null;
  chroma: WebGLUniformLocation | null;
  contrast: WebGLUniformLocation | null;
  vibrance: WebGLUniformLocation | null;
  dither: WebGLUniformLocation | null;
}

interface CasUniforms {
  image: WebGLUniformLocation | null;
  texelSize: WebGLUniformLocation | null;
  sharpness: WebGLUniformLocation | null;
}

interface GlPipelineState {
  canvas: RenderCanvas;
  gl: WebGL2RenderingContext;
  toneProgram: WebGLProgram;
  casProgram: WebGLProgram;
  toneUniforms: ToneUniforms;
  casUniforms: CasUniforms;
  vao: WebGLVertexArrayObject;
  vbo: WebGLBuffer;
}

let cachedPipeline: GlPipelineState | null = null;
let glBroken = false;

function createGlContext(
  width: number,
  height: number,
): { canvas: RenderCanvas; gl: WebGL2RenderingContext } | null {
  const opts: WebGLContextAttributes = {
    alpha: true,
    premultipliedAlpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true,
  };

  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height);
    const gl = canvas.getContext('webgl2', opts);
    if (gl) return { canvas, gl };
  }
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const gl = canvas.getContext('webgl2', opts);
    if (gl) return { canvas, gl };
  }
  return null;
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error('Failed to create WebGL2 shader');
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) ?? 'Unknown shader error';
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vertSrc: string,
  fragSrc: string,
): WebGLProgram {
  const vert = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    throw new Error('Failed to create WebGL2 program');
  }
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program) ?? 'Unknown program link error';
    gl.deleteProgram(program);
    throw new Error(info);
  }
  return program;
}

function getOrCreatePipeline(
  width: number,
  height: number,
): GlPipelineState | null {
  if (glBroken) return null;

  if (cachedPipeline && !cachedPipeline.gl.isContextLost()) {
    cachedPipeline.canvas.width = width;
    cachedPipeline.canvas.height = height;
    return cachedPipeline;
  }

  let gl: WebGL2RenderingContext | null = null;
  let canvas: RenderCanvas | null = null;
  let toneProgram: WebGLProgram | null = null;
  let casProgram: WebGLProgram | null = null;
  let vao: WebGLVertexArrayObject | null = null;
  let vbo: WebGLBuffer | null = null;

  try {
    const ctxResult = createGlContext(width, height);
    if (!ctxResult) return null;
    canvas = ctxResult.canvas;
    gl = ctxResult.gl;

    toneProgram = createProgram(
      gl,
      VERTEX_SHADER,
      TONE_DENOISE_VIBRANCE_FRAG,
    );
    casProgram = createProgram(gl, VERTEX_SHADER, CAS_FRAG);

    const toneUniforms: ToneUniforms = {
      image: gl.getUniformLocation(toneProgram, 'u_image'),
      clahe: gl.getUniformLocation(toneProgram, 'u_clahe'),
      texelSize: gl.getUniformLocation(toneProgram, 'u_texelSize'),
      lowNorm: gl.getUniformLocation(toneProgram, 'u_lowNorm'),
      highNorm: gl.getUniformLocation(toneProgram, 'u_highNorm'),
      stretchBlend: gl.getUniformLocation(toneProgram, 'u_stretchBlend'),
      shadowLift: gl.getUniformLocation(toneProgram, 'u_shadowLift'),
      denoiseAmount: gl.getUniformLocation(toneProgram, 'u_denoiseAmount'),
      chroma: gl.getUniformLocation(toneProgram, 'u_chroma'),
      contrast: gl.getUniformLocation(toneProgram, 'u_contrast'),
      vibrance: gl.getUniformLocation(toneProgram, 'u_vibrance'),
      dither: gl.getUniformLocation(toneProgram, 'u_dither'),
    };

    const casUniforms: CasUniforms = {
      image: gl.getUniformLocation(casProgram, 'u_image'),
      texelSize: gl.getUniformLocation(casProgram, 'u_texelSize'),
      sharpness: gl.getUniformLocation(casProgram, 'u_sharpness'),
    };

    vao = gl.createVertexArray();
    vbo = gl.createBuffer();
    if (!vao || !vbo) {
      throw new Error('Failed to create WebGL2 VAO/VBO');
    }

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );

    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    cachedPipeline = {
      canvas,
      gl,
      toneProgram,
      casProgram,
      toneUniforms,
      casUniforms,
      vao,
      vbo,
    };
    return cachedPipeline;
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('[webgl-enhance]', error);
    }
    glBroken = true;
    if (gl) {
      if (toneProgram) gl.deleteProgram(toneProgram);
      if (casProgram) gl.deleteProgram(casProgram);
      if (vao) gl.deleteVertexArray(vao);
      if (vbo) gl.deleteBuffer(vbo);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
    releaseRenderCanvas(canvas);
    cachedPipeline = null;
    return null;
  }
}

function createTexture2D(
  gl: WebGL2RenderingContext,
  filter: number,
): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  return tex;
}

/**
 * Enhances `source` on GPU via WebGL2:
 * Pass 1: sqrt-luma Bilateral Denoise + Chroma Denoise + Luminance Tone + Vibrance
 * Pass 2 (only when sharpness > 0.01): Luminance-driven FidelityFX CAS + Dither
 * Returns a fresh 2D canvas with the result, or null if WebGL2 is unavailable.
 */
export function enhanceCanvasWithWebGL2(
  source: RenderCanvas,
  analysis: ImageAnalysis,
  sharpness: number,
): RenderCanvas | null {
  const width = source.width;
  const height = source.height;
  const pipe = getOrCreatePipeline(width, height);
  if (!pipe) return null;

  const { gl, toneProgram, casProgram, toneUniforms, casUniforms, vao } = pipe;
  const runCasPass = sharpness > 0.01;

  let srcTex: WebGLTexture | null = null;
  let claheTex: WebGLTexture | null = null;
  let midTex: WebGLTexture | null = null;
  let fbo: WebGLFramebuffer | null = null;

  try {
    gl.viewport(0, 0, width, height);
    gl.bindVertexArray(vao);

    gl.activeTexture(gl.TEXTURE0);
    srcTex = createTexture2D(gl, gl.NEAREST);
    gl.activeTexture(gl.TEXTURE1);
    claheTex = createTexture2D(gl, gl.LINEAR);
    if (!srcTex || !claheTex) return null;

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, srcTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, claheTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.R8,
      analysis.claheGridSize,
      analysis.claheGridSize,
      0,
      gl.RED,
      gl.UNSIGNED_BYTE,
      analysis.claheGrid,
    );
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);

    if (runCasPass) {
      gl.activeTexture(gl.TEXTURE2);
      midTex = createTexture2D(gl, gl.NEAREST);
      fbo = gl.createFramebuffer();
      if (!midTex || !fbo) return null;

      gl.bindTexture(gl.TEXTURE_2D, midTex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        width,
        height,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        midTex,
        0,
      );
      if (
        gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE
      ) {
        return null;
      }
    } else {
      // Single-pass directly into default framebuffer when CAS isn't needed (e.g. mks2013)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    // Pass 1: Bilateral + Chroma Denoise + Luminance Tone + CLAHE-Lite + Vibrance
    gl.useProgram(toneProgram);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, srcTex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, claheTex);
    gl.uniform1i(toneUniforms.image, 0);
    gl.uniform1i(toneUniforms.clahe, 1);
    gl.uniform2f(toneUniforms.texelSize, 1 / width, 1 / height);
    gl.uniform1f(toneUniforms.lowNorm, analysis.lowNorm);
    gl.uniform1f(toneUniforms.highNorm, analysis.highNorm);
    gl.uniform1f(toneUniforms.stretchBlend, analysis.stretchBlend);
    gl.uniform1f(toneUniforms.shadowLift, analysis.shadowLift);
    gl.uniform1f(toneUniforms.denoiseAmount, analysis.denoiseAmount);
    gl.uniform1f(toneUniforms.chroma, analysis.chromaDenoiseAmount);
    gl.uniform1f(toneUniforms.contrast, analysis.contrastAmount);
    gl.uniform1f(toneUniforms.vibrance, analysis.vibranceAmount);
    gl.uniform1f(toneUniforms.dither, runCasPass ? 0.0 : 1.0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (runCasPass && midTex) {
      // Pass 2: Luminance-driven FidelityFX CAS + final dither -> default framebuffer
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(casProgram);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, midTex);
      gl.uniform1i(casUniforms.image, 2);
      gl.uniform2f(casUniforms.texelSize, 1 / width, 1 / height);
      gl.uniform1f(casUniforms.sharpness, sharpness);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    gl.flush();

    const { canvas: outCanvas, ctx } = createRenderCanvas(width, height, false);
    ctx.drawImage(pipe.canvas, 0, 0);
    return outCanvas;
  } catch {
    return null;
  } finally {
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindVertexArray(null);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, null);
    if (srcTex) gl.deleteTexture(srcTex);
    if (claheTex) gl.deleteTexture(claheTex);
    if (midTex) gl.deleteTexture(midTex);
    if (fbo) gl.deleteFramebuffer(fbo);
    // Shrink drawing buffer to 1x1 immediately to release GPU VRAM while keeping context/shaders warm
    pipe.canvas.width = 1;
    pipe.canvas.height = 1;
  }
}

export function disposeWebGL2Pipeline(): void {
  if (!cachedPipeline) return;
  const { gl, toneProgram, casProgram, vao, vbo, canvas } = cachedPipeline;
  gl.deleteProgram(toneProgram);
  gl.deleteProgram(casProgram);
  gl.deleteVertexArray(vao);
  gl.deleteBuffer(vbo);
  releaseRenderCanvas(canvas);
  cachedPipeline = null;
}
