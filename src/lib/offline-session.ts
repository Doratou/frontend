import settings from './offline-settings.json';

export interface OfflineSession {
  id: string;
  displayName: string;
  friendCode: string;
  role: 'USER' | 'ADMIN';
  expiresAt: number;
}

export function readOfflineSession(): OfflineSession | null {
  try {
    const raw = localStorage.getItem(settings.authKey);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    const state = (parsed as { state?: unknown }).state;
    if (!state || typeof state !== 'object') return null;

    const { status, systemRole, user, tokens } = state as {
      status?: unknown;
      systemRole?: unknown;
      user?: unknown;
      tokens?: unknown;
    };
    const expiresAt =
      tokens && typeof tokens === 'object'
        ? (tokens as { refreshTokenExpiresAt?: unknown }).refreshTokenExpiresAt
        : undefined;

    if (
      status !== 'authenticated' ||
      !user ||
      typeof user !== 'object' ||
      typeof expiresAt !== 'number' ||
      !Number.isFinite(expiresAt) ||
      expiresAt <= Date.now()
    ) {
      return null;
    }

    const {
      id,
      displayName,
      friendCode,
      systemRole: userRole,
    } = user as {
      id?: unknown;
      displayName?: unknown;
      friendCode?: unknown;
      systemRole?: unknown;
    };
    if (typeof id !== 'string' || !id) return null;

    const rawRole = typeof userRole === 'string' ? userRole : systemRole;
    return {
      id,
      displayName: typeof displayName === 'string' ? displayName.trim() : '',
      friendCode: typeof friendCode === 'string' ? friendCode.trim() : '',
      role: rawRole === 'ADMIN' ? 'ADMIN' : 'USER',
      expiresAt,
    };
  } catch {
    return null;
  }
}

export function getAuthenticatedOwnerId(): string | undefined {
  return readOfflineSession()?.id;
}

export function subscribeOfflineSession(onChange: () => void) {
  let timer: number | undefined;
  function update() {
    window.clearTimeout(timer);
    const session = readOfflineSession();
    if (session) {
      timer = window.setTimeout(
        update,
        Math.min(2_147_483_647, Math.max(0, session.expiresAt - Date.now())),
      );
    }
    onChange();
  }

  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === settings.authKey) update();
  }

  window.addEventListener('storage', onStorage);
  window.addEventListener('pageshow', update);
  document.addEventListener('visibilitychange', update);
  update();
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('pageshow', update);
    document.removeEventListener('visibilitychange', update);
  };
}
