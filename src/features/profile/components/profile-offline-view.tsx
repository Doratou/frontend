import { useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import offlineSettings from '@/lib/offline-settings.json';
import { copyToClipboard } from '@/utils/clipboard';

interface OfflineProfile {
  id: string;
  displayName: string;
  friendCode: string;
}

function readSession(): { profile: OfflineProfile; expiresAt: number } | null {
  try {
    const stored = JSON.parse(
      localStorage.getItem(offlineSettings.authKey) ?? 'null',
    ) as {
      state?: {
        status?: string;
        user?: { id?: string; displayName?: unknown; friendCode?: unknown };
        tokens?: { refreshTokenExpiresAt?: number };
      };
    } | null;
    const session = stored?.state;
    const expiresAt = session?.tokens?.refreshTokenExpiresAt ?? 0;
    if (
      session?.status !== 'authenticated' ||
      !session.user?.id ||
      !Number.isFinite(expiresAt) ||
      expiresAt <= Date.now()
    ) {
      return null;
    }
    const { id, displayName, friendCode } = session.user;
    return {
      expiresAt,
      profile: {
        id,
        displayName: typeof displayName === 'string' ? displayName.trim() : '',
        friendCode: typeof friendCode === 'string' ? friendCode.trim() : '',
      },
    };
  } catch {
    return null;
  }
}

function getSnapshot() {
  const session = readSession();
  return session ? JSON.stringify(session.profile) : null;
}

function subscribe(onChange: () => void) {
  let timer: number | undefined;
  function update() {
    window.clearTimeout(timer);
    const session = readSession();
    if (session) {
      timer = window.setTimeout(
        update,
        Math.min(2_147_483_647, Math.max(0, session.expiresAt - Date.now())),
      );
    }
    onChange();
  }

  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === offlineSettings.authKey) update();
  }

  window.addEventListener('storage', onStorage);
  window.addEventListener('pageshow', update);
  update();
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('pageshow', update);
  };
}

function ProfileIdentity({ profile }: { profile: OfflineProfile }) {
  const [copyStatus, setCopyStatus] = useState('');

  async function copyCode() {
    const session = readSession();
    if (
      session?.profile.id !== profile.id ||
      session.profile.friendCode !== profile.friendCode
    ) {
      return;
    }
    const copied = await copyToClipboard(profile.friendCode);
    setCopyStatus(
      copied
        ? 'کد دوستی کپی شد.'
        : 'کپی انجام نشد. می‌توانید کد را انتخاب و کپی کنید.',
    );
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-10 font-bold text-primary-80"
        >
          {Array.from(profile.displayName)[0] || 'د'}
        </span>
        <strong dir="auto" className="wrap-anywhere">
          {profile.displayName || 'کاربر دوراتو'}
        </strong>
      </div>
      {profile.friendCode && (
        <div className="flex flex-wrap items-center gap-2">
          <span>کد دوستی</span>
          <bdi className="wrap-anywhere">{profile.friendCode}</bdi>
          <Button variant="outline" onClick={() => void copyCode()}>
            کپی کد
          </Button>
        </div>
      )}
      <p role="status" className="text-sm">
        {copyStatus}
      </p>
    </>
  );
}

export function ProfileOfflineView() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const profile = snapshot ? (JSON.parse(snapshot) as OfflineProfile) : null;

  return (
    <section className="grid gap-3 rounded-2xl border border-primary-20 bg-white p-4">
      <h1 className="text-primary-90 text-lg font-bold">پروفایل من</h1>
      <p className="text-sm text-primary-80">
        {profile
          ? 'برای تغییر اطلاعات به اینترنت وصل شوید.'
          : 'برای دیدن پروفایل، به اینترنت وصل شوید و دوباره وارد شوید.'}
      </p>
      {profile && <ProfileIdentity key={profile.id} profile={profile} />}
    </section>
  );
}
