interface InstallPrompt extends Event {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type InstallOption = 'browser' | 'ios' | null;

let installPrompt: InstallPrompt | null = null;
let installed = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function watchPwaInstall() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event as InstallPrompt;
    notifyListeners();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    installPrompt = null;
    notifyListeners();
  });
  window
    .matchMedia('(display-mode: standalone)')
    .addEventListener('change', notifyListeners);
}

export function subscribeToPwaInstall(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPwaInstallOption(): InstallOption {
  const browser = window.navigator as Navigator & { standalone?: boolean };
  if (
    installed ||
    browser.standalone ||
    window.matchMedia('(display-mode: standalone)').matches
  ) {
    return null;
  }

  if (installPrompt) return 'browser';

  const isIos =
    /iPhone|iPad|iPod/.test(browser.userAgent) ||
    (browser.platform === 'MacIntel' && browser.maxTouchPoints > 1);
  return isIos ? 'ios' : null;
}

export async function promptPwaInstall() {
  const prompt = installPrompt;
  if (!prompt) return;
  installPrompt = null;
  notifyListeners();

  const { outcome } = await prompt.prompt();
  if (outcome === 'accepted') {
    installed = true;
    notifyListeners();
  }
}
