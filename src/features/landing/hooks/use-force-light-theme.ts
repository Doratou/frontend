import { useEffect } from 'react';

// The landing design only exists in a light theme, so the dark class is
// removed while the page is mounted and restored when leaving it.
export function useForceLightTheme() {
  useEffect(() => {
    const root = document.documentElement;
    const hadDarkClass = root.classList.contains('dark');
    root.classList.remove('dark');
    return () => {
      if (hadDarkClass) root.classList.add('dark');
    };
  }, []);
}
