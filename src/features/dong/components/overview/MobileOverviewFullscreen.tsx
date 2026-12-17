import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowLeftRight, BarChart3 } from 'lucide-react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { formatNumber } from '@/utils/format';
import type { DongMember, SettlementSuggestion } from '../../types';
import { MobileDivergingBalances } from '../balances-chart/MobileDivergingBalances';

export type MobileFullscreenSection = 'settlements' | 'balances' | null;

interface MobileOverviewFullscreenProps {
  section: Exclude<MobileFullscreenSection, null>;
  members: DongMember[];
  settlements: SettlementSuggestion[];
  canRegisterPayments: boolean;
  onClose: () => void;
  onOpenRegisterReceipt: (receiverId?: string, amount?: number) => void;
  onViewReports: () => void;
}

export const MobileOverviewFullscreen: React.FC<
  MobileOverviewFullscreenProps
> = ({
  section,
  members,
  settlements,
  canRegisterPayments,
  onClose,
  onOpenRegisterReceipt,
  onViewReports,
}) => {
  const [inspectedMemberId, setInspectedMemberId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const isSettlements = section === 'settlements';

  return (
    <section
      dir="rtl"
      aria-label={isSettlements ? 'تسویه‌های پیشنهادی' : 'تراز اعضا'}
      className="flex flex-col gap-3 sm:hidden"
    >
      {/* Top Inline Section Navigation Bar */}
      <header className="flex items-center justify-between gap-2 rounded-2xl border border-neutral-20/80 bg-card px-3.5 py-2.5 shadow-2xs">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary-10 text-secondary-70">
            {isSettlements ? (
              <ArrowLeftRight className="size-4" aria-hidden="true" />
            ) : (
              <BarChart3 className="size-4" aria-hidden="true" />
            )}
          </span>
          <h2 className="truncate text-sm font-bold text-primary-80">
            {isSettlements ? 'تسویه‌های پیشنهادی' : 'تراز اعضا'}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-2">

          <button
            type="button"
            onClick={onClose}
            aria-label="بازگشت به نمای کلی"
            className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-20 bg-neutral-10/70 px-3 text-xs font-bold text-primary-80 transition-colors hover:bg-neutral-20/60 focus-visible:outline-2 focus-visible:outline-ring active:scale-97"
          >
            <span>بازگشت</span>
            <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Section Content */}
      <div>
        {isSettlements ? (
          settlements.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-secondary-20 bg-secondary-10/30 py-10 text-center text-caption font-medium text-secondary-80">
              تمام حساب‌های این اکیپ تسویه شده است.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {settlements.map((item) => {
                const isMyDebt = item.fromMember.isCurrentUser;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col gap-3 rounded-2xl border p-3.5 ${
                      isMyDebt
                        ? 'border-secondary-60/70 bg-secondary-10/45'
                        : 'border-neutral-20/80 bg-card'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <UserAvatar
                          name={item.fromMember.name}
                          avatarUrl={item.fromMember.avatarUrl}
                          fallbackAvatarUrl={item.fromMember.fallbackAvatarUrl}
                          size="sm"
                          className="ring-1 ring-primary-20/70"
                        />
                        <div className="flex min-w-0 items-center gap-1.5 text-xs">
                          <span className="truncate font-bold text-primary-80">
                            {item.fromMember.name}
                          </span>
                          <ArrowLeft
                            className="size-3.5 shrink-0 text-secondary-70"
                            aria-hidden="true"
                          />
                          <UserAvatar
                            name={item.toMember.name}
                            avatarUrl={item.toMember.avatarUrl}
                            fallbackAvatarUrl={item.toMember.fallbackAvatarUrl}
                            size="sm"
                            className="ring-1 ring-primary-20/70"
                          />
                          <span className="truncate font-bold text-primary-80">
                            {item.toMember.name}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-neutral-20/70 pt-2.5">
                      <span className="text-sm font-extrabold text-primary-80 tabular-nums">
                        {formatNumber(item.amount)}{' '}
                        <span className="text-[11px] font-medium text-neutral-60">
                          تومان
                        </span>
                      </span>

                      {isMyDebt ? (
                        <button
                          type="button"
                          disabled={!canRegisterPayments}
                          onClick={() => {
                            onClose();
                            onOpenRegisterReceipt(
                              item.toMember.id,
                              item.amount,
                            );
                          }}
                          className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-xl bg-secondary-70 px-4 text-xs font-bold text-white transition-colors hover:bg-secondary-80 focus-visible:outline-2 focus-visible:outline-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          ثبت تسویه
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <div className="rounded-2xl border border-neutral-20/80 bg-card p-3">
            <MobileDivergingBalances
              members={members}
              inspectedId={inspectedMemberId}
              onToggleInspect={(id) =>
                setInspectedMemberId((prev) => (prev === id ? null : id))
              }
              onViewReports={() => {
                onClose();
                onViewReports();
              }}
            />
          </div>
        )}
      </div>
    </section>
  );
};
