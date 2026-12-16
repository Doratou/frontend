/**
 * Restricts external media/link URLs to safe web schemes (http, https, blob) or
 * single-leading-slash relative paths, rejecting javascript:, data:, and protocol-relative URLs.
 */
export function sanitizeExternalUrl(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'blob:'
    ) {
      return parsed.href;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

/**
 * Returns true for cluster-internal / private service hostnames (such as
 * Kubernetes `*.svc.cluster.local` or internal single-label service names) that
 * cannot be resolved by a user's browser.
 */
export function isUnreachableInternalUrl(raw?: string | null): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith('/') || trimmed.startsWith('blob:')) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host.endsWith('.cluster.local') ||
      host.endsWith('.svc') ||
      host.endsWith('.internal') ||
      host.endsWith('.local')
    ) {
      return true;
    }
    if (!host.includes('.') && host !== 'localhost' && host !== '127.0.0.1') {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
