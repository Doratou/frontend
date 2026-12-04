import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowUp,
  Check,
  Coins,
  FileCheck,
  GitGraph,
  Info,
  Wallet,
} from 'lucide-react';
import { UserAvatar } from '@/components/custom/user-avatar';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { GraphLink, GraphNode } from '../../types';
import { DebtFlowGraph } from '../DebtFlowGraph';
import { GraphLegend } from './GraphLegend';
import { ReportMetricCard } from './ReportMetricCard';

interface DesktopReportsSectionProps {
  graphType: 'full' | 'simplified';
  visibleNodes: GraphNode[];
  links: GraphLink[];
  nodeMap: Map<string, GraphNode>;
  absNet: number;
  isDebtor: boolean;
  isCreditor: boolean;
  primaryCount: number;
  totalTransferAmount: number;
  confirmedSettlementsCount: number;
  confirmedSettlementsTotal: number;
  hasFormerMembers: boolean;
  hasConfirmedSettlements: boolean;
}

export const DesktopReportsSection: React.FC<DesktopReportsSectionProps> = ({
  graphType,
  visibleNodes,
  links,
  nodeMap,
  absNet,
  isDebtor,
  isCreditor,
  primaryCount,
  totalTransferAmount,
  confirmedSettlementsCount,
  confirmedSettlementsTotal,
  hasFormerMembers,
  hasConfirmedSettlements,
}) => {
  return (
    <>
      <div className="hidden grid-cols-1 gap-4 sm:grid-cols-3 lg:grid">
        <ReportMetricCard
          title={graphType === 'full' ? 'سهم هزینه‌ها' : 'تعداد پرداخت‌ها'}
          value={toPersianDigits(primaryCount)}
          unit={graphType === 'full' ? 'سهم' : 'پرداخت'}
          tone="teal"
          icon={<FileCheck className="size-7 stroke-[2]" />}
          badge={
            graphType === 'full' && confirmedSettlementsCount > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary-10 px-2.5 py-0.5 text-[11px] font-bold text-secondary-80 tabular-nums">
                + {toPersianDigits(confirmedSettlementsCount)} تسویه تأییدشده
              </span>
            ) : undefined
          }
        />

        <ReportMetricCard
          title={
            graphType === 'full' ? 'جمع سهم هزینه‌ها' : 'جمع مبلغ جابه‌جایی'
          }
          value={formatNumber(totalTransferAmount)}
          unit="تومان"
          tone="purple"
          icon={<Coins className="size-7 stroke-[2]" />}
          badge={
            graphType === 'full' && confirmedSettlementsCount > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-success-10 px-2.5 py-0.5 text-[11px] font-bold text-success-60 tabular-nums">
                تسویه‌های تأییدشده: {formatNumber(confirmedSettlementsTotal)} ت
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-10 px-2.5 py-0.5 text-[11px] font-bold text-primary-70">
                <ArrowLeftRight className="size-3" />
                تومان
              </span>
            )
          }
        />

        <ReportMetricCard
          title="وضعیت تراز شما"
          value={formatNumber(absNet)}
          unit="تومان"
          tone={isDebtor ? 'danger' : isCreditor ? 'success' : 'teal'}
          icon={<Wallet className="size-7 stroke-[2]" />}
          badge={
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                isDebtor
                  ? 'bg-danger-10 text-danger-50'
                  : isCreditor
                    ? 'bg-success-10 text-success-60'
                    : 'bg-secondary-10 text-secondary-70'
              }`}
            >
              {isDebtor ? (
                <ArrowDown className="size-3" />
              ) : isCreditor ? (
                <ArrowUp className="size-3" />
              ) : (
                <Check className="size-3" />
              )}
              {isDebtor ? 'بدهکار' : isCreditor ? 'طلبکار' : 'تسویه'}
            </span>
          }
        />
      </div>

      <div className="hidden grid-cols-1 gap-5 lg:grid lg:grid-cols-12">
        {/* Left Column: Explanations & Transactions List */}
        <div className="order-2 flex flex-col gap-4 lg:order-1 lg:col-span-4">
          <div className="rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs">
            <div className="mb-2 flex items-center gap-2 text-caption font-bold text-primary-80">
              <Info className="size-4 text-secondary-60" />
              <span>
                {graphType === 'full'
                  ? 'گراف کامل پرداخت‌ها'
                  : 'گراف ساده‌شده تسویه'}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-neutral-60">
              {graphType === 'full'
                ? 'همه‌ی بدهی‌های ثبت‌شده بین اعضا؛ دقیقاً همان‌طور که هزینه‌ها تقسیم شده‌اند. ممکن است بین دو نفر رفت‌وبرگشت وجود داشته باشد.'
                : 'الگوریتم بهینه‌سازی بدهی، کمترین تراکنش‌های ممکن را برای تسویه کامل حساب‌های اکیپ پیشنهاد می‌دهد.'}
            </p>
          </div>

          <div className="flex flex-1 flex-col rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs">
            <div className="mb-3.5 flex items-center justify-between border-b border-neutral-20/70 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                  <Coins className="size-4" />
                </div>
                <span className="text-caption font-bold text-primary-80">
                  پرداخت‌ها
                </span>
              </div>
              <span className="rounded-full bg-secondary-10 px-2.5 py-0.5 text-[11px] font-bold text-secondary-80">
                {toPersianDigits(links.length)} مورد
              </span>
            </div>

            {links.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-secondary-20 bg-secondary-10/25 py-10 text-center text-caption text-neutral-60">
                تراکنشی برای نمایش وجود ندارد.
              </div>
            ) : (
              <div className="flex max-h-[445px] [scrollbar-width:thin] [scrollbar-color:rgba(190,192,222,0.7)_transparent] flex-col gap-2.5 overflow-y-auto pe-1">
                {links.map((link) => {
                  const fromNode = nodeMap.get(link.from);
                  const toNode = nodeMap.get(link.to);
                  const isFormerLink = Boolean(
                    fromNode?.isFormerMember || toNode?.isFormerMember,
                  );
                  return (
                    <div
                      key={link.id}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 text-caption transition-all ${
                        isFormerLink
                          ? 'border-[#d1d5db]/85 bg-[#f3f4f6]/80 text-[#6b7280]'
                          : link.isMyPayment
                            ? 'border-danger-30 bg-[#fff5f6] shadow-2xs'
                            : 'border-neutral-20/80 bg-neutral-10/40 hover:border-secondary-20 hover:bg-white'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <UserAvatar
                            name={fromNode?.name ?? 'عضو'}
                            avatarUrl={fromNode?.avatarUrl}
                            fallbackAvatarUrl={fromNode?.fallbackAvatarUrl}
                            size="sm"
                            className={`size-7 ring-1 ${
                              isFormerLink
                                ? 'ring-neutral-30/80'
                                : link.isMyPayment
                                  ? 'ring-danger-40/50'
                                  : 'ring-primary-20/80'
                            }`}
                          />
                          <span
                            className={`truncate text-[11px] ${
                              isFormerLink
                                ? 'font-semibold text-[#6b7280]'
                                : link.isMyPayment
                                  ? 'font-bold text-danger-60'
                                  : 'font-semibold text-neutral-80'
                            }`}
                          >
                            {fromNode?.name}
                          </span>
                        </div>

                        <ArrowLeft
                          className={`size-3.5 shrink-0 ${
                            isFormerLink
                              ? 'text-[#9ca3af]'
                              : link.isMyPayment
                                ? 'text-danger-40'
                                : 'text-secondary-60'
                          }`}
                        />

                        <div className="flex min-w-0 items-center gap-1.5">
                          <UserAvatar
                            name={toNode?.name ?? 'عضو'}
                            avatarUrl={toNode?.avatarUrl}
                            fallbackAvatarUrl={toNode?.fallbackAvatarUrl}
                            size="sm"
                            className={`size-7 ring-1 ${
                              isFormerLink
                                ? 'ring-neutral-30/80'
                                : 'ring-secondary-40/45'
                            }`}
                          />
                          <span
                            className={`truncate text-[11px] font-bold ${
                              isFormerLink
                                ? 'text-[#6b7280]'
                                : 'text-primary-80'
                            }`}
                          >
                            {toNode?.name}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`ms-auto shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap tabular-nums ${
                          isFormerLink
                            ? 'border-[#d1d5db] bg-white text-[#6b7280]'
                            : link.isMyPayment
                              ? 'border-danger-30 bg-white text-danger-50'
                              : 'border-neutral-20 bg-white text-primary-80'
                        }`}
                      >
                        {formatNumber(link.amount)} تومان
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Interactive React Flow Graph */}
        <div className="order-1 flex flex-col justify-between rounded-3xl border border-secondary-20/70 bg-white p-4 shadow-xs sm:p-6 lg:order-2 lg:col-span-8">
          <div className="mb-3 flex items-center justify-between border-b border-neutral-20/60 pb-3">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                <GitGraph className="size-4" />
              </div>
              <h2 className="text-caption font-bold text-primary-80">
                گراف بدهی‌ها
              </h2>
            </div>
          </div>

          <DebtFlowGraph
            nodes={visibleNodes}
            links={links}
            graphKey={graphType}
          />

          <GraphLegend
            variant="desktop"
            graphType={graphType}
            hasConfirmedSettlements={hasConfirmedSettlements}
            hasFormerMembers={hasFormerMembers}
          />
        </div>
      </div>
    </>
  );
};
