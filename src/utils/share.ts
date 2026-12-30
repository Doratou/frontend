import { copyToClipboard } from './clipboard';

export interface SharePayload {
  title?: string;
  text?: string;
  url?: string;
}

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

export function canNativeShare(): boolean {
  return (
    typeof navigator !== 'undefined' && typeof navigator.share === 'function'
  );
}

/**
 * Opens the native share sheet when supported, otherwise copies the fallback
 * text (or URL) to the clipboard. Returns 'cancelled' if the user dismisses
 * the native sheet so callers do not show an error toast.
 */
export async function shareContent(
  payload: SharePayload,
  fallbackText?: string,
): Promise<ShareResult> {
  if (canNativeShare()) {
    try {
      await navigator.share(payload);
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to clipboard copy when native share fails unexpectedly.
    }
  }

  const textToCopy = fallbackText ?? payload.url ?? payload.text ?? '';
  if (!textToCopy) return 'failed';
  const copied = await copyToClipboard(textToCopy);
  return copied ? 'copied' : 'failed';
}
