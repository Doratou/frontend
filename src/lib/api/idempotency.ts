/**
 * Generates an ASCII Idempotency-Key (1..128 visible non-space chars)
 * for payment and purchase endpoints.
 */
export function createIdempotencyKey(prefix = 'req'): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}
