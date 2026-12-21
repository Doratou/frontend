import { apiClient } from '@/lib/api/client';
import { unwrapEnvelope } from '@/lib/api/envelope';
import type { TelegramLinkToken, TelegramStatus } from '../types';
import {
  mapTelegramLinkTokenDto,
  mapTelegramStatusDto,
  telegramLinkTokenDtoSchema,
  telegramStatusDtoSchema,
  telegramUnlinkDtoSchema,
} from './contracts';

export async function getTelegramStatus(
  signal?: AbortSignal,
): Promise<TelegramStatus> {
  const response = await apiClient.get<unknown>('/users/me/telegram', {
    signal,
  });
  return mapTelegramStatusDto(
    unwrapEnvelope(response.data, telegramStatusDtoSchema),
  );
}

export async function createTelegramLinkToken(
  signal?: AbortSignal,
): Promise<TelegramLinkToken> {
  const response = await apiClient.post<unknown>(
    '/users/me/telegram/link-token',
    undefined,
    { signal },
  );
  return mapTelegramLinkTokenDto(
    unwrapEnvelope(response.data, telegramLinkTokenDtoSchema),
  );
}

export async function unlinkTelegramAccount(
  signal?: AbortSignal,
): Promise<boolean> {
  const response = await apiClient.delete<unknown>('/users/me/telegram', {
    signal,
  });
  return unwrapEnvelope(response.data, telegramUnlinkDtoSchema).unlinked;
}
