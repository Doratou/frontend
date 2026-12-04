import { formatNumber } from '@/utils/format';
import { MAX_RECEIPT_FILE_BYTES } from '../api/dong-api';

export const RECEIPT_FILE_ACCEPT =
  'image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.jfif,.png,.webp,.heic,.heif';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

const ALLOWED_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.jfif',
  '.png',
  '.webp',
  '.heic',
  '.heif',
]);

export function formatReceiptFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    const mb = Math.round((bytes / (1024 * 1024)) * 10) / 10;
    return `${formatNumber(mb)} مگابایت`;
  }
  const kb = Math.max(1, Math.round(bytes / 1024));
  return `${formatNumber(kb)} کیلوبایت`;
}

export function validateAndNormalizeReceiptFile(
  file: File,
): { ok: true; file: File } | { ok: false; error: string } {
  const lowerName = file.name.toLowerCase();
  const dotIdx = lowerName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? lowerName.slice(dotIdx) : '';

  if (file.type === 'image/svg+xml' || ext === '.svg') {
    return {
      ok: false,
      error:
        'فرمت SVG مجاز نیست. فقط فایل تصویر (JPG، PNG یا WebP) انتخاب کنید.',
    };
  }

  const mimeOk = file.type
    ? ALLOWED_MIME_TYPES.has(file.type.toLowerCase())
    : false;
  const extOk = ext ? ALLOWED_EXTENSIONS.has(ext) : false;
  if (!mimeOk && !extOk) {
    return {
      ok: false,
      error: `فرمت فایل ${file.name} مجاز نیست. فقط فایل تصویر (JPG، PNG یا WebP) مجاز است.`,
    };
  }

  if (file.size > MAX_RECEIPT_FILE_BYTES) {
    return {
      ok: false,
      error: `حجم فایل ${file.name} بیشتر از ۵ مگابایت است.`,
    };
  }

  const normalized =
    ext === '.jfif'
      ? new File([file], file.name.replace(/\.jfif$/i, '.jpg'), {
          type: 'image/jpeg',
        })
      : file;

  return { ok: true, file: normalized };
}
