// Frontend domain types; Bruno DTOs are mapped in api/contracts.ts.
import type {
  AuthTokens,
  SessionUser,
  SystemRole,
  UserStatus,
} from '@/lib/auth-types';

export type { AuthTokens, SessionUser, SystemRole, UserStatus };

export type CodePurpose =
  'login' | 'signup' | 'password-reset' | 'contact-verify';

// Local UI state; Bruno identifies OTP sessions by identifier, not challenge IDs.
export interface OtpChallenge {
  identifier: string;
  purpose: CodePurpose;
  codeLength: number;
  expiresAt: number;
  resendAt: number;
}

// The backend keeps the verified identifier in Redis for 15 minutes.
export interface ResetGrant {
  identifier: string;
  expiresAt: number;
}

export interface CaptchaSolution {
  id: string;
  code: string;
}

export interface RegistrationInput {
  identifier: string;
  password: string;
}

export interface AuthApi {
  signIn: (
    input: { identifier: string; password: string },
    signal?: AbortSignal,
  ) => Promise<SessionUser>;
  signUp: (
    input: RegistrationInput,
    signal?: AbortSignal,
  ) => Promise<SessionUser>;
  requestCode: (
    input: {
      identifier: string;
      purpose: CodePurpose;
      captcha?: CaptchaSolution;
    },
    signal?: AbortSignal,
  ) => Promise<OtpChallenge>;
  verifyCode: (
    input: { identifier: string; code: string },
    signal?: AbortSignal,
  ) => Promise<void>;
  signInWithOtp: (
    input: { identifier: string },
    signal?: AbortSignal,
  ) => Promise<SessionUser>;
  changePassword: (
    input: { oldPassword: string; newPassword: string },
    signal?: AbortSignal,
  ) => Promise<void>;
  resetPassword: (
    input: { identifier: string; password: string; captcha?: CaptchaSolution },
    signal?: AbortSignal,
  ) => Promise<void>;
  logout: (signal?: AbortSignal) => Promise<void>;
}
