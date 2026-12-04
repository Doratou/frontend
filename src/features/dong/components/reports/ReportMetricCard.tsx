import React from 'react';

export interface ReportMetricCardProps {
  title: string;
  value: string;
  unit: string;
  icon: React.ReactNode;
  badge?: React.ReactNode;
  tone: 'teal' | 'purple' | 'danger' | 'success';
}

const METRIC_TONE_STYLES: Record<
  ReportMetricCardProps['tone'],
  {
    cardBorder: string;
    waveFill: string;
    glowBg: string;
    medallionRing: string;
    iconColor: string;
    valueColor: string;
    sparkColor: string;
  }
> = {
  teal: {
    cardBorder: 'border-secondary-20/90 hover:border-secondary-50/70',
    waveFill: '#c9f8ee',
    glowBg: 'bg-secondary-20/40',
    medallionRing: 'ring-secondary-20/70',
    iconColor: 'text-secondary-70',
    valueColor: 'text-primary-80',
    sparkColor: 'bg-secondary-60/60',
  },
  purple: {
    cardBorder: 'border-primary-20/90 hover:border-primary-40/70',
    waveFill: '#e1ddff',
    glowBg: 'bg-primary-20/40',
    medallionRing: 'ring-primary-20/70',
    iconColor: 'text-primary-60',
    valueColor: 'text-primary-80',
    sparkColor: 'bg-primary-50/60',
  },
  danger: {
    cardBorder: 'border-danger-20/90 hover:border-danger-30/80',
    waveFill: '#ffdbe0',
    glowBg: 'bg-danger-20/35',
    medallionRing: 'ring-danger-20/70',
    iconColor: 'text-danger-40',
    valueColor: 'text-danger-50',
    sparkColor: 'bg-danger-30/70',
  },
  success: {
    cardBorder: 'border-success-20/90 hover:border-success-40/70',
    waveFill: '#ccf7d3',
    glowBg: 'bg-success-20/35',
    medallionRing: 'ring-success-20/70',
    iconColor: 'text-success-60',
    valueColor: 'text-success-60',
    sparkColor: 'bg-success-40/70',
  },
};

export function ReportMetricCard({
  title,
  value,
  unit,
  icon,
  badge,
  tone,
}: ReportMetricCardProps) {
  const styles = METRIC_TONE_STYLES[tone];

  return (
    <div
      className={`relative flex min-h-31 items-center justify-between gap-3 overflow-hidden rounded-3xl border bg-white p-5 shadow-xs transition-all ${styles.cardBorder}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 180 140"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-y-0 left-0 h-full w-[58%] select-none"
      >
        <path
          d="M0 0 H112 C96 42 152 72 128 140 H0 Z"
          fill={styles.waveFill}
          fillOpacity="0.52"
        />
      </svg>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <span className="text-caption font-medium text-neutral-60">
          {title}
        </span>

        <div className="flex flex-wrap items-baseline gap-1.5">
          <span
            className={`text-2xl leading-none font-extrabold tracking-tight tabular-nums sm:text-[26px] ${styles.valueColor}`}
          >
            {value}
          </span>
          <span className="text-caption font-bold text-neutral-60">{unit}</span>
        </div>

        {badge && <div className="pt-0.5">{badge}</div>}
      </div>

      <div className="relative z-10 flex size-16 shrink-0 items-center justify-center">
        <span
          aria-hidden="true"
          className={`absolute inset-0 rounded-full blur-md ${styles.glowBg}`}
        />
        <span
          aria-hidden="true"
          className={`absolute -top-0.5 right-1 h-2 w-0.5 rotate-25 rounded-full ${styles.sparkColor}`}
        />
        <span
          aria-hidden="true"
          className={`absolute top-1.5 -right-1 h-0.5 w-2 -rotate-12 rounded-full ${styles.sparkColor}`}
        />
        <div
          className={`relative flex size-14 items-center justify-center rounded-full bg-white/95 shadow-[0_8px_20px_rgba(35,31,94,0.08)] ring-4 backdrop-blur-xs ${styles.medallionRing} ${styles.iconColor}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
