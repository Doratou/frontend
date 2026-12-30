/* global OFFLINE_SETTINGS, SHARE_INBOX, partitionOfflineChecklist, document, window, location */

const panel = document.getElementById('saved-checklists');
const profile = document.getElementById('offline-profile');
const profilePath = /^\/home\/profile\/?$/.test(location.pathname);
const groupsPath = /^\/home\/groups\/?$/.test(location.pathname);
const checklistGroup = /^\/group\/([^/]+)\/checklist\/?$/.exec(
  location.pathname,
)?.[1];
const profileAvatar = document.getElementById('profile-avatar');
const profileName = document.getElementById('profile-name');
const profileRoleText = document.getElementById('profile-role-text');
const friendCode = document.getElementById('profile-friend-code');
const profileCode = document.getElementById('profile-code');
const copyBtn = document.getElementById('profile-copy');
const shareBtn = document.getElementById('profile-share');
const copyIcon = document.getElementById('profile-copy-icon');
const copyStatus = document.getElementById('profile-copy-status');
let expiryTimer;
let copyTimer;
const dateFormat = new Intl.DateTimeFormat('fa-IR', {
  dateStyle: 'short',
  timeStyle: 'short',
});
const numFormat = new Intl.NumberFormat('fa-IR');

const COPY_SVG =
  '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>';
const CHECK_SVG = '<path d="M20 6 9 17l-5-5"/>';
const CHEVRON_SVG = '<path d="m6 9 6 6 6-6"/>';
const LIST_SVG =
  '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>';

function svgIcon(inner, className) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  node.setAttribute('viewBox', '0 0 24 24');
  node.setAttribute('fill', 'none');
  node.setAttribute('stroke', 'currentColor');
  node.setAttribute('stroke-width', '2');
  node.setAttribute('stroke-linecap', 'round');
  node.setAttribute('stroke-linejoin', 'round');
  node.setAttribute('aria-hidden', 'true');
  if (className) node.setAttribute('class', className);
  node.innerHTML = inner;
  return node;
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined && text !== null) node.textContent = text;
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

function readCachedAvatar(ownerId) {
  try {
    const cached = JSON.parse(
      localStorage.getItem(OFFLINE_SETTINGS.avatarKey) ?? 'null',
    );
    if (
      cached &&
      cached.ownerId === ownerId &&
      typeof cached.dataUrl === 'string' &&
      /^data:image\/(?:webp|jpeg|png);base64,/i.test(cached.dataUrl)
    ) {
      return cached.dataUrl;
    }
  } catch {
    // Ignore storage errors.
  }
  return null;
}

function renderProfile(session) {
  const user = profilePath ? session?.user : undefined;
  const name =
    typeof user?.displayName === 'string' ? user.displayName.trim() : '';
  const code =
    typeof user?.friendCode === 'string' ? user.friendCode.trim() : '';
  const rawRole =
    typeof user?.systemRole === 'string'
      ? user.systemRole
      : session?.systemRole;
  const avatarDataUrl = user ? readCachedAvatar(user.id) : null;

  profile.hidden = !user;
  profileName.textContent = user ? name || 'کاربر دوراتو' : '';
  profileAvatar.replaceChildren();
  if (user) {
    if (avatarDataUrl) {
      const img = document.createElement('img');
      img.src = avatarDataUrl;
      img.alt = '';
      profileAvatar.append(img);
    } else {
      profileAvatar.textContent = Array.from(name)[0] || 'د';
    }
  }
  profileRoleText.textContent = rawRole === 'ADMIN' ? 'ادمین' : 'کاربر';
  profileCode.textContent = code;
  friendCode.hidden = !code;
  copyStatus.textContent = '';
  copyBtn.classList.remove('copied');
  copyIcon.innerHTML = COPY_SVG;
  if (shareBtn) {
    shareBtn.hidden = !code || typeof navigator.share !== 'function';
  }
}

function buildItemList(items, variant, avatarDataUrl, initial) {
  const rows = element('ul', '', 'items');
  for (const item of items) {
    const state = item.state;
    const isDone = state === 'done';
    const rowClass =
      variant === 'mine-claimed'
        ? 'item-row mine'
        : variant === 'personal'
          ? 'item-row personal'
          : isDone
            ? 'item-row done'
            : 'item-row';
    const row = element('li', '', rowClass);

    const left = element('div', '', 'item-left');
    let circleClass = 'item-circle';
    let showCheck = false;
    if (variant === 'mine-claimed' || isDone) {
      circleClass = 'item-circle checked';
      showCheck = true;
    } else if (variant === 'other' && state === 'claimed') {
      circleClass = 'item-circle neutral';
      showCheck = true;
    } else if (variant === 'other') {
      circleClass = 'item-circle neutral';
    }
    const circle = element('span', '', circleClass);
    if (showCheck) circle.append(svgIcon(CHECK_SVG));
    left.append(circle, element('bdi', item.title, 'item-title'));
    row.append(left);

    if (variant === 'mine-claimed') {
      const chip = element('span', '', 'you-chip');
      chip.append(element('span', 'شما'));
      if (avatarDataUrl) {
        const img = document.createElement('img');
        img.src = avatarDataUrl;
        img.alt = '';
        img.className = 'you-avatar';
        chip.append(img);
      } else {
        chip.append(element('span', initial, 'you-avatar'));
      }
      row.append(chip);
    } else if (variant === 'other') {
      const chipClass = isDone
        ? 'state-chip done'
        : state === 'claimed'
          ? 'state-chip claimed'
          : 'state-chip';
      row.append(
        element('span', OFFLINE_SETTINGS.states[state] ?? '', chipClass),
      );
    }

    rows.append(row);
  }
  return rows;
}

