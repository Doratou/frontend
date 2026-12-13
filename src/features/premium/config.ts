import type { PremiumTopUpKind } from './types';

export const BYTES_PER_MIB = 1024 * 1024;
export const BASE_STORAGE_MIB = 100;
export const STORAGE_STEP_MIB = 100;
export const INITIAL_FREE_HAMYAR_USES = 4;
export const EXPIRY_WARNING_DAYS = 3;

export const DEFAULT_PLAN_MEMBERS = 10;
export const DEFAULT_PLAN_DAYS = 7;
export const DEFAULT_PLAN_STORAGE_MIB = 500;

export const QUOTE_DEBOUNCE_MS = 250;
export const PAYMENTS_PAGE_SIZE = 50;

export const DEFAULT_TOPUP_AMOUNT: Readonly<Record<PremiumTopUpKind, number>> =
  {
    duration: 4,
    members: 2,
    storage: 100,
    hamyar: 2,
  };
