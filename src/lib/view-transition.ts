import { flushSync } from 'react-dom';
export function canTransition() {
  return (
    typeof document !== 'undefined' &&
    typeof document.startViewTransition === 'function' &&
    !document.hidden &&
    typeof window.matchMedia === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    (navigator.hardwareConcurrency || 4) >= 4
  );
}
export function transitionView(update: () => void, source?: HTMLElement) {
  if (!canTransition()) return update();
  if (source) source.style.viewTransitionName = 'dorato-photo';
  const commit = () => {
    if (source) source.style.removeProperty('view-transition-name');
    flushSync(update);
  };
  try {
    document.startViewTransition(commit);
  } catch {
    commit();
  }
}
