import { onlineManager } from '@tanstack/react-query';
import axios from 'axios';
import { ApiError, unwrapApiErrorCause } from './error.ts';

export function requireFinancialConnection() {
  if (
    onlineManager.isOnline() === false ||
    globalThis.navigator?.onLine === false
  ) {
    throw new ApiError(
      'اینترنت قطع است و درخواست ارسال نشد. پس از وصل‌شدن دوباره تلاش کنید.',
    );
  }
}

export class FinancialResultUnknownError extends ApiError {
  constructor(cause: unknown) {
    super(
      'پاسخ سرور دریافت نشد و نتیجهٔ عملیات مشخص نیست. پیش از تلاش دوباره، وضعیت عملیات را بررسی کنید.',
      undefined,
      cause,
    );
  }
}

export const financialMutationPolicy = {
  networkMode: 'always',
  retry: false,
} as const;

export async function runFinancialMutation<Result>(
  send: () => Promise<Result>,
) {
  requireFinancialConnection();
  try {
    return await send();
  } catch (error) {
    const cause = unwrapApiErrorCause(error);
    if (
      axios.isAxiosError(cause) &&
      !cause.response &&
      ['ERR_NETWORK', 'ECONNABORTED', 'ETIMEDOUT'].includes(cause.code ?? '')
    ) {
      throw new FinancialResultUnknownError(error);
    }
    throw error;
  }
}

export function financialMutation<Variables, Result>(
  send: (variables: Variables) => Promise<Result>,
) {
  return {
    ...financialMutationPolicy,
    mutationFn: (variables: Variables) =>
      runFinancialMutation(() => send(variables)),
  };
}
