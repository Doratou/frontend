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
