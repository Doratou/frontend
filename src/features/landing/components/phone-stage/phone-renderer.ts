import type { createDemo } from './phone-demo';
import * as THREE from 'three';
import type { MotionValue } from 'motion/react';
import { createPhone, type Screen } from './phone-model';

export function mountPhone(
  canvas: HTMLCanvasElement,
  poster: HTMLDivElement,
  screen: Screen,
  demo: Awaited<ReturnType<typeof createDemo>>,
  pointerX: MotionValue<number>,
  pointerY: MotionValue<number>,
) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!gl) return;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new THREE.Scene();
  // Keep the glass and black bezel distinct even with a 16-bit depth buffer.
  // The whole handset stays within 2.3 units of the origin at any tilt.
  const camera = new THREE.PerspectiveCamera(15, 1, 14, 22);
  camera.position.z = 17.8;

  const texture = new THREE.CanvasTexture(demo.canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const { phone, dispose } = createPhone(texture, screen);
  scene.add(phone, new THREE.HemisphereLight(0xf1f6ff, 0x645f91, 1.15));
  function light(
    color: number,
    power: number,
    x: number,
    y: number,
    z: number,
  ) {
    const source = new THREE.DirectionalLight(color, power);
    source.position.set(x, y, z);
    scene.add(source);
  }
  light(0xffffff, 2.4, -4, 5, 3);
  light(0xb8caff, 2, 4, 0, -2);
  light(0xfff0df, 1.5, -1, -4, 1);

  // Keep the lights fixed as the handset rotates under the pointer.
  function draw() {
    phone.rotation.set(
      -0.43 + pointerY.get() * 0.15,
      0.5 + pointerX.get() * 0.24,
      0.26,
      'ZXY',
    );
    renderer.render(scene, camera);
  }
  let frame = 0;
  function requestDraw() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      draw();
    });
  }
  const stopX = pointerX.on('change', requestDraw);
  const stopY = pointerY.on('change', requestDraw);
  function resize() {
    if (!canvas.clientWidth || renderer.getContext().isContextLost())
      return fallback();
    const limit = window.matchMedia('(pointer: coarse)').matches ? 768 : 960;
    const size = Math.min(limit, Math.round(canvas.clientWidth * 2));
    renderer.setSize(size, size, false);
    draw();
    canvas.style.opacity = '1';
    poster.style.opacity = '0';
  }
  function fallback() {
    canvas.style.opacity = '0';
    poster.style.opacity = '1';
  }
  function restore() {
    texture.needsUpdate = true;
    resize();
  }
  function play(playing: boolean) {
    if (!playing) return demo.stop();
    demo.play(() => {
      texture.needsUpdate = true;
      requestDraw();
    });
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener('webglcontextlost', fallback);
  canvas.addEventListener('webglcontextrestored', restore);
  return {
    play,
    cleanup: () => {
      play(false);
      observer.disconnect();
      stopX();
      stopY();
      cancelAnimationFrame(frame);
      canvas.removeEventListener('webglcontextlost', fallback);
      canvas.removeEventListener('webglcontextrestored', restore);
      fallback();
      dispose();
      renderer.dispose();
    },
  };
}
