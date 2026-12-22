import type { CardVisibility } from '@/lib/api/user-dto';

export type { CardVisibility };
export type ProfileRole = 'USER' | 'ADMIN';
export type ProfileStatus = 'ACTIVE' | 'INACTIVE';

export interface UserProfile {
  id: string;
  displayName: string;
  role: ProfileRole;
  status: ProfileStatus;
  joinedAtMs: number | null;
  avatarAttachmentId: number | string | null;
  friendCode: string;
  walletBalance: number;
  email: string | null;
  phone: string | null;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  cardNumber: string | null;
  cardVisibility: CardVisibility;
  isTelegramConnected: boolean;
}

export interface ProfileData {
  displayName: string;
  role: ProfileRole;
  joinedAtMs: number | null;
  avatarUrl?: string | null;
  fallbackAvatarUrl?: string | null;
  avatarSeed: string;
  avatarPresetId?: string | null;
  friendCode: string | null;
  walletBalance: number;
  email?: string | null;
  phone?: string | null;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  cardNumber: string | null;
  cardVisibility: CardVisibility;
  passwordLastChangedLabel: string;
  isTelegramConnected: boolean;
}

export interface ProfilePreferences {
  appNotifications: boolean;
  telegramNotifications: boolean;
}

export type ContactDialogField = 'email' | 'phone';

export interface ProfileCompletionSnapshot {
  steps: {
    full_name: boolean;
    profile_photo: boolean;
    verified_email: boolean;
    verified_phone: boolean;
    telegram_connected: boolean;
    card_number?: boolean;
  };
  completed_steps: number;
  total_steps: number;
  progress_percent: number;
  reward_tokens: number;
}
