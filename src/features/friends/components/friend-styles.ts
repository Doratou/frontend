// Class overrides for Button, which has no danger or success tone yet.
// Dark variants are repeated because the base tone sets its own dark colors.
export const DANGER_OUTLINE_CLASS =
  'border-danger-40 bg-danger-10 text-danger-50 hover:bg-danger-20 active:bg-danger-20 dark:border-danger-30 dark:bg-transparent dark:text-danger-20 dark:hover:bg-danger-60 dark:active:bg-danger-60';

export const ACCEPT_BUTTON_CLASS =
  'bg-success-60 text-white hover:bg-success-50 active:bg-success-50 dark:bg-success-40 dark:text-success-60 dark:hover:bg-success-30 dark:active:bg-success-30';

export const PAGE_BUTTON_CLASS =
  'border-primary-20 bg-primary-10 text-primary-70 hover:bg-primary-20 active:bg-primary-20 dark:border-primary-70 dark:bg-primary-80/40 dark:text-primary-30 dark:hover:bg-primary-70 dark:active:bg-primary-70';

export const DANGER_SOLID_CLASS =
  'bg-danger-40 text-white hover:bg-danger-50 active:bg-danger-50 dark:bg-danger-30 dark:text-danger-60 dark:hover:bg-danger-20 dark:active:bg-danger-20';

// Thin gray scrollbar: faint while idle, stronger while the area is hovered.
export const SCROLL_AREA_CLASS =
  '[scrollbar-width:thin] [scrollbar-color:color-mix(in_srgb,var(--color-neutral-50)_30%,transparent)_transparent] transition-[scrollbar-color] duration-200 hover:[scrollbar-color:color-mix(in_srgb,var(--color-neutral-50)_65%,transparent)_transparent] dark:[scrollbar-color:color-mix(in_srgb,var(--color-neutral-30)_30%,transparent)_transparent] dark:hover:[scrollbar-color:color-mix(in_srgb,var(--color-neutral-30)_60%,transparent)_transparent]';
