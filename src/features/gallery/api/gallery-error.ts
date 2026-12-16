import axios from 'axios';
import { ZodError } from 'zod';
import {
  ApiError,
  extractApiErrorCode,
  getApiErrorMessage,
} from '@/lib/api/error';

const GALLERY_ERROR_MESSAGES: Record<string, string> = {
  GALLERY_FORBIDDEN: 'فقط اعضای فعال اکیپ به گالری دسترسی دارند.',
  GALLERY_ALBUM_NOT_FOUND: 'آلبوم مورد نظر پیدا نشد یا حذف شده است.',
  GALLERY_MEDIA_NOT_FOUND: 'فایل مورد نظر پیدا نشد یا حذف شده است.',
  GALLERY_EDITOR_REQUIRED:
    'فقط سازندهٔ آلبوم یا مالک اکیپ می‌تواند این محتوا را ویرایش یا حذف کند.',
  GALLERY_FROZEN:
    'این اکیپ در حالت تسویه یا بسته است و امکان تغییر گالری وجود ندارد.',
  GALLERY_INVALID_ATTACHMENT:
    'فایل انتخاب‌شده معتبر نیست یا متعلق به این اکیپ نیست.',
  GALLERY_INVALID_MEDIA: 'فرمت یا محتوای فایل تصویر/ویدیو معتبر نیست.',
  GALLERY_ATTACHMENT_ALREADY_USED: 'این فایل قبلاً در گالری منتشر شده است.',
  GALLERY_USE_MEDIA_ENDPOINT:
    'برای حذف این فایل باید از بخش حذف رسانهٔ آلبوم اقدام کنید.',
  GROUP_STORAGE_CAPACITY: 'فضای ذخیره‌سازی اکیپ تکمیل شده است.',
  FILE_TOO_LARGE: 'حجم فایل از حد مجاز بیشتر است.',
  INVALID_FILE_TYPE:
    'فرمت فایل پشتیبانی نمی‌شود (فقط JPG، PNG، WebP یا MP4 مجاز است).',
  STORAGE_UNAVAILABLE:
    'سرویس ذخیره‌سازی موقتاً در دسترس نیست. کمی بعد دوباره تلاش کنید.',
  GROUP_FORBIDDEN: 'فقط اعضای فعال اکیپ به این بخش دسترسی دارند.',
  GROUP_NOT_FOUND: 'اکیپ پیدا نشد.',
  GROUP_INVALID_STATUS: 'وضعیت فعلی اکیپ اجازه بارگذاری فایل را نمی‌دهد.',
  GROUP_INACTIVE: 'اکیپ غیرفعال است.',
  USER_INACTIVE: 'حساب کاربری شما غیرفعال است.',
  ATTACHMENT_FORBIDDEN: 'اجازه دسترسی به این فایل را ندارید.',
  ATTACHMENT_NOT_FOUND: 'فایل پیوست پیدا نشد.',
  BAD_REQUEST: 'اطلاعات ارسال‌شده معتبر نیست.',
};

function unwrapCause(error: unknown): unknown {
  let current: unknown = error;
  const seen = new Set<unknown>();
  while (
    current instanceof ApiError &&
    current.cause !== undefined &&
    !seen.has(current)
  ) {
    seen.add(current);
    current = current.cause;
  }
  return current;
}

export function getGalleryErrorCode(error: unknown): string | null {
  const direct = extractApiErrorCode(error);
  if (direct) return direct;
  const rootCause = unwrapCause(error);
  if (rootCause === error) return null;
  return extractApiErrorCode(rootCause);
}

export function getGalleryErrorMessage(error: unknown): string {
  const rootCause = unwrapCause(error);
  if (error instanceof ZodError || rootCause instanceof ZodError) {
    return 'داده‌های دریافتی گالری معتبر نیست.';
  }
  const code = getGalleryErrorCode(error);
  if (code && GALLERY_ERROR_MESSAGES[code]) {
    return GALLERY_ERROR_MESSAGES[code];
  }
  return getApiErrorMessage(error);
}

/** Runs a gallery request and normalizes backend/validation errors while preserving cancellations. */
export async function runGalleryRequest<T>(
  operation: () => Promise<T>,
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (axios.isCancel(error)) {
      throw error;
    }
    const status = error instanceof ApiError ? error.status : undefined;
    const rootCause = unwrapCause(error);
    throw new ApiError(getGalleryErrorMessage(error), status, rootCause);
  }
}