function renderChecklists(session) {
  panel.hidden = true;
  panel.replaceChildren();

  try {
    const now = Date.now();
    if (!session) {
      localStorage.removeItem(OFFLINE_SETTINGS.checklistKey);
      localStorage.removeItem(OFFLINE_SETTINGS.avatarKey);
      return;
    }

    const avatarDataUrl = readCachedAvatar(session.user.id);
    const userInitial =
      Array.from(
        typeof session.user.displayName === 'string'
          ? session.user.displayName.trim()
          : '',
      )[0] || 'د';

    const cached = JSON.parse(
      localStorage.getItem(OFFLINE_SETTINGS.checklistKey) ?? 'null',
    );
    if (cached && cached.ownerId !== session.user.id) {
      localStorage.removeItem(OFFLINE_SETTINGS.checklistKey);
      return;
    }

    const savedGroups = (cached?.groups ?? []).filter(
      (group) =>
        typeof group?.savedAt === 'number' &&
        group.savedAt <= now &&
        group.savedAt > now - OFFLINE_SETTINGS.maxAgeMs &&
        Array.isArray(group.items),
    );
    if (cached && savedGroups.length !== cached.groups.length) {
      localStorage.setItem(
        OFFLINE_SETTINGS.checklistKey,
        JSON.stringify({ ownerId: cached.ownerId, groups: savedGroups }),
      );
    }

    if (!groupsPath && !checklistGroup) return;
    const groups = checklistGroup
      ? savedGroups.filter(
          (group) => encodeURIComponent(group.groupId) === checklistGroup,
        )
      : savedGroups;

    const heading = element('div', '', 'section-heading');
    const headingLeft = element('div', '', 'section-heading-left');
    const badge = element('span', '', 'section-badge');
    badge.append(svgIcon(LIST_SVG));
    headingLeft.append(badge, element('span', 'چک‌لیست‌های ذخیره‌شده'));
    heading.append(
      headingLeft,
      element('span', numFormat.format(groups.length) + ' اکیپ', 'count-pill'),
    );
    panel.append(
      heading,
      element(
        'p',
        'نسخهٔ آفلاین فقط‌خواندنی است. موارد برداشته‌شده توسط شما در اولویت نمایش داده می‌شوند.',
        'muted',
      ),
    );

    if (!groups.length) {
      panel.append(
        element(
          'div',
          'برای ذخیرهٔ چک‌لیست یک اکیپ، یک بار آن را آنلاین باز کنید.',
          'empty-box',
        ),
      );
      panel.hidden = false;
      return;
    }

    const listWrap = element('div', '', 'group-list');
    for (let i = 0; i < groups.length; i += 1) {
      const group = groups[i];
      const {
        hasOwnership,
        claimed: myClaimed,
        personal: myPersonal,
        others,
      } = partitionOfflineChecklist(group.items);

      const card = element('details', '', 'group-card');
      card.open = i === 0;

      const summary = element('summary');
      summary.append(element('bdi', group.title || 'چک‌لیست اکیپ'));
      const meta = element('span', '', 'group-meta');
      if (hasOwnership && myClaimed.length + myPersonal.length > 0) {
        meta.append(
          element(
            'span',
            numFormat.format(myClaimed.length + myPersonal.length) + ' مورد من',
            'count-pill mine',
          ),
        );
      } else {
        meta.append(
          element(
            'span',
            numFormat.format(group.items.length) + ' مورد',
            'count-pill',
          ),
        );
      }
      meta.append(svgIcon(CHEVRON_SVG, 'chevron'));
      summary.append(meta);
      card.append(summary);

      card.append(
        element(
          'p',
          'آخرین دریافت: ' + dateFormat.format(group.savedAt),
          'group-time',
        ),
      );

      if (!group.items.length) {
        card.append(
          element('div', 'چک‌لیست در زمان ذخیره خالی بود.', 'empty-box'),
        );
      } else {
        if (myClaimed.length) {
          const block = element('div', '', 'sub-block claimed-card');
          const head = element('div', '', 'sub-head');
          head.append(
            element('span', '', 'sub-dot teal'),
            element('span', 'برداشته‌شده'),
            element(
              'span',
              '✓ ' + numFormat.format(myClaimed.length) + ' آیتم',
              'count-pill mine',
            ),
          );
          block.append(
            head,
            buildItemList(
              myClaimed,
              'mine-claimed',
              avatarDataUrl,
              userInitial,
            ),
          );
          card.append(block);
        }

        if (myPersonal.length) {
          const doneCount = myPersonal.filter(
            (item) => item.state === 'done',
          ).length;
          const block = element('div', '', 'sub-block');
          const head = element('div', '', 'sub-head');
          head.append(
            element('span', '', 'sub-dot'),
            element('span', 'لوازم شخصی'),
            element(
              'span',
              numFormat.format(myPersonal.length) +
                ' آیتم • ' +
                numFormat.format(doneCount) +
                ' تکمیل',
              'count-pill',
            ),
          );
          block.append(
            head,
            element(
              'p',
              'یادآوری برای وسایلی که هر نفر باید خودش همراه بیاورد.',
              'sub-subtitle',
            ),
            buildItemList(myPersonal, 'personal', avatarDataUrl, userInitial),
          );
          card.append(block);
        }

        if (others.length) {
          if (hasOwnership && myClaimed.length + myPersonal.length > 0) {
            const sub = element('details', '', 'sub-block sub-details');
            const subSum = element('summary');
            subSum.append(
              element(
                'span',
                'سایر موارد اکیپ (' + numFormat.format(others.length) + ')',
              ),
              svgIcon(CHEVRON_SVG, 'chevron'),
            );
            sub.append(
              subSum,
              buildItemList(others, 'other', avatarDataUrl, userInitial),
            );
            card.append(sub);
          } else {
            card.append(
              buildItemList(others, 'other', avatarDataUrl, userInitial),
            );
          }
        }
      }

      if (group.truncated) {
        card.append(
          element('p', 'برای دیدن همهٔ موارد به اینترنت وصل شوید.', 'muted'),
        );
      }

      listWrap.append(card);
    }

    panel.append(listWrap);
    panel.hidden = false;
  } catch {
    // The public offline page still works when local storage is unavailable.
  }
}

