import React from 'react';

interface GraphLegendProps {
  graphType: 'full' | 'simplified';
  hasConfirmedSettlements: boolean;
  hasFormerMembers: boolean;
  variant: 'mobile' | 'desktop';
}

export const GraphLegend: React.FC<GraphLegendProps> = ({
  graphType,
  hasConfirmedSettlements,
  hasFormerMembers,
  variant,
}) => {
  const lineW = variant === 'mobile' ? 'w-5' : 'w-6';
  const gap = variant === 'mobile' ? 'gap-1.5' : 'gap-2';

  return (
    <div
      className={
        variant === 'mobile'
          ? 'flex shrink-0 flex-wrap items-center justify-center gap-4 border-t border-neutral-20/80 bg-white px-4 py-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] text-[11px] font-medium text-neutral-60'
          : 'flex flex-wrap items-center justify-center gap-6 pt-3 text-[11px] text-neutral-60'
      }
    >
      <div className={`flex items-center ${gap}`}>
        <span className={`h-0.5 ${lineW} rounded bg-danger-50`} />
        <span>پرداخت‌های شما</span>
      </div>
      <div className={`flex items-center ${gap}`}>
        <span className={`h-0.5 ${lineW} rounded bg-secondary-70`} />
        <span>پرداخت بین اعضا</span>
      </div>
      {graphType === 'full' && hasConfirmedSettlements && (
        <div className={`flex items-center ${gap}`}>
          <span
            className={`${lineW} border-t-2 border-dashed border-[#16a34a]`}
          />
          <span>تسویه‌های تأییدشده</span>
        </div>
      )}
      {graphType === 'full' && hasFormerMembers && (
        <div className={`flex items-center ${gap}`}>
          <span className={`h-0.5 ${lineW} rounded bg-[#9ca3af]`} />
          <span>اعضای خارج‌شده</span>
        </div>
      )}
    </div>
  );
};
