import { useState } from 'react';
import { Check, ChevronDown, ChevronLeft } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import completionGiftIcon from '@/assets/profile/completion-gift.webp';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';

export interface ProfileCompletionCardProps {
  hasDisplayName: boolean;
  hasAvatar: boolean;
  hasVerifiedPhone: boolean;
  hasEmail: boolean;
  hasCardNumber: boolean;
  isTelegramConnected: boolean;
  onEditName: () => void;
  onUploadAvatar: () => void;
  onEditPhone: () => void;
  onEditEmail: () => void;
  onEditCard: () => void;
  onConnectTelegram: () => void;
  forceExpanded?: boolean;
  onMobileOpen?: () => void;
}

interface CompletionStepItem {
  id: string;
  label: string;
  completed: boolean;
  actionLabel: string;
  onAction: () => void;
}

export function ProfileCompletionCard({
  hasDisplayName,
  hasAvatar,
  hasVerifiedPhone,
  hasEmail,
  hasCardNumber,
  isTelegramConnected,
  onEditName,
  onUploadAvatar,
  onEditPhone,
  onEditEmail,
  onEditCard,
  onConnectTelegram,
  forceExpanded = false,
  onMobileOpen,
}: ProfileCompletionCardProps) {
  const reduceMotion = useReducedMotion();
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);

  const steps: CompletionStepItem[] = [
    {
      id: 'name',
      label: 'نام و نام خانوادگی',
      completed: hasDisplayName,
      actionLabel: 'ثبت',
      onAction: onEditName,
    },
    {
      id: 'avatar',
      label: 'تصویر پروفایل',
      completed: hasAvatar,
      actionLabel: 'ثبت',
      onAction: onUploadAvatar,
    },
    {
      id: 'email',
      label: 'ثبت ایمیل',
      completed: hasEmail,
      actionLabel: 'ثبت',
      onAction: onEditEmail,
    },
    {
      id: 'phone',
      label: 'تأیید شماره تلفن',
      completed: hasVerifiedPhone,
      actionLabel: 'ثبت',
      onAction: onEditPhone,
    },
    {
      id: 'telegram',
      label: 'اتصال تلگرام',
      completed: isTelegramConnected,
      actionLabel: 'اتصال',
      onAction: onConnectTelegram,
    },
    {
      id: 'card',
      label: 'ثبت شماره کارت',
      completed: hasCardNumber,
      actionLabel: 'ثبت',
      onAction: onEditCard,
    },
  ];

  const completedCount = steps.filter((step) => step.completed).length;
  const totalCount = steps.length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  const allCompleted = completedCount === totalCount;

  return (
    <section
      aria-label="تکمیل پروفایل"
      className="flex h-full flex-col gap-3.5 rounded-[20px] border border-primary-20/80 bg-white p-[17px] shadow-[0_4px_18px_rgba(58,53,135,0.05)] transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(58,53,135,0.08)] sm:gap-4 sm:p-5 md:border-white"
    >
      {/* Indigo-violet gradient completion banner */}
      <div
        className="relative isolate flex flex-col gap-3 overflow-hidden rounded-[16px] px-4 py-4 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] sm:gap-3.5 sm:px-[18px] sm:pt-[18px] sm:pb-4"
        style={{
          backgroundImage:
            'linear-gradient(145deg, #5146b3 0%, #3a3587 48%, #2b236e 100%)',
        }}
      >
        {/* Flowing silk waves matching WalletHeroCard */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-20 w-full"
        >
          <path
            d="M0 70 C140 20 260 20 400 62 C540 104 660 96 800 48 V120 H0 Z"
            fill="rgba(255,255,255,0.05)"
          />
          <path
            d="M0 96 C160 58 300 64 440 92 C580 120 700 104 800 78 V120 H0 Z"
            fill="rgba(255,255,255,0.06)"
          />
        </svg>
        {/* Decorative translucent rings */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -end-[50px] -top-[60px] size-[150px] rounded-full border border-white/10"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -end-[90px] -top-[100px] size-[230px] rounded-full border border-white/8"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -start-[40px] -top-[70px] size-[170px] rounded-full border border-white/10"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -start-[80px] -top-[110px] size-[250px] rounded-full border border-white/8"
        />

        {/* Twinkling sparkles */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 18 18"
          fill="none"
          className="pointer-events-none absolute start-[55%] top-3 size-3.5 text-accent-30/85 sm:size-4"
          animate={
            reduceMotion
              ? undefined
              : { opacity: [0.45, 1, 0.45], scale: [0.9, 1.15, 0.9] }
          }
          transition={
            reduceMotion
              ? undefined
              : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <path
            d="M9 0L10.8 7.2L18 9L10.8 10.8L9 18L7.2 10.8L0 9L7.2 7.2L9 0Z"
            fill="currentColor"
          />
        </motion.svg>
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 14 14"
          fill="none"
          className="pointer-events-none absolute start-[34%] top-5 hidden size-3 text-accent-30/75 sm:block"
          animate={
            reduceMotion
              ? undefined
              : { opacity: [0.4, 0.95, 0.4], scale: [0.9, 1.1, 0.9] }
          }
          transition={
            reduceMotion
              ? undefined
              : {
                  duration: 3.9,
                  delay: 1.1,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
          }
        >
          <path
            d="M7 0L8.4 5.6L14 7L8.4 8.4L7 14L5.6 8.4L0 7L5.6 5.6L7 0Z"
            fill="currentColor"
          />
        </motion.svg>

        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-heading-5 leading-7 font-bold text-white">
              تکمیل پروفایل
            </h2>
            <p className="text-caption leading-[18px] text-white/80">
              {allCompleted
                ? 'تبریک! همه‌ی مراحل تکمیل شد و ۳ توکن هدیه دریافت کردید'
                : 'با تکمیل همه‌ی مراحل ۳ توکن هدیه می‌گیرید'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <span className="text-heading-3 leading-9 font-bold text-white tabular-nums">
              {formatNumber(percentage)}٪
            </span>
            <img
              src={completionGiftIcon}
              alt=""
              aria-hidden="true"
              width={72}
              height={72}
              className="size-13 shrink-0 object-contain drop-shadow-[0_8px_16px_rgba(15,10,50,0.32)] sm:size-16"
            />
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="درصد تکمیل پروفایل"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentage}
          className="relative z-10 h-3 w-full overflow-hidden rounded-[6px] bg-white/22"
        >
          <div
            className="h-full rounded-[6px] bg-gradient-to-l from-[#fccc73] to-[#f9b233] transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p className="relative z-10 text-caption leading-[18px] text-white/85 tabular-nums">
          {formatNumber(completedCount)} از {formatNumber(totalCount)} مرحله
          انجام شده
        </p>

        {/* Mobile navigation or expand/collapse toggle */}
        {!forceExpanded && (
          <button
            type="button"
            aria-expanded={onMobileOpen ? undefined : isMobileExpanded}
            onClick={
              onMobileOpen ?? (() => setIsMobileExpanded((open) => !open))
            }
            className="relative z-10 mt-0.5 flex w-full cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/12 py-2 text-caption font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:hidden"
          >
            <span>
              {onMobileOpen || !isMobileExpanded
                ? 'مشاهده مراحل تکمیل'
                : 'بستن مراحل'}
            </span>
            {onMobileOpen ? (
              <ChevronLeft aria-hidden="true" className="size-4" />
            ) : (
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  'size-4 transition-transform duration-200 motion-reduce:transition-none',
                  isMobileExpanded && 'rotate-180',
                )}
              />
            )}
          </button>
        )}
      </div>

      {/* Steps Grid */}
      <div
        className={cn(
          'flex-1 auto-rows-fr grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3',
          forceExpanded || isMobileExpanded ? 'grid' : 'hidden md:grid',
        )}
      >
        {steps.map((step) => {
          if (step.completed) {
            return (
              <div
                key={step.id}
                className="flex items-center justify-between gap-2.5 rounded-[12px] border border-success-20 bg-success-10 px-3 py-2.5 transition-colors"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success-50 text-white"
                  >
                    <Check className="size-3.5" strokeWidth={2.5} />
                  </span>
                  <span className="truncate text-button-sm font-medium text-neutral-80">
                    {step.label}
                  </span>
                </div>
              </div>
            );
          }

          return (
            <button
              key={step.id}
              type="button"
              onClick={step.onAction}
              className="group flex w-full cursor-pointer touch-manipulation items-center justify-between gap-2.5 rounded-[12px] border border-primary-20 bg-white px-3 py-2.5 text-start transition-all hover:border-primary-30 hover:bg-primary-10/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.99]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-primary-20 bg-white transition-colors group-hover:border-primary-40"
                />
                <span className="truncate text-button-sm font-medium text-neutral-80">
                  {step.label}
                </span>
              </div>

              <span className="shrink-0 rounded-full bg-primary-10 px-2.5 py-1 text-caption leading-[18px] text-primary-70 transition-colors group-hover:bg-primary-20">
                {step.actionLabel}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
