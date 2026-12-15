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

function getSessionStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

function readSessionJson(key: string): unknown {
  const storage = getSessionStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

function writeSessionJson(key: string, value: unknown): void {
  const storage = getSessionStorage();
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota/private-mode storage errors.
  }
}

function removeSessionKey(key: string): void {
  const storage = getSessionStorage();
  if (!storage) return;
  try {
    storage.removeItem(key);
  } catch {
    // Ignore storage errors.
  }
}

export function loadPremiumPlanDraft(groupId: string): PremiumPlanDraft | null {
  if (!groupId) return null;
  const parsed = readSessionJson(`${PLAN_DRAFT_PREFIX}${groupId}`);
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
}

export function savePremiumPlanDraft(
  groupId: string,
  draft: PremiumPlanDraft,
): void {
  if (!groupId) return;
  writeSessionJson(`${PLAN_DRAFT_PREFIX}${groupId}`, draft);
}

export function clearPremiumPlanDraft(groupId: string): void {
  if (!groupId) return;
  removeSessionKey(`${PLAN_DRAFT_PREFIX}${groupId}`);
}

export function loadPremiumTopUpDraft(
  groupId: string,
): PremiumTopUpDraft | null {
  if (!groupId) return null;
  const parsed = readSessionJson(`${TOPUP_DRAFT_PREFIX}${groupId}`);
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
}

export function savePremiumTopUpDraft(
  groupId: string,
  draft: PremiumTopUpDraft,
): void {
  if (!groupId) return;
  writeSessionJson(`${TOPUP_DRAFT_PREFIX}${groupId}`, draft);
}

export function clearPremiumTopUpDraft(groupId: string): void {
  if (!groupId) return;
  removeSessionKey(`${TOPUP_DRAFT_PREFIX}${groupId}`);
}
