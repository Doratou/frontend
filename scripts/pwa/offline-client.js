/* global OFFLINE_SETTINGS, document, window, location */

const panel = document.getElementById('saved-checklists');
const profile = document.getElementById('offline-profile');
const profileAvatar = document.getElementById('profile-avatar');
const profileName = document.getElementById('profile-name');
const friendCode = document.getElementById('profile-friend-code');
const profileCode = document.getElementById('profile-code');
const copyStatus = document.getElementById('profile-copy-status');
const profilePath = /^\/home\/profile\/?$/.test(location.pathname);
let expiryTimer;
const dateFormat = new Intl.DateTimeFormat('fa-IR', {
  dateStyle: 'short',
  timeStyle: 'short',
});

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function readSession() {
  try {
    const session = JSON.parse(
      localStorage.getItem(OFFLINE_SETTINGS.authKey) ?? 'null',
    )?.state;
    const expiresAt = session?.tokens?.refreshTokenExpiresAt;
    if (
      session?.status === 'authenticated' &&
      session.user?.id &&
      Number.isFinite(expiresAt) &&
      expiresAt > Date.now()
    ) {
      return session;
    }
  } catch {
    // The offline page is also available when storage cannot be read.
  }
  return null;
}

function renderProfile(session) {
  const user = session?.user;
  const name =
    typeof user?.displayName === 'string' ? user.displayName.trim() : '';
  const code =
    typeof user?.friendCode === 'string' ? user.friendCode.trim() : '';
  profile.hidden = !user;
  profileName.textContent = user ? name || 'کاربر دوراتو' : '';
  profileAvatar.textContent = user ? Array.from(name)[0] || 'د' : '';
  profileCode.textContent = code;
  friendCode.hidden = !code;
  copyStatus.textContent = '';
}

function renderChecklists(session) {
  panel.hidden = true;
  panel.replaceChildren();

  try {
    const now = Date.now();
    if (!session) {
      localStorage.removeItem(OFFLINE_SETTINGS.checklistKey);
      return;
    }

    const cached = JSON.parse(
      localStorage.getItem(OFFLINE_SETTINGS.checklistKey) ?? 'null',
    );
    if (cached && cached.ownerId !== session.user.id) {
      localStorage.removeItem(OFFLINE_SETTINGS.checklistKey);
      return;
    }

    const groups = (cached?.groups ?? []).filter(
      (group) =>
        typeof group?.savedAt === 'number' &&
        group.savedAt <= now &&
        group.savedAt > now - OFFLINE_SETTINGS.maxAgeMs &&
        Array.isArray(group.items),
    );
    if (cached && groups.length !== cached.groups.length) {
      localStorage.setItem(
        OFFLINE_SETTINGS.checklistKey,
        JSON.stringify({ ownerId: cached.ownerId, groups }),
      );
    }

    const groupOnPage = /^\/group\/([^/]+)\/checklist\/?$/.exec(
      location.pathname,
    )?.[1];
    const section = element('details', '');
    section.open = Boolean(groupOnPage && groups.length);
    section.append(
      element('summary', 'چک‌لیست‌های ذخیره‌شده'),
      element(
        'p',
        'نسخهٔ آفلاین فقط‌خواندنی است. تغییرات جدید اکیپ پس از اتصال دیده می‌شوند.',
        'muted',
      ),
    );
    if (!groups.length) {
      section.append(
        element(
          'p',
          'برای ذخیرهٔ چک‌لیست یک اکیپ، یک بار آن را آنلاین باز کنید.',
        ),
      );
    }

    for (const group of groups) {
      const list = element('details', '');
      list.open = groupOnPage === encodeURIComponent(group.groupId);
      list.append(
        element('summary', group.title || 'چک‌لیست اکیپ'),
        element(
          'p',
          'آخرین دریافت: ' + dateFormat.format(group.savedAt),
          'muted',
        ),
      );
      const rows = element('ul', '');
      for (const item of group.items) {
        const row = element('li', item.title);
        row.append(
          element('span', OFFLINE_SETTINGS.states[item.state] ?? '', 'muted'),
        );
        rows.append(row);
      }
      list.append(
        group.items.length
          ? rows
          : element('p', 'چک‌لیست در زمان ذخیره خالی بود.'),
      );
      if (group.truncated)
        list.append(
          element('p', 'برای دیدن همهٔ موارد به اینترنت وصل شوید.', 'muted'),
        );
      section.append(list);
    }
    panel.append(section);
    panel.hidden = false;
  } catch {
    // The public offline page still works when local storage is unavailable.
  }
}

function renderOfflinePage() {
  window.clearTimeout(expiryTimer);
  const session = readSession();
  renderProfile(session);
  renderChecklists(session);
  if (session) {
    expiryTimer = window.setTimeout(
      renderOfflinePage,
      Math.min(
        2_147_483_647,
        Math.max(0, session.tokens.refreshTokenExpiresAt - Date.now()),
      ),
    );
  }
}

document.getElementById('profile-copy').addEventListener('click', async () => {
  const session = readSession();
  const code = profileCode.textContent;
  const savedCode = session?.user.friendCode;
  if (!code || typeof savedCode !== 'string' || savedCode.trim() !== code) {
    renderOfflinePage();
    return;
  }
  let message;
  try {
    await navigator.clipboard.writeText(code);
    message = 'کد دوستی کپی شد.';
  } catch {
    message = 'کپی انجام نشد. می‌توانید کد را انتخاب و کپی کنید.';
  }
  if (
    session.user.id === readSession()?.user.id &&
    profileCode.textContent === code
  ) {
    copyStatus.textContent = message;
  }
});

document
  .getElementById('retry')
  .addEventListener('click', () => location.reload());
profile.open = profilePath;
window.addEventListener('storage', (event) => {
  if (
    event.key === null ||
    [OFFLINE_SETTINGS.authKey, OFFLINE_SETTINGS.checklistKey].includes(
      event.key,
    )
  ) {
    renderOfflinePage();
  }
});
window.addEventListener('pageshow', renderOfflinePage);
renderOfflinePage();
