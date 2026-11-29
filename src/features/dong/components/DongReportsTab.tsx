import React, { useState } from 'react';
import {
  GitGraph,
  Info,
  ArrowLeft,
  Coins,
  Wallet,
  FileText,
} from 'lucide-react';
import { formatNumber, toPersianDigits } from '@/utils/format';
import type { GraphLink, GraphNode } from '../types';

interface DongReportsTabProps {
  nodes: GraphNode[];
  fullLinks: GraphLink[];
  simplifiedLinks: GraphLink[];
  myNetBalance: number;
}

export const DongReportsTab: React.FC<DongReportsTabProps> = ({
  nodes,
  fullLinks,
  simplifiedLinks,
  myNetBalance,
}) => {
  const [graphType, setGraphType] = useState<'full' | 'simplified'>('full');

  const links: GraphLink[] = graphType === 'full' ? fullLinks : simplifiedLinks;

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const totalTransferAmount = links.reduce((acc, l) => acc + l.amount, 0);
  const absNet = Math.abs(myNetBalance);
  const isDebtor = myNetBalance < 0;
  const isCreditor = myNetBalance > 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Top Controls: Switcher Full vs Simplified */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-caption text-neutral-50 font-medium">
          گزارش بدهی و بستانکاری اعضا
        </span>

        <div className="flex items-center gap-1 rounded-xl bg-neutral-10 p-1 border border-neutral-20">
          <button
            type="button"
            onClick={() => setGraphType('simplified')}
            className={`rounded-lg px-4 py-1.5 text-caption font-bold transition-all cursor-pointer ${
              graphType === 'simplified'
                ? 'bg-secondary-70 text-white shadow-xs'
                : 'text-neutral-60 hover:text-neutral-80'
            }`}
          >
            ساده‌شده
          </button>
          <button
            type="button"
            onClick={() => setGraphType('full')}
            className={`rounded-lg px-4 py-1.5 text-caption font-bold transition-all cursor-pointer ${
              graphType === 'full'
                ? 'bg-secondary-70 text-white shadow-xs'
                : 'text-neutral-60 hover:text-neutral-80'
            }`}
          >
            همه‌ی هزینه‌ها
          </button>
        </div>
      </div>

      {/* Main Grid: Graph Canvas (Right) + Side Information (Left) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Column: Explanations & Transactions List */}
        <div className="order-2 flex flex-col gap-4 lg:order-1 lg:col-span-4">
          {/* Info Callout */}
          <div className="rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-2 text-primary-80 font-bold text-caption">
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

          {/* Transactions List */}
          <div className="flex-1 rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-neutral-20 mb-3">
                <span className="text-caption font-bold text-primary-80">
                  پرداخت‌ها
                </span>
                <span className="rounded-full bg-neutral-10 border border-neutral-20 px-2 py-0.5 text-[11px] font-bold text-neutral-60">
                  {toPersianDigits(links.length)} مورد
                </span>
              </div>

              <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto pr-1">
                {links.map((link) => {
                  const fromNode = nodeMap.get(link.from);
                  const toNode = nodeMap.get(link.to);
                  return (
                    <div
                      key={link.id}
                      className={`flex items-center justify-between rounded-xl p-2.5 border text-caption transition-colors ${
                        link.isMyPayment
                          ? 'border-danger-30 bg-danger-10/40 text-danger-60 font-bold'
                          : 'border-neutral-20 bg-neutral-10/30 text-neutral-80'
                      }`}
                    >
                      {/* Amount */}
                      <span className="text-[11px]">
                        {formatNumber(link.amount)} تومان
                      </span>

                      {/* Direction: To <- From */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px]">{toNode?.name}</span>
                        <ArrowLeft className="size-3.5 text-secondary-60" />
                        <span className="text-[11px]">{fromNode?.name}</span>
                        <div className="flex size-5 items-center justify-center rounded-full bg-primary-20 text-[9px] font-bold text-primary-80">
                          {fromNode?.name[0]}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive SVG Graph */}
        <div className="order-1 flex flex-col justify-between rounded-3xl border border-secondary-20/70 bg-white p-6 shadow-xs lg:order-2 lg:col-span-8">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-20/60 mb-2">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
                <GitGraph className="size-4" />
              </div>
              <h3 className="text-caption font-bold text-primary-80">
                گراف بدهی‌ها
              </h3>
            </div>
          </div>

          {/* SVG Canvas */}
          <div className="relative my-2 flex w-full items-center justify-center overflow-hidden rounded-2xl bg-[#fdfdfd] border border-neutral-15 p-4 min-h-[460px]">
            {/* Dots Background Pattern */}
            <svg
              className="absolute inset-0 h-full w-full pointer-events-none opacity-40"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern
                  id="dotPattern"
                  x="0"
                  y="0"
                  width="20"
                  height="20"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="2" cy="2" r="1" fill="#bec0de" />
                </pattern>
                {/* Arrow markers */}
                <marker
                  id="arrow-teal"
                  viewBox="0 0 10 10"
                  refX="20"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#018576" />
                </marker>
                <marker
                  id="arrow-red"
                  viewBox="0 0 10 10"
                  refX="20"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#d93a3f" />
                </marker>
              </defs>
              <rect width="100%" height="100%" fill="url(#dotPattern)" />
            </svg>

            {/* Network Visualization */}
            <svg
              viewBox="0 0 520 450"
              className="relative z-10 h-full w-full max-w-[560px]"
            >
              {/* Render Lines & Arrows */}
              {links.map((link) => {
                const source = nodeMap.get(link.from);
                const target = nodeMap.get(link.to);
                if (!source || !target) return null;

                const isRed = link.isMyPayment;
                const strokeColor = isRed ? '#d93a3f' : '#018576';
                const markerEnd = isRed ? 'url(#arrow-red)' : 'url(#arrow-teal)';

                const midX = (source.x + target.x) / 2;
                const midY = (source.y + target.y) / 2;

                return (
                  <g key={link.id}>
                    <line
                      x1={source.x}
                      y1={source.y}
                      x2={target.x}
                      y2={target.y}
                      stroke={strokeColor}
                      strokeWidth={isRed ? '2.5' : '1.8'}
                      strokeOpacity="0.85"
                      markerEnd={markerEnd}
                    />

                    {/* Amount Badge in the middle of link */}
                    <g transform={`translate(${midX}, ${midY})`}>
                      <rect
                        x="-26"
                        y="-10"
                        width="52"
                        height="18"
                        rx="5"
                        fill="white"
                        stroke={strokeColor}
                        strokeWidth="1"
                        className="shadow-2xs"
                      />
                      <text
                        x="0"
                        y="3"
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="bold"
                        fill={strokeColor}
                        fontFamily="IRANYekan, sans-serif"
                      >
                        {formatNumber(link.amount / 1000)} هزار
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Render Nodes */}
              {nodes.map((node) => {
                const isMe = node.isCurrentUser;
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    className="cursor-pointer transition-transform hover:scale-110"
                  >
                    {/* Ring for Current User */}
                    {isMe && (
                      <circle
                        r="24"
                        fill="none"
                        stroke="#14b8a6"
                        strokeWidth="3"
                        strokeDasharray="4 2"
                      />
                    )}

                    {/* Avatar circle */}
                    <circle
                      r="18"
                      fill={isMe ? '#d7d4ff' : '#7771d9'}
                      stroke="#ffffff"
                      strokeWidth="2"
                      className="shadow-sm"
                    />

                    {/* Initial Text */}
                    <text
                      y="5"
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="bold"
                      fill={isMe ? '#231f5e' : '#ffffff'}
                      fontFamily="IRANYekan, sans-serif"
                    >
                      {node.name[0]}
                    </text>

                    {/* Name Label */}
                    <g transform="translate(0, 30)">
                      <rect
                        x="-28"
                        y="-8"
                        width="56"
                        height="16"
                        rx="4"
                        fill="#f5f4ff"
                        stroke="#bec0de"
                        strokeWidth="0.5"
                      />
                      <text
                        y="4"
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="bold"
                        fill="#393a4d"
                        fontFamily="IRANYekan, sans-serif"
                      >
                        {node.name}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-6 pt-2 text-[11px] text-neutral-60">
            <div className="flex items-center gap-2">
              <span className="h-0.5 w-6 rounded bg-danger-50" />
              <span>پرداخت‌های شما</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-0.5 w-6 rounded bg-secondary-70" />
              <span>پرداخت بین اعضا</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex flex-col justify-between rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-caption text-neutral-50 font-medium">
              تعداد پرداخت‌ها
            </span>
            <div className="flex size-8 items-center justify-center rounded-xl bg-secondary-10 text-secondary-70">
              <FileText className="size-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-heading-5 font-bold text-primary-80">
              {toPersianDigits(links.length)}
            </span>
            <span className="text-caption text-neutral-50 mr-1.5">پرداخت</span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-caption text-neutral-50 font-medium">
              جمع مبلغ جابه‌جایی
            </span>
            <div className="flex size-8 items-center justify-center rounded-xl bg-secondary-10 text-secondary-70">
              <Coins className="size-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-heading-5 font-bold text-primary-80">
              {formatNumber(totalTransferAmount)}
            </span>
            <span className="text-caption text-neutral-50 mr-1.5">تومان</span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-secondary-20/70 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-caption text-neutral-50 font-medium">
              وضعیت تراز شما
            </span>
            <div className="flex size-8 items-center justify-center rounded-xl bg-secondary-10 text-secondary-70">
              <Wallet className="size-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span
              className={`text-heading-5 font-bold ${
                isDebtor
                  ? 'text-danger-50'
                  : isCreditor
                    ? 'text-success-60'
                    : 'text-secondary-70'
              }`}
            >
              {formatNumber(absNet)} تومان
            </span>
            <span
              className={`text-caption font-bold ${
                isDebtor
                  ? 'text-danger-50'
                  : isCreditor
                    ? 'text-success-60'
                    : 'text-secondary-70'
              }`}
            >
              {isDebtor ? 'بدهکار' : isCreditor ? 'طلبکار' : 'تسویه'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
