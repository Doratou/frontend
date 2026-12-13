import { extractApiErrorCode, getApiErrorMessage } from '@/lib/api/error';

const WALLET_ERROR_MESSAGES: Record<string, string> = {
  WALLET_PRICE_CHANGED:
    'نرخ توکن تغییر کرده است. قیمت جدید دریافت شد؛ لطفاً دوباره تأیید و پرداخت کنید.',
  WALLET_PRICE_UNAVAILABLE:
    'قیمت‌گذاری توکن در حال حاضر در دسترس نیست. لطفاً بعداً دوباره تلاش کنید.',
  WALLET_INVALID_PURCHASE: 'مقدار یا بسته‌ی انتخاب‌شده برای خرید معتبر نیست.',
  WALLET_IDEMPOTENCY_CONFLICT:
    'این درخواست خرید قبلاً با مشخصات دیگری ثبت شده است. لطفاً دوباره تلاش کنید.',
  USER_INACTIVE: 'حساب کاربری شما غیرفعال است.',
};

export function getWalletErrorCode(error: unknown): string | null {
  return extractApiErrorCode(error);
}

export function getWalletErrorMessage(
  error: unknown,
  fallback = 'خطایی در دریافت اطلاعات کیف پول رخ داد.',
): string {
  const code = extractApiErrorCode(error);
  if (code && code in WALLET_ERROR_MESSAGES) {
    return WALLET_ERROR_MESSAGES[code]!;
  }
  return getApiErrorMessage(error, { fallback });
}
