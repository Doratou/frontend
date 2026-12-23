import axios, {
  CanceledError,
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';
import type { z } from 'zod';
import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';
import { env } from '@/lib/api/env';
import { extractApiErrorCode } from '@/lib/api/error';
import { useAuthStore } from '@/stores/auth-store';
import type {
  AuthApi,
  AuthTokens,
  CaptchaSolution,
  SessionUser,
} from '@/features/auth/types';
import { AuthError, toAuthError } from './auth-error';
import { devAuthApi } from './dev-auth-api';
import { isAuthPreview } from './preview-session';
import {
  authMessageSchema,
  otpDeliverySchema,
  otpVerifiedSchema,
  signedInSchema,
  tokenPairSchema,
} from './contracts';

async function post<T>(
  path: string,
  input: unknown,
  schema: z.ZodType<T>,
  signal?: AbortSignal,
  captcha?: CaptchaSolution,
): Promise<T> {
  if (!env.VITE_AUTH_API_ENABLED) throw new AuthError('unavailable');
  try {
    const response = await apiClient.post<unknown>(path, input, {
      signal,
      headers: captcha
        ? { 'X-Captcha-ID': captcha.id, 'X-Captcha-Code': captcha.code }
        : undefined,
    });
    return unwrapEnvelope(response.data, schema);
  } catch (error) {
    throw toAuthError(error);
  }
}

async function createSession(
  path: string,
  input: unknown,
  signal?: AbortSignal,
) {
  const session = useAuthStore.getState();
  const data = await post(path, input, signedInSchema, signal);
  if (signal?.aborted || useAuthStore.getState() !== session)
    throw new CanceledError(
      'The authentication session changed during sign-in.',
    );
  useAuthStore.getState().setSession(data.user, data.tokens);
  return data.user;
}

let pendingRefresh: {
  tokens: AuthTokens;
  request: Promise<AuthTokens>;
} | null = null;

function refreshSession(): Promise<AuthTokens> {
  const tokens = useAuthStore.getState().tokens;
  if (!tokens || tokens.refreshTokenExpiresAt <= Date.now()) {
    useAuthStore.getState().clearSession();
    return Promise.reject(new AuthError('session_expired'));
  }
  if (pendingRefresh?.tokens === tokens) return pendingRefresh.request;
  const request = post(
    '/auth/refresh',
    { refresh_token: tokens.refreshToken },
    tokenPairSchema,
  )
    .then((next) => {
      if (useAuthStore.getState().tokens !== tokens)
        throw new CanceledError(
          'The authentication session changed during refresh.',
        );
      useAuthStore.getState().setTokens(next);
      return next;
    })
    .catch((error: unknown) => {
      if (
        error instanceof AuthError &&
        (error.status === 401 || error.status === 403) &&
        useAuthStore.getState().tokens === tokens
      )
        useAuthStore.getState().clearSession();
      throw error;
    })
    .finally(() => {
      if (pendingRefresh?.request === request) pendingRefresh = null;
    });
  pendingRefresh = { tokens, request };
  return request;
}

export async function getValidAccessToken(): Promise<string | null> {
  if (isAuthPreview) return null;
  let tokens = useAuthStore.getState().tokens;
  if (!tokens) return null;
  if (tokens.accessTokenExpiresAt <= Date.now() + 5_000) {
    try {
      tokens = await refreshSession();
    } catch {
      return null;
    }
  }
  return tokens.accessToken;
}

const publicPaths = new Set([
  '/auth/login',
  '/auth/login/otp',
  '/auth/register',
  '/auth/otp/send',
  '/auth/otp/verify',
  '/auth/refresh',
  '/auth/password/reset',
  '/auth/google/callback',
  '/captcha/generate',
]);

function getAxiosError(error: unknown): AxiosError | null {
  if (axios.isAxiosError(error)) return error;
  if (
    error instanceof Error &&
    'cause' in error &&
    axios.isAxiosError(error.cause)
  ) {
    return error.cause;
  }
  return null;
}

function toRejectError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

export function installAuthHeaders() {
  if (!env.VITE_AUTH_API_ENABLED) return;
  const root = new URL(env.VITE_API_BASE_URL, window.location.origin);
  const prefix = root.pathname.replace(/\/$/, '');

  const isProtectedApiRequest = (
    config: InternalAxiosRequestConfig,
  ): boolean => {
    const url = new URL(apiClient.getUri(config), window.location.origin);
    if (url.origin !== root.origin || !url.pathname.startsWith(`${prefix}/`)) {
      return false;
    }
    return !publicPaths.has(url.pathname.slice(prefix.length));
  };

  const requestInterceptor = apiClient.interceptors.request.use(
    async (request) => {
      if (!isProtectedApiRequest(request)) {
        request.headers.delete('Authorization');
        return request;
      }
      let tokens = useAuthStore.getState().tokens;
      if (tokens && tokens.accessTokenExpiresAt <= Date.now() + 5000)
        tokens = await refreshSession();
      if (tokens)
        request.headers.set('Authorization', `Bearer ${tokens.accessToken}`);
      else request.headers.delete('Authorization');
      return request;
    },
  );

  const NON_REFRESH_401_CODES = new Set(['INVITE_PASSWORD_INVALID']);

  const responseInterceptor = apiClient.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      const axiosError = getAxiosError(error);

      if (!axiosError || axiosError.response?.status !== 401) {
        return Promise.reject(toRejectError(error));
      }

      const errorCode = extractApiErrorCode(error);
      if (errorCode && NON_REFRESH_401_CODES.has(errorCode)) {
        return Promise.reject(toRejectError(error));
      }

      const originalRequest = axiosError.config as
        (InternalAxiosRequestConfig & { _authRetried?: boolean }) | undefined;
      if (
        !originalRequest ||
        originalRequest._authRetried ||
        !isProtectedApiRequest(originalRequest)
      ) {
        return Promise.reject(toRejectError(error));
      }

      originalRequest._authRetried = true;

      const sentAuth = originalRequest.headers.get('Authorization');
      const current = useAuthStore.getState().tokens;

      const nextTokens =
        current && sentAuth !== `Bearer ${current.accessToken}`
          ? current
          : await refreshSession();

      originalRequest.headers.set(
        'Authorization',
        `Bearer ${nextTokens.accessToken}`,
      );
      return apiClient(originalRequest);
    },
  );

  return () => {
    apiClient.interceptors.request.eject(requestInterceptor);
    apiClient.interceptors.response.eject(responseInterceptor);
  };
}

