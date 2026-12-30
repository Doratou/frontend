const key = 'dorato:haptic';
export function vibrationEnabled() {
  try {
    return localStorage.getItem(key) !== 'off';
  } catch {
    return false;
  }
}
export function subscribeVibration(update: () => void) {
  function onStorage(event: StorageEvent) {
    if (!event.key || event.key === key) update();
  }
  window.addEventListener('storage', onStorage);
  window.addEventListener('dorato-vibration', update);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('dorato-vibration', update);
  };
}
export function saveVibration(enabled: boolean) {
  localStorage.setItem(key, enabled ? 'on' : 'off');
  window.dispatchEvent(new Event('dorato-vibration'));
}
export function vibrate(pattern: number | number[] = 12) {
  if (
    typeof navigator.vibrate !== 'function' ||
    document.hidden ||
    !vibrationEnabled()
  )
    return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* Device feedback is optional. */
  }
}
