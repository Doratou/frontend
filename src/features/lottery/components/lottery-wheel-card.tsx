import type { ReactNode, Ref } from 'react';
import type { PrizeWheelRef } from '@mertercelik/react-prize-wheel';
import { RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { LotterySectionCard } from '@/features/lottery/components/lottery-section-card';
import { LotteryWheel } from '@/features/lottery/components/lottery-wheel';
import type { LotteryOption } from '@/features/lottery/types';

interface LotteryWheelCardBase {
  options: LotteryOption[];
  className?: string;
}

interface RunnableLotteryWheelCardProps extends LotteryWheelCardBase {
  preview?: false;
  wheelRef: Ref<PrizeWheelRef>;
  isBusy: boolean;
  isDrawn: boolean;
  // The group is inactive, so the draw cannot be run.
  isFrozen: boolean;
  // `can_run` from the server: the current member may spin the wheel.
  canRun: boolean;
  onSpin: () => void;
  onSpinEnd: (optionId: string) => void;
}

interface LotteryWheelCardPreviewProps extends LotteryWheelCardBase {
  preview: true;
  title: string;
  summary?: ReactNode;
  children: ReactNode;
}

export function LotteryWheelCard(
  props: RunnableLotteryWheelCardProps | LotteryWheelCardPreviewProps,
) {
  if (props.preview) {
    return (
      <LotterySectionCard
        title={props.title}
        className={cn(
          '@container/wheel-preview flex-1 gap-0 overflow-hidden border-neutral-20/80 bg-background p-0 sm:p-0 [&>header]:px-3.5 [&>header]:pt-3.5',
          props.className,
        )}
      >
        <div
          className={cn(
            'grid flex-1 content-center items-center gap-2.5 p-3.5',
            props.summary &&
              '@min-[23rem]/wheel-preview:grid-cols-[minmax(0,9rem)_minmax(0,1fr)]',
          )}
        >
          <div className="mx-auto w-full max-w-36">
            <LotteryWheel options={props.options} />
          </div>
          {props.summary && <div className="min-w-0">{props.summary}</div>}
        </div>
        <footer className="border-t border-neutral-20/80">
          {props.children}
        </footer>
      </LotterySectionCard>
    );
  }

  const {
    options,
    wheelRef,
    isBusy,
    isDrawn,
    isFrozen,
    canRun,
    onSpin,
    onSpinEnd,
    className,
  } = props;
  let label = canRun ? 'بچرخون!' : 'اجرا در دسترس نیست';
  if (isBusy) label = 'در حال چرخش…';
  else if (isDrawn) label = 'قرعه‌کشی انجام شد';
  else if (isFrozen) label = 'اکیپ غیرفعال است';

  return (
    <LotterySectionCard title="گردونه‌ی قرعه‌کشی" className={className}>
      <LotteryWheel options={options} ref={wheelRef} onSpinEnd={onSpinEnd} />
      <Button
        tone="secondary"
        radius="md"
        className="w-full sm:mx-auto sm:w-auto sm:min-w-48"
        disabled={isBusy || isDrawn || isFrozen || !canRun}
        onClick={onSpin}
        endIcon={
          <RotateCw
            className={cn('size-4', isBusy && 'motion-safe:animate-spin')}
          />
        }
      >
        {label}
      </Button>
    </LotterySectionCard>
  );
}
