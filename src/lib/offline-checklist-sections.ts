export function partitionOfflineChecklist<
  T extends { mine?: boolean; kind?: 'GROUP' | 'PERSONAL' },
>(items: readonly T[]) {
  const claimed: T[] = [];
  const personal: T[] = [];
  const others: T[] = [];
  let hasOwnership = false;

  for (const item of items) {
    if (typeof item.mine === 'boolean') hasOwnership = true;
    if (!item.mine) others.push(item);
    else if (item.kind === 'PERSONAL') personal.push(item);
    else claimed.push(item);
  }
  return { claimed, personal, others, hasOwnership };
}
