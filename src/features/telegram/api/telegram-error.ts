import axios from 'axios';
import { getApiErrorMessage } from '@/lib/api/error';

export type TelegramErrorOperation = 'status' | 'linkToken' | 'unlink';

const STATUS_MESSAGES: Record<
  TelegramErrorOperation,
  Readonly<Partial<Record<number, string>>>
> = {
  status: {
    401: 'نشست شما منقضی شده است. دوباره وارد حساب شوید.',
    404: 'اطلاعات حساب کاربری پیدا نشد.',
  },
  linkToken: {
    401: 'نشست شما منقضی شده است. دوباره وارد حساب شوید.',
    404: 'اطلاعات حساب کاربری پیدا نشد.',
  },
  unlink: {
    401: 'نشست شما منقضی شده است. دوباره وارد حساب شوید.',
    404: 'اطلاعات حساب کاربری پیدا نشد.',
  },
};

export function getTelegramErrorMessage(
  error: unknown,
  operation: TelegramErrorOperation,
): string | undefined {
  if (!error || axios.isCancel(error)) return undefined;
  return getApiErrorMessage(error, {
    statusMessages: STATUS_MESSAGES[operation],
  });
}