function renderOfflinePage() {
  window.clearTimeout(expiryTimer);
  const session = readSession();
  try {
    SHARE_INBOX.updateScope(
      localStorage,
      session?.user.id ?? null,
      session?.tokens.refreshTokenExpiresAt ?? null,
    );
    void SHARE_INBOX.syncScope(localStorage).catch(() => {});
  } catch {
    // Sharing requires local storage.
  }
  try {
    const avatar = JSON.parse(
      localStorage.getItem(OFFLINE_SETTINGS.avatarKey) ?? 'null',
    );
    if (avatar && (!session || avatar.ownerId !== session.user.id)) {
      localStorage.removeItem(OFFLINE_SETTINGS.avatarKey);
    }
  } catch {
    // The local avatar is optional.
  }
  renderProfile(session);
  renderChecklists(session);
  document.body.classList.toggle(
    'has-offline-data',
    !profile.hidden || !panel.hidden,
  );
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

copyBtn.addEventListener('click', async () => {
  const session = readSession();
  const code = profileCode.textContent;
  const savedCode = session?.user.friendCode;
  if (!code || typeof savedCode !== 'string' || savedCode.trim() !== code) {
    renderOfflinePage();
    return;
  }
  let ok;
  try {
    await navigator.clipboard.writeText(code);
    ok = true;
  } catch {
    ok = false;
  }
  if (
    session.user.id === readSession()?.user.id &&
    profileCode.textContent === code
  ) {
    copyStatus.textContent = ok
      ? 'کد دوستی کپی شد.'
      : 'کپی انجام نشد. می‌توانید کد را انتخاب و کپی کنید.';
    window.clearTimeout(copyTimer);
    if (ok) {
      copyBtn.classList.add('copied');
      copyIcon.innerHTML = CHECK_SVG;
      copyTimer = window.setTimeout(() => {
        copyBtn.classList.remove('copied');
        copyIcon.innerHTML = COPY_SVG;
      }, 2000);
    }
  }
});

document
  .getElementById('retry')
  .addEventListener('click', () => location.reload());
if (shareBtn) {
  shareBtn.addEventListener('click', async () => {
    const session = readSession();
    const code = profileCode.textContent;
    const savedCode = session?.user.friendCode;
    if (!code || typeof savedCode !== 'string' || savedCode.trim() !== code) {
      renderOfflinePage();
      return;
    }
    try {
      await navigator.share({
        title: 'کد دوستی دوراتو',
        text: 'کد دوستی من در دوراتو: ' + code,
      });
    } catch {
      // User dismissed share sheet or share unavailable.
    }
  });
}
window.addEventListener('storage', (event) => {
  if (
    event.key === null ||
    [
      OFFLINE_SETTINGS.authKey,
      OFFLINE_SETTINGS.checklistKey,
      OFFLINE_SETTINGS.avatarKey,
    ].includes(event.key)
  ) {
    renderOfflinePage();
  }
});
window.addEventListener('pageshow', renderOfflinePage);
renderOfflinePage();
