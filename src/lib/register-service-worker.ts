import { toast } from 'sonner';

const UPDATE_TOAST_ID = 'dorato-pwa-update';

export async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;

  const workers = navigator.serviceWorker;
  let controller = workers.controller;
  let updateRequested = false;

  workers.addEventListener('controllerchange', () => {
    const updated = controller !== null && controller !== workers.controller;
    controller = workers.controller;
    if (updateRequested) {
      window.location.reload();
    } else if (updated) {
      toast.info('نسخهٔ جدید دوراتو آماده است.', {
        id: UPDATE_TOAST_ID,
        duration: Infinity,
        dismissible: true,
        closeButton: true,
        action: {
          label: 'بارگذاری دوباره',
          onClick: () => window.location.reload(),
        },
      });
    }
  });

  const registration = await workers.register('/sw.js', {
    updateViaCache: 'none',
  });

  function offerUpdate() {
    if (!registration.waiting || !controller) return;

    toast.info('نسخهٔ جدید دوراتو آماده است.', {
      id: UPDATE_TOAST_ID,
      duration: Infinity,
      dismissible: true,
      closeButton: true,
      action: {
        label: 'به‌روزرسانی',
        onClick: () => {
          if (!registration.waiting) {
            window.location.reload();
            return;
          }
          updateRequested = true;
          registration.waiting.postMessage('ACTIVATE_UPDATE');
        },
      },
    });
  }

  function watchInstall() {
    registration.installing?.addEventListener('statechange', offerUpdate);
  }

  offerUpdate();
  watchInstall();
  registration.addEventListener('updatefound', watchInstall);
}
