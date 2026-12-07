const persianDigitsFormatter = new Intl.NumberFormat('fa-IR', {
  useGrouping: false,
});

export function toPersianDigits(value: number | string): string {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return persianDigitsFormatter.format(value);
  }
  return String(value).replace(/\d/g, (digit) =>
    persianDigitsFormatter.format(Number(digit)),
  );
}

export function toEnglishDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('fa-IR').format(value);
}
