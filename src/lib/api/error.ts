import axios from 'axios';
import { ZodError, z } from 'zod';

const errorCodeBodySchema = z.object({ code: z.string() });

/** Shared backend error code messages reused across features (features may override per key). */
export const COMMON_API_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  BAD_REQUEST: 'اطلاعات واردشده را بررسی کنید.',
  USER_INACTIVE: 'حساب کاربری شما غیرفعال است.',
  USER_NOT_FOUND: 'کاربر مورد نظر پیدا نشد.',
  GROUP_NOT_FOUND: 'این اکیپ پیدا نشد یا حذف شده است.',
  GROUP_FORBIDDEN: 'اجازه‌ی دسترسی به این اکیپ را ندارید.',
  GROUP_INACTIVE: 'اکیپ در حال حاضر غیرفعال است.',
  GROUP_INVALID_STATUS: 'وضعیت فعلی اکیپ اجازه‌ی این عملیات را نمی‌دهد.',
  GROUP_OWNER_REQUIRED: 'فقط مالک اکیپ می‌تواند این عملیات را انجام دهد.',
  GROUP_STORAGE_CAPACITY: 'فضای ذخیره‌سازی این اکیپ تکمیل شده است.',
  ATTACHMENT_FORBIDDEN: 'اجازه‌ی دسترسی یا تغییر این فایل پیوست را ندارید.',
  ATTACHMENT_NOT_FOUND: 'فایل پیوست پیدا نشد یا حذف شده است.',
  INVALID_FILE_TYPE: 'فرمت فایل انتخاب‌شده پشتیبانی نمی‌شود.',
  FILE_TOO_LARGE: 'حجم فایل بیشتر از سقف مجاز است.',
  STORAGE_UNAVAILABLE:
    'سرویس ذخیره‌سازی فایل موقتاً در دسترس نیست. کمی بعد دوباره تلاش کنید.',
  WALLET_PRICE_UNAVAILABLE:
    'قیمت توکن موقتاً در دسترس نیست. کمی بعد دوباره تلاش کنید.',
  WALLET_IDEMPOTENCY_CONFLICT:
    'این درخواست خرید قبلاً با اطلاعات متفاوتی ثبت شده است. لطفاً دوباره تلاش کنید.',
  FINANCIAL_AMOUNT_OUT_OF_RANGE: 'مبلغ محاسبه‌شده خارج از بازه‌ی مجاز است.',
};

export class ApiError extends Error {
  readonly status: number | undefined;

  constructor(message: string, status?: number, cause?: unknown) {
    super(message, { cause });
    this.name = 'ApiError';
    this.status = status;
  }
}

export class CodedApiError extends ApiError {
  readonly code: string;

  constructor(code: string, message: string, status?: number, cause?: unknown) {
    super(message, status, cause);
    this.name = 'CodedApiError';
    this.code = code;
  }
}

interface ErrorMessageOptions {
  fallback?: string;
  statusMessages?: Readonly<Partial<Record<number, string>>>;
}

export function getApiErrorMessage(
  error: unknown,
  {
    fallback = 'خطای غیرمنتظره‌ای رخ داد. دوباره تلاش کنید.',
    statusMessages,
  }: ErrorMessageOptions = {},
): string {
  if (!(error instanceof ApiError)) return fallback;
  const mappedMessage =
    error.status === undefined ? undefined : statusMessages?.[error.status];
  return mappedMessage ?? error.message;
}

export function unwrapApiErrorCause(error: unknown): unknown {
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

export function extractApiErrorCode(error: unknown): string | null {
  const rootCause = unwrapApiErrorCause(error);
  const candidate = axios.isAxiosError(rootCause)
    ? rootCause
    : error instanceof ApiError
      ? error.cause
      : error;
  if (axios.isAxiosError(candidate)) {
    const parsed = errorCodeBodySchema.safeParse(candidate.response?.data);
    if (parsed.success) return parsed.data.code;
  }
  if (error instanceof CodedApiError && !error.code.startsWith('HTTP_')) {
    return error.code;
  }
  return null;
}

export function resolveApiErrorMessage(
  error: unknown,
  {
    messages,
    fallback,
    statusMessages,
    zodMessage,
  }: {
    messages?: Readonly<Record<string, string>>;
    fallback?: string;
    statusMessages?: Readonly<Partial<Record<number, string>>>;
    zodMessage?: string;
  } = {},
): string {
  const rootCause = unwrapApiErrorCause(error);
  if (
    zodMessage &&
    (error instanceof ZodError || rootCause instanceof ZodError)
  ) {
    return zodMessage;
  }
  const code = extractApiErrorCode(error);
  if (code) {
    const mapped = messages?.[code] ?? COMMON_API_ERROR_MESSAGES[code];
    if (mapped !== undefined) return mapped;
  }
  return getApiErrorMessage(error, { fallback, statusMessages });
}

export function createApiErrorNormalizer<T extends CodedApiError>({
  ErrorClass,
  messages,
  statusFallbacks,
}: {
  ErrorClass: new (
    code: string,
    message: string,
    status?: number,
    cause?: unknown,
  ) => T;
  messages: Readonly<Record<string, string>>;
  statusFallbacks?: Readonly<Partial<Record<number, string>>>;
}) {
  return function normalizeFeatureError(error: unknown): Error {
    if (error instanceof ErrorClass || axios.isCancel(error)) return error;
    if (!(error instanceof ApiError)) {
      return error instanceof Error ? error : new Error(String(error));
    }
    const code = extractApiErrorCode(error);
    const mapped = code
      ? (messages[code] ?? COMMON_API_ERROR_MESSAGES[code])
      : undefined;
    if (code && mapped !== undefined) {
      return new ErrorClass(code, mapped, error.status, error.cause);
    }
    const statusFallback =
      error.status !== undefined ? statusFallbacks?.[error.status] : undefined;
    if (statusFallback !== undefined) {
      return new ErrorClass(
        `HTTP_${error.status}`,
        statusFallback,
        error.status,
        error.cause,
      );
    }
    return error;
  };
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (!axios.isAxiosError(error)) {
    return new ApiError(
      'خطای غیرمنتظره‌ای رخ داد. دوباره تلاش کنید.',
      undefined,
      error,
    );
  }
  const status = error.response?.status;
  let message = 'ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید.';
  if (status === 401) message = 'برای ادامه وارد حساب خود شوید.';
  else if (status === 403) message = 'اجازه انجام این کار را ندارید.';
  else if (status === 404) message = 'اطلاعات درخواستی پیدا نشد.';
  else if (status === 429)
    message = 'تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.';
  else if (status && status >= 500)
    message = 'سرور موقتاً در دسترس نیست. دوباره تلاش کنید.';
  else if (status)
    message = 'درخواست انجام نشد. اطلاعات واردشده را بررسی کنید.';
  return new ApiError(message, status, error);
}
