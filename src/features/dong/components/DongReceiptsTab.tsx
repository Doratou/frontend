import React, { useState } from 'react';
import {
  Plus,
  FileCheck,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { Receipt } from '../types';

interface DongReceiptsTabProps {
  receivedReceipts: Receipt[];
  sentReceipts: Receipt[];
  onRegisterNewReceipt: () => void;
  onOpenReceiptDetails: (receipt: Receipt) => void;
  onApproveReceipt: (receipt: Receipt) => void;
  onRejectReceipt: (receipt: Receipt) => void;
}

type TabFilter = 'all' | 'approved' | 'rejected' | 'pending';

export const DongReceiptsTab: React.FC<DongReceiptsTabProps> = ({
  receivedReceipts,
  sentReceipts,
  onRegisterNewReceipt,
  onOpenReceiptDetails,
  onApproveReceipt,
  onRejectReceipt,
}) => {
  const [receivedFilter, setReceivedFilter] = useState<TabFilter>('all');
  const [sentFilter, setSentFilter] = useState<TabFilter>('all');

  const filteredReceived = receivedReceipts.filter((r) =>
    receivedFilter === 'all' ? true : r.status === receivedFilter,
  );

  const filteredSent = sentReceipts.filter((r) =>
    sentFilter === 'all' ? true : r.status === sentFilter,
  );

  // Status counts
  const pendingCount = receivedReceipts.filter(
    (r) => r.status === 'pending',
  ).length;
  const approvedCount =
    receivedReceipts.filter((r) => r.status === 'approved').length +
    sentReceipts.filter((r) => r.status === 'approved').length;
  const rejectedCount =
    receivedReceipts.filter((r) => r.status === 'rejected').length +
    sentReceipts.filter((r) => r.status === 'rejected').length;

  return (
    <div className="flex flex-col gap-6">
      {/* Top Banner + 3 Counters */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 3 Status Counters (Left) */}
        <div className="grid grid-cols-3 gap-3 lg:col-span-4">
          <div className="flex flex-col justify-center rounded-2xl border border-danger-30 bg-danger-10/40 p-4 text-center shadow-xs">
            <span className="text-display-3 font-extrabold text-danger-50 tabular-nums">
              {toPersianDigits(rejectedCount)}
            </span>
            <span className="mt-1 text-caption font-bold text-danger-50">
              رد شده
            </span>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-success-30 bg-success-10/40 p-4 text-center shadow-xs">
            <span className="text-display-3 font-extrabold text-success-50 tabular-nums">
              {toPersianDigits(approvedCount)}
            </span>
            <span className="mt-1 text-caption font-bold text-success-50">
              تأیید شده
            </span>
          </div>

          <div className="flex flex-col justify-center rounded-2xl border border-warning-30 bg-warning-10/40 p-4 text-center shadow-xs">
            <span className="text-display-3 font-extrabold text-warning-50 tabular-nums">
              {toPersianDigits(pendingCount)}
            </span>
            <span className="mt-1 text-caption font-bold text-warning-50">
              در انتظار
            </span>
          </div>
        </div>

        {/* CTA Banner (Right) */}
        <div className="relative flex flex-col items-center justify-between gap-4 overflow-hidden rounded-3xl bg-gradient-to-r from-[#005249] to-[#018576] p-6 text-white shadow-md sm:flex-row lg:col-span-8">
          <div className="flex flex-col gap-1 text-right">
            <h3 className="text-heading-6 font-bold text-white">
              پرداخت کرده‌اید؟ رسید را ثبت کنید
            </h3>
            <p className="max-w-md text-caption text-white/80">
              فیش یا رسید پرداخت را بارگذاری کنید تا گیرنده آن را بررسی و تایید
              کند.
            </p>
          </div>

          <button
            type="button"
            onClick={onRegisterNewReceipt}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-secondary-70 px-5 py-2.5 text-button-sm font-bold text-white shadow-md transition-all hover:bg-secondary-80 active:scale-97"
          >
            <Plus className="size-4" />
            ثبت رسید جدید
          </button>
        </div>
      </div>

      {/* Two Columns Grid: Received (Right in RTL) + Sent (Left in RTL) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Column 1: Received Receipts */}
        <div className="flex flex-col justify-between rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs">
          <div>
            {/* Header with Title and Filters */}
            <div className="flex flex-col items-center justify-between gap-3 border-b border-neutral-20 pb-4 sm:flex-row">
              <div className="flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                  <FileCheck className="size-4" />
                </div>
                <h3 className="text-heading-6 font-bold text-primary-80">
                  رسیدهای دریافتی
                </h3>
                <span className="rounded-full border border-neutral-20 bg-neutral-10 px-2 py-0.5 text-[11px] font-bold text-neutral-60">
                  {toPersianDigits(filteredReceived.length)} مورد
                </span>
              </div>

              {/* Filters */}
              <div className="flex items-center gap-1 rounded-xl border border-neutral-20 bg-neutral-10 p-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setReceivedFilter('all')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 font-bold transition-all ${
                    receivedFilter === 'all'
                      ? 'bg-secondary-70 text-white shadow-xs'
                      : 'text-neutral-60 hover:text-neutral-80'
                  }`}
                >
                  همه
                </button>
                <button
                  type="button"
                  onClick={() => setReceivedFilter('approved')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 font-bold transition-all ${
                    receivedFilter === 'approved'
                      ? 'bg-secondary-70 text-white shadow-xs'
                      : 'text-neutral-60 hover:text-neutral-80'
                  }`}
                >
                  تأیید شده
                </button>
                <button
                  type="button"
                  onClick={() => setReceivedFilter('rejected')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 font-bold transition-all ${
                    receivedFilter === 'rejected'
                      ? 'bg-secondary-70 text-white shadow-xs'
                      : 'text-neutral-60 hover:text-neutral-80'
                  }`}
                >
                  رد شده
                </button>
                <button
                  type="button"
                  onClick={() => setReceivedFilter('pending')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 font-bold transition-all ${
                    receivedFilter === 'pending'
                      ? 'bg-secondary-70 text-white shadow-xs'
                      : 'text-neutral-60 hover:text-neutral-80'
                  }`}
                >
                  در انتظار
                </button>
              </div>
            </div>

            {/* List */}
            <div className="divide-y divide-neutral-20/70">
              {filteredReceived.map((receipt) => (
                <div
                  key={receipt.id}
                  className="flex items-center justify-between rounded-xl px-1 py-3.5 text-caption transition-colors hover:bg-neutral-10/40"
                >
                  {/* Sender */}
                  <div className="flex items-center gap-2">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-20 text-[11px] font-bold text-primary-80">
                      {receipt.sender.name[0]}
                    </div>
                    <div>
                      <span className="block font-bold text-neutral-80">
                        {receipt.sender.name}
                      </span>
                      <span className="block text-[10px] text-neutral-40">
                        {toPersianDigits(receipt.date)}{' '}
                        {receipt.time
                          ? `• ${toPersianDigits(receipt.time)}`
                          : ''}
                      </span>
                    </div>
                  </div>

                  {/* Amount */}
                  <span className="font-bold text-primary-80">
                    {formatNumber(receipt.amount)}
                  </span>

                  {/* Review result / Action */}
                  <div className="flex items-center gap-1.5">
                    {receipt.status === 'pending' ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onRejectReceipt(receipt)}
                          className="cursor-pointer rounded-lg border border-danger-30 px-2.5 py-1 text-caption font-bold text-danger-50 transition-colors hover:bg-danger-10"
                        >
                          رد
                        </button>
                        <button
                          type="button"
                          onClick={() => onApproveReceipt(receipt)}
                          className="cursor-pointer rounded-lg bg-success-50 px-2.5 py-1 text-caption font-bold text-white shadow-xs transition-colors hover:bg-success-60"
                        >
                          تأیید
                        </button>
                      </div>
                    ) : receipt.status === 'approved' ? (
                      <span className="rounded-md bg-success-10 px-2 py-0.5 text-[11px] font-bold text-success-50">
                        تأیید کردید
                      </span>
                    ) : (
                      <span className="rounded-md bg-danger-10 px-2 py-0.5 text-[11px] font-bold text-danger-50">
                        رد کردید
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => onOpenReceiptDetails(receipt)}
                      className="cursor-pointer rounded-lg border border-neutral-30 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-70 transition-colors hover:bg-neutral-10"
                    >
                      جزئیات
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between border-t border-neutral-20 pt-4 text-[11px] text-neutral-50">
            <span>
              {toPersianDigits(filteredReceived.length)} از{' '}
              {toPersianDigits(receivedReceipts.length)}
            </span>
            <div className="flex items-center gap-1">
              <button
                className="rounded border border-neutral-20 p-1 text-neutral-40"
                disabled
              >
                <ChevronsRight className="size-3.5" />
              </button>
              <button
                className="rounded border border-neutral-20 p-1 text-neutral-40"
                disabled
              >
                <ChevronRight className="size-3.5" />
              </button>
              <span className="rounded bg-secondary-70 px-2 py-0.5 font-bold text-white">
                ۱
              </span>
              <span className="rounded border border-neutral-20 px-2 py-0.5">
                ۲
              </span>
              <button className="rounded border border-neutral-20 p-1 text-neutral-70">
                <ChevronLeft className="size-3.5" />
              </button>
              <button className="rounded border border-neutral-20 p-1 text-neutral-70">
                <ChevronsLeft className="size-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Column 2: Sent Receipts */}
        <div className="flex flex-col justify-between rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs">
          <div>
            {/* Header with Title and Filters */}
            <div className="flex flex-col items-center justify-between gap-3 border-b border-neutral-20 pb-4 sm:flex-row">
              <div className="flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                  <FileCheck className="size-4" />
                </div>
                <h3 className="text-heading-6 font-bold text-primary-80">
                  رسیدهای ارسالی
                </h3>
                <span className="rounded-full border border-neutral-20 bg-neutral-10 px-2 py-0.5 text-[11px] font-bold text-neutral-60">
                  {toPersianDigits(filteredSent.length)} مورد
                </span>
              </div>

              {/* Filters */}
              <div className="flex items-center gap-1 rounded-xl border border-neutral-20 bg-neutral-10 p-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setSentFilter('all')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 font-bold transition-all ${
                    sentFilter === 'all'
                      ? 'bg-secondary-70 text-white shadow-xs'
                      : 'text-neutral-60 hover:text-neutral-80'
                  }`}
                >
                  همه
                </button>
                <button
                  type="button"
                  onClick={() => setSentFilter('approved')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 font-bold transition-all ${
                    sentFilter === 'approved'
                      ? 'bg-secondary-70 text-white shadow-xs'
                      : 'text-neutral-60 hover:text-neutral-80'
                  }`}
                >
                  تأیید شده
                </button>
                <button
                  type="button"
                  onClick={() => setSentFilter('rejected')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 font-bold transition-all ${
                    sentFilter === 'rejected'
                      ? 'bg-secondary-70 text-white shadow-xs'
                      : 'text-neutral-60 hover:text-neutral-80'
                  }`}
                >
                  رد شده
                </button>
                <button
                  type="button"
                  onClick={() => setSentFilter('pending')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 font-bold transition-all ${
                    sentFilter === 'pending'
                      ? 'bg-secondary-70 text-white shadow-xs'
                      : 'text-neutral-60 hover:text-neutral-80'
                  }`}
                >
                  در انتظار
                </button>
              </div>
            </div>

            {/* List */}
            <div className="divide-y divide-neutral-20/70">
              {filteredSent.map((receipt) => (
                <div
                  key={receipt.id}
                  className="flex items-center justify-between rounded-xl px-1 py-3.5 text-caption transition-colors hover:bg-neutral-10/40"
                >
                  {/* Receiver */}
                  <div className="flex items-center gap-2">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-20 text-[11px] font-bold text-primary-80">
                      {receipt.receiver.name[0]}
                    </div>
                    <div>
                      <span className="block font-bold text-neutral-80">
                        {receipt.receiver.name}
                      </span>
                      <span className="block text-[10px] text-neutral-40">
                        {toPersianDigits(receipt.date)}{' '}
                        {receipt.time
                          ? `• ${toPersianDigits(receipt.time)}`
                          : ''}
                      </span>
                    </div>
                  </div>

                  {/* Amount */}
                  <span className="font-bold text-primary-80">
                    {formatNumber(receipt.amount)}
                  </span>

                  {/* Status Badge & Details */}
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        receipt.status === 'approved'
                          ? 'bg-success-10 text-success-50'
                          : receipt.status === 'rejected'
                            ? 'bg-danger-10 text-danger-50'
                            : 'bg-warning-10 text-warning-50'
                      }`}
                    >
                      {receipt.status === 'approved'
                        ? 'تأیید شده'
                        : receipt.status === 'rejected'
                          ? 'رد شده'
                          : 'در انتظار'}
                    </span>

                    <button
                      type="button"
                      onClick={() => onOpenReceiptDetails(receipt)}
                      className="cursor-pointer rounded-lg border border-neutral-30 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-70 transition-colors hover:bg-neutral-10"
                    >
                      جزئیات
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between border-t border-neutral-20 pt-4 text-[11px] text-neutral-50">
            <span>
              {toPersianDigits(filteredSent.length)} از{' '}
              {toPersianDigits(sentReceipts.length)}
            </span>
            <div className="flex items-center gap-1">
              <button
                className="rounded border border-neutral-20 p-1 text-neutral-40"
                disabled
              >
                <ChevronsRight className="size-3.5" />
              </button>
              <button
                className="rounded border border-neutral-20 p-1 text-neutral-40"
                disabled
              >
                <ChevronRight className="size-3.5" />
              </button>
              <span className="rounded bg-secondary-70 px-2 py-0.5 font-bold text-white">
                ۱
              </span>
              <span className="rounded border border-neutral-20 px-2 py-0.5">
                ۲
              </span>
              <button className="rounded border border-neutral-20 p-1 text-neutral-70">
                <ChevronLeft className="size-3.5" />
              </button>
              <button className="rounded border border-neutral-20 p-1 text-neutral-70">
                <ChevronsLeft className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
