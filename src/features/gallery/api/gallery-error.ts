import axios from 'axios';
import {
  ApiError,
  extractApiErrorCode,
  resolveApiErrorMessage,
  unwrapApiErrorCause,
} from '@/lib/api/error';

const GALLERY_ERROR_MESSAGES: Readonly<Record<string, string>> = {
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
  INVALID_FILE_TYPE:
    'فرمت فایل پشتیبانی نمی‌شود (فقط JPG، PNG، WebP یا MP4 مجاز است).',
  GROUP_FORBIDDEN: 'فقط اعضای فعال اکیپ به این بخش دسترسی دارند.',
};

export function getGalleryErrorCode(error: unknown): string | null {
  return extractApiErrorCode(error);
}

export function getGalleryErrorMessage(error: unknown): string {
  return resolveApiErrorMessage(error, {
    messages: GALLERY_ERROR_MESSAGES,
    zodMessage: 'داده‌های دریافتی گالری معتبر نیست.',
  });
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
    const rootCause = unwrapApiErrorCause(error);
    throw new ApiError(getGalleryErrorMessage(error), status, rootCause);
  }
}
