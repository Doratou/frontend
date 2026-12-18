import { z } from 'zod';
import { baseUserDtoSchema } from '@/lib/api/user-dto';
import type { UserProfile } from '../types';

export const profileUserDtoSchema = baseUserDtoSchema.extend({
  telegram_chat_id: z.union([z.number(), z.string()]).nullable().optional(),
  telegram_user_id: z.union([z.number(), z.string()]).nullable().optional(),
});

export type ProfileUserDto = z.infer<typeof profileUserDtoSchema>;

export const deleteAccountDtoSchema = z.object({
  message: z.string().optional(),
});

export function mapUserDtoToProfile(dto: ProfileUserDto): UserProfile {
  const parsedJoinedAt = dto.created_at ? Date.parse(dto.created_at) : NaN;
  return {
    id: String(dto.id),
    displayName: dto.name?.trim() || '',
    role: dto.system_role,
    status: dto.status ?? 'ACTIVE',
    joinedAtMs: Number.isFinite(parsedJoinedAt) ? parsedJoinedAt : null,
    avatarAttachmentId: dto.avatar_attachment_id ?? null,
    friendCode: dto.friend_code?.trim() || '',
    walletBalance: typeof dto.wallet === 'number' ? dto.wallet : 0,
    email: dto.email?.trim() || null,
    phone: dto.phone?.trim() || null,
    isEmailVerified: Boolean(dto.is_email_verified),
    isPhoneVerified: Boolean(dto.is_phone_verified),
    cardNumber: dto.card_number?.trim() || null,
    cardVisibility: dto.card_visibility ?? 'PRIVATE',
    isTelegramConnected: Boolean(dto.telegram_chat_id || dto.telegram_user_id),
  };
}
