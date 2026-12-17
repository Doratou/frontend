import { CodedApiError, createApiErrorNormalizer } from '@/lib/api/error';

// Domain-specific backend error codes of the polls endpoints (common codes come from @/lib/api/error).
const messages: Readonly<Record<string, string>> = {
  POLL_FORBIDDEN: 'فقط اعضای فعال اکیپ به نظرسنجی‌ها دسترسی دارند.',
  POLL_CREATOR_REQUIRED: 'فقط سازنده‌ی نظرسنجی می‌تواند این کار را انجام دهد.',
  POLL_CLOSED: 'این نظرسنجی بسته شده و رأی‌ها دیگر قابل تغییر نیستند.',
  POLL_GROUP_INACTIVE: 'اکیپ غیرفعال است و نظرسنجی‌ها قابل تغییر نیستند.',
  POLL_NOT_FOUND: 'این نظرسنجی پیدا نشد؛ ممکن است حذف شده باشد.',
  POLL_OPTION_NOT_FOUND: 'این گزینه پیدا نشد؛ صفحه را تازه کنید.',
  POLL_VOTE_NOT_FOUND: 'رأی فعالی برای پس‌گرفتن وجود ندارد.',
  POLL_DUPLICATE_VOTE_OPTIONS: 'یک گزینه بیش از یک بار انتخاب شده است.',
  POLL_SINGLE_CHOICE_REQUIRED: 'در این نظرسنجی فقط یک گزینه قابل انتخاب است.',
  POLL_PRIVATE: 'هویت رأی‌دهندگان نظرسنجی ناشناس نمایش داده نمی‌شود.',
  POLL_INVALID_OPTIONS:
    'حداقل دو گزینه‌ی معتبر لازم است و هر گزینه حداکثر ۲۵۵ کاراکتر دارد.',
  POLL_DUPLICATE_OPTIONS: 'گزینه‌ها نباید تکراری باشند.',
};

export class PollError extends CodedApiError {
  constructor(code: string, message: string, status?: number, cause?: unknown) {
    super(code, message, status, cause);
    this.name = 'PollError';
  }
}

/**
 * Turns a known backend error code into a PollError with a Persian message.
 * Other errors, including request cancellation, pass through unchanged.
 */
export const toPollError = createApiErrorNormalizer({
  ErrorClass: PollError,
  messages,
});
