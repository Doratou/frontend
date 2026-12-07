import React from 'react';
import { Popover } from '@base-ui/react/popover';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { toPersianDigits } from '@/utils/format';
import type { EdgeLabelVisibilityMode } from './debt-flow-layout';
import type { GraphDisplayOptions } from './graph-display-options';

const LABEL_MODE_OPTIONS: { id: EdgeLabelVisibilityMode; label: string }[] = [
  { id: 'auto', label: 'خودکار' },
  { id: 'always', label: 'همیشه' },
  { id: 'hover', label: 'فقط هاور' },
];

interface GraphDisplayControlsProps {
  options: GraphDisplayOptions;
  onChange: React.Dispatch<React.SetStateAction<GraphDisplayOptions>>;
  graphType: 'full' | 'simplified';
  variant?: 'desktop' | 'mobile';
}

export const GraphDisplayControls: React.FC<GraphDisplayControlsProps> = ({
  options,
  onChange,
  graphType,
  variant = 'desktop',
}) => {
  const activeCustomCount = [
    options.labelMode !== 'auto',
    graphType === 'full' && !options.aggregateEdges,
    options.hideSettledMembers,
  ].filter(Boolean).length;

  const updateOption = <K extends keyof GraphDisplayOptions>(
    key: K,
    value: GraphDisplayOptions[K],
  ) => {
    onChange((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <Popover.Root>
      <Popover.Trigger
        className={
          variant === 'mobile'
            ? `inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
                activeCustomCount > 0
                  ? 'border-secondary-60 bg-white text-secondary-80 shadow-2xs'
                  : 'border-secondary-20 bg-white text-primary-80 hover:bg-neutral-10'
              }`
            : `inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
                activeCustomCount > 0
                  ? 'border-primary-40 bg-primary-10/70 text-primary-80 shadow-2xs'
                  : 'border-neutral-20 bg-neutral-10/60 text-neutral-70 hover:border-secondary-20 hover:bg-white'
              }`
        }
      >
        <SlidersHorizontal className="size-3.5 shrink-0" />
        <span>{variant === 'mobile' ? 'نمایش' : 'تنظیمات نمایش'}</span>
        {activeCustomCount > 0 && (
          <span className="inline-flex size-4 items-center justify-center rounded-full bg-secondary-70 text-[10px] font-extrabold text-white tabular-nums">
            {toPersianDigits(activeCustomCount)}
          </span>
        )}
      </Popover.Trigger>

      <Popover.Portal>
        {/* z-60 keeps the popover above fullscreen dialogs (z-50). */}
        <Popover.Positioner
          sideOffset={8}
          align="end"
          collisionPadding={12}
          className="z-60"
        >
          <Popover.Popup
            dir="rtl"
            className="w-72 max-w-[calc(100vw-24px)] rounded-2xl border border-secondary-20/90 bg-white p-4 text-foreground shadow-xl outline-hidden"
          >
            <div className="mb-3 flex items-center justify-between border-b border-neutral-20/70 pb-2.5">
              <span className="text-xs font-extrabold text-primary-80">
                تنظیمات نمایش گراف
              </span>
              {activeCustomCount > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      labelMode: 'auto',
                      hideSettledMembers: false,
                      aggregateEdges: true,
                    }))
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold text-secondary-70 transition-colors hover:bg-secondary-10"
                >
                  <RotateCcw className="size-3" />
                  <span>بازنشانی</span>
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="block text-[11px] font-bold text-neutral-70">
                نمایش مبالغ روی خطوط
              </span>
              <div
                role="group"
                aria-label="حالت نمایش مبالغ روی خطوط"
                className="grid grid-cols-3 gap-1 rounded-xl border border-neutral-20/80 bg-neutral-10/70 p-1"
              >
                {LABEL_MODE_OPTIONS.map((item) => {
                  const isActive = options.labelMode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => updateOption('labelMode', item.id)}
                      className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-bold transition-all ${
                        isActive
                          ? 'bg-white text-secondary-80 shadow-2xs ring-1 ring-secondary-20'
                          : 'text-neutral-60 hover:text-primary-80'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="my-3 h-px bg-neutral-20/70" />

            <div className="space-y-3">
              {graphType === 'full' && (
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="block text-xs font-bold text-primary-80">
                      تجمیع مسیرهای هم‌جهت
                    </span>
                    <span className="block text-[10px] leading-snug text-neutral-60">
                      خلاصه‌سازی چند هزینه بین دو نفر در یک خط
                    </span>
                  </div>
                  <Switch
                    checked={options.aggregateEdges}
                    onCheckedChange={(checked) =>
                      updateOption('aggregateEdges', checked)
                    }
                  />
                </label>
              )}

              <label className="flex cursor-pointer items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="block text-xs font-bold text-primary-80">
                    مخفی‌کردن اعضای بدون خط
                  </span>
                  <span className="block text-[10px] leading-snug text-neutral-60">
                    حذف اعضایی که در فیلتر فعلی خطی ندارند
                  </span>
                </div>
                <Switch
                  checked={options.hideSettledMembers}
                  onCheckedChange={(checked) =>
                    updateOption('hideSettledMembers', checked)
                  }
                />
              </label>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};
