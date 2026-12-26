import HoldButton from '@/components/ui/hold-button';

export function RemoveFriendHoldButton({
  isLoading,
  onConfirm,
}: {
  isLoading: boolean;
  onConfirm: () => void;
}) {
  const label = isLoading ? 'در حال حذف…' : 'نگه دارید تا حذف شود';

  return (
    <HoldButton
      className="w-full touch-none px-1 text-xs sm:text-sm"
      backgroundColor="#27272a"
      fillColor="#dc3745"
      textColor="#f5f5f5"
      fillTextColor="#ffffff"
      size="md"
      radius={14}
      fillDirection="right"
      holdTime={2000}
      releaseTime={200}
      pressScale={0.97}
      wave
      waveAmplitude={6}
      glow
      resetAfter={1200}
      doneLabel={isLoading ? label : 'تأیید شد'}
      holdHint="برای حذف دوست، دکمه را دو ثانیه نگه دارید."
      disabled={isLoading}
      onHold={onConfirm}
    >
      {label}
    </HoldButton>
  );
}
