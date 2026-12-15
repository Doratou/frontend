import { extractApiErrorCode, getApiErrorMessage } from '@/lib/api/error';

const PREMIUM_ERROR_CODE_MESSAGES: Readonly<Record<string, string>> = {
  PREMIUM_INVALID_SELECTION:
    'مقادیر انتخاب‌شده برای پلن معتبر نیست یا کمتر از مصرف فعلی اکیپ است.',
  PREMIUM_QUOTE_STALE:
    'پیش‌فاکتور منقضی یا تغییر کرده است. قیمت دوباره محاسبه شد؛ لطفاً دوباره تأیید کنید.',
  PREMIUM_QUOTE_NOT_FOUND:
    'پیش‌فاکتور پیدا نشد. لطفاً دوباره قیمت را بررسی و تأیید کنید.',
  WALLET_INSUFFICIENT_BALANCE: 'موجودی توکن کیف پول شما کافی نیست.',
  WALLET_PRICE_UNAVAILABLE:
    'قیمت توکن موقتاً در دسترس نیست. کمی بعد دوباره تلاش کنید.',
  WALLET_IDEMPOTENCY_CONFLICT:
    'این درخواست خرید قبلاً با اطلاعات متفاوتی ثبت شده است. لطفاً دوباره تلاش کنید.',
  GROUP_OWNER_REQUIRED: 'فقط مالک اکیپ می‌تواند این عملیات را انجام دهد.',
  GROUP_INACTIVE:
    'این اکیپ فعال نیست و امکان تغییر پلن یا ثبت هزینه وجود ندارد.',
  FINANCIAL_AMOUNT_OUT_OF_RANGE: 'مبلغ محاسبه‌شده خارج از بازه مجاز است.',
};

const STALE_QUOTE_CODES = new Set([
  'PREMIUM_QUOTE_STALE',
  'PREMIUM_QUOTE_NOT_FOUND',
  'WALLET_IDEMPOTENCY_CONFLICT',
]);

export function isStaleQuoteError(error: unknown): boolean {
  const code = extractApiErrorCode(error);
  return code !== null && STALE_QUOTE_CODES.has(code);
}

export function getPremiumErrorMessage(
  error: unknown,
  fallback = 'خطایی در پردازش درخواست پریمیوم رخ داد.',
): string {
  const code = extractApiErrorCode(error);
  if (code && PREMIUM_ERROR_CODE_MESSAGES[code]) {
    return PREMIUM_ERROR_CODE_MESSAGES[code];
  }
  return getApiErrorMessage(error, { fallback });
}
