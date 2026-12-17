import { extractApiErrorCode, resolveApiErrorMessage } from '@/lib/api/error';

const WALLET_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  WALLET_PRICE_CHANGED:
    'نرخ توکن تغییر کرده است. قیمت جدید دریافت شد؛ لطفاً دوباره تأیید و پرداخت کنید.',
  WALLET_INVALID_PURCHASE: 'مقدار یا بسته‌ی انتخاب‌شده برای خرید معتبر نیست.',
  WALLET_IDEMPOTENCY_CONFLICT:
    'این درخواست خرید قبلاً با مشخصات دیگری ثبت شده است. لطفاً دوباره تلاش کنید.',
};

export function getWalletErrorCode(error: unknown): string | null {
  return extractApiErrorCode(error);
}

export function getWalletErrorMessage(
  error: unknown,
  fallback = 'خطایی در دریافت اطلاعات کیف پول رخ داد.',
): string {
  return resolveApiErrorMessage(error, {
    messages: WALLET_ERROR_MESSAGES,
    fallback,
  });
}
