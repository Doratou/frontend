import { CodedApiError, createApiErrorNormalizer } from '@/lib/api/error';

// Domain-specific backend error codes of the friendships endpoints (common codes come from @/lib/api/error).
const messages: Readonly<Record<string, string>> = {
  FRIEND_CODE_INVALID: 'کد دوستی معتبر نیست. کد باید با DR- شروع شود.',
  SELF_FRIEND_REQUEST: 'نمی‌توانید برای خودتان درخواست دوستی بفرستید.',
  USER_NOT_FOUND: 'کاربری با این کد دوستی پیدا نشد.',
  FRIEND_REQUEST_ALREADY_EXISTS:
    'یک درخواست دوستی در انتظار پاسخ بین شما و این کاربر وجود دارد.',
  ALREADY_FRIENDS: 'شما از قبل با این کاربر دوست هستید.',
  FRIENDSHIP_ALREADY_EXISTS:
    'بین شما و این کاربر قبلاً رابطه‌ی دوستی ثبت شده است.',
  FRIENDSHIP_INVALID_STATUS:
    'وضعیت این درخواست تغییر کرده است؛ صفحه را تازه کنید.',
  FRIEND_REQUEST_COOLDOWN:
    'برای ارسال دوباره‌ی درخواست به این کاربر باید کمی صبر کنید.',
  FRIENDSHIP_FORBIDDEN: 'شما اجازه‌ی انجام این کار را ندارید.',
  FRIENDSHIP_NOT_FOUND: 'این درخواست یا دوستی پیدا نشد؛ ممکن است حذف شده باشد.',
};

export class FriendshipError extends CodedApiError {
  constructor(code: string, message: string, status?: number, cause?: unknown) {
    super(code, message, status, cause);
    this.name = 'FriendshipError';
  }
}

/**
 * Turns a known backend error code into a FriendshipError with a Persian message.
 * Other errors, including request cancellation, pass through unchanged.
 */
export const toFriendshipError = createApiErrorNormalizer({
  ErrorClass: FriendshipError,
  messages,
});
