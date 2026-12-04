import {
  SegmentedSwitch,
  type SegmentedOption,
  type SegmentedSwitchProps,
} from '@/components/custom/segmented-switch';

export type DongSegmentedOption<T extends string> = SegmentedOption<T>;

export function DongSegmentedSwitch<T extends string>(
  props: SegmentedSwitchProps<T>,
) {
  return <SegmentedSwitch {...props} />;
}
