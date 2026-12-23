import { Check } from 'lucide-react';
import { AVATAR_PRESETS, getAvatarPresetById } from '@/lib/avatar-presets';
import { cn } from '@/lib/utils';

export interface PresetAvatarGridProps {
  selectedId: string;
  disabled?: boolean;
  onSelect: (presetId: string) => void;
  className?: string;
}

/** Scrollable grid of the 40 curated monochrome character avatars. */
export function PresetAvatarGrid({
  selectedId,
  disabled = false,
  onSelect,
  className,
}: PresetAvatarGridProps) {
  const activePreset = getAvatarPresetById(selectedId) ?? AVATAR_PRESETS[0];

  return (
    <div className={cn('flex min-w-0 flex-col gap-3', className)}>
      {activePreset && (
        <div className="flex items-center justify-center rounded-2xl border border-primary-20/80 bg-primary-10/40 p-3">
          <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-primary-60 bg-white shadow-sm sm:size-22">
            <img
              src={activePreset.src}
              alt={activePreset.label}
              width={88}
              height={88}
              draggable={false}
              className="size-full object-cover select-none"
            />
          </div>
        </div>
      )}

      <div
        role="radiogroup"
        aria-label="فهرست ۴۰ کاراکتر پیشنهادی"
        className="grid max-h-[18rem] grid-cols-4 gap-2 overflow-y-auto overscroll-contain p-0.5 sm:max-h-[19rem] sm:grid-cols-5 sm:gap-2.5"
      >
        {AVATAR_PRESETS.map((preset) => {
          const isSelected = activePreset?.id === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={preset.label}
              title={preset.label}
              disabled={disabled}
              onClick={() => onSelect(preset.id)}
              className={cn(
                'group relative flex aspect-square cursor-pointer touch-manipulation items-center justify-center overflow-hidden rounded-2xl border-2 bg-white p-1 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 disabled:cursor-not-allowed disabled:opacity-60',
                isSelected
                  ? 'border-primary-60 shadow-[0_4px_12px_rgba(81,70,179,0.18)] ring-2 ring-primary-60/25'
                  : 'border-neutral-20 hover:border-primary-30 hover:bg-primary-10/20',
              )}
            >
              <img
                src={preset.src}
                alt=""
                width={68}
                height={68}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="size-full rounded-xl object-contain transition-transform duration-150 select-none group-hover:scale-105 motion-reduce:transition-none"
              />
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute end-1 top-1 flex size-4 items-center justify-center rounded-full bg-primary-60 text-white shadow-xs"
                >
                  <Check className="size-2.5" strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
