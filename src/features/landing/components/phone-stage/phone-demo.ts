import poll from '@/assets/landing/screens/poll.webp';
import voted from '@/assets/landing/screens/poll2.webp';
import dong from '@/assets/landing/screens/dong.webp';
import share from '@/assets/landing/screens/dong2.webp';
import lottery from '@/assets/landing/screens/lottery.webp';
import winner from '@/assets/landing/screens/lottery2.webp';
import type { Screen } from './phone-model';

// Touch targets use the 630px-wide mobile captures, before the camera inset.
interface Step {
  src: string;
  tap?: [number, number];
}
const vote: Step[] = [{ src: poll, tap: [551, 522] }, { src: voted }];
const expenses: Step[] = [{ src: dong, tap: [323, 604] }, { src: share }];
const draw: Step[] = [{ src: lottery, tap: [315, 918] }, { src: winner }];
const sequence = [...vote, ...expenses, ...draw];

async function load(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

// Keep the demo playable when WebGL is unavailable.
export function mountFallbackDemo(
  image: HTMLImageElement,
  tap: HTMLSpanElement,
) {
  let index = 0;
  let timer: number | undefined;
  let animation: Animation | undefined;
  let generation = 0;

  function stop() {
    generation++;
    window.clearTimeout(timer);
    animation?.cancel();
  }
  function play(playing: boolean) {
    stop();
    if (!playing) return;
    const id = generation;
    function schedule() {
      const current = sequence[index]!;
      const nextIndex = (index + 1) % sequence.length;
      const next = sequence[nextIndex]!;
      timer = window.setTimeout(
        async () => {
          if (next.src !== current.src) {
            const ready = await load(next.src).catch(() => null);
            if (id !== generation) return;
            if (!ready) return schedule();
          }
          if (current.tap) {
            const [x, y] = current.tap;
            tap.style.left = (x / 630) * 100 + '%';
            tap.style.top = (y / 1222) * 100 + '%';
            animation = tap.animate(
              [
                { opacity: 1, transform: 'scale(.55)' },
                { opacity: 0, transform: 'scale(1.6)' },
              ],
              420,
            );
            await animation.finished.catch(() => undefined);
            if (id !== generation) return;
          }
          image.src = next.src;
          index = nextIndex;
          schedule();
        },
        current.tap ? 1800 : 2400,
      );
    }
    schedule();
  }
  return { play, cleanup: stop };
}

export async function createDemo(screen: Screen, src: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 630;
  canvas.height = 1346;
  const ctx = canvas.getContext('2d', { alpha: false, colorSpace: 'srgb' })!;
  let index = 0;
  let image = await load(src);
  let timer: number | undefined;
  let generation = 0;

  function statusBar() {
    ctx.fillStyle = '#10121f';
    ctx.font = 'bold 27px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('9:41', 110, 50);
    for (let i = 0; i < 4; i++)
      ctx.fillRect(455 + i * 9, 45 - i * 5, 6, 6 + i * 5);
    ctx.beginPath();
    ctx.roundRect(507, 31, 45, 21, 6);
    ctx.fill();
    ctx.fillRect(555, 37, 3, 9);
  }
  function paint(radius = 0) {
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 630, 1346);
    statusBar();
    ctx.drawImage(image, 0, 0, 630, 1222, 0, 78, 630, 1222);
    const tap = sequence[index]!.tap;
    if (tap && radius) {
      const [x, y] = tap;
      ctx.beginPath();
      ctx.arc(x, y + 78, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#6256d64d';
      ctx.fill();
      ctx.strokeStyle = '#554eb7';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }
  paint();

  function stop() {
    generation++;
    window.clearTimeout(timer);
  }
  function play(refresh: () => void) {
    if (screen !== 'polls') return;
    stop();
    const id = generation;
    function schedule() {
      const current = sequence[index]!;
      const nextIndex = (index + 1) % sequence.length;
      const next = sequence[nextIndex]!;
      const pending =
        next.src === current.src
          ? Promise.resolve(image)
          : load(next.src).catch(() => null);
      timer = window.setTimeout(
        async () => {
          const loaded = await pending;
          if (id !== generation) return;
          if (!loaded) {
            schedule();
            return;
          }
          const start = performance.now();
          const duration = current.tap ? 450 : 320;
          const transition = () => {
            const t = Math.min(1, (performance.now() - start) / duration);
            const ease = t * t * (3 - 2 * t);
            if (t === 1) {
              image = loaded;
              index = nextIndex;
              paint();
              schedule();
            } else {
              if (current.tap) paint(18 + 40 * Math.sin(t * Math.PI));
              else {
                paint();
                ctx.globalAlpha = ease;
                ctx.drawImage(loaded, 0, 0, 630, 1222, 0, 78, 630, 1222);
                ctx.globalAlpha = 1;
              }
              timer = window.setTimeout(transition, 40);
            }
            refresh();
          };
          transition();
        },
        current.tap ? 1800 : 2200,
      );
    }
    schedule();
  }
  return { canvas, play, stop };
}
