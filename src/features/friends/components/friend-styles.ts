// Class overrides for Button, which has no danger or success tone yet.
export const DANGER_OUTLINE_CLASS =
  'border-danger-40 bg-danger-10 text-danger-50 hover:bg-danger-20 active:bg-danger-20';

export const ACCEPT_BUTTON_CLASS =
  'bg-success-60 text-white hover:bg-success-50 active:bg-success-50';

export const DANGER_SOLID_CLASS =
  'bg-danger-40 text-white hover:bg-danger-50 active:bg-danger-50';

export const FRIEND_COUNT_PILL_CLASS =
  'inline-flex min-h-6 items-center rounded-full bg-primary-10 px-2.5 py-0.5 text-caption font-medium text-primary-70 tabular-nums';

export const NO_SHARED_GROUPS_PILL_CLASS =
  'inline-flex items-center justify-center rounded-md border border-neutral-20 bg-neutral-10 text-neutral-60';

// Thin gray scrollbar: faint while idle, stronger while the area is hovered.
export const SCROLL_AREA_CLASS =
  '[scrollbar-width:thin] [scrollbar-color:color-mix(in_srgb,var(--color-neutral-50)_30%,transparent)_transparent] transition-[scrollbar-color] duration-200 hover:[scrollbar-color:color-mix(in_srgb,var(--color-neutral-50)_65%,transparent)_transparent]';
