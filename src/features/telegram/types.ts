export interface TelegramStatus {
  linked: boolean;
  telegramUserId: string | null;
  telegramChatId: string | null;
  botUsername: string | null;
}

export interface TelegramLinkToken {
  otpCode: string;
  botUsername: string;
  deepLink: string;
  manualCommand: string;
  expiresInSeconds: number;
  expiresAt: string;
}
