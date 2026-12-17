import { CodedApiError, createApiErrorNormalizer } from '@/lib/api/error';

const messages: Readonly<Record<string, string>> = {
  BAD_REQUEST: 'درخواست نامعتبر است.',
  GROUP_INACTIVE: 'این اکیپ دیگر فعال نیست.',
};

const statusFallbacks: Readonly<Partial<Record<number, string>>> = {
  403: 'اجازه انجام این عملیات را ندارید.',
  404: 'اعلان موردنظر پیدا نشد.',
};

export class NotificationError extends CodedApiError {
  constructor(code: string, message: string, status?: number, cause?: unknown) {
    super(code, message, status, cause);
    this.name = 'NotificationError';
  }
}

export const toNotificationError = createApiErrorNormalizer({
  ErrorClass: NotificationError,
  messages,
  statusFallbacks,
});
