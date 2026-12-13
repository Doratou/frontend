import { toPersianDigits } from '@/utils/format';

const PAYMENT_STEPS = [
  'توکن از موجودی تو کم می‌شود و اکیپ همان لحظه پریمیوم می‌شود.',
  'هر وقت خواستی، حتی آخر برنامه، از همین صفحه هزینه‌ی پریمیوم را به دنگ اضافه کن.',
  'با ثبت در دنگ، هزینه بین اعضا تقسیم می‌شود و در صورت پرداخت‌های بعدی قابل به‌روزرسانی است.',
];

export function HowPaymentWorksCard() {
  return (
    <section className="flex w-full flex-col gap-4 rounded-2xl border border-primary-20 bg-white p-5">
      <h2 className="text-right text-heading-6 text-primary-80">
        پرداخت چطور انجام می‌شود؟
      </h2>

      <ol className="flex flex-col gap-4">
        {PAYMENT_STEPS.map((step, index) => (
          <li key={step} className="flex items-start gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-accent-30 bg-accent-10 text-sm font-bold text-accent-80">
              {toPersianDigits(index + 1)}
            </span>
            <p className="min-w-0 flex-1 text-right text-paragraph-sm text-neutral-80">
              {step}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
