import type { CardVisibility } from '@/lib/api/user-dto';

export type SystemRole = 'USER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'INACTIVE';

export interface SessionUser {
  id: string;
  displayName: string;
  systemRole: SystemRole;
  status: UserStatus;
  email?: string | null;
  phone?: string | null;
  friendCode?: string | null;
  cardNumber?: string | null;
  cardVisibility?: CardVisibility;
  avatarAttachmentId?: number | string | null;
  wallet?: number;
}

export interface AuthTokens {
  accessToken: string;
  accessTokenExpiresAt: number;
  refreshToken: string;
  refreshTokenExpiresAt: number;
}
