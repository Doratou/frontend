import { Link } from 'react-router';
import { Check, Crown, Minus, UsersRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sectionIds } from '@/features/landing/data/navigation';
import { plans, pricingFactors } from '@/features/landing/data/pricing';
import type { Plan, PlanTone } from '@/features/landing/data/types';
import { useLandingCta } from '@/features/landing/hooks/use-landing-cta';
import { cn } from '@/lib/utils';
import { FloatingShape } from '../shared/float-shape';
import { IconFeature } from '../shared/icon-feature';
import { Reveal } from '../shared/reveal';
import { SectionCurve } from '../shared/section-curve';
import { SectionHeading } from '../shared/section-heading';

const planStyles: Record<
  PlanTone,
  {
    card: string;
    header: string;
    title: string;
    price: string;
    badge: string;
    row: string;
    mark: string;
    value: string;
  }
> = {
  standard: {
    card: 'border-primary-20 bg-white',
    header: 'bg-primary-20',
    title: 'text-primary-80',
    price: 'text-primary-70',
    badge: 'bg-white text-primary-70',
    row: 'border-primary-10',
    mark: 'text-secondary-60',
    value: 'text-primary-80',
  },
  premium: {
    card: 'border-accent-40 bg-accent-10',
    header: 'bg-accent-20',
    title: 'text-accent-80',
    price: 'text-accent-70',
    badge: 'bg-accent-10 text-accent-60',
    row: 'border-accent-20',
    mark: 'text-accent-60',
    value: 'text-accent-80',
  },
};

function PlanCard({ plan }: { plan: Plan }) {
  const styles = planStyles[plan.id];
  const BadgeIcon = plan.id === 'premium' ? Crown : UsersRound;

  return (
    <div
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-3xl border-2 shadow-[0_10px_28px_-16px] shadow-primary-60/40 transition duration-300 hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0',
        styles.card,
      )}
    >
      <div className={cn('px-5 py-4', styles.header)}>
        <div className="flex items-center gap-3">
          <span
            className={cn(
              'grid size-9 place-items-center rounded-full',
              styles.badge,
            )}
          >
            <BadgeIcon className="size-5" aria-hidden="true" />
          </span>
          <h3
            className={cn(
              'text-heading-mobile-4 lg:text-heading-5',
              styles.title,
            )}
          >
            {plan.name}
          </h3>
        </div>
        <p
          className={cn(
            'mt-3 text-heading-mobile-2 lg:text-heading-3',
            styles.price,
          )}
        >
          {plan.price}
        </p>
        <p className={cn('mt-1 text-caption', styles.title)}>{plan.caption}</p>
      </div>
      <ul className="flex-1 px-5 py-1">
        {plan.rows.map((row) => (
          <li
            key={row.label}
            className={cn(
              'flex items-center justify-between gap-3 border-b py-3 text-paragraph-sm last:border-b-0',
              styles.row,
            )}
          >
            <span className="text-neutral-70">{row.label}</span>
            {typeof row.value === 'string' ? (
              <span className={cn('text-caption font-bold', styles.value)}>
                {row.value}
              </span>
            ) : row.value ? (
              <>
                <Check
                  className={cn('size-4', styles.mark)}
                  aria-hidden="true"
                />
                <span className="sr-only">دارد</span>
              </>
            ) : (
              <>
                <Minus className="size-4 text-neutral-40" aria-hidden="true" />
                <span className="sr-only">ندارد</span>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PricingSection() {
  const { startHref } = useLandingCta();

  return (
    <section
      id={sectionIds.plans}
      className="relative scroll-mt-16 bg-primary-10 pt-14 pb-16 lg:scroll-mt-20 lg:pt-28 lg:pb-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <FloatingShape
          className="absolute start-[12%] top-40 size-3 rounded-full bg-secondary-50"
          delay={0}
        />
        <FloatingShape
          className="absolute end-[10%] top-52 size-3 rounded-full bg-accent-40"
          delay={1.1}
        />
        <FloatingShape
          className="absolute -end-16 bottom-32 size-40 rounded-full bg-primary-20/70"
          delay={2.0}
        />
        <FloatingShape
          className="absolute -start-20 top-64 size-44 rounded-full border border-primary-30/60"
          delay={0.7}
        />
      </div>

      <div className="relative mx-auto max-w-3xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            title="اکیپ عادی یا پرمیوم؟"
            subtitle="ابزارهای اصلی (دنگ، چک‌لیست، نظرسنجی) همیشه رایگان‌اند. هر وقت اکیپ‌تان امکانات بیشتری خواست، می‌توانید پرمیومش کنید."
          />
        </Reveal>

        <div className="mt-10 grid items-stretch gap-5 md:grid-cols-2">
          {plans.map((plan, index) => (
            <Reveal key={plan.id} delay={index * 0.12} className="h-full">
              <PlanCard plan={plan} />
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1} className="mt-6">
          <div className="rounded-3xl border border-accent-30 bg-white p-5 lg:p-6">
            <h3 className="text-heading-mobile-4 text-primary-80 lg:text-heading-5">
              قیمت پرمیوم چطور محاسبه می‌شود؟
            </h3>
            <p className="mt-2 text-paragraph-sm text-neutral-60">
              قیمت ثابت نیست و بر اساس نیاز هر اکیپ در بخش تنظیمات اکیپ محاسبه
              می‌شود؛ مثل دنگ، هزینه بین اعضا تقسیم می‌شود.
            </p>
            <ul className="mt-4 grid gap-4 md:grid-cols-3">
              {pricingFactors.map((factor) => (
                <li key={factor.title}>
                  <IconFeature
                    {...factor}
                    badgeClassName="bg-accent-20 text-accent-70"
                  />
                </li>
              ))}
            </ul>
            <div className="mt-5 flex justify-center sm:justify-end">
              <Button asChild size="lg" radius="lg">
                <Link to={startHref}>ساخت اکیپ رایگان</Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
      <SectionCurve tone="lavender" />
    </section>
  );
}
