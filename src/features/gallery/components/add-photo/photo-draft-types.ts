export type DraftStatus = 'draft' | 'publishing' | 'published';

export interface PhotoDraft {
  id: string;
  file: File;
  previewUrl: string;
  title: string;
  description: string;
  status: DraftStatus;
  titleError?: string;
  descriptionError?: string;
}

export const DARK_ICON_FOCUS_CLASS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
