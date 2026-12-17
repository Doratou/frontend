import { CodedApiError, createApiErrorNormalizer } from '@/lib/api/error';

const messages: Readonly<Record<string, string>> = {
  // Expenses
  EXPENSE_FORBIDDEN: 'فقط اعضای فعال اکیپ به بخش هزینه‌ها دسترسی دارند.',
  EXPENSE_EDITOR_REQUIRED:
    'فقط ثبت‌کننده‌ی هزینه یا مدیر فعلی اکیپ می‌تواند آن را ویرایش یا حذف کند.',
  EXPENSE_NOT_FOUND: 'هزینه‌ی مورد نظر پیدا نشد؛ ممکن است حذف شده باشد.',
  EXPENSE_PARTICIPANT_NOT_FOUND:
    'یکی از اعضای انتخاب‌شده برای تقسیم هزینه به این اکیپ تعلق ندارد.',
  EXPENSE_INVALID_SPLIT: 'مقادیر واردشده برای روش تقسیم انتخابی معتبر نیست.',
  EXPENSE_SPLIT_TOTAL_MISMATCH:
    'در تقسیم دقیق مجموع مبالغ باید برابر کل هزینه و در تقسیم درصدی مجموع درصدها باید دقیقاً ۱۰۰٪ باشد.',
  EXPENSE_DUPLICATE_MEMBERS:
    'یک عضو بیش از یک بار در تقسیم هزینه انتخاب شده است.',
  EXPENSE_DUPLICATE_ATTACHMENTS: 'فایل پیوست تکراری انتخاب شده است.',
  EXPENSE_TOO_MANY_ATTACHMENTS:
    'حداکثر ۵ فایل فاکتور برای هر هزینه قابل پیوست است.',
  EXPENSE_GROUP_INACTIVE:
    'در وضعیت فعلی اکیپ امکان ثبت، ویرایش یا حذف هزینه وجود ندارد.',

  // Settlements
  SETTLEMENT_FORBIDDEN: 'اجازه‌ی دسترسی به این رسید پرداخت را ندارید.',
  SETTLEMENT_RECIPIENT_REQUIRED:
    'فقط گیرنده‌ی رسید می‌تواند آن را تأیید یا رد کند.',
  SETTLEMENT_CREATOR_REQUIRED:
    'فقط ثبت‌کننده‌ی رسید می‌تواند آن را لغو و حذف کند.',
  SETTLEMENT_NOT_FOUND: 'رسید مورد نظر پیدا نشد؛ ممکن است حذف شده باشد.',
  SETTLEMENT_RECIPIENT_NOT_FOUND:
    'گیرنده‌ی انتخاب‌شده عضو فعال اکیپ نیست یا حساب کاربری فعالی ندارد.',
  SETTLEMENT_SELF_PAYMENT: 'نمی‌توانید برای خودتان رسید پرداخت ثبت کنید.',
  SETTLEMENT_GROUP_CLOSED:
    'اکیپ بسته شده یا مهلت تسویه به پایان رسیده است و تغییر رسیدها ممکن نیست.',
  SETTLEMENT_NOT_PENDING:
    'این رسید قبلاً بررسی یا لغو شده و دیگر قابل تغییر نیست.',

  // Financial Reports
  FINANCIAL_REPORT_FORBIDDEN:
    'فقط اعضای فعال اکیپ به گزارش‌های مالی دسترسی دارند.',
  FINANCIAL_AMOUNT_OUT_OF_RANGE:
    'مبالغ محاسبه‌شده از محدوده‌ی مجاز سیستم فراتر رفته است.',

  // Feature-specific overrides
  FILE_TOO_LARGE: 'حجم فایل بیشتر از سقف مجاز (۵ مگابایت) است.',
  GROUP_INACTIVE: 'اکیپ در وضعیت فعلی امکان پذیرش فایل جدید را ندارد.',
};

export class DongError extends CodedApiError {
  constructor(code: string, message: string, status?: number, cause?: unknown) {
    super(code, message, status, cause);
    this.name = 'DongError';
  }
}

/**
 * Converts a known Dong / Attachment backend error code into a DongError with
 * a Persian message. Other errors pass through unchanged.
 */
export const toDongError = createApiErrorNormalizer({
  ErrorClass: DongError,
  messages,
});
