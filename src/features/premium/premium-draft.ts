import type { PremiumTopUpKind } from './types';

export interface PremiumPlanDraft {
  memberLimit: number;
  extraDays: number;
  extraStorageMib: number;
}

export interface PremiumTopUpDraft {
  kind: PremiumTopUpKind;
  amount: number;
}

const PLAN_DRAFT_PREFIX = 'dorato:premium-plan-draft:';
const TOPUP_DRAFT_PREFIX = 'dorato:premium-topup-draft:';

function safeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

export function loadPremiumPlanDraft(groupId: string): PremiumPlanDraft | null {
  const storage = safeStorage();
  if (!storage || !groupId) return null;
  try {
    const raw = storage.getItem(`${PLAN_DRAFT_PREFIX}${groupId}`);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'memberLimit' in parsed &&
      'extraDays' in parsed &&
      'extraStorageMib' in parsed &&
      typeof parsed.memberLimit === 'number' &&
      typeof parsed.extraDays === 'number' &&
      typeof parsed.extraStorageMib === 'number'
    ) {
      return {
        memberLimit: parsed.memberLimit,
        extraDays: parsed.extraDays,
        extraStorageMib: parsed.extraStorageMib,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function savePremiumPlanDraft(
  groupId: string,
  draft: PremiumPlanDraft,
): void {
  const storage = safeStorage();
  if (!storage || !groupId) return;
  try {
    storage.setItem(`${PLAN_DRAFT_PREFIX}${groupId}`, JSON.stringify(draft));
  } catch {
    // Ignore quota/private-mode storage errors.
  }
}

export function clearPremiumPlanDraft(groupId: string): void {
  const storage = safeStorage();
  if (!storage || !groupId) return;
  try {
    storage.removeItem(`${PLAN_DRAFT_PREFIX}${groupId}`);
  } catch {
    // Ignore storage errors.
  }
}

export function loadPremiumTopUpDraft(
  groupId: string,
): PremiumTopUpDraft | null {
  const storage = safeStorage();
  if (!storage || !groupId) return null;
  try {
    const raw = storage.getItem(`${TOPUP_DRAFT_PREFIX}${groupId}`);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'kind' in parsed &&
      'amount' in parsed &&
      (parsed.kind === 'duration' ||
        parsed.kind === 'members' ||
        parsed.kind === 'storage' ||
        parsed.kind === 'hamyar') &&
      typeof parsed.amount === 'number' &&
      parsed.amount > 0
    ) {
      return { kind: parsed.kind, amount: parsed.amount };
    }
    return null;
  } catch {
    return null;
  }
}

export function savePremiumTopUpDraft(
  groupId: string,
  draft: PremiumTopUpDraft,
): void {
  const storage = safeStorage();
  if (!storage || !groupId) return;
  try {
    storage.setItem(`${TOPUP_DRAFT_PREFIX}${groupId}`, JSON.stringify(draft));
  } catch {
    // Ignore storage errors.
  }
}

export function clearPremiumTopUpDraft(groupId: string): void {
  const storage = safeStorage();
  if (!storage || !groupId) return;
  try {
    storage.removeItem(`${TOPUP_DRAFT_PREFIX}${groupId}`);
  } catch {
    // Ignore storage errors.
  }
}
