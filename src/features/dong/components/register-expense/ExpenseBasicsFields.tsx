import { PersianDatePicker } from '@/components/custom/persian-picker';
import { TextField } from '@/components/custom/text-field';
import { TextareaField } from '@/components/custom/textarea-field';
import { formatNumber, toEnglishDigits } from '@/utils/format';
import { MAX_EXPENSE_TITLE_LENGTH } from '../../api/dong-api';
import type { ExpenseBasicsModel } from './expense-form-model';

export function ExpenseBasicsFields({
  basics,
  layout,
}: {
  basics: ExpenseBasicsModel;
  layout: 'desktop' | 'mobile';
}) {
  const desktop = layout === 'desktop';
  const description = (
    <TextareaField
      label="توضیحات (اختیاری)"
      fieldSize="lg"
      rows={desktop ? 3 : 2}
      value={basics.description}
      onChange={(event) => basics.onDescriptionChange(event.target.value)}
      placeholder="توضیحات تکمیلی..."
    />
  );

  return (
    <>
      <TextField
        label="عنوان هزینه"
        required
        fieldSize="lg"
        maxLength={MAX_EXPENSE_TITLE_LENGTH}
        error={basics.titleError}
        value={basics.title}
        onChange={(event) => basics.onTitleChange(event.target.value)}
        placeholder="مثلاً اجاره‌ی ویلا"
      />
      {desktop && description}
      <div
        className={desktop ? 'grid grid-cols-2 items-start gap-3' : 'contents'}
      >
        <TextField
          label="مبلغ کل (تومان)"
          required
          fieldSize="lg"
          inputMode="numeric"
          error={basics.amountError}
          value={basics.totalAmount ? formatNumber(basics.numTotal) : ''}
          placeholder="مثلاً ۱۲,۰۰۰,۰۰۰"
          onChange={(event) =>
            basics.onTotalAmountChange(
              toEnglishDigits(event.target.value).replace(/\D/g, ''),
            )
          }
          className={
            desktop
              ? 'font-bold text-primary-80 tabular-nums'
              : 'font-bold text-neutral-80 tabular-nums'
          }
        />
        <PersianDatePicker
          label="تاریخ هزینه"
          required
          fieldSize="lg"
          value={basics.date}
          onValueChange={basics.onDateChange}
          placeholder="انتخاب تاریخ"
        />
      </div>
      {!desktop && description}
    </>
  );
}
