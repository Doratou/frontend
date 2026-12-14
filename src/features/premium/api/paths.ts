// Paths are relative to VITE_API_BASE_URL, which already ends with `/api/v1`.
const groupBasePath = (groupId: string) =>
  `/groups/${encodeURIComponent(groupId)}`;

export const groupPlanPath = (groupId: string) =>
  `${groupBasePath(groupId)}/plan`;

export const groupPremiumQuotePath = (groupId: string) =>
  `${groupBasePath(groupId)}/premium/quote`;

export const groupPremiumPurchasesPath = (groupId: string) =>
  `${groupBasePath(groupId)}/premium/purchases`;

export const groupPremiumPaymentsPath = (groupId: string) =>
  `${groupBasePath(groupId)}/premium/payments`;

export const groupPremiumPaymentsSharePath = (groupId: string) =>
  `${groupBasePath(groupId)}/premium/payments/share`;
