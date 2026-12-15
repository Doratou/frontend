export interface DivergingBalanceBarProps {
  balance: number;
  maxAbs: number;
  isFormer?: boolean;
  trackClassName?: string;
}

export function DivergingBalanceBar({
  balance,
  maxAbs,
  isFormer = false,
  trackClassName = 'bg-white',
}: DivergingBalanceBarProps) {
  const isPos = balance > 0;
  const isNeg = balance < 0;
  const pct =
    balance === 0
      ? 0
      : Math.max(
          10,
          Math.round((Math.abs(balance) / Math.max(1, maxAbs)) * 100),
        );

  return (
    <div
      className={`relative flex h-2.5 w-full items-center overflow-hidden rounded-full ring-1 ring-neutral-20/70 ${trackClassName}`}
    >
      <div className="flex h-full flex-1 justify-end overflow-hidden">
        {isPos && (
          <span
            style={{ width: `${pct}%` }}
            className={`h-full rounded-r-full transition-all duration-300 ${
              isFormer
                ? 'bg-[#9ca3af]'
                : 'bg-linear-to-l from-[#14b8a6] to-[#018576]'
            }`}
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
            className={`h-full rounded-l-full transition-all duration-300 ${
              isFormer
                ? 'bg-[#9ca3af]'
                : 'bg-linear-to-r from-[#ff585d] to-[#d93a3f]'
            }`}
          />
        )}
      </div>
    </div>
  );
}
