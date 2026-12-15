import { z } from 'zod';
import { AuthError, GoogleAuthError } from '@/features/auth/api/auth-error';
import {
  mapUserDtoToSessionUser,
  parseDateToMs,
  userDtoSchema,
} from '@/features/auth/api/contracts';
import type { AuthTokens, SessionUser } from '@/features/auth/types';

const callbackDataSchema = z.object({
  access_token: z.string().min(1),
  access_token_expires_at: z.union([z.string(), z.number()]).optional(),
  refresh_token: z.string().min(1),
  refresh_token_expires_at: z.union([z.string(), z.number()]).optional(),
  user: userDtoSchema.partial({ system_role: true }).optional(),
});

export interface ParsedOAuthCallback {
  user: SessionUser;
  tokens: AuthTokens;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function unwrapPayload(input: unknown): Record<string, unknown> | null {
  if (!isRecord(input)) return null;
  if (isRecord(input.data)) return input.data;
  return input;
}

function toParsedCallback(
  rawData: Record<string, unknown>,
  getParam?: (key: string) => string | null,
): ParsedOAuthCallback | null {
  const accessToken =
    (typeof rawData.access_token === 'string'
      ? rawData.access_token
      : undefined) ?? getParam?.('access_token');
  const refreshToken =
    (typeof rawData.refresh_token === 'string'
      ? rawData.refresh_token
      : undefined) ?? getParam?.('refresh_token');

  if (!accessToken || !refreshToken) {
    return null;
  }

  const parsed = callbackDataSchema.safeParse({
    access_token: accessToken,
    access_token_expires_at:
      rawData.access_token_expires_at ?? getParam?.('access_token_expires_at'),
    refresh_token: refreshToken,
    refresh_token_expires_at:
      rawData.refresh_token_expires_at ??
      getParam?.('refresh_token_expires_at'),
    user: rawData.user,
  });

  if (!parsed.success) {
    return null;
  }

  const data = parsed.data;
  const tokens: AuthTokens = {
    accessToken: data.access_token,
    accessTokenExpiresAt: parseDateToMs(
      data.access_token_expires_at,
      Date.now() + 3600 * 1000,
    ),
    refreshToken: data.refresh_token,
    refreshTokenExpiresAt: parseDateToMs(
      data.refresh_token_expires_at,
      Date.now() + 7 * 86400 * 1000,
    ),
  };

  const user = mapUserDtoToSessionUser(data.user, { systemRole: 'USER' });

  return { user, tokens };
}

export function parseOAuthPayload(input: unknown): ParsedOAuthCallback | null {
  const rawData = unwrapPayload(input);
  if (!rawData) return null;
  return toParsedCallback(rawData);
}

export function parseOAuthCallback(
  search: string,
  hash: string,
): ParsedOAuthCallback | null {
  const searchParams = new URLSearchParams(search);
  const hashParams = new URLSearchParams(hash.replace(/^#/, ''));

  const getParam = (key: string): string | null =>
    searchParams.get(key) ?? hashParams.get(key);

  const rawError = getParam('error');
  const errorDescription = getParam('error_description');
  if (rawError || errorDescription) {
    if (rawError === 'access_denied') {
      throw new AuthError('access_denied');
    }
    throw new GoogleAuthError(
      'unknown',
      errorDescription ?? rawError ?? 'ورود با حساب گوگل ناموفق بود.',
    );
  }

  let rawData: Record<string, unknown> = {};

  const jsonParam = getParam('data');
  if (jsonParam) {
    try {
      rawData = unwrapPayload(JSON.parse(jsonParam)) ?? {};
    } catch {
      // Fall back to direct query/hash parameters.
    }
  }

  return toParsedCallback(rawData, getParam);
}
