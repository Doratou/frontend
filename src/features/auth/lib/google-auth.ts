import { z } from 'zod';
import { env } from '@/lib/api/env';
import {
  GoogleAuthError,
  type GoogleAuthErrorKind,
} from '@/features/auth/api/auth-error';
import {
  createPreviewTokens,
  isAuthPreview,
  previewUser,
} from '@/features/auth/api/preview-session';
import { parseOAuthPayload } from '@/features/auth/lib/oauth-callback-parser';
import type { AuthTokens, SessionUser } from '@/features/auth/types';

const sessionUserMessageSchema = z.object({
  id: z.string().min(1),
  displayName: z.string(),
  systemRole: z.enum(['USER', 'ADMIN']),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  email: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  friendCode: z.string().nullable().optional(),
  avatarAttachmentId: z.union([z.number(), z.string()]).nullable().optional(),
  wallet: z.number().optional(),
});

const authTokensMessageSchema = z.object({
  accessToken: z.string().min(1),
  accessTokenExpiresAt: z.number(),
  refreshToken: z.string().min(1),
  refreshTokenExpiresAt: z.number(),
});

const googlePopupMessageSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('DORATO_GOOGLE_AUTH_SUCCESS'),
    payload: z
      .object({
        user: sessionUserMessageSchema,
        tokens: authTokensMessageSchema,
      })
      .optional(),
    data: z.unknown().optional(),
  }),
  z.object({
    type: z.literal('DORATO_GOOGLE_AUTH_ERROR'),
    message: z.string().optional(),
  }),
]);

const envelopeSuccessMessageSchema = z.object({
  success: z.literal(true),
  data: z.unknown(),
});

export { GoogleAuthError, type GoogleAuthErrorKind };

export function isEmbeddedBrowser(): boolean {
  if (typeof window === 'undefined' || !window.navigator?.userAgent) {
    return false;
  }
  const ua = window.navigator.userAgent;
  return (
    /Telegram|Instagram|FBAN|FBAV|Line\/|Twitter|MicroMessenger/i.test(ua) ||
    /((iPhone|iPod|iPad).*AppleWebKit(?!.*Safari))/i.test(ua) ||
    /; wv\b/.test(ua)
  );
}

export function isGoogleAuthEnabled(): boolean {
  return env.VITE_AUTH_API_ENABLED || isAuthPreview;
}

export function buildGoogleBackendLoginUrl(): string {
  const root = new URL(env.VITE_API_BASE_URL, window.location.origin);
  const prefix = root.pathname.replace(/\/$/, '');
  const callbackUrl = `${window.location.origin}/auth/callback`;
  const url = new URL(`${prefix}/auth/google/login`, root.origin);
  url.searchParams.set('redirect_uri', callbackUrl);
  url.searchParams.set('return_to', callbackUrl);
  return url.toString();
}

export function startGoogleBackendFlow(): Promise<{
  user: SessionUser;
  tokens: AuthTokens;
}> {
  if (isEmbeddedBrowser()) {
    return Promise.reject(new GoogleAuthError('disallowed_useragent'));
  }

  if (isAuthPreview) {
    return Promise.resolve({
      user: previewUser,
      tokens: createPreviewTokens(),
    });
  }

  const loginUrl = buildGoogleBackendLoginUrl();

  return new Promise<{ user: SessionUser; tokens: AuthTokens }>(
    (resolve, reject) => {
      const width = 500;
      const height = 650;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;

      let popup: Window | null = null;
      let checkTimer: number | undefined;
      let safetyTimer: number | undefined;
      let graceTimer: number | undefined;
      let settled = false;

      const cleanup = () => {
        if (checkTimer !== undefined) {
          window.clearInterval(checkTimer);
          checkTimer = undefined;
        }
        if (safetyTimer !== undefined) {
          window.clearTimeout(safetyTimer);
          safetyTimer = undefined;
        }
        if (graceTimer !== undefined) {
          window.clearTimeout(graceTimer);
          graceTimer = undefined;
        }
        window.removeEventListener('message', handleMessage);
      };

      const allowedOrigins = new Set([
        window.location.origin,
        new URL(env.VITE_API_BASE_URL, window.location.origin).origin,
      ]);

      const settleWithPayload = (raw: unknown) => {
        try {
          const parsed = parseOAuthPayload(raw);
          if (parsed) {
            settled = true;
            cleanup();
            resolve(parsed);
          }
        } catch (error) {
          settled = true;
          cleanup();
          reject(
            error instanceof Error
              ? error
              : new GoogleAuthError('unknown', 'ورود با حساب گوگل ناموفق بود.'),
          );
        }
      };

      const handleMessage = (event: MessageEvent) => {
        if (!allowedOrigins.has(event.origin) || settled) return;

        const typedMessage = googlePopupMessageSchema.safeParse(event.data);
        if (typedMessage.success) {
          if (typedMessage.data.type === 'DORATO_GOOGLE_AUTH_SUCCESS') {
            if (typedMessage.data.payload) {
              settled = true;
              cleanup();
              resolve(typedMessage.data.payload);
              return;
            }
            settleWithPayload(typedMessage.data.data ?? event.data);
          } else {
            settled = true;
            cleanup();
            reject(
              new GoogleAuthError(
                'unknown',
                typedMessage.data.message ?? 'ورود با حساب گوگل ناموفق بود.',
              ),
            );
          }
          return;
        }

        const envelopeMessage = envelopeSuccessMessageSchema.safeParse(
          event.data,
        );
        if (envelopeMessage.success) {
          settleWithPayload(envelopeMessage.data);
        }
      };

      window.addEventListener('message', handleMessage);

      try {
        popup = window.open(
          loginUrl,
          'dorato_google_login',
          `width=${width},height=${height},left=${left},top=${top},status=no,resizable=yes`,
        );
      } catch {
        popup = null;
      }

      // If popup was blocked or failed to open (e.g. mobile), fallback to full page redirect!
      if (!popup || popup.closed || typeof popup.closed === 'undefined') {
        cleanup();
        window.location.href = loginUrl;
        return;
      }

      // Check for user closing the popup window manually with a grace period
      // to avoid race condition where postMessage is queued right before popup closes
      checkTimer = window.setInterval(() => {
        if (popup?.closed && !settled) {
          if (graceTimer === undefined) {
            graceTimer = window.setTimeout(() => {
              if (!settled) {
                settled = true;
                cleanup();
                reject(new GoogleAuthError('cancelled'));
              }
            }, 200);
          }
        }
      }, 500);

      // Safety timeout: 2 minutes (prevent infinite pending state if popup hangs)
      safetyTimer = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          cleanup();
          try {
            popup?.close();
          } catch {
            // Ignore
          }
          reject(new GoogleAuthError('timeout'));
        }
      }, 120_000);
    },
  );
}
