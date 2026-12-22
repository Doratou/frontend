export interface AvatarPreset {
  id: string;
  label: string;
  src: string;
}

const PRESET_LABELS: Readonly<Record<string, string>> = {
  'curly-boy': 'پسر فرفری',
  'wavy-clip': 'دختر گیره قلبی',
  'spiky-shades': 'پسر عینکی خفن',
  'beanie-kid': 'کلاه بافتنی',
  'cap-kid': 'کلاه‌به‌سر',
  'bun-happy': 'دختر مو گوجه‌ای',
  astronaut: 'فضانورد',
  ninja: 'نینجا',
  'curly-glasses': 'فرفری عینکی',
  vampire: 'خون‌آشام بامزه',
  'cat-happy': 'گربه خندان',
  'cat-cool': 'گربه عینکی',
  bear: 'خرس مهربون',
  panda: 'پاندا',
  puppy: 'سگ بازیگوش',
  'bunny-wink': 'خرگوش چشمک‌زن',
  penguin: 'پنگوئن',
  frog: 'قورباغه',
  sheep: 'گوسفند پشمالو',
  duckling: 'جوجه اردک',
  kitty: 'پیشی',
  'fox-cat': 'روباه بامزه',
  'box-cat': 'جعبه گربه‌ای',
  robot: 'ربات',
  'sprout-pot': 'گلدون جوونه',
  cupcake: 'کاپ‌کیک',
  mushroom: 'قارچ',
  cloud: 'ابر خوشحال',
  cactus: 'کاکتوس',
  pineapple: 'آناناس خفن',
  ghost: 'روح بامزه',
  alien: 'آدم‌فضایی',
  cyclops: 'هیولای تک‌چشم',
  monster: 'هیولای شاخ‌دار',
  'hero-armor': 'قهرمان زرهی',
  'hero-shield': 'قهرمان سپردار',
  'hero-wing': 'جنگجوی بال‌دار',
  'hero-web': 'قهرمان نقاب‌دار',
  'hero-night': 'قهرمان شب',
  'hero-star': 'قهرمان ستاره',
};

const assetModules = import.meta.glob<string>('@/assets/avatars/*.webp', {
  eager: true,
  import: 'default',
});

export const AVATAR_PRESETS: readonly AvatarPreset[] = Object.entries(
  assetModules,
)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, src]) => {
    const filename = path.split('/').pop() ?? '';
    const id = filename.replace(/^\d+-/, '').replace(/\.webp$/, '');
    return {
      id,
      label: PRESET_LABELS[id] ?? 'آواتار',
      src,
    };
  });

export function getAvatarPresetById(id?: string | null): AvatarPreset | null {
  if (!id) return null;
  return AVATAR_PRESETS.find((preset) => preset.id === id) ?? null;
}

/** Deterministic FNV-1a hash so the same user ID always gets the same preset character. */
export function getDeterministicPresetForSeed(seed: string): AvatarPreset {
  const safe = seed.trim() || 'dorato-user';
  let hash = 2166136261;
  for (let i = 0; i < safe.length; i += 1) {
    hash ^= safe.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const index = (hash >>> 0) % AVATAR_PRESETS.length;
  return AVATAR_PRESETS[index] ?? AVATAR_PRESETS[0]!;
}

/** Renders a local preset avatar onto a white square canvas and returns a PNG File for upload. */
export async function renderPresetToPngFile(
  presetId: string,
  filename = 'avatar.png',
  pixelSize = 512,
): Promise<File> {
  const preset = getAvatarPresetById(presetId) ?? AVATAR_PRESETS[0];
  if (!preset) {
    throw new Error('آواتار انتخاب‌شده پیدا نشد.');
  }

  const img = new Image();
  img.decoding = 'async';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('بارگذاری تصویر آواتار انجام نشد.'));
    img.src = preset.src;
  });

  const canvas = document.createElement('canvas');
  canvas.width = pixelSize;
  canvas.height = pixelSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('مرورگر امکان ساخت تصویر آواتار را ندارد.');
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, pixelSize, pixelSize);
  ctx.drawImage(img, 0, 0, pixelSize, pixelSize);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/png');
  });
  if (!blob) {
    throw new Error('ذخیره تصویر آواتار انجام نشد.');
  }

  return new File([blob], filename, { type: 'image/png' });
}
