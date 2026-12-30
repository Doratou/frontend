import { useEffect, useRef } from 'react';

interface OtpCredentialRequestOptions extends CredentialRequestOptions {
  otp?: { transport: ['sms'] };
}

/**
 * Listens for an incoming SMS OTP via the WebOTP API on supporting browsers
 * (Chrome on Android / TWA). SMS must end with `@<origin> #<code>`.
 */
export function useWebOtp({
  enabled,
  resetKey,
  onCode,
}: {
  enabled: boolean;
  resetKey?: string | number;
  onCode: (code: string) => void;
}) {
  const onCodeRef = useRef(onCode);
  useEffect(() => {
    onCodeRef.current = onCode;
  }, [onCode]);

  useEffect(() => {
    if (
      !enabled ||
      typeof window === 'undefined' ||
      !('OTPCredential' in window) ||
      typeof navigator.credentials?.get !== 'function'
    ) {
      return;
    }

    const controller = new AbortController();
    const options: OtpCredentialRequestOptions = {
      otp: { transport: ['sms'] },
      signal: controller.signal,
    };

    void navigator.credentials
      .get(options)
      .then((credential) => {
        if (
          !controller.signal.aborted &&
          credential &&
          'code' in credential &&
          typeof credential.code === 'string'
        ) {
          onCodeRef.current(credential.code);
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const name = error instanceof DOMException ? error.name : '';
        if (name === 'AbortError' || name === 'NotAllowedError') return;
        console.warn('WebOTP request failed:', error);
      });

    return () => {
      controller.abort();
    };
  }, [enabled, resetKey]);
}