export { isAuthPreview };

const backendAuthApi: AuthApi = {
  signIn: (input, signal) => createSession('/auth/login', input, signal),
  signUp({ identifier, password }, signal) {
    return createSession(
      '/auth/register',
      {
        ...(identifier.includes('@')
          ? { email: identifier }
          : { phone: identifier }),
        password,
      },
      signal,
    );
  },
  async requestCode({ identifier, purpose, captcha }, signal) {
    const data = await post(
      '/auth/otp/send',
      { identifier },
      otpDeliverySchema,
      signal,
      captcha,
    );
    return {
      identifier,
      purpose,
      codeLength: env.VITE_AUTH_OTP_LENGTH,
      expiresAt: Date.now() + data.expires_in_seconds * 1000,
      // Bruno does not specify a resend delay; server Retry-After remains authoritative.
      resendAt: Date.now(),
    };
  },
  async verifyCode(input, signal) {
    await post('/auth/otp/verify', input, otpVerifiedSchema, signal);
  },
  signInWithOtp: (input, signal) =>
    createSession('/auth/login/otp', input, signal),
  async changePassword({ oldPassword, newPassword }, signal) {
    await post(
      '/auth/password/change',
      { old_password: oldPassword, new_password: newPassword },
      authMessageSchema,
      signal,
    );
  },
  async resetPassword({ identifier, password, captcha }, signal) {
    await post(
      '/auth/password/reset',
      { identifier, new_password: password },
      authMessageSchema,
      signal,
      captcha,
    );
  },
  async logout(signal) {
    const user = useAuthStore.getState().user;
    try {
      await post('/auth/logout', undefined, authMessageSchema, signal);
    } finally {
      if (useAuthStore.getState().user === user)
        useAuthStore.getState().clearSession();
    }
  },
};

export async function completeGoogleCallback(
  search: string,
  signal?: AbortSignal,
): Promise<{ user: SessionUser; tokens: AuthTokens }> {
  if (!env.VITE_AUTH_API_ENABLED) throw new AuthError('unavailable');
  try {
    const query = search.startsWith('?') ? search : search ? `?${search}` : '';
    const response = await apiClient.get<unknown>(
      `/auth/google/callback${query}`,
      { signal },
    );
    return unwrapEnvelope(response.data, signedInSchema);
  } catch (error) {
    throw toAuthError(error);
  }
}

export const authApi: AuthApi = isAuthPreview ? devAuthApi : backendAuthApi;
