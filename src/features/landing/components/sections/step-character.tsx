import { useEffect, useRef } from 'react';
import { Check, UserRound } from 'lucide-react';
import { motion } from 'motion/react';
import character from '@/assets/landing/step-character.webp';

export const travelSeconds = 1.25;
export const workSeconds = 3.6;

// The transparent sheet is a 4×4 grid, numbered from the top left.
const poses = {
  stand: 4,
  phone: 5,
  tap: 6,
  send: 7,
  list: 8,
  write: 9,
  wallet: 10,
  coin: 11,
  carry: 12,
  putDown: 13,
  thumbsUp: 14,
  jump: 15,
};

// Express cues as fractions of the work interval so the ring and props stay in sync.
type Cue = [progress: number, pose: keyof typeof poses];
const actions: Cue[][] = [
  [
    [0, 'stand'],
    [0.12, 'phone'],
    [0.28, 'tap'],
    [0.44, 'phone'],
    [0.57, 'tap'],
    [0.8, 'thumbsUp'],
  ],
  [
    [0, 'phone'],
    [0.2, 'tap'],
    [0.43, 'send'],
    [0.65, 'stand'],
    [0.84, 'thumbsUp'],
  ],
  [
    [0, 'list'],
    [0.12, 'write'],
    [0.3, 'list'],
    [0.4, 'write'],
    [0.58, 'list'],
    [0.68, 'write'],
    [0.87, 'list'],
  ],
  [
    [0, 'wallet'],
    [0.28, 'coin'],
    [0.62, 'wallet'],
    [0.8, 'thumbsUp'],
  ],
  [
    [0, 'carry'],
    [0.28, 'putDown'],
    [0.58, 'stand'],
    [0.76, 'jump'],
    [0.94, 'thumbsUp'],
  ],
];

const sheet = {
  backgroundImage: `url(${character})`,
  backgroundSize: '400% 400%',
};

function position(frame: number) {
  const column = frame % 4;
  const row = Math.floor(frame / 4);
  return `${(column * 100) / 3}% ${(row * 100) / 3}%`;
}

type SceneProps = { step: number; delay: number };
function Sprite({ step, delay }: SceneProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const action = actions[step];
  useEffect(() => {
    const last = action?.at(-1);
    if (!ref.current || !action || !last) return;
    const duration = delay + workSeconds;
    const frames: Keyframe[] = [];
    function addFrame(time: number, frame: number) {
      frames.push({
        offset: time / duration,
        backgroundPosition: position(frame),
        easing: 'steps(1, end)',
      });
    }
    if (delay) {
      for (let i = 0; i < 8; i++) addFrame((i * delay) / 8, i % 4);
    }
    for (const [progress, pose] of action)
      addFrame(delay + progress * workSeconds, poses[pose]);
    addFrame(duration, poses[last[1]]);
    const animation = ref.current.animate(frames, {
      duration: duration * 1000,
      fill: 'both',
    });
    return () => animation.cancel();
  }, [action, delay]);

  return (
    <motion.span
      className="absolute inset-0"
      initial={step === 0 ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: delay ? [0, -3, 0, -3, 0, -3, 0, -3, 0] : 0 }}
      transition={{ duration: delay || 0.48, ease: 'easeInOut' }}
    >
      <motion.span
        ref={ref}
        className="absolute inset-0 bg-no-repeat"
        style={{
          ...sheet,
          backgroundPosition: position(poses.stand),
        }}
        animate={{ y: step === 4 ? [0, 0, 3, -16, 2, 0] : [0, -2, 0, -2, 0] }}
        transition={{
          delay,
          duration: workSeconds,
          times: step === 4 ? [0, 0.71, 0.76, 0.85, 0.94, 1] : undefined,
          ease: 'easeInOut',
        }}
      />
    </motion.span>
  );
}

function Details({ step, delay }: SceneProps) {
  switch (step) {
    case 0:
    case 2: {
      const Icon = step === 0 ? UserRound : Check;
      const first = step === 0 ? 0.28 : 0.17;
      const interval = step === 0 ? 0.16 : 0.28;
      return [0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute grid size-[19%] place-items-center rounded-full bg-primary-70 text-white ring-1 ring-white odd:bg-secondary-60"
          style={{ left: i * 15 - 8 + '%', top: 9 - i * 7 + '%' }}
          initial={{ scale: 0, y: 15 }}
          animate={{ scale: [0, 1.15, 1, 1, 0], y: [15, 0, 0, -2, -7] }}
          transition={{
            delay: delay + workSeconds * (first + i * interval),
            duration: workSeconds * (0.99 - first - i * interval),
            times: [0, 0.22, 0.32, 0.83, 1],
          }}
        >
          <Icon className="size-3/4" strokeWidth={3} />
        </motion.span>
      ));
    }
    case 1:
      return (
        <motion.span
          className="absolute inset-0 bg-no-repeat"
          style={{
            ...sheet,
            backgroundPosition: position(poses.send),
            clipPath: 'inset(20% 78% 66% 0)',
            transformOrigin: '10% 26%',
          }}
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0, 1, 1, 0],
            x: ['0%', '0%', '-24%', '-50%'],
            y: ['0%', '0%', '-23%', '-35%'],
            rotate: [0, 0, 20, -6],
          }}
          transition={{
            delay: delay + workSeconds * 0.63,
            duration: workSeconds * 0.35,
            times: [0, 0.1, 0.65, 1],
          }}
        />
      );
    case 3:
      return [0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute top-[26%] left-[23%] size-[13%] rounded-full border-2 border-accent-40 bg-accent-30 shadow-sm"
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0, 1, 1, 0],
            x: [0, -8, -15, -10],
            y: [0, -26, -14, 30],
            scaleX: [1, 0.2, 1, 0.5],
          }}
          transition={{
            delay: delay + workSeconds * (0.32 + i * 0.11),
            duration: workSeconds * 0.32,
          }}
        />
      ));
    case 4:
      return Array.from({ length: 12 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 12;
        return (
          <motion.span
            key={i}
            className="absolute top-1/3 left-1/2 h-[8%] w-[4%] rounded-sm"
            style={{
              backgroundColor: ['#32ebd7', '#f9b233', '#7771d9', '#ff735e'][
                i % 4
              ],
            }}
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0, 1, 1, 0],
              x: Math.cos(angle) * 54,
              y: [0, Math.sin(angle) * 44 - 26, Math.sin(angle) * 44 + 15],
              rotate: angle * 90,
            }}
            transition={{
              delay: delay + workSeconds * 0.76,
              duration: 1.25,
              ease: 'easeOut',
            }}
          />
        );
      });
  }
}

export function StepCharacter({ step }: { step: number }) {
  const delay = step === 0 ? 0 : travelSeconds;
  return (
    <motion.span
      aria-hidden="true"
      layoutId="how-step-character"
      transition={{ layout: { duration: delay, ease: [0.3, 0.12, 0.7, 0.88] } }}
      className="pointer-events-none absolute -start-[5.5rem] -top-3 z-20 size-20 lg:start-auto lg:top-auto lg:bottom-[calc(100%+0.5rem)] lg:size-32"
    >
      <span className="absolute inset-x-1/4 bottom-[3%] h-[6%] rounded-[50%] bg-primary-80/10 blur-[1px]" />
      <Sprite step={step} delay={delay} />
      <Details step={step} delay={delay} />
    </motion.span>
  );
}
