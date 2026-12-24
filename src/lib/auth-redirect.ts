const POST_AUTH_REDIRECT_KEY = 'dorato:post-auth-redirect';

function sanitizeRedirectPath(path: string | null): string | null {
  if (!path) return null;
  if (!path.startsWith('/') || path.startsWith('//')) return null;
  return path;
}

export function savePostAuthRedirect(path: string): void {
  const safePath = sanitizeRedirectPath(path);
  if (!safePath || typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(POST_AUTH_REDIRECT_KEY, safePath);
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function peekPostAuthRedirect(fallback = '/home'): string {
  if (typeof window === 'undefined') return fallback;
  try {
    return (
      sanitizeRedirectPath(
        window.sessionStorage.getItem(POST_AUTH_REDIRECT_KEY),
      ) ?? fallback
    );
  } catch {
    return fallback;
  }
}

export function consumePostAuthRedirect(fallback = '/home'): string {
  if (typeof window === 'undefined') return fallback;
  try {
    const value = window.sessionStorage.getItem(POST_AUTH_REDIRECT_KEY);
    window.sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY);
    return sanitizeRedirectPath(value) ?? fallback;
  } catch {
    return fallback;
  }
}
