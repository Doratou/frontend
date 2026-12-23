import { z } from 'zod';
import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';
import { ApiError } from '@/lib/api/error';

const captchaGenerateDtoSchema = z.object({
  captcha_id: z.string().min(1),
  captcha_image_base64: z.string().min(1),
  expires_at: z.string().optional(),
});

const captchaVerifyDtoSchema = z.object({
  valid: z.boolean(),
});

export interface CaptchaChallenge {
  captchaId: string;
  imageBase64: string;
  expiresAt?: string;
}

export async function generateCaptcha(
  signal?: AbortSignal,
): Promise<CaptchaChallenge> {
  const response = await apiClient.post<unknown>(
    '/captcha/generate',
    undefined,
    {
      signal,
    },
  );
  const dto = unwrapEnvelope(response.data, captchaGenerateDtoSchema);
  return {
    captchaId: dto.captcha_id,
    imageBase64: dto.captcha_image_base64,
    expiresAt: dto.expires_at,
  };
}

export async function verifyCaptcha(
  captchaId: string,
  code: string,
  signal?: AbortSignal,
): Promise<boolean> {
  try {
    const response = await apiClient.post<unknown>(
      '/captcha/verify',
      { captcha_id: captchaId, code: code.trim() },
      { signal },
    );
    const dto = unwrapEnvelope(response.data, captchaVerifyDtoSchema);
    return dto.valid;
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 400) {
        throw new ApiError('کد امنیتی نادرست است.', 400, error.cause);
      }
      if (error.status === 404) {
        throw new ApiError(
          'کد امنیتی منقضی شده است. کد جدیدی دریافت شد.',
          404,
          error.cause,
        );
      }
    }
    throw error;
  }
}
