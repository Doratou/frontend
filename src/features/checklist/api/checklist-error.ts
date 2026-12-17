import { CodedApiError, createApiErrorNormalizer } from '@/lib/api/error';

// Domain-specific backend error codes of the checklist endpoints (common codes come from @/lib/api/error).
const messages: Readonly<Record<string, string>> = {
  CHECKLIST_FORBIDDEN: 'فقط اعضای فعال اکیپ به چک‌لیست دسترسی دارند.',
  CHECKLIST_GROUP_INACTIVE: 'اکیپ غیرفعال است و چک‌لیست قابل تغییر نیست.',
  CHECKLIST_ITEM_NOT_FOUND: 'این آیتم پیدا نشد؛ ممکن است حذف شده باشد.',
  CHECKLIST_ITEM_ALREADY_CLAIMED: 'این آیتم را عضو دیگری برداشته است.',
  CHECKLIST_ITEM_NOT_CLAIMABLE: 'وسایل شخصی قابل برداشتن یا رها کردن نیستند.',
  CHECKLIST_ITEM_NOT_PERSONAL: 'فقط لوازم شخصی را می‌توان تیک زد.',
  CHECKLIST_ASSIGNEE_REQUIRED:
    'فقط کسی که آیتم را برداشته می‌تواند آن را رها کند.',
  CHECKLIST_OWNER_REQUIRED:
    'حذف آیتم برداشته‌شده فقط با سازنده‌ی اکیپ ممکن است.',
};

export class ChecklistError extends CodedApiError {
  constructor(code: string, message: string, status?: number, cause?: unknown) {
    super(code, message, status, cause);
    this.name = 'ChecklistError';
  }
}

/**
 * Turns a known backend error code into a ChecklistError with a Persian message.
 * Other errors, including request cancellation, pass through unchanged.
 */
export const toChecklistError = createApiErrorNormalizer({
  ErrorClass: ChecklistError,
  messages,
});
