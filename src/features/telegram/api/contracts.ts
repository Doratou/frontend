import { z } from 'zod';
import type { TelegramLinkToken, TelegramStatus } from '../types';

export const telegramStatusDtoSchema = z.object({
  linked: z.boolean(),
  telegram_user_id: z.union([z.number(), z.string()]).nullable().optional(),
  telegram_chat_id: z.union([z.number(), z.string()]).nullable().optional(),
  bot_username: z.string().nullable().optional(),
});

export const telegramLinkTokenDtoSchema = z.object({
  otp_code: z.string().min(1),
  bot_username: z.string().min(1),
  deep_link: z.string().min(1),
  manual_command: z.string().min(1),
  expires_in_seconds: z.number().int().positive(),
  expires_at: z.string().min(1),
});

export const telegramUnlinkDtoSchema = z.object({
  unlinked: z.boolean(),
});

export function mapTelegramStatusDto(
  dto: z.infer<typeof telegramStatusDtoSchema>,
): TelegramStatus {
  return {
    linked: dto.linked,
    telegramUserId:
      dto.telegram_user_id != null ? String(dto.telegram_user_id) : null,
    telegramChatId:
      dto.telegram_chat_id != null ? String(dto.telegram_chat_id) : null,
    botUsername: dto.bot_username?.trim() || null,
  };
}

export function mapTelegramLinkTokenDto(
  dto: z.infer<typeof telegramLinkTokenDtoSchema>,
): TelegramLinkToken {
  return {
    otpCode: dto.otp_code,
    botUsername: dto.bot_username,
    deepLink: dto.deep_link,
    manualCommand: dto.manual_command,
    expiresInSeconds: dto.expires_in_seconds,
    expiresAt: dto.expires_at,
  };
}
