import {
  SegmentedSwitch,
  type SegmentedOption,
} from '@/components/custom/segmented-switch';
import type { LotteryMode } from '@/features/lottery/types';

const MODES: readonly SegmentedOption<LotteryMode>[] = [
  { id: 'equal', label: 'شانس برابر' },
  { id: 'weighted', label: 'وزن‌دار (درصدی)' },
];

interface CreateModeSwitchProps {
  value: LotteryMode;
  onChange: (mode: LotteryMode) => void;
}

export function CreateModeSwitch({ value, onChange }: CreateModeSwitchProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <h3 className="text-heading-mobile-6">نوع قرعه‌کشی</h3>
        <p className="text-caption text-muted-foreground">
          انتخاب کنید همه‌ی گزینه‌ها شانس برابر داشته باشند یا بر اساس درصد
          وزن‌دار باشد
        </p>
      </div>
      <SegmentedSwitch
        options={MODES}
        value={value}
        onChange={onChange}
        equalGrid
        role="radiogroup"
        ariaLabel="نوع قرعه‌کشی"
      />
    </div>
  );
}
