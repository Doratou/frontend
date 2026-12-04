import React from 'react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { DongMember } from '../../types';

interface MobileDivergingBalancesProps {
  members: DongMember[];
  inspectedId: string | null;
  onToggleInspect: (id: string) => void;
  onViewReports: () => void;
}

export const MobileDivergingBalances: React.FC<
  MobileDivergingBalancesProps
> = ({ members, inspectedId, onToggleInspect, onViewReports }) => {
  const maxAbs = Math.max(1, ...members.map((m) => Math.abs(m.balance)));
  const totalPositive = members.reduce(
    (sum, m) => (m.balance > 0 ? sum + m.balance : sum),
    0,
  );
  const totalNegative = members.reduce(
    (sum, m) => (m.balance < 0 ? sum + Math.abs(m.balance) : sum),
    0,
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1 text-[11px] font-medium text-neutral-60 tabular-nums">
        <span>طلبکار (+)</span>
        <span>خط صفر</span>
        <span>بدهکار (-)</span>
      </div>

      <div className="flex flex-col gap-2">
        {members.map((member) => {
          const isPositive = member.balance > 0;
          const isNeg = member.balance < 0;
          const absVal = Math.abs(member.balance);
          const pct =
            member.balance === 0
              ? 0
              : Math.max(10, Math.round((absVal / maxAbs) * 100));
          const sharePct = isPositive
            ? totalPositive > 0
              ? Math.round((absVal / totalPositive) * 100)
              : 0
            : isNeg && totalNegative > 0
              ? Math.round((absVal / totalNegative) * 100)
              : 0;
          const isInspected = inspectedId === member.id;

          return (
            <div
              key={member.id}
              className={`flex w-full flex-col gap-2 rounded-xl border p-2.5 transition-colors ${
                isInspected
                  ? 'border-secondary-50/80 bg-secondary-10/40'
                  : member.isCurrentUser
                    ? 'border-secondary-30/70 bg-secondary-10/20'
                    : 'border-neutral-20/70 bg-neutral-10/30'
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleInspect(member.id)}
                aria-expanded={isInspected}
                className="flex w-full cursor-pointer flex-col gap-2 rounded-lg text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <UserAvatar
                      name={member.name}
                      avatarUrl={member.avatarUrl}
                      fallbackAvatarUrl={member.fallbackAvatarUrl}
                      size="xs"
                      className={
                        member.isCurrentUser
                          ? 'ring-1 ring-secondary-60/45'
                          : 'ring-1 ring-primary-20/70'
                      }
                    />
                    <span
                      className={`truncate text-xs font-bold ${
                        member.isCurrentUser
                          ? 'text-secondary-80'
                          : 'text-primary-80'
                      }`}
                    >
                      {member.name}
                    </span>
                  </div>

                  <span
                    dir="ltr"
                    className={`shrink-0 text-xs font-extrabold tabular-nums ${
                      isPositive
                        ? 'text-secondary-70'
                        : isNeg
                          ? 'text-danger-50'
                          : 'text-neutral-60'
                    }`}
                  >
                    {member.balance === 0
                      ? 'تسویه'
                      : `${isPositive ? '+' : '-'}${formatNumber(absVal)} ت`}
                  </span>
                </div>

                <div className="relative flex h-2.5 w-full items-center overflow-hidden rounded-full bg-card ring-1 ring-neutral-20/70">
                  <div className="flex h-full flex-1 justify-end overflow-hidden">
                    {isPositive && (
                      <span
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-r-full bg-linear-to-l from-[#14b8a6] to-[#018576] transition-all duration-300"
                      />
                    )}
                  </div>

                  <span
                    aria-hidden="true"
                    className="z-10 h-full w-0.5 shrink-0 bg-primary-20"
                  />

                  <div className="flex h-full flex-1 justify-start overflow-hidden">
                    {isNeg && (
                      <span
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-l-full bg-linear-to-r from-[#ff585d] to-[#d93a3f] transition-all duration-300"
                      />
                    )}
                  </div>
                </div>
              </button>

              {isInspected && (
                <div className="flex items-center justify-between gap-2 border-t border-secondary-20/60 pt-1.5 text-[11px]">
                  <span
                    className={`font-semibold ${
                      isPositive
                        ? 'text-secondary-80'
                        : isNeg
                          ? 'text-danger-50'
                          : 'text-neutral-60'
                    }`}
                  >
                    {member.balance === 0
                      ? 'حساب این عضو کاملاً تسویه است'
                      : isPositive
                        ? `طلبکار (${toPersianDigits(sharePct)}٪ از کل طلب اکیپ)`
                        : `بدهکار (${toPersianDigits(sharePct)}٪ از کل بدهی اکیپ)`}
                  </span>
                  <button
                    type="button"
                    onClick={onViewReports}
                    className="cursor-pointer font-bold text-secondary-70 hover:underline"
                  >
                    جزئیات گزارش
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
