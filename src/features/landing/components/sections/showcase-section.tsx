import { showcaseBlocks } from '@/features/landing/data/showcase';
import type { FeatureCard, ShowcaseBlock } from '@/features/landing/data/types';
import { cn } from '@/lib/utils';
import { PhoneStage } from '../phone-stage/phone-stage';
import { FloatingShape } from '../shared/float-shape';
import { Reveal } from '../shared/reveal';
import { SectionCurve } from '../shared/section-curve';
import { SectionHeading } from '../shared/section-heading';

function FeatureItem({
  icon: Icon,
  title,
  text,
  side,
}: FeatureCard & { side: 'start' | 'end' }) {
  const connector = (
    <span
      aria-hidden="true"
      className="relative h-px w-10 shrink-0 bg-secondary-50/70 max-lg:hidden"
    >
      <span
        className={cn(
          'absolute top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-secondary-50',
          side === 'start' ? '-end-0.5' : '-start-0.5',
        )}
      />
    </span>
  );

  return (
    <li className="flex items-center gap-3 max-lg:border-t max-lg:border-white/15 max-lg:py-3.5 max-lg:first:border-t-0">
      {side === 'end' && connector}
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary-20 text-primary-80">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 lg:max-w-60">
        <h4 className="text-heading-mobile-4 text-white lg:text-heading-5">
          {title}
        </h4>
        <p className="mt-1 text-paragraph-sm text-primary-20">{text}</p>
      </div>
      {side === 'start' && connector}
    </li>
  );
}

function ShowcaseBlockView({ block }: { block: ShowcaseBlock }) {
  return (
    <div className="mt-10 first:mt-8 lg:mt-20 lg:first:mt-16">
      <Reveal>
        <h3 className="text-center text-heading-mobile-3 text-white lg:text-heading-3">
          {block.title}
        </h3>
        <p className="mx-auto mt-2 max-w-xl text-center text-paragraph-sm text-primary-20">
          {block.subtitle}
        </p>
      </Reveal>

      <div className="mt-6 flex flex-col lg:mt-8 lg:grid lg:grid-cols-[1fr_minmax(0,26rem)_1fr] lg:items-center lg:gap-6">
        <ul className="flex flex-col lg:gap-12">
          {block.startItems.map((item) => (
            <FeatureItem key={item.title} {...item} side="start" />
          ))}
        </ul>
        <Reveal delay={0.1} className="max-lg:order-first max-lg:mb-4">
          <PhoneStage
            screen={block.id}
            src={block.image}
            alt={block.imageAlt}
            tone="dark"
          />
        </Reveal>
        <ul className="flex flex-col lg:gap-12">
          {block.endItems.map((item) => (
            <FeatureItem key={item.title} {...item} side="end" />
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ShowcaseSection() {
  return (
    <section className="relative bg-primary-60 pt-20 pb-20 text-white lg:pt-28 lg:pb-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <FloatingShape
          className="absolute -start-24 top-28 size-64 rounded-full bg-primary-70/60"
          delay={0}
        />
        <FloatingShape
          className="absolute -end-28 top-72 size-72 rounded-full bg-primary-70/60"
          delay={1.2}
        />
        <FloatingShape
          className="absolute -start-20 bottom-24 size-56 rounded-full border border-primary-30/50"
          delay={2.4}
        />
        <FloatingShape
          className="absolute -end-16 bottom-40 size-52 rounded-full border border-secondary-50/50"
          delay={0.8}
        />
        <FloatingShape
          className="absolute end-[18%] top-40 size-3 rounded-full bg-secondary-50"
          delay={1.6}
        />
        <FloatingShape
          className="absolute start-[12%] bottom-36 size-3 rounded-full bg-accent-40"
          delay={2.8}
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            tone="dark"
            title="هر چیزی که یک دورهمی یا سفر لازم دارد"
            subtitle="امکانات دوراتو را در سایدبار ببین؛ هم در صفحه‌ی اصلی و هم داخل هر اکیپ."
          />
        </Reveal>

        {showcaseBlocks.map((block) => (
          <ShowcaseBlockView key={block.id} block={block} />
        ))}
      </div>
      <SectionCurve tone="purple" />
    </section>
  );
}
